using DotLink.Application.Repositories;
using DotLink.Application.Services;

namespace DotLink.Infrastructure.Services
{
    public class KarmaService : IKarmaService
    {
        private readonly IPostRepository _postRepository;
        private readonly IUserRepository _userRepository;
        private readonly ICommentRepository _commentRepository;

        // Karma values - can be adjusted
        private const int UpvoteKarma = 10;
        private const int DownvoteKarma = -2;
        private const int CommentUpvoteKarma = 5;
        private const int EngagementKarma = 2;

        public KarmaService(
            IPostRepository postRepository, 
            IUserRepository userRepository,
            ICommentRepository commentRepository)
        {
            _postRepository = postRepository;
            _userRepository = userRepository;
            _commentRepository = commentRepository;
        }

        public int CalculateUpvoteKarma() => UpvoteKarma;

        public int CalculateDownvoteKarma() => DownvoteKarma;

        public int CalculateCommentUpvoteKarma() => CommentUpvoteKarma;

        public int CalculateEngagementKarma() => EngagementKarma;

        public async Task<int> RecalculateTotalKarmaAsync(Guid userId)
        {
            // Get all posts by user with their votes
            var posts = await _postRepository.GetRecentPostsAsync(0, 10000);
            var userPosts = posts.Where(p => p.OwnerId == userId);

            int totalKarma = 0;

            foreach (var post in userPosts)
            {
                // Calculate post karma
                var upvotes = post.PostVotes?.Count(v => v.IsUpvote) ?? 0;
                var downvotes = post.PostVotes?.Count(v => !v.IsUpvote) ?? 0;
                
                totalKarma += upvotes * UpvoteKarma;
                totalKarma += downvotes * DownvoteKarma;
                
                // Bonus for comments received
                var commentCount = post.Comments?.Count ?? 0;
                totalKarma += commentCount * EngagementKarma;
            }

            // Ensure karma doesn't go negative
            return Math.Max(0, totalKarma);
        }
    }
}
