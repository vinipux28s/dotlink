using DotLink.Application.Exceptions;
using DotLink.Application.Repositories;
using MediatR;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Admin.BanUser
{
    public class BanUserCommandHandler : IRequestHandler<BanUserCommand, Unit>
    {
        private readonly IUserRepository _userRepository;
        private readonly IMemoryCache _cache;
        private readonly ILogger<BanUserCommandHandler> _logger;
        public BanUserCommandHandler(IUserRepository userRepository, IMemoryCache memoryCache, ILogger<BanUserCommandHandler> logger) {
            _userRepository = userRepository;
            _cache = memoryCache;
            _logger = logger;
        }

        public async Task<Unit> Handle(BanUserCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByIdAsync(request.UserId);

            if (user == null)
            {
                throw new DotLinkNotFoundException("User", request.UserId);
            }

            user.Ban(request.Reason);

            await _userRepository.UpdateAsync(user);

            _logger.LogInformation("User {UserId} has been banned for reason: {Reason}", request.UserId, request.Reason);

            var cacheKey = $"user_ban_status_{request.UserId}";
            _cache.Set(cacheKey, (IsBanned: true, IsSuspended: false, Reason: request.Reason, SuspendedUntil: (DateTime?)null), TimeSpan.FromMinutes(10));

            return Unit.Value;
        }
    }
}
