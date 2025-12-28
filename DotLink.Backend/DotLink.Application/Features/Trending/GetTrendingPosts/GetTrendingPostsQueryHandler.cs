using DotLink.Application.DTOs;
using DotLink.Application.Repositories;
using DotLink.Application.Services;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Trending.GetTrendingPosts
{
    public class GetTrendingPostsQueryHandler : IRequestHandler<GetTrendingPostsQuery, List<PostDTO>>
    {
        private readonly IPostRepository _postRepository;
        private readonly IDTOMapperService _dtoMapper;

        public GetTrendingPostsQueryHandler(IPostRepository postRepository, IDTOMapperService dtoMapper)
        {
            _postRepository = postRepository;
            _dtoMapper = dtoMapper;
        }

        public async Task<List<PostDTO>> Handle(GetTrendingPostsQuery request, CancellationToken cancellationToken)
        {
            // Logic: Get posts from last 7 days, order by engagement score
            // Score = Likes + (Comments * 2) + (Shares * 3)
            
            // Since repository might not have this specific complex query, we might need to extend it or fetch and sort.
            // For now, let's assume we fetch recent posts and sort in memory if the dataset is small, 
            // or better, add a method to IPostRepository.
            
            // Let's try to use the existing repository. If it returns IQueryable, we can compose.
            // But IPostRepository likely returns Task<IEnumerable> or similar.
            
            // Let's check IPostRepository.
            // For now, I'll implement a basic fetch.
            
            var posts = await _postRepository.GetRecentPostsAsync(0, 1000); // This is bad for scale, but okay for prototype.
            
            var trendingPosts = posts
                .Where(p => p.CreatedAt >= DateTime.UtcNow.AddDays(-7))
                .OrderByDescending(p => p.PostVotes.Count + (p.Comments.Count * 2) + (p.SharesCount * 3))
                .Take(request.Count)
                .Select(p => _dtoMapper.MapToPostDTO(p))
                .ToList();

            return trendingPosts;
        }
    }
}
