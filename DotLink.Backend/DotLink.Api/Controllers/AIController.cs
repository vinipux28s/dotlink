using DotLink.Infrastructure.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DotLink.Api.Controllers
{
    [ApiController]
    [Route("api/ai")]
    public class AIController : ControllerBase
    {
        private readonly IAIService _aiService;

        public AIController(IAIService aiService)
        {
            _aiService = aiService;
        }

        /// <summary>
        /// Analyze post content and get AI suggestions
        /// </summary>
        [Authorize]
        [HttpPost("analyze")]
        [ProducesResponseType(typeof(AIAnalysisResult), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> AnalyzePost([FromBody] AnalyzePostRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Title) && string.IsNullOrWhiteSpace(request.Content))
            {
                return BadRequest(new { error = "Title or content is required" });
            }

            var result = await _aiService.AnalyzePostAsync(
                request.Title ?? "", 
                request.Content ?? ""
            );

            return Ok(result);
        }
    }

    public class AnalyzePostRequest
    {
        public string? Title { get; set; }
        public string? Content { get; set; }
    }
}
