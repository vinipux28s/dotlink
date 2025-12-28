using DotLink.Application.Exceptions;
using DotLink.Application.Repositories;
using DotLink.Application.Security.Requirements;
using DotLink.Application.Services;
using DotLink.Domain.Entities;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Posts.UpdatePost
{
    public class UpdatePostCommandHandler : IRequestHandler<UpdatePostCommand, Unit>
    {
        private readonly IPostRepository _postRepository;
        private readonly IAuthorizationService _authService;
        private readonly ICurrentUserService _currentUserService;

        public UpdatePostCommandHandler(
            IPostRepository postRepository,
            IAuthorizationService authorizationService,
            ICurrentUserService currentUserService)
        {
            _postRepository = postRepository;
            _authService = authorizationService;
            _currentUserService = currentUserService;
        }

        public async Task<Unit> Handle(UpdatePostCommand request, CancellationToken cancellationToken)
        {
            var post = await _postRepository.GetByIdAsync(request.PostId);

            if (post is null)
            {
                throw new DotLinkNotFoundException("Post", request.PostId);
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
                throw new DotLinkUnauthorizedAccessException("You do not have permission to update this post.");
            }

            post.UpdateTitle(request.Title);
            post.UpdateContent(request.Content);

            await _postRepository.UpdateAsync(post);

            return Unit.Value;
        }
    }
}
