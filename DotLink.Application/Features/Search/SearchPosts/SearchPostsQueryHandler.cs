using DotLink.Application.DTOs;
using DotLink.Application.Repositories;
using DotLink.Application.Services;
using MediatR;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Search.SearchPosts
{
    public class SearchPostsQueryHandler : IRequestHandler<SearchPostsQuery, List<PostDTO>>
    {
        private readonly IPostRepository _postRepository;
        private readonly IDTOMapperService _dtoMapper;

        public SearchPostsQueryHandler(IPostRepository postRepository, IDTOMapperService dtoMapper)
        {
            _postRepository = postRepository;
            _dtoMapper = dtoMapper;
        }

        public async Task<List<PostDTO>> Handle(SearchPostsQuery request, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Query))
                return new List<PostDTO>();

            var posts = await _postRepository.SearchPostsAsync(request.Query.ToLower());
            return posts.Select(p => _dtoMapper.MapToPostDTO(p)).ToList();
        }
    }
}
