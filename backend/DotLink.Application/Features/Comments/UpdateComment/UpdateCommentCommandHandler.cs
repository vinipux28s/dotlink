using DotLink.Application.Exceptions;
using DotLink.Application.Repositories;
using DotLink.Application.Security.Requirements;
using DotLink.Application.Services;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Comments.UpdateComment
{
    public class UpdateCommentCommandHandler : IRequestHandler<UpdateCommentCommand, Unit>
    {
        private readonly ICommentRepository _commentRepository;
        private readonly ILogger<UpdateCommentCommandHandler> _logger;
        private readonly IAuthorizationService _authService;
        private readonly ICurrentUserService _currentUserService;

        public UpdateCommentCommandHandler(
            ICommentRepository commentRepository,
            ILogger<UpdateCommentCommandHandler> logger,
            IAuthorizationService authorizationHandler,
            ICurrentUserService currentUserService)
        {
            _commentRepository = commentRepository;
            _logger = logger;
            _authService = authorizationHandler;
            _currentUserService = currentUserService;
        }

        public async Task<Unit> Handle(UpdateCommentCommand request, CancellationToken cancellationToken)
        {
            var comment = await _commentRepository.GetByIdAsync(request.CommentId);
            if (comment is null)
            {
                _logger.LogWarning("Attempt to update non-existing comment {CommentId}", request.CommentId);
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
                _logger.LogWarning("User {UserId} is not authorized to update comment {CommentId}", _currentUserService.UserId, request.CommentId);
                throw new DotLinkUnauthorizedAccessException("User is not authorized to update this comment.");
            }

            comment.UpdateContent(request.Content);
            await _commentRepository.UpdateAsync(comment);

            _logger.LogInformation("Comment {CommentId} updated", request.CommentId);
            return Unit.Value;
        }

    }
}
