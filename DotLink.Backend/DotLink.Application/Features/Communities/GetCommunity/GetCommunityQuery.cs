using DotLink.Application.DTOs;
using MediatR;
using System;

namespace DotLink.Application.Features.Communities.GetCommunity
{
    public class GetCommunityQuery : IRequest<CommunityDTO>
    {
        public string CommunityName { get; set; } = string.Empty;
        public Guid? UserId { get; set; }
    }
}
