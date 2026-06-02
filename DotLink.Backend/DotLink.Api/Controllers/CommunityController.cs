using DotLink.Application.Features.Communities.CreateCommunity;
using DotLink.Application.Features.Communities.GetCommunity;
using DotLink.Application.Features.Communities.JoinCommunity;
using DotLink.Application.Repositories;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace DotLink.Api.Controllers
{
    [ApiController]
    [Route("api/community")]
    public class CommunityController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly ICommunityRepository _communityRepository;
        private readonly ILogger<CommunityController> _logger;

        public CommunityController(
            IMediator mediator, 
            ICommunityRepository communityRepository,
            ILogger<CommunityController> logger)
        {
            _mediator = mediator;
            _communityRepository = communityRepository;
            _logger = logger;
        }

        /// <summary>
        /// Get community by name
        /// </summary>
        [HttpGet("{name}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> GetCommunity(string name, CancellationToken cancellationToken)
        {
            TryGetUserId(out var userId);
            
            var query = new GetCommunityQuery
            {
                CommunityName = name,
                UserId = userId != Guid.Empty ? userId : null
            };

            var community = await _mediator.Send(query, cancellationToken);
            return Ok(community);
        }

        /// <summary>
        /// Create a new community
        /// </summary>
        [Authorize]
        [HttpPost]
        [ProducesResponseType(typeof(Guid), StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public async Task<IActionResult> CreateCommunity([FromBody] CreateCommunityRequest request, CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var command = new CreateCommunityCommand
            {
                CreatorId = userId,
                Name = request.Name,
                DisplayName = request.DisplayName,
                Description = request.Description,
                IsPrivate = request.IsPrivate,
                IsNsfw = request.IsNsfw
            };

            var communityId = await _mediator.Send(command, cancellationToken);
            return CreatedAtAction(nameof(GetCommunity), new { name = request.Name }, new { Id = communityId });
        }

        /// <summary>
        /// Join a community
        /// </summary>
        [Authorize]
        [HttpPost("{communityId:guid}/join")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public async Task<IActionResult> JoinCommunity(Guid communityId, CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var command = new JoinCommunityCommand
            {
                UserId = userId,
                CommunityId = communityId
            };

            await _mediator.Send(command, cancellationToken);
            return Ok(new { message = "Successfully joined community" });
        }

        /// <summary>
        /// Leave a community
        /// </summary>
        [Authorize]
        [HttpPost("{communityId:guid}/leave")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> LeaveCommunity(Guid communityId, CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            await _communityRepository.RemoveMemberAsync(communityId, userId);
            return Ok(new { message = "Successfully left community" });
        }

        /// <summary>
        /// Search for communities
        /// </summary>
        [HttpGet("search")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public async Task<IActionResult> SearchCommunities([FromQuery] string q, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken cancellationToken = default)
        {
            var communities = await _communityRepository.SearchAsync(q ?? "", page, pageSize);
            
            var result = communities.Select(c => new
            {
                c.Id,
                c.Name,
                c.DisplayName,
                c.Description,
                c.IconUrl,
                MemberCount = c.Members.Count(m => !m.IsBanned),
                c.IsPrivate,
                c.IsNsfw
            });

            return Ok(result);
        }

        /// <summary>
        /// Get trending communities
        /// </summary>
        [HttpGet("trending")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public async Task<IActionResult> GetTrendingCommunities([FromQuery] int count = 10, CancellationToken cancellationToken = default)
        {
            var communities = await _communityRepository.GetTrendingAsync(count);
            
            var result = communities.Select(c => new
            {
                c.Id,
                c.Name,
                c.DisplayName,
                c.Description,
                c.IconUrl,
                MemberCount = c.Members.Count(m => !m.IsBanned),
                c.IsNsfw
            });

            return Ok(result);
        }

        /// <summary>
        /// Get communities the current user is a member of
        /// </summary>
        [Authorize]
        [HttpGet("my")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> GetMyCommunities(CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var communities = await _communityRepository.GetUserCommunitiesAsync(userId);
            
            var result = communities.Select(c => new
            {
                c.Id,
                c.Name,
                c.DisplayName,
                c.IconUrl,
                MemberCount = c.Members.Count(m => !m.IsBanned)
            });

            return Ok(result);
        }

        private bool TryGetUserId(out Guid userId)
        {
            userId = Guid.Empty;
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim)) return false;
            return Guid.TryParse(userIdClaim, out userId);
        }
    }

    public class CreateCommunityRequest
    {
        public string Name { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public bool IsPrivate { get; set; }
        public bool IsNsfw { get; set; }
    }
}
