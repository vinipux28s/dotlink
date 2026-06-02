using DotLink.Application.DTOs;
using MediatR;
using System;

namespace DotLink.Application.Features.Chat.SendMessage
{
    public class SendMessageCommand : IRequest<MessageDTO>
    {
        public Guid SenderId { get; set; }
        public Guid RecipientId { get; set; }
        public string Content { get; set; } = string.Empty;
    }
}
