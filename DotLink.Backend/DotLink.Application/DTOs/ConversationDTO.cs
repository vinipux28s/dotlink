using System;

namespace DotLink.Application.DTOs
{
    public class ConversationDTO
    {
        public Guid Id { get; set; }
        public UserDTOPartial OtherParticipant { get; set; } = null!;
        public MessageDTO? LastMessage { get; set; }
        public int UnreadCount { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? LastMessageAt { get; set; }
    }
}
