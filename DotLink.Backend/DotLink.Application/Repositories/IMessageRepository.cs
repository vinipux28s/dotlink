using DotLink.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DotLink.Application.Repositories
{
    public interface IMessageRepository
    {
        Task<Message?> GetByIdAsync(Guid id);
        Task<IEnumerable<Message>> GetConversationMessagesAsync(Guid conversationId, int page = 1, int pageSize = 50);
        Task<int> GetUnreadCountAsync(Guid userId);
        Task<Message> AddAsync(Message message);
        Task UpdateAsync(Message message);
        Task MarkConversationAsReadAsync(Guid conversationId, Guid userId);
        Task DeleteAsync(Guid id);
    }
}
