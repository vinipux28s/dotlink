import * as signalR from '@microsoft/signalr';

const NOTIFICATION_HUB_URL = 'http://localhost:5024/hubs/notifications';
const CHAT_HUB_URL = 'http://localhost:5024/hubs/chat';

export interface LiveActivity {
  type: string;
  user: string;
  userAvatar?: string;
  action: string;
  targetId?: string;
  targetTitle?: string;
  community?: string;
  timestamp: Date;
}

export interface Notification {
  message: string;
  type: string;
  timestamp: Date;
}

export interface ChatMessage {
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

class SignalRService {
  private notificationConnection: signalR.HubConnection | null = null;
  private chatConnection: signalR.HubConnection | null = null;
  private liveActivityCallbacks: ((activity: LiveActivity) => void)[] = [];
  private notificationCallbacks: ((notification: Notification) => void)[] = [];
  private messageCallbacks: ((message: ChatMessage) => void)[] = [];
  private typingCallbacks: ((data: { conversationId: string; username: string }) => void)[] = [];

  async start(token: string): Promise<void> {
    await this.startNotificationHub(token);
    await this.startChatHub(token);
  }

  private async startNotificationHub(token: string): Promise<void> {
    if (this.notificationConnection?.state === signalR.HubConnectionState.Connected) {
      return;
    }

    this.notificationConnection = new signalR.HubConnectionBuilder()
      .withUrl(NOTIFICATION_HUB_URL, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build();

    // Listen for live activities
    this.notificationConnection.on('ReceiveActivity', (activity: any) => {
      const liveActivity: LiveActivity = {
        ...activity,
        timestamp: new Date(activity.timestamp || Date.now()),
      };
      this.liveActivityCallbacks.forEach(cb => cb(liveActivity));
    });

    // Listen for notifications
    this.notificationConnection.on('ReceiveNotification', (message: string, type: string) => {
      const notification: Notification = {
        message,
        type,
        timestamp: new Date(),
      };
      this.notificationCallbacks.forEach(cb => cb(notification));
    });

    this.notificationConnection.on('Notification', (notification: any) => {
      this.notificationCallbacks.forEach(cb => cb({
        message: notification.message,
        type: notification.type,
        timestamp: new Date(notification.timestamp || Date.now()),
      }));
    });

    this.notificationConnection.onclose(() => {
      console.log('Notification SignalR connection closed');
    });

    try {
      await this.notificationConnection.start();
      console.log('Notification SignalR connected');
    } catch (err) {
      console.error('Notification SignalR connection error:', err);
    }
  }

  private async startChatHub(token: string): Promise<void> {
    if (this.chatConnection?.state === signalR.HubConnectionState.Connected) {
      return;
    }

    this.chatConnection = new signalR.HubConnectionBuilder()
      .withUrl(CHAT_HUB_URL, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build();

    // Listen for messages
    this.chatConnection.on('ReceiveMessage', (message: any) => {
      const chatMessage: ChatMessage = {
        id: message.id,
        conversationId: message.conversationId,
        senderId: message.senderId,
        senderUsername: message.senderUsername,
        senderAvatar: message.senderAvatar,
        content: message.content,
        sentAt: new Date(message.sentAt),
        readAt: message.readAt ? new Date(message.readAt) : undefined,
        isOwn: message.isOwn,
      };
      this.messageCallbacks.forEach(cb => cb(chatMessage));
    });

    // Listen for typing indicators
    this.chatConnection.on('UserTyping', (conversationId: string, username: string) => {
      this.typingCallbacks.forEach(cb => cb({ conversationId, username }));
    });

    this.chatConnection.onclose(() => {
      console.log('Chat SignalR connection closed');
    });

    try {
      await this.chatConnection.start();
      console.log('Chat SignalR connected');
    } catch (err) {
      console.error('Chat SignalR connection error:', err);
    }
  }

  async stop(): Promise<void> {
    if (this.notificationConnection) {
      await this.notificationConnection.stop();
      this.notificationConnection = null;
    }
    if (this.chatConnection) {
      await this.chatConnection.stop();
      this.chatConnection = null;
    }
  }

  onLiveActivity(callback: (activity: LiveActivity) => void): () => void {
    this.liveActivityCallbacks.push(callback);
    return () => {
      this.liveActivityCallbacks = this.liveActivityCallbacks.filter(cb => cb !== callback);
    };
  }

  onNotification(callback: (notification: Notification) => void): () => void {
    this.notificationCallbacks.push(callback);
    return () => {
      this.notificationCallbacks = this.notificationCallbacks.filter(cb => cb !== callback);
    };
  }

  onMessage(callback: (message: ChatMessage) => void): () => void {
    this.messageCallbacks.push(callback);
    return () => {
      this.messageCallbacks = this.messageCallbacks.filter(cb => cb !== callback);
    };
  }

  onTyping(callback: (data: { conversationId: string; username: string }) => void): () => void {
    this.typingCallbacks.push(callback);
    return () => {
      this.typingCallbacks = this.typingCallbacks.filter(cb => cb !== callback);
    };
  }

  async joinCommunity(communityName: string): Promise<void> {
    if (this.notificationConnection?.state === signalR.HubConnectionState.Connected) {
      await this.notificationConnection.invoke('JoinCommunity', communityName);
    }
  }

  async leaveCommunity(communityName: string): Promise<void> {
    if (this.notificationConnection?.state === signalR.HubConnectionState.Connected) {
      await this.notificationConnection.invoke('LeaveCommunity', communityName);
    }
  }

  async joinConversation(conversationId: string): Promise<void> {
    if (this.chatConnection?.state === signalR.HubConnectionState.Connected) {
      await this.chatConnection.invoke('JoinConversation', conversationId);
    }
  }

  async leaveConversation(conversationId: string): Promise<void> {
    if (this.chatConnection?.state === signalR.HubConnectionState.Connected) {
      await this.chatConnection.invoke('LeaveConversation', conversationId);
    }
  }

  async sendTypingIndicator(conversationId: string): Promise<void> {
    if (this.chatConnection?.state === signalR.HubConnectionState.Connected) {
      await this.chatConnection.invoke('Typing', conversationId);
    }
  }

  get isConnected(): boolean {
    return this.notificationConnection?.state === signalR.HubConnectionState.Connected;
  }

  get isChatConnected(): boolean {
    return this.chatConnection?.state === signalR.HubConnectionState.Connected;
  }
}

export const signalRService = new SignalRService();
