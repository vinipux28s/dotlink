using DotLink.Application.Repositories;
using DotLink.Application.DTOs;
using DotLink.Application.Services;
using MediatR;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using System.Text.Json;

namespace DotLink.Application.Features.Posts.GetPersonalizedFeed
{
    public class GetPersonalizedFeedQueryHandler : IRequestHandler<GetPersonalizedFeedQuery, IEnumerable<PostDTOPartial>>
    {
        private readonly IPostRepository _postRepository;
        private readonly IUserRepository _userRepository;
        private readonly ILogger<GetPersonalizedFeedQueryHandler> _logger;
        private readonly IDTOMapperService _mapperService;

        public GetPersonalizedFeedQueryHandler(
            IPostRepository postRepository, 
            IUserRepository userRepository,
            ILogger<GetPersonalizedFeedQueryHandler> logger, 
            IDTOMapperService mapperService)
        {
            _postRepository = postRepository;
            _userRepository = userRepository;
            _logger = logger;
            _mapperService = mapperService;
        }

        public async Task<IEnumerable<PostDTOPartial>> Handle(GetPersonalizedFeedQuery request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByIdAsync(request.UserId);
            if (user == null)
            {
                // Fallback to regular feed
                var recentPosts = await _postRepository.GetRecentPostsAsync(request.Skip, request.Take);
                return recentPosts.Select(p => _mapperService.MapToPostDTOPartial(p)).ToList();
            }

            // Get user interests and followed users
            var interests = new List<string>();
            if (!string.IsNullOrEmpty(user.Interests))
            {
                try
                {
                    interests = JsonSerializer.Deserialize<List<string>>(user.Interests) ?? new List<string>();
                }
                catch { }
            }

            // Get users being followed
            var followings = await _userRepository.GetFollowingsAsync(request.UserId);
            var followedUserIds = followings.Select(f => f.FolloweeId).ToHashSet();

            // Get more posts than needed to apply personalization
            var allPosts = await _postRepository.GetRecentPostsAsync(0, request.Take * 5);

            // Score and rank posts
            var scoredPosts = allPosts.Select(post =>
            {
                double score = 0;

                // Boost posts from followed users
                if (followedUserIds.Contains(post.OwnerId))
                    score += 50;

                // Boost posts with matching community/tags
                if (interests.Any(interest => 
                    (post.Community?.Contains(interest, StringComparison.OrdinalIgnoreCase) ?? false) ||
                    (post.Tags?.Contains(interest, StringComparison.OrdinalIgnoreCase) ?? false)))
                    score += 30;

                // Boost popular posts (engagement score)
                var upvotes = post.PostVotes?.Count(v => v.IsUpvote) ?? 0;
                var downvotes = post.PostVotes?.Count(v => !v.IsUpvote) ?? 0;
                var comments = post.Comments?.Count ?? 0;
                score += (upvotes - downvotes) * 2 + comments * 3;

                // Time decay - newer posts get higher scores
                var hoursOld = (DateTime.UtcNow - post.CreatedAt).TotalHours;
                var timeFactor = Math.Max(0, 1 - (hoursOld / 168)); // Decay over 7 days
                score *= (1 + timeFactor);

                return new { Post = post, Score = score };
            })
            .OrderByDescending(x => x.Score)
            .Skip(request.Skip)
            .Take(request.Take)
            .Select(x => _mapperService.MapToPostDTOPartial(x.Post))
            .ToList();

            _logger.LogInformation("Retrieved {Count} personalized posts for user {UserId}", scoredPosts.Count, request.UserId);

            return scoredPosts;
        }
    }
}
