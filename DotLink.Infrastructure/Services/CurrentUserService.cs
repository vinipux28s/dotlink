using DotLink.Application.Services;
using System.Security.Claims;
using Microsoft.AspNetCore.Http;

namespace DotLink.Infrastructure.Services
{
    public class CurrentUserService : ICurrentUserService
    {
        private readonly IHttpContextAccessor _httpContextAccessor;

        public CurrentUserService(IHttpContextAccessor httpContextAccessor)
        {
            _httpContextAccessor = httpContextAccessor;
        }

        public string? UserId
        {
            get
            {
                var user = _httpContextAccessor.HttpContext?.User;

                return user?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                       ?? user?.FindFirst("sub")?.Value;
            }
        }

        public ClaimsPrincipal? User => _httpContextAccessor.HttpContext?.User;
    }
}
