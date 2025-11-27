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
            var normalizedSearchTerm = request.SearchTerm.ToLower();

            var usersTask = SearchUsersInNewScope(normalizedSearchTerm);
            var postsTask = SearchPostsInNewScope(normalizedSearchTerm);
            var followedIdsTask = request.CurrentUserId.HasValue
                ? GetFollowedUserIdsInNewScope(request.CurrentUserId.Value)
                : Task.FromResult(new HashSet<Guid>());

            await Task.WhenAll(usersTask, postsTask, followedIdsTask);

            var users = await usersTask;
            var posts = await postsTask;
            var followedUserIds = await followedIdsTask;

            var userResults = users.Select(u => MapUserToSearchResultItem(u, normalizedSearchTerm, followedUserIds));
            var postResults = posts.Select(p => MapPostToSearchResultItem(p, normalizedSearchTerm, followedUserIds));

            var combinedResults = userResults
                .Concat(postResults)
                .OrderByDescending(r => r.RelevanceScore)
                .Take(50)
                .ToList();

            return combinedResults;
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
            var followedUsers = await repo.GetFollowingsAsync(currentUserId);
            return followedUsers.Select(f => f.FolloweeId).ToHashSet();
        }

        private SearchResultItem MapUserToSearchResultItem(User user, string term, HashSet<Guid> followedUserIds)
        {
            var relevanceScore = 0.5;

            if (user.Username?.ToLower() == term) relevanceScore += 0.3;
            if ((user.FirstName + " " + user.LastName).ToLower().Contains(term)) relevanceScore += 0.2;
            if (user.Bio != null && user.Bio.ToLower().Contains(term)) relevanceScore += 0.2;

            var postCount = user.Posts?.Count ?? 0;
            relevanceScore += 0.1 * Math.Sqrt(postCount);

            if (followedUserIds.Contains(user.Id))
            {
                relevanceScore += 0.25;
            }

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
            var relevanceScore = 0.5;

            if (post.Title?.ToLower() == term) relevanceScore += 0.2;
            if (post.Content != null && post.Content.ToLower().Contains(term)) relevanceScore += 0.1;

            var voteCount = post.PostVotes?.Count ?? 0;
            relevanceScore += 0.1 * Math.Sqrt(voteCount);

            if (followedUserIds.Contains(post.AuthorId))
            {
                relevanceScore += 0.2;
            }

            return new SearchResultItem(
                post.Id,
                EntityType.Post,
                post.Title,
                Truncate(post.Content, 100),
                relevanceScore,
                null
            );
        }

        private string? Truncate(string? value, int maxLength)
        {
            if (string.IsNullOrEmpty(value)) return value;
            return value.Length <= maxLength ? value : value.Substring(0, maxLength) + "...";
        }
    }
}