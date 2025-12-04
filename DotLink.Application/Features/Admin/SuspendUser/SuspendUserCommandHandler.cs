using System;
using System.Threading;
using System.Threading.Tasks;
using DotLink.Application.Repositories;
using MediatR;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;

namespace DotLink.Application.Features.Admin.SuspendUser
{
    public class SuspendUserCommandHandler : IRequestHandler<SuspendUserCommand, Unit>
    {
        private readonly IUserRepository _userRepository;
        private readonly IMemoryCache _cache;
        private readonly ILogger<SuspendUserCommandHandler> _logger;

        public SuspendUserCommandHandler(IUserRepository userRepository, IMemoryCache cache, ILogger<SuspendUserCommandHandler> logger)
        {
            _userRepository = userRepository;
            _cache = cache;
            _logger = logger;
        }

        public async Task<Unit> Handle(SuspendUserCommand request, CancellationToken cancellationToken)
        {
            await _userRepository.SuspendAsync(request.UserId, request.Until, request.Reason);

            var cacheKey = $"user_ban_status_{request.UserId}";

            var isSuspended = request.Until.HasValue && request.Until.Value > DateTime.UtcNow;

            _cache.Set(cacheKey, (IsBanned: false, IsSuspended: isSuspended, Reason: request.Reason, SuspendedUntil: request.Until), TimeSpan.FromMinutes(10));

            _logger.LogInformation("User {UserId} suspended until {Until} for reason: {Reason}", request.UserId, request.Until, request.Reason);

            return Unit.Value;
        }
    }
}
