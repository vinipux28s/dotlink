using DotLink.Application.Features.Chat.GetConversations;
using DotLink.Application.Features.Chat.GetMessages;
using DotLink.Application.Features.Chat.SendMessage;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace DotLink.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/chat")]
    public class ChatController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly ILogger<ChatController> _logger;

        public ChatController(IMediator mediator, ILogger<ChatController> logger)
        {
            _mediator = mediator;
            _logger = logger;
        }

        /// <summary>
        /// Get all conversations for the current user
        /// </summary>
        [HttpGet("conversations")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> GetConversations([FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken cancellationToken = default)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var query = new GetConversationsQuery
            {
                UserId = userId,
                Page = page,
                PageSize = pageSize
            };

            var conversations = await _mediator.Send(query, cancellationToken);
            return Ok(conversations);
        }

        /// <summary>
        /// Get messages for a specific conversation
        /// </summary>
        [HttpGet("conversations/{conversationId:guid}/messages")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> GetMessages(Guid conversationId, [FromQuery] int page = 1, [FromQuery] int pageSize = 50, CancellationToken cancellationToken = default)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var query = new GetMessagesQuery
            {
                UserId = userId,
                ConversationId = conversationId,
                Page = page,
                PageSize = pageSize
            };

            var messages = await _mediator.Send(query, cancellationToken);
            return Ok(messages);
        }

        /// <summary>
        /// Send a message to another user
        /// </summary>
        [HttpPost("send")]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> SendMessage([FromBody] SendMessageRequest request, CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            if (string.IsNullOrWhiteSpace(request.Content))
            {
                return BadRequest("Message content cannot be empty");
            }

            var command = new SendMessageCommand
            {
                SenderId = userId,
                RecipientId = request.RecipientId,
                Content = request.Content
            };

            var message = await _mediator.Send(command, cancellationToken);
            return CreatedAtAction(nameof(GetMessages), new { conversationId = message.ConversationId }, message);
        }

        /// <summary>
        /// Get unread message count
        /// </summary>
        [HttpGet("unread-count")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> GetUnreadCount(CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            // This would need a query, but for now return 0
            // In a real implementation, you'd create a GetUnreadCountQuery
            return Ok(new { count = 0 });
        }

        private bool TryGetUserId(out Guid userId)
        {
            userId = Guid.Empty;
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim)) return false;
            return Guid.TryParse(userIdClaim, out userId);
        }
    }

    public class SendMessageRequest
    {
        public Guid RecipientId { get; set; }
        public string Content { get; set; } = string.Empty;
    }
}
