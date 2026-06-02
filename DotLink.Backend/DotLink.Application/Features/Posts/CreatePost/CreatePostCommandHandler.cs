using DotLink.Application.Repositories;
using DotLink.Application.Services;
using DotLink.Domain.Entities;
using MediatR;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;

namespace DotLink.Application.Features.Posts.CreatePost
{
    public class CreatePostCommandHandler : IRequestHandler<CreatePostCommand, Guid>
    {
        private readonly IPostRepository _postRepository;
        private readonly IUserRepository _userRepository;
        private readonly ILiveActivityService _liveActivityService;
        private readonly ILogger<CreatePostCommandHandler> _logger;

        public CreatePostCommandHandler(
            IPostRepository postRepository, 
            IUserRepository userRepository,
            ILiveActivityService liveActivityService,
            ILogger<CreatePostCommandHandler> logger)
        {
            _postRepository = postRepository;
            _userRepository = userRepository;
            _liveActivityService = liveActivityService;
            _logger = logger;
        }

        public async Task<Guid> Handle(CreatePostCommand request, CancellationToken cancellationToken)
        {
            var newPost = new Post(
                Guid.NewGuid(),
                request.UserId,
                request.Title,
                request.Content,
                request.Tags,
                request.Community,
                request.ScheduledDate,
                request.MediaItems
            );

            await _postRepository.AddAsync(newPost);

            _logger.LogInformation("Post {PostId} created by User {UserId}", newPost.Id, request.UserId);

            // Broadcast live activity
            var user = await _userRepository.GetByIdAsync(request.UserId);
            if (user != null)
            {
                var activity = new LiveActivity
                {
                    Type = "post",
                    User = user.Username,
                    UserAvatar = user.ProfilePictureKey,
                    Action = $"posted in {request.Community ?? "general"}",
                    TargetId = newPost.Id.ToString(),
                    TargetTitle = request.Title,
                    Community = request.Community
                };

                await _liveActivityService.BroadcastActivityAsync(activity);
                
                if (!string.IsNullOrEmpty(request.Community))
                {
                    await _liveActivityService.BroadcastToCommunityAsync(request.Community, activity);
                }
            }

            return newPost.Id;
        }
    }
}