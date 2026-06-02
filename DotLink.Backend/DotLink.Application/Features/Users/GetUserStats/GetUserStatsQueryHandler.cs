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
        private readonly ICommentRepository _commentRepository;

        public GetUserStatsQueryHandler(
            IPostRepository postRepository, 
            IUserRepository userRepository,
            ICommentRepository commentRepository)
        {
            _postRepository = postRepository;
            _userRepository = userRepository;
            _commentRepository = commentRepository;
        }

        public async Task<List<UserActivityStatDTO>> Handle(GetUserStatsQuery request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByIdAsync(request.UserId);
            if (user == null)
                return new List<UserActivityStatDTO>();

            // Get user's posts from the last 6 months
            var sixMonthsAgo = DateTime.UtcNow.AddMonths(-6);
            var allPosts = await _postRepository.GetRecentPostsAsync(0, 5000);
            var userPosts = allPosts.Where(p => p.OwnerId == request.UserId && p.CreatedAt >= sixMonthsAgo).ToList();

            // Get user's comments from the last 6 months
            var allComments = await _commentRepository.GetByUserIdAsync(request.UserId);
            var userComments = allComments.Where(c => c.CreatedAt >= sixMonthsAgo).ToList();

            // Generate stats for the last 6 months
            var stats = new List<UserActivityStatDTO>();
            var currentDate = DateTime.UtcNow;

            for (int i = 5; i >= 0; i--)
            {
                var monthDate = currentDate.AddMonths(-i);
                var year = monthDate.Year;
                var month = monthDate.Month;

                var monthPosts = userPosts.Where(p => p.CreatedAt.Year == year && p.CreatedAt.Month == month).ToList();
                var monthComments = userComments.Where(c => c.CreatedAt.Year == year && c.CreatedAt.Month == month).ToList();

                // Calculate karma for this month (upvotes received on posts)
                var monthKarma = monthPosts.Sum(p => 
                    (p.PostVotes?.Count(v => v.IsUpvote) ?? 0) * 10 - 
                    (p.PostVotes?.Count(v => !v.IsUpvote) ?? 0) * 2
                );

                stats.Add(new UserActivityStatDTO
                {
                    Month = CultureInfo.CurrentCulture.DateTimeFormat.GetAbbreviatedMonthName(month),
                    Posts = monthPosts.Count,
                    Comments = monthComments.Count,
                    Karma = monthKarma,
                    Engagement = monthPosts.Sum(p => (p.PostVotes?.Count ?? 0) + (p.Comments?.Count ?? 0))
                });
            }
            
            return stats;
        }
    }

    public class UserActivityStatDTO
    {
        public string Month { get; set; } = string.Empty;
        public int Posts { get; set; }
        public int Comments { get; set; }
        public int Karma { get; set; }
        public int Engagement { get; set; }
    }
}
