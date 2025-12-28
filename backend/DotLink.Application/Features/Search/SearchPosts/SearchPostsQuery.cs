using DotLink.Application.DTOs;
using MediatR;
using System.Collections.Generic;

namespace DotLink.Application.Features.Search.SearchPosts
{
    public class SearchPostsQuery : IRequest<List<PostDTO>>
    {
        public string Query { get; set; }
    }
}
