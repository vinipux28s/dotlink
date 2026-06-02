using DotLink.Application.DTOs;
using System;
using System.Threading.Tasks;

namespace DotLink.Application.Services
{
    public interface IChatService
    {
        Task SendMessageAsync(Guid senderId, string recipientId, MessageDTO message);
        Task NotifyMessageReadAsync(Guid conversationId, Guid userId);
        Task SendTypingIndicatorAsync(Guid conversationId, Guid userId, bool isTyping);
    }
}
