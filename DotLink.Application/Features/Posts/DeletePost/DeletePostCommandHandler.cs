using DotLink.Application.Exceptions;
using DotLink.Application.Repositories;
using DotLink.Application.Security.Requirements;
using DotLink.Application.Services;
using DotLink.Domain.Entities;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Logging;
using System;
using System.Security.Claims;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Posts.DeletePost
{
    public class DeletePostCommandHandler : IRequestHandler<DeletePostCommand, Unit>
    {
        private readonly IPostRepository _postRepository;
        private readonly ILogger<DeletePostCommandHandler> _logger;
        private readonly IAuthorizationService _authService;
        private readonly ICurrentUserService _currentUserService;

        public DeletePostCommandHandler(
            IPostRepository postRepository,
            ILogger<DeletePostCommandHandler> logger,
            IAuthorizationService authService,
            ICurrentUserService currentUserService)
        {
            _postRepository = postRepository;
            _logger = logger;
            _authService = authService;
            _currentUserService = currentUserService;
        }

        public async Task<Unit> Handle(DeletePostCommand request, CancellationToken cancellationToken)
        {
            var post = await _postRepository.GetByIdAsync(request.PostId);

            if (post is null)
            {
                _logger.LogInformation("Delete requested for non-existing post {PostId}", request.PostId);
                return Unit.Value;
            }

            var userPrincipal = _currentUserService.User;

            if (userPrincipal == null || !userPrincipal.Identity.IsAuthenticated)
            {
                throw new DotLinkUnauthorizedAccessException("User is not authenticated.");
            }

            var authResult = await _authService.AuthorizeAsync(
                userPrincipal,
                post,
                new ModifyResourceRequirement());

            if (!authResult.Succeeded)
            {
                var currentUserId = userPrincipal.FindFirst(ClaimTypes.NameIdentifier)?.Value;

                _logger.LogWarning(
                    "User ID: {UserId} failed authorization to delete post: {PostId}",
                    currentUserId,
                    request.PostId);

                throw new DotLinkUnauthorizedAccessException("You do not have permission to delete this post.");
            }

            await _postRepository.DeleteAsync(post);

            _logger.LogInformation("Post {PostId} deleted by user {UserId}", request.PostId, request.UserId);

            return Unit.Value;
        }
    }
}