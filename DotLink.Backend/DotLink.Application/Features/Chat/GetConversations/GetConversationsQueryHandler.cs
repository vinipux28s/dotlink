using DotLink.Application.DTOs;
using DotLink.Application.Repositories;
using MediatR;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Chat.GetConversations
{
    public class GetConversationsQueryHandler : IRequestHandler<GetConversationsQuery, List<ConversationDTO>>
    {
        private readonly IConversationRepository _conversationRepository;
        private readonly IMessageRepository _messageRepository;

        public GetConversationsQueryHandler(
            IConversationRepository conversationRepository,
            IMessageRepository messageRepository)
        {
            _conversationRepository = conversationRepository;
            _messageRepository = messageRepository;
        }

        public async Task<List<ConversationDTO>> Handle(GetConversationsQuery request, CancellationToken cancellationToken)
        {
            var conversations = await _conversationRepository.GetUserConversationsAsync(
                request.UserId, request.Page, request.PageSize);

            var result = new List<ConversationDTO>();

            foreach (var conv in conversations)
            {
                var otherUser = conv.User1Id == request.UserId ? conv.User2 : conv.User1;
                var lastMessage = conv.Messages.FirstOrDefault();

                var dto = new ConversationDTO
                {
                    Id = conv.Id,
                    OtherParticipant = new UserDTOPartial
                    {
                        Id = otherUser.Id,
                        Username = otherUser.Username,
                        ProfilePictureKey = otherUser.ProfilePictureKey,
                        IsVerified = otherUser.IsVerified
                    },
                    LastMessage = lastMessage != null ? new MessageDTO
                    {
                        Id = lastMessage.Id,
                        ConversationId = conv.Id,
                        SenderId = lastMessage.SenderId,
                        SenderUsername = lastMessage.Sender?.Username ?? "",
                        Content = lastMessage.Content,
                        SentAt = lastMessage.SentAt,
                        ReadAt = lastMessage.ReadAt,
                        IsDeleted = lastMessage.IsDeleted,
                        IsOwn = lastMessage.SenderId == request.UserId
                    } : null,
                    CreatedAt = conv.CreatedAt,
                    LastMessageAt = conv.LastMessageAt
                };

                result.Add(dto);
            }

            return result;
        }
    }
}
