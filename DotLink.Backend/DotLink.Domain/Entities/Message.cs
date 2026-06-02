using System;

namespace DotLink.Domain.Entities
{
    public class Message
    {
        public Guid Id { get; private set; }
        public Guid ConversationId { get; private set; }
        public Guid SenderId { get; private set; }
        public string Content { get; private set; } = string.Empty;
        public DateTime SentAt { get; private set; }
        public DateTime? ReadAt { get; private set; }
        public bool IsDeleted { get; private set; }
        
        public virtual Conversation Conversation { get; private set; } = null!;
        public virtual User Sender { get; private set; } = null!;

        private Message() { } // EF Core constructor

        public Message(Guid id, Guid conversationId, Guid senderId, string content)
        {
            Id = id;
            ConversationId = conversationId;
            SenderId = senderId;
            Content = content;
            SentAt = DateTime.UtcNow;
            IsDeleted = false;
        }

        public void MarkAsRead()
        {
            if (ReadAt == null)
            {
                ReadAt = DateTime.UtcNow;
            }
        }

        public void Delete()
        {
            IsDeleted = true;
            Content = "[Message deleted]";
        }
    }
}
