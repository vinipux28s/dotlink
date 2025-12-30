using DotLink.Application.DTOs;
using DotLink.Application.Exceptions;
using DotLink.Application.Repositories;
using DotLink.Domain.Entities;
using MediatR;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Communities.GetCommunity
{
    public class GetCommunityQueryHandler : IRequestHandler<GetCommunityQuery, CommunityDTO>
    {
        private readonly ICommunityRepository _communityRepository;

        public GetCommunityQueryHandler(ICommunityRepository communityRepository)
        {
            _communityRepository = communityRepository;
        }

        public async Task<CommunityDTO> Handle(GetCommunityQuery request, CancellationToken cancellationToken)
        {
            var community = await _communityRepository.GetByNameAsync(request.CommunityName);
            if (community == null)
            {
                throw new DotLinkNotFoundException("Community", request.CommunityName);
            }

            var memberCount = await _communityRepository.GetMemberCountAsync(community.Id);

            CommunityMember? membership = null;
            if (request.UserId.HasValue)
            {
                membership = await _communityRepository.GetMemberAsync(community.Id, request.UserId.Value);
            }

            return new CommunityDTO
            {
                Id = community.Id,
                Name = community.Name,
                DisplayName = community.DisplayName,
                Description = community.Description,
                IconUrl = community.IconUrl,
                BannerUrl = community.BannerUrl,
                MemberCount = memberCount,
                IsPrivate = community.IsPrivate,
                IsNsfw = community.IsNsfw,
                Rules = community.Rules,
                CreatedAt = community.CreatedAt,
                Creator = new UserDTOPartial
                {
                    Id = community.Creator.Id,
                    Username = community.Creator.Username,
                    ProfilePictureKey = community.Creator.ProfilePictureKey,
                    IsVerified = community.Creator.IsVerified
                },
                IsMember = membership != null && !membership.IsBanned,
                MemberRole = membership?.Role.ToString()
            };
        }
    }
}
