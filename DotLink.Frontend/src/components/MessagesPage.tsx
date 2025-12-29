import React, { useState, useEffect, useRef } from 'react';
import { GlassCard } from './GlassCard';
import { api } from '../services/api';
import { signalRService, ChatMessage } from '../services/signalR';
import {
  ArrowLeft,
  Send,
  Search,
  MoreVertical,
  Phone,
  Video,
  Image as ImageIcon,
  Smile,
  Check,
  CheckCheck
} from 'lucide-react';

interface Conversation {
  id: string;
  otherParticipant: {
    id: string;
    username: string;
    profilePictureKey?: string;
    isVerified: boolean;
  };
  lastMessage?: {
    content: string;
    sentAt: string;
    isOwn: boolean;
  };
  unreadCount: number;
  lastMessageAt: string;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderUsername: string;
  senderAvatar?: string;
  content: string;
  sentAt: Date;
  readAt?: Date;
  isOwn: boolean;
}

interface MessagesPageProps {
  onBack: () => void;
  initialRecipientId?: string;
}

export const MessagesPage: React.FC<MessagesPageProps> = ({ onBack, initialRecipientId }) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch conversations
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true);
        const data = await api.chat.getConversations();
        setConversations(data.items || data || []);
      } catch (error) {
        console.error('Failed to fetch conversations:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, []);

  // Setup SignalR for real-time messages
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const setupSignalR = async () => {
      try {
        await signalRService.start(token);

        const unsubscribeMessage = signalRService.onMessage((message: ChatMessage) => {
          // Add message to current conversation if it matches
          if (selectedConversation && message.conversationId === selectedConversation.id) {
            setMessages((prev: Message[]) => [...prev, {
              ...message,
              sentAt: new Date(message.sentAt),
              readAt: message.readAt ? new Date(message.readAt) : undefined
            }]);
          }

          // Update conversation list
          setConversations((prev: Conversation[]) => prev.map((conv: Conversation) => {
            if (conv.id === message.conversationId) {
              return {
                ...conv,
                lastMessage: {
                  content: message.content,
                  sentAt: message.sentAt.toISOString(),
                  isOwn: message.isOwn
                },
                unreadCount: message.isOwn ? conv.unreadCount : conv.unreadCount + 1
              };
            }
            return conv;
          }));
        });

        const unsubscribeTyping = signalRService.onTyping(({ conversationId, username }) => {
          if (selectedConversation?.id === conversationId) {
            setTypingUser(username);
            if (typingTimeoutRef.current) {
              clearTimeout(typingTimeoutRef.current);
            }
            typingTimeoutRef.current = setTimeout(() => setTypingUser(null), 3000);
          }
        });

        return () => {
          unsubscribeMessage();
          unsubscribeTyping();
        };
      } catch (err) {
        console.error('SignalR setup failed:', err);
      }
    };

    setupSignalR();
  }, [selectedConversation]);

  // Fetch messages when conversation is selected
  useEffect(() => {
    if (!selectedConversation) return;

    const fetchMessages = async () => {
      try {
        setLoadingMessages(true);
        const data = await api.chat.getMessages(selectedConversation.id);
        setMessages((data.items || data || []).map((m: any) => ({
          ...m,
          sentAt: new Date(m.sentAt),
          readAt: m.readAt ? new Date(m.readAt) : undefined
        })));
        
        // Join conversation for real-time updates
        await signalRService.joinConversation(selectedConversation.id);
      } catch (error) {
        console.error('Failed to fetch messages:', error);
      } finally {
        setLoadingMessages(false);
      }
    };
    fetchMessages();

    return () => {
      signalRService.leaveConversation(selectedConversation.id);
    };
  }, [selectedConversation]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const recipientId = selectedConversation.otherParticipant.id;
      await api.chat.sendMessage(recipientId, newMessage.trim());
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleTyping = () => {
    if (selectedConversation) {
      signalRService.sendTypingIndicator(selectedConversation.id);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return formatTime(date);
    if (days === 1) return 'Yesterday';
    if (days < 7) return date.toLocaleDateString([], { weekday: 'short' });
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const filteredConversations = conversations.filter((conv: Conversation) =>
    conv.otherParticipant.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-midnight-black flex flex-col">
      {/* Header */}
      <div className="bg-midnight-black/95 backdrop-blur-md border-b border-white/10 p-4">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-off-white/60 hover:text-off-white"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold text-off-white">Messages</h1>
        </div>
      </div>

      <div className="flex-1 flex max-w-6xl mx-auto w-full">
        {/* Conversations List */}
        <div className={`w-full md:w-96 border-r border-white/10 flex flex-col ${selectedConversation ? 'hidden md:flex' : 'flex'}`}>
          {/* Search */}
          <div className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-off-white/40" size={18} />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-off-white placeholder:text-off-white/40 focus:outline-none focus:border-primary/50"
              />
            </div>
          </div>

          {/* Conversation List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center text-off-white/60">Loading...</div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-4 text-center text-off-white/60">
                {searchQuery ? 'No conversations found' : 'No messages yet'}
              </div>
            ) : (
              filteredConversations.map((conv: Conversation) => (
                <div
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv)}
                  className={`flex items-center gap-3 p-4 cursor-pointer transition-colors hover:bg-white/5 ${
                    selectedConversation?.id === conv.id ? 'bg-white/10' : ''
                  }`}
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-2xl">
                      {conv.otherParticipant.profilePictureKey || '👤'}
                    </div>
                    {conv.unreadCount > 0 && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center text-xs text-white">
                        {conv.unreadCount}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-off-white truncate">
                        {conv.otherParticipant.username}
                        {conv.otherParticipant.isVerified && (
                          <span className="ml-1 text-primary">✓</span>
                        )}
                      </span>
                      <span className="text-xs text-off-white/40">
                        {conv.lastMessageAt && formatDate(conv.lastMessageAt)}
                      </span>
                    </div>
                    {conv.lastMessage && (
                      <p className="text-sm text-off-white/60 truncate">
                        {conv.lastMessage.isOwn && 'You: '}
                        {conv.lastMessage.content}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`flex-1 flex flex-col ${!selectedConversation ? 'hidden md:flex' : 'flex'}`}>
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedConversation(null)}
                    className="md:hidden p-2 hover:bg-white/10 rounded-lg transition-colors text-off-white/60"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-xl">
                    {selectedConversation.otherParticipant.profilePictureKey || '👤'}
                  </div>
                  <div>
                    <h3 className="font-semibold text-off-white">
                      {selectedConversation.otherParticipant.username}
                    </h3>
                    {typingUser && (
                      <p className="text-xs text-primary animate-pulse">typing...</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-off-white/60">
                    <Phone size={20} />
                  </button>
                  <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-off-white/60">
                    <Video size={20} />
                  </button>
                  <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-off-white/60">
                    <MoreVertical size={20} />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loadingMessages ? (
                  <div className="text-center text-off-white/60">Loading messages...</div>
                ) : messages.length === 0 ? (
                  <div className="text-center text-off-white/60 py-8">
                    No messages yet. Start the conversation!
                  </div>
                ) : (
                  messages.map(message => (
                    <div
                      key={message.id}
                      className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                          message.isOwn
                            ? 'bg-primary text-white rounded-br-md'
                            : 'bg-white/10 text-off-white rounded-bl-md'
                        }`}
                      >
                        <p>{message.content}</p>
                        <div className={`flex items-center gap-1 mt-1 text-xs ${
                          message.isOwn ? 'text-white/70 justify-end' : 'text-off-white/40'
                        }`}>
                          <span>{formatTime(message.sentAt)}</span>
                          {message.isOwn && (
                            message.readAt ? (
                              <CheckCheck size={14} className="text-white" />
                            ) : (
                              <Check size={14} />
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-off-white/60">
                    <ImageIcon size={20} />
                  </button>
                  <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-off-white/60">
                    <Smile size={20} />
                  </button>
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => {
                      setNewMessage(e.target.value);
                      handleTyping();
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Type a message..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-off-white placeholder:text-off-white/40 focus:outline-none focus:border-primary/50"
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
                    className="p-3 bg-primary rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/80 transition-colors"
                  >
                    <Send size={20} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-off-white/60">
              <div className="text-center">
                <div className="text-6xl mb-4">💬</div>
                <p>Select a conversation to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
