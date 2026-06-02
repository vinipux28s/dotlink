using DotLink.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DotLink.Application.Repositories
{
    public interface IConversationRepository
    {
        Task<Conversation?> GetByIdAsync(Guid id);
        Task<Conversation?> GetConversationBetweenUsersAsync(Guid user1Id, Guid user2Id);
        Task<IEnumerable<Conversation>> GetUserConversationsAsync(Guid userId, int page = 1, int pageSize = 20);
        Task<Conversation> AddAsync(Conversation conversation);
        Task UpdateAsync(Conversation conversation);
        Task DeleteAsync(Guid id);
    }
}
