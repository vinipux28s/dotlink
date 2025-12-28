import * as signalR from '@microsoft/signalr';

const HUB_URL = 'http://localhost:5024/hubs/notifications';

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

class SignalRService {
  private connection: signalR.HubConnection | null = null;
  private liveActivityCallbacks: ((activity: LiveActivity) => void)[] = [];
  private notificationCallbacks: ((notification: Notification) => void)[] = [];

  async start(token: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      return;
    }

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build();

    // Listen for live activities
    this.connection.on('ReceiveActivity', (activity: any) => {
      const liveActivity: LiveActivity = {
        ...activity,
        timestamp: new Date(activity.timestamp || Date.now()),
      };
      this.liveActivityCallbacks.forEach(cb => cb(liveActivity));
    });

    // Listen for notifications
    this.connection.on('ReceiveNotification', (message: string, type: string) => {
      const notification: Notification = {
        message,
        type,
        timestamp: new Date(),
      };
      this.notificationCallbacks.forEach(cb => cb(notification));
    });

    this.connection.onclose(() => {
      console.log('SignalR connection closed');
    });

    this.connection.onreconnecting(() => {
      console.log('SignalR reconnecting...');
    });

    this.connection.onreconnected(() => {
      console.log('SignalR reconnected');
    });

    try {
      await this.connection.start();
      console.log('SignalR connected');
    } catch (err) {
      console.error('SignalR connection error:', err);
      throw err;
    }
  }

  async stop(): Promise<void> {
    if (this.connection) {
      await this.connection.stop();
      this.connection = null;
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

  async joinCommunity(communityName: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      await this.connection.invoke('JoinCommunity', communityName);
    }
  }

  async leaveCommunity(communityName: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      await this.connection.invoke('LeaveCommunity', communityName);
    }
  }

  get isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }
}

export const signalRService = new SignalRService();
