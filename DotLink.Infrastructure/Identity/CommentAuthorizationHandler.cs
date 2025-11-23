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
    public class CommentAuthorizationHandler :
    AuthorizationHandler<ModifyCommentRequirement, Comment>
    {
        protected override Task HandleRequirementAsync(
            AuthorizationHandlerContext context,
            ModifyCommentRequirement requirement,
            Comment resource)
        {
            if (context.User.IsInRole("Admin"))
            {
                context.Succeed(requirement);
                return Task.CompletedTask;
            }

            var userId = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null) return Task.CompletedTask;

            if (resource.AuthorId.ToString() == userId)
            {
                context.Succeed(requirement);
            }

            return Task.CompletedTask;
        }
    }
}
