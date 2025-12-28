using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DotLink.Domain.Entities
{
    public class UserRole
    {
        public Guid UserId { get; set; }
        public required User User { get; set; }

        public Guid RoleId { get; set; }
        public required Role Role { get; set; }
    }
}
