using System;
using System.Collections.Generic;

namespace DotLink.Domain.Entities
{
    public class Conversation
    {
        public Guid Id { get; private set; }
        public Guid User1Id { get; private set; }
        public Guid User2Id { get; private set; }
        public DateTime CreatedAt { get; private set; }
        public DateTime? LastMessageAt { get; private set; }
        
        public virtual User User1 { get; private set; } = null!;
        public virtual User User2 { get; private set; } = null!;
        public virtual ICollection<Message> Messages { get; private set; } = new List<Message>();

        private Conversation() { } // EF Core constructor

        public Conversation(Guid id, Guid user1Id, Guid user2Id)
        {
            Id = id;
            User1Id = user1Id;
            User2Id = user2Id;
            CreatedAt = DateTime.UtcNow;
        }

        public void UpdateLastMessageTime()
        {
            LastMessageAt = DateTime.UtcNow;
        }

        public bool HasParticipant(Guid userId)
        {
            return User1Id == userId || User2Id == userId;
        }

        public Guid GetOtherParticipantId(Guid userId)
        {
            return User1Id == userId ? User2Id : User1Id;
        }
    }
}
