using DotLink.Application.Repositories;
using DotLink.Application.Services;
using MediatR;

namespace DotLink.Application.Features.Users.TwoFactor
{
    public class EnableTwoFactorCommandHandler : IRequestHandler<EnableTwoFactorCommand, Unit>
    {
        private readonly IUserRepository _userRepository;
        private readonly ITwoFactorService _twoFactorService;

        public EnableTwoFactorCommandHandler(IUserRepository userRepository, ITwoFactorService twoFactorService)
        {
            _userRepository = userRepository;
            _twoFactorService = twoFactorService;
        }

        public async Task<Unit> Handle(EnableTwoFactorCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByIdAsync(request.UserId);
            if (user == null)
                throw new InvalidOperationException("User not found.");

            if (string.IsNullOrEmpty(user.TwoFactorSecretKey))
                throw new InvalidOperationException("Two-factor authentication has not been set up. Please setup first.");

            if (!_twoFactorService.ValidateCode(user.TwoFactorSecretKey, request.Code))
                throw new InvalidOperationException("Invalid verification code.");

            user.EnableTwoFactor();
            await _userRepository.UpdateAsync(user);

            return Unit.Value;
        }
    }
}
