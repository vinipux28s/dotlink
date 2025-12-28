using DotLink.Application.Repositories;
using DotLink.Application.Services;
using MediatR;

namespace DotLink.Application.Features.Users.TwoFactor
{
    public class SetupTwoFactorCommandHandler : IRequestHandler<SetupTwoFactorCommand, TwoFactorSetupResult>
    {
        private readonly IUserRepository _userRepository;
        private readonly ITwoFactorService _twoFactorService;

        public SetupTwoFactorCommandHandler(IUserRepository userRepository, ITwoFactorService twoFactorService)
        {
            _userRepository = userRepository;
            _twoFactorService = twoFactorService;
        }

        public async Task<TwoFactorSetupResult> Handle(SetupTwoFactorCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByIdAsync(request.UserId);
            if (user == null)
                throw new InvalidOperationException("User not found.");

            var secretKey = _twoFactorService.GenerateSecretKey();
            var qrCodeUri = _twoFactorService.GenerateQrCodeUri(user.Email, secretKey);

            user.SetupTwoFactor(secretKey);
            await _userRepository.UpdateAsync(user);

            return new TwoFactorSetupResult
            {
                SecretKey = secretKey,
                QrCodeUri = qrCodeUri
            };
        }
    }
}
