using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using MediatR;

namespace DotLink.Application.Features.Admin.UnbanUser
{
    public class UnbanUserCommand : IRequest<Unit>
    {
        public Guid UserId { get; set; }
    }
}
