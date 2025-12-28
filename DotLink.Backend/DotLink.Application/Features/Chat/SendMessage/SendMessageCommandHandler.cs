using DotLink.Application.DTOs;
using DotLink.Application.Exceptions;
using DotLink.Application.Repositories;
using DotLink.Application.Services;
using DotLink.Domain.Entities;
using MediatR;
using Microsoft.Extensions.Logging;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Chat.SendMessage
{
    public class SendMessageCommandHandler : IRequestHandler<SendMessageCommand, MessageDTO>
    {
        private readonly IConversationRepository _conversationRepository;
        private readonly IMessageRepository _messageRepository;
        private readonly IUserRepository _userRepository;
        private readonly IChatService _chatService;
        private readonly ILiveActivityService _liveActivityService;
        private readonly ILogger<SendMessageCommandHandler> _logger;

        public SendMessageCommandHandler(
            IConversationRepository conversationRepository,
            IMessageRepository messageRepository,
            IUserRepository userRepository,
            IChatService chatService,
            ILiveActivityService liveActivityService,
            ILogger<SendMessageCommandHandler> logger)
        {
            _conversationRepository = conversationRepository;
            _messageRepository = messageRepository;
            _userRepository = userRepository;
            _chatService = chatService;
            _liveActivityService = liveActivityService;
            _logger = logger;
        }

        public async Task<MessageDTO> Handle(SendMessageCommand request, CancellationToken cancellationToken)
        {
            var sender = await _userRepository.GetByIdAsync(request.SenderId);
            if (sender == null)
            {
                throw new DotLinkNotFoundException("User", request.SenderId);
            }

            var recipient = await _userRepository.GetByIdAsync(request.RecipientId);
            if (recipient == null)
            {
                throw new DotLinkNotFoundException("User", request.RecipientId);
            }

            // Get or create conversation
            var conversation = await _conversationRepository.GetConversationBetweenUsersAsync(request.SenderId, request.RecipientId);
            
            if (conversation == null)
            {
                conversation = new Conversation(Guid.NewGuid(), request.SenderId, request.RecipientId);
                await _conversationRepository.AddAsync(conversation);
            }

            // Create message
            var message = new Message(
                Guid.NewGuid(),
                conversation.Id,
                request.SenderId,
                request.Content
            );

            await _messageRepository.AddAsync(message);

            // Update conversation last message time
            conversation.UpdateLastMessageTime();
            await _conversationRepository.UpdateAsync(conversation);

            var messageDto = new MessageDTO
            {
                Id = message.Id,
                ConversationId = conversation.Id,
                SenderId = request.SenderId,
                SenderUsername = sender.Username,
                SenderAvatar = sender.ProfilePictureKey,
                Content = request.Content,
                SentAt = message.SentAt,
                IsDeleted = false,
                IsOwn = true
            };

            // Send via SignalR
            await _chatService.SendMessageAsync(request.SenderId, request.RecipientId.ToString(), messageDto);

            // Broadcast live activity
            var activity = new LiveActivity
            {
                Type = "message",
                User = sender.Username,
                UserAvatar = sender.ProfilePictureKey,
                Action = "sent a message",
                TargetId = request.RecipientId.ToString()
            };
            await _liveActivityService.NotifyUserAsync(request.RecipientId.ToString(), activity);

            _logger.LogInformation("Message sent from {SenderId} to {RecipientId}", request.SenderId, request.RecipientId);

            return messageDto;
        }
    }
}
