using DotLink.Application.Repositories;
using DotLink.Application.Services;
using MediatR;

namespace DotLink.Application.Features.Users.TwoFactor
{
    public class DisableTwoFactorCommandHandler : IRequestHandler<DisableTwoFactorCommand, Unit>
    {
        private readonly IUserRepository _userRepository;
        private readonly ITwoFactorService _twoFactorService;

        public DisableTwoFactorCommandHandler(IUserRepository userRepository, ITwoFactorService twoFactorService)
        {
            _userRepository = userRepository;
            _twoFactorService = twoFactorService;
        }

        public async Task<Unit> Handle(DisableTwoFactorCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByIdAsync(request.UserId);
            if (user == null)
                throw new InvalidOperationException("User not found.");

            if (!user.TwoFactorEnabled)
                throw new InvalidOperationException("Two-factor authentication is not enabled.");

            if (string.IsNullOrEmpty(user.TwoFactorSecretKey))
                throw new InvalidOperationException("Invalid 2FA configuration.");

            if (!_twoFactorService.ValidateCode(user.TwoFactorSecretKey, request.Code))
                throw new InvalidOperationException("Invalid verification code.");

            user.DisableTwoFactor();
            await _userRepository.UpdateAsync(user);

            return Unit.Value;
        }
    }
}
