using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.AspNetCore.Http;
using System;
using System.Security.Claims;
using System.Threading.Tasks;

namespace DotLink.Api.Middleware
{
    public class UserBanMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly IMemoryCache _cache;
        private readonly ILogger<UserBanMiddleware> _logger;

        public UserBanMiddleware(RequestDelegate next, IMemoryCache cache, ILogger<UserBanMiddleware> logger)
        {
            _next = next ?? throw new ArgumentNullException(nameof(next));
            _cache = cache ?? throw new ArgumentNullException(nameof(cache));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        }

        public async Task InvokeAsync(HttpContext context)
        {
            if (context.User.Identity?.IsAuthenticated != true)
            {
                _logger.LogDebug("Unauthenticated request, skipping ban check.");
                await _next(context);
                return;
            }

            var userIdString = context.User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out var userId))
            {
                _logger.LogWarning("Authenticated user has invalid or missing NameIdentifier claim.");
                await _next(context);
                return;
            }

            var cacheKey = $"user_ban_status_{userId}";

            if (!_cache.TryGetValue(cacheKey, out bool isBanned))
            {
                try
                {
                    var dbContext = context.RequestServices.GetRequiredService<Infrastructure.Data.DotLinkDbContext>();
                    var user = await dbContext.Users.FindAsync(userId);

                    if (user == null)
                    {
                        _logger.LogWarning("User {UserId} found in token but not in Database.", userId);
                        isBanned = true;
                    }
                    else
                    {
                        isBanned = user.IsBanned;
                    }

                    var cacheEntryOptions = new MemoryCacheEntryOptions()
                        .SetAbsoluteExpiration(TimeSpan.FromMinutes(10));

                    _cache.Set(cacheKey, isBanned, cacheEntryOptions);

                    if (isBanned)
                    {
                        _logger.LogInformation("Banned user {UserId} attempted to access the system.", userId);
                        context.Response.StatusCode = StatusCodes.Status403Forbidden;
                        context.Response.ContentType = "text/plain";
                        await context.Response.WriteAsync($"User is banned. Ban reason: {user?.BanReason ?? "Access Denied"}");
                        return;
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error checking user ban status.");
                }
            }
            else if (isBanned)
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                context.Response.ContentType = "text/plain";
                await context.Response.WriteAsync("User is banned.");
                return;
            }

            _logger.LogDebug("User {UserId} is not banned, proceeding with request.", userId);
            await _next(context);
        }
    }
}