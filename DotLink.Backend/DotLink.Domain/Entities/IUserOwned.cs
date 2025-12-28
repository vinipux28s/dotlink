using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DotLink.Domain.Entities
{
    public interface IUserOwned
    {
        Guid OwnerId { get; }
    }
}
