using DotLink.Application.Services;
using Microsoft.AspNetCore.SignalR;

namespace DotLink.Api.Services
{
    public class LiveActivityService : ILiveActivityService
    {
        private readonly IHubContext<Hubs.NotificationHub> _hubContext;

        public LiveActivityService(IHubContext<Hubs.NotificationHub> hubContext)
        {
            _hubContext = hubContext;
        }

        public async Task BroadcastActivityAsync(LiveActivity activity)
        {
            await _hubContext.Clients.Group("live-activity").SendAsync("LiveActivity", activity);
        }

        public async Task BroadcastToCommunityAsync(string community, LiveActivity activity)
        {
            await _hubContext.Clients.Group($"community-{community}").SendAsync("LiveActivity", activity);
        }

        public async Task NotifyUserAsync(Guid userId, LiveActivity activity)
        {
            await _hubContext.Clients.Group($"user-{userId}").SendAsync("Notification", activity);
        }
    }
}
