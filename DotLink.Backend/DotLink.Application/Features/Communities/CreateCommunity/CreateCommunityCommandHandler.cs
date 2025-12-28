using DotLink.Application.Exceptions;
using DotLink.Application.Repositories;
using DotLink.Application.Services;
using DotLink.Domain.Entities;
using MediatR;
using Microsoft.Extensions.Logging;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Communities.CreateCommunity
{
    public class CreateCommunityCommandHandler : IRequestHandler<CreateCommunityCommand, Guid>
    {
        private readonly ICommunityRepository _communityRepository;
        private readonly IUserRepository _userRepository;
        private readonly ILiveActivityService _liveActivityService;
        private readonly ILogger<CreateCommunityCommandHandler> _logger;

        public CreateCommunityCommandHandler(
            ICommunityRepository communityRepository,
            IUserRepository userRepository,
            ILiveActivityService liveActivityService,
            ILogger<CreateCommunityCommandHandler> logger)
        {
            _communityRepository = communityRepository;
            _userRepository = userRepository;
            _liveActivityService = liveActivityService;
            _logger = logger;
        }

        public async Task<Guid> Handle(CreateCommunityCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByIdAsync(request.CreatorId);
            if (user == null)
            {
                throw new DotLinkNotFoundException("User", request.CreatorId);
            }

            // Check if community name is already taken
            var existingCommunity = await _communityRepository.GetByNameAsync(request.Name);
            if (existingCommunity != null)
            {
                throw new DotLinkConflictException($"Community with name '{request.Name}' already exists");
            }

            var community = new Community(
                Guid.NewGuid(),
                request.Name,
                request.DisplayName,
                request.CreatorId,
                request.Description
            );

            community.SetPrivate(request.IsPrivate);
            community.SetNsfw(request.IsNsfw);

            await _communityRepository.AddAsync(community);

            // Add creator as admin member
            var memberEntry = new CommunityMember(community.Id, request.CreatorId, CommunityRole.Admin);
            await _communityRepository.AddMemberAsync(memberEntry);

            // Broadcast live activity
            var activity = new LiveActivity
            {
                Type = "community",
                User = user.Username,
                UserAvatar = user.ProfilePictureKey,
                Action = $"created community r/{community.Name}",
                TargetId = community.Id.ToString(),
                TargetTitle = community.DisplayName,
                Community = community.Name
            };
            await _liveActivityService.BroadcastActivityAsync(activity);

            _logger.LogInformation("Community {CommunityName} created by User {UserId}", community.Name, request.CreatorId);

            return community.Id;
        }
    }
}
