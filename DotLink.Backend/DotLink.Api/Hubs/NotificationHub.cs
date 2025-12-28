using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;

namespace DotLink.Api.Hubs
{
    [Authorize]
    public class NotificationHub : Hub
    {
        public override async Task OnConnectedAsync()
        {
            var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!string.IsNullOrEmpty(userId))
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, $"user-{userId}");
                // Also add to global activity feed
                await Groups.AddToGroupAsync(Context.ConnectionId, "live-activity");
            }
            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!string.IsNullOrEmpty(userId))
            {
                await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"user-{userId}");
                await Groups.RemoveFromGroupAsync(Context.ConnectionId, "live-activity");
            }
            await base.OnDisconnectedAsync(exception);
        }

        // Subscribe to specific community activities
        public async Task JoinCommunity(string communityName)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"community-{communityName}");
        }

        public async Task LeaveCommunity(string communityName)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"community-{communityName}");
        }
    }
}
