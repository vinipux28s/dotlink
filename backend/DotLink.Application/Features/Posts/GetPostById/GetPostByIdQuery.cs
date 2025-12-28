using DotLink.Application.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using MediatR;
using DotLink.Domain.Entities;

using DotLink.Application.Caching;

namespace DotLink.Application.Features.Posts.GetPostById
{
    public class GetPostByIdQuery : IRequest<PostDTO>, ICacheable
    {
        public Guid PostId { get; set; }

        public string CacheKey => $"post-{PostId}";
        public TimeSpan? Expiration => TimeSpan.FromMinutes(10);
    }
}
