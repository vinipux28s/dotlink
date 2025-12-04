using Microsoft.AspNetCore.Mvc;
using DotLink.Application.Features.Admin.BanUser;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using DotLink.Application.Features.Admin.UnbanUser;
using DotLink.Application.Features.Admin.SuspendUser;
using DotLink.Application.Features.Admin.LiftSuspension;


namespace DotLink.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly IMediator _mediator;
        public AdminController(IMediator mediator) {
            _mediator = mediator;
        }

        [Authorize(Roles = "ADMIN")]
        [HttpPost("user/ban")]
        public async Task<IActionResult> BanUser([FromBody] BanUserCommand banUserCommand)
        {
            await _mediator.Send(banUserCommand);   

            return Ok();
        }

        [Authorize(Roles = "ADMIN")]
        [HttpPost("user/unban")]
        public async Task<IActionResult> UnbanUser([FromBody] UnbanUserCommand unbanUserCommand)
        {
            await _mediator.Send(unbanUserCommand);

            return Ok();
        }

        [Authorize(Roles = "ADMIN")]
        [HttpPost("user/suspend")]
        public async Task<IActionResult> SuspendUser([FromBody] SuspendUserCommand command)
        {
            await _mediator.Send(command);
            return Ok();
        }

        [Authorize(Roles = "ADMIN")]
        [HttpPost("user/lift-suspension")]
        public async Task<IActionResult> LiftSuspension([FromBody] LiftSuspensionCommand command)
        {
            await _mediator.Send(command);
            return Ok();
        }
    }
}
