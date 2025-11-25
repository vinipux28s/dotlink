using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using MediatR;

namespace DotLink.Application.Features.Admin.Ban
{
    internal class BanUserCommand : IRequest<Unit>
    {
        public Guid Initiator { get; set; }
        public Guid BannedUserId { get; set; }
    }
}
