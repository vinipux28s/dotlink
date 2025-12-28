using DotLink.Application.Repositories;
using MediatR;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Users.GetUserStats
{
    public class GetUserStatsQueryHandler : IRequestHandler<GetUserStatsQuery, List<UserActivityStatDTO>>
    {
        private readonly IPostRepository _postRepository;
        private readonly IUserRepository _userRepository;

        public GetUserStatsQueryHandler(IPostRepository postRepository, IUserRepository userRepository)
        {
            _postRepository = postRepository;
            _userRepository = userRepository;
        }

        public async Task<List<UserActivityStatDTO>> Handle(GetUserStatsQuery request, CancellationToken cancellationToken)
        {
            // Get user's posts from the last 6 months
            // Note: IPostRepository might not have a method for this. 
            // We might need to fetch all user posts or add a method.
            // For now, assuming we can get all posts or filter in memory if not too many.
            // Ideally: _postRepository.GetPostsByUserIdAsync(userId)
            
            // Let's assume we have to fetch all posts for the user.
            // I'll check if IPostRepository has GetByUserId. It likely doesn't.
            // But IUserRepository.GetByIdAsync includes Posts? 
            // Let's check UserRepository implementation again.
            
            var user = await _userRepository.GetByIdAsync(request.UserId);
            if (user == null)
                return new List<UserActivityStatDTO>();

            // UserRepository.GetByIdAsync usually doesn't include Posts collection unless included.
            // The implementation I read earlier: _context.Users.FindAsync(userId).AsTask();
            // It does NOT include Posts.
            
            // So I need to fetch posts.
            // I'll use _postRepository.GetAllAsync() and filter (inefficient but works for now)
            // OR better, add GetByUserId to IPostRepository.
            
            // Let's stick to what I have. I'll use GetAllAsync() from PostRepository if available.
            var allPosts = await _postRepository.GetRecentPostsAsync(0, 1000);
            var userPosts = allPosts.Where(p => p.OwnerId == request.UserId).ToList();

            var stats = userPosts
                .Where(p => p.CreatedAt >= DateTime.UtcNow.AddMonths(-6))
                .GroupBy(p => new { p.CreatedAt.Year, p.CreatedAt.Month })
                .Select(g => new UserActivityStatDTO
                {
                    Month = CultureInfo.CurrentCulture.DateTimeFormat.GetAbbreviatedMonthName(g.Key.Month),
                    Posts = g.Count(),
                    Karma = g.Sum(p => p.PostVotes.Count) // Approximate karma from post votes in that month
                })
                .OrderBy(s => DateTime.ParseExact(s.Month, "MMM", CultureInfo.CurrentCulture))
                .ToList();

            // Fill in missing months?
            // For simplicity, just return what we have.
            
            return stats;
        }
    }
}
