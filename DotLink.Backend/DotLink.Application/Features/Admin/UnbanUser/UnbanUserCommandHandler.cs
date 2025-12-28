using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using DotLink.Application.Exceptions;
using DotLink.Application.Repositories;
using MediatR;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;

namespace DotLink.Application.Features.Admin.UnbanUser
{
    public class UnbanUserCommandHandler : IRequestHandler<UnbanUserCommand, Unit>
    {
        private readonly IMemoryCache _cache;
        private readonly IUserRepository _userRepository;
        private readonly ILogger<UnbanUserCommandHandler> _logger;
        public UnbanUserCommandHandler(IMemoryCache cache, IUserRepository userRepository, ILogger<UnbanUserCommandHandler> logger) {
            _cache = cache;
            _userRepository = userRepository;
            _logger = logger;
        }

        public async Task<Unit> Handle(UnbanUserCommand command, CancellationToken token) {
            var user = await _userRepository.GetByIdAsync(command.UserId);

            if (user == null) {
                throw new DotLinkNotFoundException("User", command.UserId);
            }

            user.Unban();

            await _userRepository.UpdateAsync(user);

            _logger.LogInformation("User {UserId} has been unbanned.", command.UserId);

            var cacheKey = $"user_ban_status_{command.UserId}";
            _cache.Set(cacheKey, (IsBanned: false, IsSuspended: false, Reason: (string?)null, SuspendedUntil: (DateTime?)null), TimeSpan.FromMinutes(10));

            return Unit.Value;
        }
    }
}
