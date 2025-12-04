using System;
using MediatR;

namespace DotLink.Application.Features.Admin.BanUser
{
    public class UnbanUserCommand : IRequest<Unit>
    {
        public Guid UserId { get; set; }
    }
}
