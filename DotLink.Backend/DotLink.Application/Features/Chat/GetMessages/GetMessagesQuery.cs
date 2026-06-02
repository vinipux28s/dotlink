using DotLink.Application.DTOs;
using MediatR;
using System;
using System.Collections.Generic;

namespace DotLink.Application.Features.Chat.GetMessages
{
    public class GetMessagesQuery : IRequest<List<MessageDTO>>
    {
        public Guid UserId { get; set; }
        public Guid ConversationId { get; set; }
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 50;
    }
}
