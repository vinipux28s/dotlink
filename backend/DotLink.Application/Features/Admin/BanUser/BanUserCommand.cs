using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using MediatR;

namespace DotLink.Application.Features.Admin.BanUser
{
    public class BanUserCommand : IRequest<Unit>
    {
        public Guid UserId { get; set; }
        public string Reason { get; set; }
    }
}
