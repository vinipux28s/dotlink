using DotLink.Application.Features.Search;
using DotLink.Application.Features.Search.SearchPosts;
using DotLink.Application.Features.Search.SearchUsers;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace DotLink.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SearchController : ControllerBase
    {
        private readonly IMediator _mediator;

        public SearchController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet("posts")]
        public async Task<IActionResult> SearchPosts([FromQuery] string q)
        {
            var result = await _mediator.Send(new SearchPostsQuery { Query = q });
            return Ok(result);
        }

        [HttpGet("users")]
        public async Task<IActionResult> SearchUsers([FromQuery] string q)
        {
            var result = await _mediator.Send(new SearchUsersQuery { Query = q });
            return Ok(result);
        }

        [HttpGet]
        [ProducesResponseType(typeof(object), StatusCodes.Status200OK)]
        public async Task<IActionResult> Search([FromQuery] CompositeSearchQuery query, CancellationToken cancellationToken)
        {
            var results = await _mediator.Send(query, cancellationToken);
            return Ok(results);
        }
    }
}