namespace DotLink.Application.Services
{
    public interface IKarmaService
    {
        /// <summary>
        /// Calculate karma change when a post receives an upvote.
        /// </summary>
        int CalculateUpvoteKarma();

        /// <summary>
        /// Calculate karma change when a post receives a downvote.
        /// </summary>
        int CalculateDownvoteKarma();

        /// <summary>
        /// Calculate karma change when a comment receives an upvote.
        /// </summary>
        int CalculateCommentUpvoteKarma();

        /// <summary>
        /// Calculate karma when a user's post gets a new comment.
        /// </summary>
        int CalculateEngagementKarma();

        /// <summary>
        /// Recalculate total karma for a user based on all their posts and comments.
        /// </summary>
        Task<int> RecalculateTotalKarmaAsync(Guid userId);
    }
}
