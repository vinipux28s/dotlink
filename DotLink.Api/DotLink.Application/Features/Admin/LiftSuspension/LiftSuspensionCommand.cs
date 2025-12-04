using MediatR;
using System;

namespace DotLink.Application.Features.Admin.LiftSuspension
{
    public class LiftSuspensionCommand : IRequest<Unit>
    {
        public Guid UserId { get; set; }
    }
}
