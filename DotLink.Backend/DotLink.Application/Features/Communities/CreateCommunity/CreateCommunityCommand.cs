using MediatR;
using System;

namespace DotLink.Application.Features.Communities.CreateCommunity
{
    public class CreateCommunityCommand : IRequest<Guid>
    {
        public Guid CreatorId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public bool IsPrivate { get; set; }
        public bool IsNsfw { get; set; }
    }
}
