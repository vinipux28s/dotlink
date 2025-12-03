using DotLink.Application.Exceptions;
using DotLink.Application.Repositories;
using MediatR;
using Microsoft.Extensions.Caching.Memory;

namespace DotLink.Application.Features.Admin.BanUser
{
    public class UnbanUserCommandHandler : IRequestHandler<UnbanUserCommand, Unit>
    {
        private readonly IUserRepository _userRepository;
        private readonly IMemoryCache _cache;

        public UnbanUserCommandHandler(IUserRepository userRepository, IMemoryCache cache)
        {
            _userRepository = userRepository;
            _cache = cache;
        }

        public async Task<Unit> Handle(UnbanUserCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByIdAsync(request.UserId);
            if (user == null)
            {
                throw new DotLinkNotFoundException("User", request.UserId);
            }

            user.Unban();

            await _userRepository.UpdateAsync(user);

            var cacheKey = $"user_ban_status_{request.UserId}";
            _cache.Remove(cacheKey);

            return Unit.Value;
        }
    }
}
