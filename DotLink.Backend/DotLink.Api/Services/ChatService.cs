using DotLink.Api.Hubs;
using DotLink.Application.DTOs;
using DotLink.Application.Services;
using Microsoft.AspNetCore.SignalR;
using System;
using System.Threading.Tasks;

namespace DotLink.Api.Services
{
    public class ChatService : IChatService
    {
        private readonly IHubContext<ChatHub> _chatHub;

        public ChatService(IHubContext<ChatHub> chatHub)
        {
            _chatHub = chatHub;
        }

        public async Task SendMessageAsync(Guid senderId, string recipientId, MessageDTO message)
        {
            // Send to recipient's personal chat group
            await _chatHub.Clients.Group($"chat-{recipientId}")
                .SendAsync("ReceiveMessage", message);

            // Also send to conversation group for real-time sync
            await _chatHub.Clients.Group($"conversation-{message.ConversationId}")
                .SendAsync("ReceiveMessage", message);
        }

        public async Task NotifyMessageReadAsync(Guid conversationId, Guid userId)
        {
            await _chatHub.Clients.Group($"conversation-{conversationId}")
                .SendAsync("MessagesRead", conversationId.ToString(), userId.ToString());
        }

        public async Task SendTypingIndicatorAsync(Guid conversationId, Guid userId, bool isTyping)
        {
            await _chatHub.Clients.Group($"conversation-{conversationId}")
                .SendAsync("UserTyping", conversationId.ToString(), userId.ToString(), isTyping);
        }
    }
}
