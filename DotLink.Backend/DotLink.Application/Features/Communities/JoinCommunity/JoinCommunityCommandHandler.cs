using DotLink.Application.Exceptions;
using DotLink.Application.Repositories;
using DotLink.Domain.Entities;
using MediatR;
using Microsoft.Extensions.Logging;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Communities.JoinCommunity
{
    public class JoinCommunityCommandHandler : IRequestHandler<JoinCommunityCommand, Unit>
    {
        private readonly ICommunityRepository _communityRepository;
        private readonly IUserRepository _userRepository;
        private readonly ILogger<JoinCommunityCommandHandler> _logger;

        public JoinCommunityCommandHandler(
            ICommunityRepository communityRepository,
            IUserRepository userRepository,
            ILogger<JoinCommunityCommandHandler> logger)
        {
            _communityRepository = communityRepository;
            _userRepository = userRepository;
            _logger = logger;
        }

        public async Task<Unit> Handle(JoinCommunityCommand request, CancellationToken cancellationToken)
        {
            var community = await _communityRepository.GetByIdAsync(request.CommunityId);
            if (community == null)
            {
                throw new DotLinkNotFoundException("Community", request.CommunityId);
            }

            var user = await _userRepository.GetByIdAsync(request.UserId);
            if (user == null)
            {
                throw new DotLinkNotFoundException("User", request.UserId);
            }

            // Check if already a member
            var existingMember = await _communityRepository.GetMemberAsync(request.CommunityId, request.UserId);
            if (existingMember != null)
            {
                if (existingMember.IsBanned)
                {
                    throw new DotLinkForbiddenException($"You are banned from this community: {existingMember.BanReason}");
                }
                throw new DotLinkConflictException("You are already a member of this community");
            }

            // Check if community is private (would need invite logic)
            if (community.IsPrivate)
            {
                throw new DotLinkForbiddenException("This is a private community. You need an invitation to join.");
            }

            var member = new CommunityMember(request.CommunityId, request.UserId);
            await _communityRepository.AddMemberAsync(member);

            _logger.LogInformation("User {UserId} joined community {CommunityId}", request.UserId, request.CommunityId);

            return Unit.Value;
        }
    }
}
