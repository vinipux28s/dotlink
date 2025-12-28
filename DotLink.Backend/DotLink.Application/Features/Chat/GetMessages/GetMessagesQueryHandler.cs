using DotLink.Application.DTOs;
using DotLink.Application.Exceptions;
using DotLink.Application.Repositories;
using MediatR;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Chat.GetMessages
{
    public class GetMessagesQueryHandler : IRequestHandler<GetMessagesQuery, List<MessageDTO>>
    {
        private readonly IConversationRepository _conversationRepository;
        private readonly IMessageRepository _messageRepository;

        public GetMessagesQueryHandler(
            IConversationRepository conversationRepository,
            IMessageRepository messageRepository)
        {
            _conversationRepository = conversationRepository;
            _messageRepository = messageRepository;
        }

        public async Task<List<MessageDTO>> Handle(GetMessagesQuery request, CancellationToken cancellationToken)
        {
            var conversation = await _conversationRepository.GetByIdAsync(request.ConversationId);
            
            if (conversation == null)
            {
                throw new DotLinkNotFoundException("Conversation", request.ConversationId);
            }

            if (!conversation.HasParticipant(request.UserId))
            {
                throw new DotLinkForbiddenException("You are not a participant in this conversation");
            }

            // Mark messages as read
            await _messageRepository.MarkConversationAsReadAsync(request.ConversationId, request.UserId);

            var messages = await _messageRepository.GetConversationMessagesAsync(
                request.ConversationId, request.Page, request.PageSize);

            return messages.Select(m => new MessageDTO
            {
                Id = m.Id,
                ConversationId = m.ConversationId,
                SenderId = m.SenderId,
                SenderUsername = m.Sender?.Username ?? "",
                SenderAvatar = m.Sender?.ProfilePictureKey,
                Content = m.Content,
                SentAt = m.SentAt,
                ReadAt = m.ReadAt,
                IsDeleted = m.IsDeleted,
                IsOwn = m.SenderId == request.UserId
            }).ToList();
        }
    }
}
