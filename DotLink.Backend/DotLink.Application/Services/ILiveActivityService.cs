namespace DotLink.Application.Services
{
    public interface ILiveActivityService
    {
        Task BroadcastActivityAsync(LiveActivity activity);
        Task BroadcastToCommunityAsync(string community, LiveActivity activity);
        Task NotifyUserAsync(Guid userId, LiveActivity activity);
    }

    public class LiveActivity
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string Type { get; set; } = string.Empty; // post, comment, like, follow, etc.
        public string User { get; set; } = string.Empty;
        public string? UserAvatar { get; set; }
        public string Action { get; set; } = string.Empty;
        public string? TargetId { get; set; }
        public string? TargetTitle { get; set; }
        public string? Community { get; set; }
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    }
}
