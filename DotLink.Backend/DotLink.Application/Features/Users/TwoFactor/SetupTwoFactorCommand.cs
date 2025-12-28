using MediatR;

namespace DotLink.Application.Features.Users.TwoFactor
{
    public class SetupTwoFactorCommand : IRequest<TwoFactorSetupResult>
    {
        public Guid UserId { get; set; }
    }

    public class TwoFactorSetupResult
    {
        public string SecretKey { get; set; } = string.Empty;
        public string QrCodeUri { get; set; } = string.Empty;
    }
}
