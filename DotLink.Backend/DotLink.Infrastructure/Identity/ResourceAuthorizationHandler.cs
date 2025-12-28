using DotLink.Application.Security.Requirements;
using DotLink.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Authorization.Infrastructure;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace DotLink.Infrastructure.Identity
{
    public class ResourceAuthorizationHandler :
    AuthorizationHandler<ModifyResourceRequirement, IUserOwned>
    {
        protected override Task HandleRequirementAsync(
            AuthorizationHandlerContext context,
            ModifyResourceRequirement requirement,
            IUserOwned resource)
        {
            if (context.User.IsInRole("ADMIN"))
            {
                context.Succeed(requirement);
                return Task.CompletedTask;
            }

            var userId = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null) return Task.CompletedTask;

            if (resource.OwnerId.ToString() == userId)
            {
                context.Succeed(requirement);
            }

            return Task.CompletedTask;
        }
    }
}
