using DotLink.Application.Repositories;
using DotLink.Application.Services;
using DotLink.Domain.Entities;
using MediatR;
using System;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;

namespace DotLink.Application.Features.Posts.CastVote
{
    public class CastVoteCommandHandler : IRequestHandler<CastVoteCommand, Unit>
    {
        private readonly IPostVoteRepository _voteRepository;
        private readonly IPostRepository _postRepository;
        private readonly IUserRepository _userRepository;
        private readonly IKarmaService _karmaService;
        private readonly ILiveActivityService _liveActivityService;
        private readonly ILogger<CastVoteCommandHandler> _logger;

        public CastVoteCommandHandler(
            IPostVoteRepository voteRepository, 
            IPostRepository postRepository,
            IUserRepository userRepository,
            IKarmaService karmaService,
            ILiveActivityService liveActivityService,
            ILogger<CastVoteCommandHandler> logger)
        {
            _voteRepository = voteRepository;
            _postRepository = postRepository;
            _userRepository = userRepository;
            _karmaService = karmaService;
            _liveActivityService = liveActivityService;
            _logger = logger;
        }

        public async Task<Unit> Handle(CastVoteCommand request, CancellationToken cancellationToken)
        {
            var post = await _postRepository.GetByIdAsync(request.PostId);
            if (post == null)
            {
                _logger.LogWarning("Vote attempted for non-existing post {PostId} by user {UserId}", request.PostId, request.UserId);
                throw new DotLink.Application.Exceptions.DotLinkNotFoundException("Post", request.PostId);
            }

            // Get existing vote if any
            var existingVote = await _voteRepository.GetVoteAsync(request.UserId, request.PostId);

            if (request.IsUpvote is null)
            {
                // Remove vote
                if (existingVote != null)
                {
                    // Reverse the karma
                    var postOwner = await _userRepository.GetByIdAsync(post.OwnerId);
                    if (postOwner != null)
                    {
                        int karmaChange = existingVote.IsUpvote 
                            ? -_karmaService.CalculateUpvoteKarma() 
                            : -_karmaService.CalculateDownvoteKarma();
                        
                        if (karmaChange > 0)
                            postOwner.AddKarma(karmaChange);
                        else
                            postOwner.SubtractKarma(Math.Abs(karmaChange));
                        
                        await _userRepository.UpdateAsync(postOwner);
                    }

                    await _voteRepository.RemoveVoteAsync(existingVote);
                }

                _logger.LogInformation("Vote removed for post {PostId} by user {UserId}", request.PostId, request.UserId);
                return Unit.Value;
            }

            var vote = new PostVote(
                request.PostId,
                request.UserId,
                (bool)request.IsUpvote
            );

            // Calculate karma change
            var owner = await _userRepository.GetByIdAsync(post.OwnerId);
            if (owner != null)
            {
                // If changing vote, reverse previous karma first
                if (existingVote != null && existingVote.IsUpvote != request.IsUpvote)
                {
                    int reverseKarma = existingVote.IsUpvote 
                        ? -_karmaService.CalculateUpvoteKarma() 
                        : -_karmaService.CalculateDownvoteKarma();
                    
                    if (reverseKarma > 0)
                        owner.AddKarma(reverseKarma);
                    else
                        owner.SubtractKarma(Math.Abs(reverseKarma));
                }

                // Apply new karma (only if it's a new vote or vote change)
                if (existingVote == null || existingVote.IsUpvote != request.IsUpvote)
                {
                    int karmaChange = request.IsUpvote == true 
                        ? _karmaService.CalculateUpvoteKarma() 
                        : _karmaService.CalculateDownvoteKarma();
                    
                    if (karmaChange > 0)
                        owner.AddKarma(karmaChange);
                    else
                        owner.SubtractKarma(Math.Abs(karmaChange));
                }

                await _userRepository.UpdateAsync(owner);
            }

            await _voteRepository.CastVoteAsync(vote);

            // Broadcast live activity
            var voter = await _userRepository.GetByIdAsync(request.UserId);
            if (voter != null)
            {
                var activity = new LiveActivity
                {
                    Type = request.IsUpvote == true ? "upvote" : "downvote",
                    User = voter.Username,
                    UserAvatar = voter.ProfilePictureKey,
                    Action = request.IsUpvote == true ? "upvoted a post" : "downvoted a post",
                    TargetId = post.Id.ToString(),
                    TargetTitle = post.Title,
                    Community = post.Community
                };

                await _liveActivityService.BroadcastActivityAsync(activity);

                // Notify post owner
                if (post.OwnerId != request.UserId)
                {
                    await _liveActivityService.NotifyUserAsync(post.OwnerId.ToString(), activity);
                }
            }

            _logger.LogInformation("User {UserId} cast {VoteType} on post {PostId}", request.UserId, (request.IsUpvote == true ? "upvote" : "downvote"), request.PostId);

            return Unit.Value;
        }
    }
}