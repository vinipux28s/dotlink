using DotLink.Application.Repositories;
using DotLink.Domain.Entities;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Search
{
    public class CompositeSearchQueryHandler : IRequestHandler<CompositeSearchQuery, List<SearchResultItem>>
    {
        private readonly IServiceScopeFactory _scopeFactory;

        public CompositeSearchQueryHandler(IServiceScopeFactory scopeFactory)
        {
            _scopeFactory = scopeFactory;
        }

        public async Task<List<SearchResultItem>> Handle(CompositeSearchQuery request, CancellationToken cancellationToken)
        {
            var searchTerm = request.SearchTerm.Trim();

            var usersTask = SearchUsersInNewScope(searchTerm);
            var postsTask = SearchPostsInNewScope(searchTerm);
            var followedIdsTask = request.CurrentUserId.HasValue
                ? GetFollowedUserIdsInNewScope(request.CurrentUserId.Value)
                : Task.FromResult(new HashSet<Guid>());

            await Task.WhenAll(usersTask, postsTask, followedIdsTask);

            var users = await usersTask;
            var posts = await postsTask;
            var followedUserIds = await followedIdsTask;

            var userResults = users.Select(u => MapUserToSearchResultItem(u, searchTerm, followedUserIds));
            var postResults = posts.Select(p => MapPostToSearchResultItem(p, searchTerm, followedUserIds));

            var combinedResults = userResults
                .Concat(postResults)
                .Where(r => r.RelevanceScore > 0.1)
                .OrderByDescending(r => r.RelevanceScore)
                .Take(50)
                .ToList();

            return combinedResults;
        }

        private SearchResultItem MapUserToSearchResultItem(User user, string term, HashSet<Guid> followedUserIds)
        {
            var relevanceScore = 0.0;

            var usernameSimilarity = CalculateSimilarity(user.Username, term);
            if (usernameSimilarity > 0.6) relevanceScore += (usernameSimilarity * 0.5);

            var fullName = $"{user.FirstName} {user.LastName}";
            var nameSimilarity = CalculateSimilarity(fullName, term);
            if (nameSimilarity > 0.6) relevanceScore += (nameSimilarity * 0.3);

            if (user.Bio != null && user.Bio.Contains(term, StringComparison.OrdinalIgnoreCase))
                relevanceScore += 0.2;

            var postCount = user.Posts?.Count ?? 0;
            relevanceScore += 0.05 * Math.Sqrt(postCount);

            if (followedUserIds.Contains(user.Id)) relevanceScore += 0.3;

            return new SearchResultItem(
                user.Id,
                EntityType.User,
                user.Username,
                Truncate(user.Bio, 100),
                relevanceScore,
                user.ProfilePictureKey
            );
        }

        private SearchResultItem MapPostToSearchResultItem(Post post, string term, HashSet<Guid> followedUserIds)
        {
            var relevanceScore = 0.0;

            var titleSimilarity = CalculateSimilarity(post.Title, term);
            if (titleSimilarity > 0.5) relevanceScore += (titleSimilarity * 0.4);

            if (post.Content != null && post.Content.Contains(term, StringComparison.OrdinalIgnoreCase))
                relevanceScore += 0.2;

            var voteCount = post.PostVotes?.Count ?? 0;
            relevanceScore += 0.05 * Math.Sqrt(voteCount);

            if (followedUserIds.Contains(post.AuthorId)) relevanceScore += 0.2;

            return new SearchResultItem(
                post.Id,
                EntityType.Post,
                post.Title,
                Truncate(post.Content, 100),
                relevanceScore,
                null
            );
        }

        private async Task<List<User>> SearchUsersInNewScope(string searchTerm)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IUserRepository>();
            return await repo.SearchUsersAsync(searchTerm);
        }

        private async Task<List<Post>> SearchPostsInNewScope(string searchTerm)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IPostRepository>();
            return await repo.SearchPostsAsync(searchTerm);
        }

        private async Task<HashSet<Guid>> GetFollowedUserIdsInNewScope(Guid currentUserId)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IUserRepository>();
            var followings = await repo.GetFollowingsAsync(currentUserId);
            return followings.Select(f => f.FolloweeId).ToHashSet();
        }

        private string? Truncate(string? value, int maxLength)
        {
            if (string.IsNullOrEmpty(value)) return value;
            return value.Length <= maxLength ? value : value.Substring(0, maxLength) + "...";
        }

        private static double CalculateSimilarity(string? source, string target)
        {
            if (string.IsNullOrEmpty(source) || string.IsNullOrEmpty(target)) return 0.0;

            var s = source.ToLower();
            var t = target.ToLower();

            if (s.Contains(t)) return 1.0;

            int n = s.Length;
            int m = t.Length;
            int[,] d = new int[n + 1, m + 1];

            if (n == 0) return m;
            if (m == 0) return n;

            for (int i = 0; i <= n; d[i, 0] = i++) { }
            for (int j = 0; j <= m; d[0, j] = j++) { }

            for (int i = 1; i <= n; i++)
            {
                for (int j = 1; j <= m; j++)
                {
                    int cost = (t[j - 1] == s[i - 1]) ? 0 : 1;
                    d[i, j] = Math.Min(
                        Math.Min(d[i - 1, j] + 1, d[i, j - 1] + 1),
                        d[i - 1, j - 1] + cost);
                }
            }

            int distance = d[n, m];
            return 1.0 - ((double)distance / Math.Max(s.Length, t.Length));
        }
    }
}