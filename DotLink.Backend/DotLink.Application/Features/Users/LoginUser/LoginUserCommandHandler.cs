using DotLink.Application.Exceptions;
using DotLink.Application.Repositories;
using DotLink.Application.Services;
using MediatR;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;

namespace DotLink.Application.Features.Users.LoginUser
{
    public class LoginUserCommandHandler : IRequestHandler<LoginUserCommand, LoginResult>
    {
        private readonly IUserRepository _userRepository;
        private readonly IJwtService _jwtService;
        private readonly ITwoFactorService _twoFactorService;
        private readonly ILogger<LoginUserCommandHandler> _logger;

        public LoginUserCommandHandler(
            IUserRepository userRepository, 
            IJwtService jwtService,
            ITwoFactorService twoFactorService,
            ILogger<LoginUserCommandHandler> logger)
        {
            _userRepository = userRepository;
            _jwtService = jwtService;
            _twoFactorService = twoFactorService;
            _logger = logger;
        }

        public async Task<LoginResult> Handle(LoginUserCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByEmailAsync(request.Term) ?? await _userRepository.GetByUsernameAsync(request.Term);

            if (user == null)
            {
                _logger.LogWarning("Failed login attempt for term {Term}", request.Term);
                throw new DotLinkUnauthorizedAccessException("Incorrect login or password");
            }

            bool isPasswordValid = user.VerifyPassword(request.Password);

            if (!isPasswordValid)
            {
                _logger.LogWarning("Invalid password for user {UserId}", user.Id);
                throw new DotLinkUnauthorizedAccessException("Incorrect login or password");
            }

            // Check if 2FA is enabled
            if (user.TwoFactorEnabled && !string.IsNullOrEmpty(user.TwoFactorSecretKey))
            {
                // If no 2FA code provided, indicate that 2FA is required
                if (string.IsNullOrEmpty(request.TwoFactorCode))
                {
                    // Generate a temporary token that expires quickly (for 2FA flow)
                    var tempToken = _jwtService.GenerateTempToken(user.Id.ToString());
                    return new LoginResult
                    {
                        RequiresTwoFactor = true,
                        TwoFactorToken = tempToken
                    };
                }

                // Validate the 2FA code
                if (!_twoFactorService.ValidateCode(user.TwoFactorSecretKey, request.TwoFactorCode))
                {
                    _logger.LogWarning("Invalid 2FA code for user {UserId}", user.Id);
                    throw new DotLinkUnauthorizedAccessException("Invalid verification code");
                }
            }

            string token = _jwtService.GenerateToken(user);

            _logger.LogInformation("User {UserId} logged in", user.Id);

            return new LoginResult
            {
                Token = token,
                RequiresTwoFactor = false
            };
        }
    }
}