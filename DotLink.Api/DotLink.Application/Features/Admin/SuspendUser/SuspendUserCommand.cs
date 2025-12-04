using MediatR;
using System;

namespace DotLink.Application.Features.Admin.SuspendUser
{
    public class SuspendUserCommand : IRequest<Unit>
    {
        public Guid UserId { get; set; }
        public DateTime? Until { get; set; }
        public string Reason { get; set; } = string.Empty;
    }
}
