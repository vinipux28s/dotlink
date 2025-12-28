using DotLink.Domain.Entities;
using DotLink.Infrastructure.Data;
using DotLink.Application.Repositories;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace DotLink.Infrastructure.Repositories
{
    public class MessageRepository : IMessageRepository
    {
        private readonly DotLinkDbContext _context;

        public MessageRepository(DotLinkDbContext context)
        {
            _context = context;
        }

        public async Task<Message?> GetByIdAsync(Guid id)
        {
            return await _context.Messages
                .Include(m => m.Sender)
                .FirstOrDefaultAsync(m => m.Id == id);
        }

        public async Task<IEnumerable<Message>> GetConversationMessagesAsync(Guid conversationId, int page = 1, int pageSize = 50)
        {
            return await _context.Messages
                .Include(m => m.Sender)
                .Where(m => m.ConversationId == conversationId)
                .OrderByDescending(m => m.SentAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .OrderBy(m => m.SentAt) // Re-order chronologically after pagination
                .ToListAsync();
        }

        public async Task<int> GetUnreadCountAsync(Guid userId)
        {
            return await _context.Messages
                .Include(m => m.Conversation)
                .Where(m => m.ReadAt == null && 
                           m.SenderId != userId && 
                           (m.Conversation.User1Id == userId || m.Conversation.User2Id == userId))
                .CountAsync();
        }

        public async Task<Message> AddAsync(Message message)
        {
            _context.Messages.Add(message);
            await _context.SaveChangesAsync();
            return message;
        }

        public async Task UpdateAsync(Message message)
        {
            _context.Messages.Update(message);
            await _context.SaveChangesAsync();
        }

        public async Task MarkConversationAsReadAsync(Guid conversationId, Guid userId)
        {
            var unreadMessages = await _context.Messages
                .Where(m => m.ConversationId == conversationId && 
                           m.SenderId != userId && 
                           m.ReadAt == null)
                .ToListAsync();

            foreach (var message in unreadMessages)
            {
                message.MarkAsRead();
            }

            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Guid id)
        {
            var message = await _context.Messages.FindAsync(id);
            if (message != null)
            {
                message.Delete();
                await _context.SaveChangesAsync();
            }
        }
    }
}
