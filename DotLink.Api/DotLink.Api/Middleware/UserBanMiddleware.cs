using Microsoft.Extensions.Caching.Memory;
using System.Security.Claims;

namespace DotLink.Api.Middleware
{
    public class UserBanMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly IMemoryCache _cache;

        public UserBanMiddleware(RequestDelegate next, IMemoryCache cache)
        {
            _next = next;
            _cache = cache;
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

            var cacheKey = $"user_ban_status_{userId}";

            if (!_cache.TryGetValue(cacheKey, out bool isBanned))
            {
                using (var scope = serviceProvider.CreateScope())
                {
                    var dbContext = scope.ServiceProvider.GetRequiredService<Infrastructure.Data.DotLinkDbContext>();
                    var user = await dbContext.Users.FindAsync(userId);

                    isBanned = user?.IsBanned ?? false;

                    var cacheEntryOptions = new MemoryCacheEntryOptions()
                        .SetAbsoluteExpiration(TimeSpan.FromMinutes(10));

                    _cache.Set(cacheKey, isBanned, cacheEntryOptions);

                    if (isBanned)
                    {
                        context.Response.StatusCode = StatusCodes.Status403Forbidden;
                        await context.Response.WriteAsync($"User is banned. Ban reason: {user?.BanReason ?? "Unknown ban reason"}");
                        return;
                    }
                }
            }

            await _next(context);
        }
    }
}
