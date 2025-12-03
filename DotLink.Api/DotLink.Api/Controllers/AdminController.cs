using Microsoft.AspNetCore.Mvc;
using DotLink.Application.Features.Admin.BanUser;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using DotLink.Application.Features.Admin.UnbanUser;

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
    }
}
