using MediatR;
using System;

namespace DotLink.Application.Features.Communities.JoinCommunity
{
    public class JoinCommunityCommand : IRequest<Unit>
    {
        public Guid UserId { get; set; }
        public Guid CommunityId { get; set; }
    }
}
