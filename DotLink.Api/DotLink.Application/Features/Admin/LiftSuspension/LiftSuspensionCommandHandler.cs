using System;
using System.Threading;
using System.Threading.Tasks;
using DotLink.Application.Repositories;
using MediatR;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;

namespace DotLink.Application.Features.Admin.LiftSuspension
{
    public class LiftSuspensionCommandHandler : IRequestHandler<LiftSuspensionCommand, Unit>
    {
        private readonly IUserRepository _userRepository;
        private readonly IMemoryCache _cache;
        private readonly ILogger<LiftSuspensionCommandHandler> _logger;

        public LiftSuspensionCommandHandler(IUserRepository userRepository, IMemoryCache cache, ILogger<LiftSuspensionCommandHandler> logger)
        {
            _userRepository = userRepository;
            _cache = cache;
            _logger = logger;
        }

        public async Task<Unit> Handle(LiftSuspensionCommand request, CancellationToken cancellationToken)
        {
            await _userRepository.LiftSuspensionAsync(request.UserId);

            var cacheKey = $"user_ban_status_{request.UserId}";
            _cache.Set(cacheKey, (IsBanned: false, IsSuspended: false, Reason: string.Empty, SuspendedUntil: (DateTime?)null), TimeSpan.FromMinutes(10));

            _logger.LogInformation("Lifted suspension for user {UserId}", request.UserId);

            return Unit.Value;
        }
    }
}
