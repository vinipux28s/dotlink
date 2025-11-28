using DotLink.Application.Exceptions;
using DotLink.Application.Repositories;
using DotLink.Application.Security.Requirements;
using DotLink.Application.Services;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Logging;
using System.Security.Claims;

namespace DotLink.Application.Features.Comments.DeleteComment
{
    public class DeleteCommentCommandHandler : IRequestHandler<DeleteCommentCommand, Unit>
    {
        private readonly ICommentRepository _commentRepository;
        private readonly IUserRepository _userRepository;
        private readonly ILogger<DeleteCommentCommandHandler> _logger;
        private readonly IAuthorizationService _authService;
        private readonly ICurrentUserService _currentUserService;

        public DeleteCommentCommandHandler(
            ICommentRepository commentRepository,
            ILogger<DeleteCommentCommandHandler> logger,
            IUserRepository userRepository,
            IAuthorizationService authService,
            ICurrentUserService currentUserService)
        {
            _commentRepository = commentRepository;
            _logger = logger;
            _userRepository = userRepository;
            _authService = authService;
            _currentUserService = currentUserService;
        }
        public async Task<Unit> Handle(DeleteCommentCommand request, CancellationToken cancellationToken)
        {
            var comment = await _commentRepository.GetByIdAsync(request.CommentId);
            if (comment is null)
            {
                _logger.LogWarning("Attempt to delete non-existing comment {CommentId}", request.CommentId);
                throw new DotLinkNotFoundException("Comment", request.CommentId);
            }

            var userPrincipal = _currentUserService.User;

            if (userPrincipal == null || !userPrincipal.Identity.IsAuthenticated)
            {
                throw new DotLinkUnauthorizedAccessException("User is not authenticated.");
            }

            var authResult = await _authService.AuthorizeAsync(
                userPrincipal,
                comment,
                new ModifyResourceRequirement());

            if (!authResult.Succeeded)
            {
                var currentUserId = userPrincipal.FindFirst(ClaimTypes.NameIdentifier)?.Value;

                _logger.LogWarning("User ID: {UserId} failed authorization to delete comment: {CommentId}",
                    currentUserId, request.CommentId);

                throw new DotLinkUnauthorizedAccessException("You do not have permission to delete this comment.");
            }

            await _commentRepository.DeleteAsync(comment);

            _logger.LogInformation("Comment with ID: {CommentId} has been deleted.", request.CommentId);

            return Unit.Value;
        }
    }
}
