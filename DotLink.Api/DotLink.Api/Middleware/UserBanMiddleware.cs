using System.Security.Claims;

namespace DotLink.Api.Middleware
{

    public class UserBanMiddleware
    {
        private readonly RequestDelegate _next;

        public UserBanMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context, IServiceProvider serviceProvider)
        {
            if (context.User.Identity?.IsAuthenticated != true)
            {
                await _next(context);
                return;
            }

            var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                await _next(context);
                return;
            }

            bool isBanned;

            using (var scope = serviceProvider.CreateScope())
            {
                var dbContext = scope.ServiceProvider.GetRequiredService<Infrastructure.Data.DotLinkDbContext>();
                var user = await dbContext.Users.FindAsync(userId);

                isBanned = user?.IsBanned ?? false;

                if (isBanned)
                {
                    context.Response.StatusCode = StatusCodes.Status403Forbidden;
                    await context.Response.WriteAsync($"User is banned. Reason : {user?.BanReason ?? "Unknown ban reason"}");
                    return;
                }
            }

            await _next(context);
        }
    }
}
