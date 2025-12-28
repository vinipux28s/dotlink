using MediatR;

namespace DotLink.Application.Features.Users.TwoFactor
{
    public class EnableTwoFactorCommand : IRequest<Unit>
    {
        public Guid UserId { get; set; }
        public string Code { get; set; } = string.Empty;
    }
}
