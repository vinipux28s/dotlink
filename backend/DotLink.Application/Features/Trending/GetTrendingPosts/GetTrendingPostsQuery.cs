using DotLink.Application.DTOs;
using MediatR;
using System.Collections.Generic;

namespace DotLink.Application.Features.Trending.GetTrendingPosts
{
    public class GetTrendingPostsQuery : IRequest<List<PostDTO>>
    {
        public int Count { get; set; } = 10;
    }
}
