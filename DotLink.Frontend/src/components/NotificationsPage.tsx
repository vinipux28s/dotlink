import React, { useState, useEffect } from 'react';
import { GlassCard } from './GlassCard';
import { signalRService, Notification, LiveActivity } from '../services/signalR';
import {
  ArrowLeft,
  Bell,
  Heart,
  MessageCircle,
  UserPlus,
  TrendingUp,
  Award,
  Settings,
  Check,
  Trash2
} from 'lucide-react';

interface NotificationItem {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'mention' | 'achievement' | 'system';
  message: string;
  user?: string;
  userAvatar?: string;
  targetTitle?: string;
  timestamp: Date;
  read: boolean;
}

interface NotificationsPageProps {
  onBack: () => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({ onBack }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(false);

  // Setup SignalR for real-time notifications
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const setupSignalR = async () => {
      try {
        await signalRService.start(token);

        const unsubscribeNotification = signalRService.onNotification((notification: Notification) => {
          const newNotif: NotificationItem = {
            id: Date.now().toString(),
            type: mapNotificationType(notification.type),
            message: notification.message,
            timestamp: notification.timestamp,
            read: false
          };
          setNotifications(prev => [newNotif, ...prev]);
        });

        const unsubscribeActivity = signalRService.onLiveActivity((activity: LiveActivity) => {
          const newNotif: NotificationItem = {
            id: Date.now().toString(),
            type: mapActivityType(activity.type),
            message: `${activity.user} ${activity.action}`,
            user: activity.user,
            userAvatar: activity.userAvatar,
            targetTitle: activity.targetTitle,
            timestamp: activity.timestamp,
            read: false
          };
          setNotifications(prev => [newNotif, ...prev]);
        });

        return () => {
          unsubscribeNotification();
          unsubscribeActivity();
        };
      } catch (err) {
        console.error('SignalR setup failed:', err);
      }
    };

    setupSignalR();

    // Load some initial/stored notifications (in production, fetch from API)
    const storedNotifs = localStorage.getItem('notifications');
    if (storedNotifs) {
      try {
        const parsed = JSON.parse(storedNotifs);
        setNotifications(parsed.map((n: any) => ({ ...n, timestamp: new Date(n.timestamp) })));
      } catch (e) {
        // Invalid stored data
      }
    }
  }, []);

  // Persist notifications to localStorage
  useEffect(() => {
    if (notifications.length > 0) {
      localStorage.setItem('notifications', JSON.stringify(notifications.slice(0, 50)));
    }
  }, [notifications]);

  const mapNotificationType = (type: string): NotificationItem['type'] => {
    switch (type.toLowerCase()) {
      case 'like':
      case 'upvote':
        return 'like';
      case 'comment':
      case 'reply':
        return 'comment';
      case 'follow':
        return 'follow';
      case 'mention':
        return 'mention';
      case 'achievement':
      case 'badge':
        return 'achievement';
      default:
        return 'system';
    }
  };

  const mapActivityType = (type: string): NotificationItem['type'] => {
    switch (type.toLowerCase()) {
      case 'vote':
        return 'like';
      case 'comment':
        return 'comment';
      case 'follow':
        return 'follow';
      default:
        return 'system';
    }
  };

  const getNotificationIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'like':
        return <Heart className="text-error" size={20} />;
      case 'comment':
        return <MessageCircle className="text-primary" size={20} />;
      case 'follow':
        return <UserPlus className="text-success" size={20} />;
      case 'mention':
        return <TrendingUp className="text-warning" size={20} />;
      case 'achievement':
        return <Award className="text-yellow-400" size={20} />;
      default:
        return <Bell className="text-off-white/60" size={20} />;
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
    localStorage.removeItem('notifications');
  };

  const filteredNotifications = filter === 'unread'
    ? notifications.filter(n => !n.read)
    : notifications;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-midnight-black">
      {/* Header */}
      <div className="bg-midnight-black/95 backdrop-blur-md border-b border-white/10 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors text-off-white/60 hover:text-off-white"
              >
                <ArrowLeft size={24} />
              </button>
              <div>
                <h1 className="text-xl font-bold text-off-white">Notifications</h1>
                {unreadCount > 0 && (
                  <p className="text-sm text-off-white/60">{unreadCount} unread</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={markAllAsRead}
                className="px-3 py-1.5 text-sm bg-white/5 hover:bg-white/10 rounded-lg text-off-white/60 hover:text-off-white transition-colors"
              >
                <Check size={16} className="inline mr-1" />
                Mark all read
              </button>
              <button
                onClick={clearAll}
                className="px-3 py-1.5 text-sm bg-white/5 hover:bg-error/20 rounded-lg text-off-white/60 hover:text-error transition-colors"
              >
                <Trash2 size={16} className="inline mr-1" />
                Clear all
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'all'
                  ? 'bg-primary text-white'
                  : 'bg-white/5 text-off-white/60 hover:bg-white/10'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'unread'
                  ? 'bg-primary text-white'
                  : 'bg-white/5 text-off-white/60 hover:bg-white/10'
              }`}
            >
              Unread {unreadCount > 0 && `(${unreadCount})`}
            </button>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="max-w-3xl mx-auto p-4">
        {loading ? (
          <div className="text-center py-8 text-off-white/60">Loading...</div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🔔</div>
            <p className="text-off-white/60">
              {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredNotifications.map(notification => (
              <div
                key={notification.id}
                onClick={() => markAsRead(notification.id)}
                className={`flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-all ${
                  notification.read
                    ? 'bg-white/5 hover:bg-white/10'
                    : 'bg-primary/10 hover:bg-primary/20 border-l-4 border-primary'
                }`}
              >
                {/* Icon */}
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                  {notification.userAvatar ? (
                    <span className="text-xl">{notification.userAvatar}</span>
                  ) : (
                    getNotificationIcon(notification.type)
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-off-white">
                    {notification.user && (
                      <span className="font-semibold text-primary">{notification.user} </span>
                    )}
                    {notification.message}
                  </p>
                  {notification.targetTitle && (
                    <p className="text-sm text-off-white/60 truncate mt-1">
                      "{notification.targetTitle}"
                    </p>
                  )}
                  <p className="text-xs text-off-white/40 mt-1">
                    {formatTime(notification.timestamp)}
                  </p>
                </div>

                {/* Actions */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNotification(notification.id);
                  }}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors text-off-white/40 hover:text-error"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
