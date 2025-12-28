using DotLink.Application.Features.Trending.GetTrendingPosts;
using DotLink.Application.Features.Trending.GetTrendingTags;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace DotLink.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TrendingController : ControllerBase
    {
        private readonly IMediator _mediator;

        public TrendingController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet("posts")]
        public async Task<IActionResult> GetTrendingPosts([FromQuery] int count = 10)
        {
            var result = await _mediator.Send(new GetTrendingPostsQuery { Count = count });
            return Ok(result);
        }

        [HttpGet("tags")]
        public async Task<IActionResult> GetTrendingTags([FromQuery] int count = 5)
        {
            var result = await _mediator.Send(new GetTrendingTagsQuery { Count = count });
            return Ok(result);
        }
    }
}
