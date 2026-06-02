using DotLink.Application.Features.Users.ForgotPassword;
using DotLink.Application.Features.Users.LoginUser;
using DotLink.Application.Features.Users.RegisterUser;
using DotLink.Application.Features.Users.ResetPassword;
using DotLink.Application.Features.Users.TwoFactor;
using DotLink.Application.Services;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly IJwtService _jwtService;

        public AuthController(IMediator mediator, IJwtService jwtService)
        {
            _mediator = mediator;
            _jwtService = jwtService;
        }

        [HttpPost("register")]
        [ProducesResponseType(typeof(Guid), StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> Register([FromBody] RegisterUserCommand command, CancellationToken cancellationToken)
        {
            var userId = await _mediator.Send(command, cancellationToken);
            return CreatedAtAction("GetUserById", "User", new { id = userId }, new { UserId = userId });
        }

        [HttpPost("login")]
        [ProducesResponseType(typeof(object), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> Login([FromBody] LoginUserCommand command, CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(command, cancellationToken);
            
            if (result.RequiresTwoFactor)
            {
                return Ok(new { 
                    requiresTwoFactor = true, 
                    twoFactorToken = result.TwoFactorToken 
                });
            }
            
            return Ok(new { token = result.Token });
        }

        [HttpPost("login/2fa")]
        [ProducesResponseType(typeof(object), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> LoginWith2FA([FromBody] TwoFactorLoginRequest request, CancellationToken cancellationToken)
        {
            // Validate the temporary token
            var userId = _jwtService.ValidateTempToken(request.TwoFactorToken);
            if (string.IsNullOrEmpty(userId))
                return Unauthorized(new { message = "Invalid or expired session. Please login again." });

            // Create a command with the 2FA code
            var command = new LoginUserCommand("", "", request.Code);
            
            // We need to get the user directly here since we're in a 2FA flow
            var userRepository = HttpContext.RequestServices.GetRequiredService<DotLink.Application.Repositories.IUserRepository>();
            var twoFactorService = HttpContext.RequestServices.GetRequiredService<ITwoFactorService>();
            
            var user = await userRepository.GetByIdAsync(Guid.Parse(userId));
            if (user == null)
                return Unauthorized(new { message = "User not found." });

            if (!user.TwoFactorEnabled || string.IsNullOrEmpty(user.TwoFactorSecretKey))
                return BadRequest(new { message = "Two-factor authentication is not enabled." });

            if (!twoFactorService.ValidateCode(user.TwoFactorSecretKey, request.Code))
                return Unauthorized(new { message = "Invalid verification code." });

            var jwtService = HttpContext.RequestServices.GetRequiredService<IJwtService>();
            var token = jwtService.GenerateToken(user);

            return Ok(new { token });
        }

        [HttpPost("forgot-password")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordCommand command, CancellationToken cancellationToken)
        {
            await _mediator.Send(command, cancellationToken);
            return Ok(new { Message = "If account exists, a password reset link has been sent to the email." });
        }

        [HttpPost("reset-password")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordCommand command, CancellationToken cancellationToken)
        {
            await _mediator.Send(command, cancellationToken);
            return NoContent();
        }

        // Two-Factor Authentication Endpoints
        [Authorize]
        [HttpPost("2fa/setup")]
        [ProducesResponseType(typeof(object), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> SetupTwoFactor(CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var result = await _mediator.Send(new SetupTwoFactorCommand { UserId = userId }, cancellationToken);
            return Ok(new { 
                secretKey = result.SecretKey, 
                qrCodeUri = result.QrCodeUri 
            });
        }

        [Authorize]
        [HttpPost("2fa/enable")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> EnableTwoFactor([FromBody] EnableTwoFactorRequest request, CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            await _mediator.Send(new EnableTwoFactorCommand { UserId = userId, Code = request.Code }, cancellationToken);
            return NoContent();
        }

        [Authorize]
        [HttpPost("2fa/disable")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> DisableTwoFactor([FromBody] DisableTwoFactorRequest request, CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            await _mediator.Send(new DisableTwoFactorCommand { UserId = userId, Code = request.Code }, cancellationToken);
            return NoContent();
        }

        private bool TryGetUserId(out Guid userId)
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return Guid.TryParse(claim, out userId);
        }
    }

    public class TwoFactorLoginRequest
    {
        public string TwoFactorToken { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
    }

    public class EnableTwoFactorRequest
    {
        public string Code { get; set; } = string.Empty;
    }

    public class DisableTwoFactorRequest
    {
        public string Code { get; set; } = string.Empty;
    }
}