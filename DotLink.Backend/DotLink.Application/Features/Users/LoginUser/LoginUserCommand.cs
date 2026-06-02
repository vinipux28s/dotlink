using MediatR;
using System;

namespace DotLink.Application.Features.Users.LoginUser
{
    public class LoginUserCommand : IRequest<LoginResult>
    {
        public string Term { get; set; }
        public string Password { get; set; }
        public string? TwoFactorCode { get; set; }

        public LoginUserCommand(string term, string password, string? twoFactorCode = null)
        {
            Term = term;
            Password = password;
            TwoFactorCode = twoFactorCode;
        }
    }

    public class LoginResult
    {
        public string? Token { get; set; }
        public bool RequiresTwoFactor { get; set; }
        public string? TwoFactorToken { get; set; } // Temporary token for 2FA verification
    }
}