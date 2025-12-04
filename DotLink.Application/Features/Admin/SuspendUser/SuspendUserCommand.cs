using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Admin.SuspendUser
{
    public class SuspendUserCommand : IRequest<Unit>
    {
        public Guid UserId { get; set; }
        public string Reason { get; set; } = string.Empty;
        public DateTime? Until { get; set; }
    }
}
