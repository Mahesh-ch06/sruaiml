import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bell, BellRing, Settings, X, Check, Star, Trophy,
  Gift, Calendar, Users, Target, Zap, Crown, Award,
  Sparkles, Heart, Shield, Flame, Gem, AlertCircle,
  Info, CheckCircle, XCircle, Clock, Filter,
  Eye, Archive, Trash2, Volume2, VolumeX,
  Mail, MessageSquare, Activity, TrendingUp
} from "lucide-react";

interface Notification {
  id: string;
  type: 'achievement' | 'quest' | 'leaderboard' | 'social' | 'system' | 'reward' | 'event';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  archived: boolean;
  actionRequired?: boolean;
  actionText?: string;
  actionUrl?: string;
  data?: any;
  icon: React.ComponentType<any>;
  emoji: string;
  category: string;
}

interface NotificationSettings {
  achievementNotifications: boolean;
  questNotifications: boolean;
  leaderboardNotifications: boolean;
  socialNotifications: boolean;
  systemNotifications: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  soundNotifications: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
}

interface NotificationCenterProps {
  userId: string;
  userAchievements: string[];
  onNotificationAction: (notificationId: string, action: string) => Promise<boolean>;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  userId,
  userAchievements,
  onNotificationAction
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    achievementNotifications: true,
    questNotifications: true,
    leaderboardNotifications: true,
    socialNotifications: true,
    systemNotifications: true,
    emailNotifications: false,
    pushNotifications: true,
    soundNotifications: true,
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00'
    }
  });
  
  const [filterType, setFilterType] = useState<string>('all');
  const [filterRead, setFilterRead] = useState<string>('all');
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    generateSampleNotifications();
  }, [userAchievements]);

  useEffect(() => {
    filterNotifications();
  }, [notifications, filterType, filterRead]);

  useEffect(() => {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const generateSampleNotifications = () => {
    const sampleNotifications: Notification[] = [
      {
        id: 'notif_1',
        type: 'achievement',
        priority: 'high',
        title: 'New Achievement Unlocked!',
        message: 'Congratulations! You\'ve earned the "Knowledge Seeker" badge for completing 5 learning activities.',
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        read: false,
        archived: false,
        actionRequired: true,
        actionText: 'View Achievement',
        icon: Trophy,
        emoji: '🏆',
        category: 'Achievement'
      },
      {
        id: 'notif_2',
        type: 'quest',
        priority: 'medium',
        title: 'Daily Quest Available',
        message: 'Your daily quest "Social Butterfly" is ready to complete. Connect with community members today!',
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        read: false,
        archived: false,
        actionRequired: true,
        actionText: 'Start Quest',
        icon: Target,
        emoji: '🎯',
        category: 'Quest'
      },
      {
        id: 'notif_3',
        type: 'leaderboard',
        priority: 'medium',
        title: 'Leaderboard Update',
        message: 'Great job! You\'ve moved up 3 positions to rank #12 on the weekly leaderboard.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        read: false,
        archived: false,
        icon: Crown,
        emoji: '👑',
        category: 'Leaderboard'
      },
      {
        id: 'notif_4',
        type: 'social',
        priority: 'low',
        title: 'New Community Member',
        message: 'Welcome to 3 new members who joined the AIML community today! Say hello and help them get started.',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        read: true,
        archived: false,
        icon: Users,
        emoji: '👥',
        category: 'Community'
      },
      {
        id: 'notif_5',
        type: 'system',
        priority: 'high',
        title: 'Platform Update',
        message: 'New features are now available! Check out the enhanced Points Store and Achievement System.',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        read: false,
        archived: false,
        actionRequired: true,
        actionText: 'Explore Features',
        icon: Sparkles,
        emoji: '✨',
        category: 'System'
      },
      {
        id: 'notif_6',
        type: 'reward',
        priority: 'high',
        title: 'Reward Available',
        message: 'You have 500 bonus points waiting to be claimed from your recent achievements!',
        timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        read: false,
        archived: false,
        actionRequired: true,
        actionText: 'Claim Rewards',
        icon: Gift,
        emoji: '🎁',
        category: 'Reward'
      },
      {
        id: 'notif_7',
        type: 'event',
        priority: 'medium',
        title: 'Upcoming Workshop',
        message: 'Don\'t miss the "Advanced ML Techniques" workshop tomorrow at 3 PM. Registration closes soon!',
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        read: true,
        archived: false,
        actionRequired: true,
        actionText: 'Register Now',
        icon: Calendar,
        emoji: '📅',
        category: 'Event'
      },
      {
        id: 'notif_8',
        type: 'achievement',
        priority: 'urgent',
        title: 'Streak Milestone!',
        message: 'Amazing! You\'ve maintained a 7-day activity streak. Keep it up for exclusive rewards!',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        read: false,
        archived: false,
        icon: Flame,
        emoji: '🔥',
        category: 'Achievement'
      }
    ];

    setNotifications(sampleNotifications);
  };

  const filterNotifications = () => {
    let filtered = [...notifications];

    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter(notif => notif.type === filterType);
    }

    // Filter by read status
    if (filterRead === 'unread') {
      filtered = filtered.filter(notif => !notif.read);
    } else if (filterRead === 'read') {
      filtered = filtered.filter(notif => notif.read);
    }

    // Filter out archived
    filtered = filtered.filter(notif => !notif.archived);

    // Sort by timestamp (newest first)
    filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    setFilteredNotifications(filtered);
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );
    toast.success('All notifications marked as read');
  };

  const archiveNotification = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === notificationId ? { ...notif, archived: true } : notif
      )
    );
    toast.success('Notification archived');
  };

  const deleteNotification = (notificationId: string) => {
    setNotifications(prev =>
      prev.filter(notif => notif.id !== notificationId)
    );
    toast.success('Notification deleted');
  };

  const handleNotificationAction = async (notification: Notification) => {
    if (!notification.actionRequired) return;

    setLoading(true);
    try {
      const success = await onNotificationAction(notification.id, 'action');
      if (success) {
        markAsRead(notification.id);
        toast.success(`Action completed: ${notification.actionText}`);
      }
    } catch (error) {
      toast.error('Failed to complete action');
    } finally {
      setLoading(false);
    }
  };

  const showBrowserNotification = (notification: Notification) => {
    if (!settings.pushNotifications || Notification.permission !== 'granted') return;

    const browserNotification = new Notification(notification.title, {
      body: notification.message,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: notification.id
    });

    browserNotification.onclick = () => {
      window.focus();
      markAsRead(notification.id);
      browserNotification.close();
    };

    setTimeout(() => browserNotification.close(), 5000);
  };

  const addNewNotification = (notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `notif_${Date.now()}`,
      timestamp: new Date().toISOString()
    };

    setNotifications(prev => [newNotification, ...prev]);
    
    if (settings.pushNotifications) {
      showBrowserNotification(newNotification);
    }

    if (settings.soundNotifications) {
      // Play notification sound (would need actual audio file)
      // new Audio('/notification-sound.mp3').play();
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'from-red-500 to-red-600';
      case 'high': return 'from-orange-500 to-orange-600';
      case 'medium': return 'from-yellow-500 to-yellow-600';
      case 'low': return 'from-blue-500 to-blue-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'achievement': return Trophy;
      case 'quest': return Target;
      case 'leaderboard': return Crown;
      case 'social': return Users;
      case 'system': return Settings;
      case 'reward': return Gift;
      case 'event': return Calendar;
      default: return Bell;
    }
  };

  const unreadCount = notifications.filter(n => !n.read && !n.archived).length;
  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Bell className="h-8 w-8 text-blue-500" />
            {unreadCount > 0 && (
              <Badge className="absolute -top-2 -right-2 bg-red-500 text-white min-w-[20px] h-5 flex items-center justify-center text-xs">
                {unreadCount > 99 ? '99+' : unreadCount}
              </Badge>
            )}
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
              Notifications
            </h1>
            <p className="text-muted-foreground">
              Stay updated with your progress and community activities
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="flex items-center gap-2"
          >
            <CheckCircle className="h-4 w-4" />
            Mark All Read
          </Button>

          <Dialog open={showSettings} onOpenChange={setShowSettings}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Notification Settings</DialogTitle>
              </DialogHeader>
              <NotificationSettings
                settings={settings}
                onSettingsChange={setSettings}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="achievement">Achievements</SelectItem>
            <SelectItem value="quest">Quests</SelectItem>
            <SelectItem value="leaderboard">Leaderboard</SelectItem>
            <SelectItem value="social">Social</SelectItem>
            <SelectItem value="system">System</SelectItem>
            <SelectItem value="reward">Rewards</SelectItem>
            <SelectItem value="event">Events</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterRead} onValueChange={setFilterRead}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="unread">Unread</SelectItem>
            <SelectItem value="read">Read</SelectItem>
          </SelectContent>
        </Select>

        <div className="text-sm text-muted-foreground">
          {filteredNotifications.length} notification(s)
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        <AnimatePresence>
          {filteredNotifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onMarkAsRead={() => markAsRead(notification.id)}
              onArchive={() => archiveNotification(notification.id)}
              onDelete={() => deleteNotification(notification.id)}
              onAction={() => handleNotificationAction(notification)}
              loading={loading}
              formatTimeAgo={formatTimeAgo}
            />
          ))}
        </AnimatePresence>

        {filteredNotifications.length === 0 && (
          <Card className="p-12 text-center">
            <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No notifications</h3>
            <p className="text-muted-foreground">
              {filterType === 'all' && filterRead === 'all'
                ? "You're all caught up! Check back later for updates."
                : "No notifications match your current filters."}
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};

interface NotificationCardProps {
  notification: Notification;
  onMarkAsRead: () => void;
  onArchive: () => void;
  onDelete: () => void;
  onAction: () => void;
  loading: boolean;
  formatTimeAgo: (timestamp: string) => string;
}

const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onMarkAsRead,
  onArchive,
  onDelete,
  onAction,
  loading,
  formatTimeAgo
}) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'from-red-500 to-red-600';
      case 'high': return 'from-orange-500 to-orange-600';
      case 'medium': return 'from-yellow-500 to-yellow-600';
      case 'low': return 'from-blue-500 to-blue-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`transition-all duration-200 hover:shadow-md ${
        !notification.read 
          ? 'border-l-4 border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/20' 
          : ''
      }`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 flex-1">
              {/* Icon */}
              <div className={`p-2 rounded-full bg-gradient-to-r ${getPriorityColor(notification.priority)} text-white`}>
                <notification.icon className="h-4 w-4" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold truncate">{notification.title}</h3>
                  <div className="text-xl">{notification.emoji}</div>
                  {!notification.read && (
                    <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                  )}
                </div>
                
                <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                  {notification.message}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <Badge variant="outline" className="text-xs">
                      {notification.category}
                    </Badge>
                    <span>{formatTimeAgo(notification.timestamp)}</span>
                    {notification.priority === 'urgent' && (
                      <Badge className="bg-red-500 text-white">
                        Urgent
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Action Button */}
                {notification.actionRequired && (
                  <Button
                    size="sm"
                    onClick={onAction}
                    disabled={loading}
                    className="mt-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                  >
                    {loading ? 'Processing...' : notification.actionText}
                  </Button>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              {!notification.read && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onMarkAsRead}
                  className="h-8 w-8 p-0"
                  title="Mark as read"
                >
                  <Eye className="h-4 w-4" />
                </Button>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                onClick={onArchive}
                className="h-8 w-8 p-0"
                title="Archive"
              >
                <Archive className="h-4 w-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={onDelete}
                className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

interface NotificationSettingsProps {
  settings: NotificationSettings;
  onSettingsChange: (settings: NotificationSettings) => void;
}

const NotificationSettings: React.FC<NotificationSettingsProps> = ({
  settings,
  onSettingsChange
}) => {
  const updateSetting = (key: keyof NotificationSettings, value: any) => {
    onSettingsChange({
      ...settings,
      [key]: value
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="font-medium">Notification Types</h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="achievements">Achievement Notifications</Label>
            <Switch
              id="achievements"
              checked={settings.achievementNotifications}
              onCheckedChange={(checked) => updateSetting('achievementNotifications', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Label htmlFor="quests">Quest Notifications</Label>
            <Switch
              id="quests"
              checked={settings.questNotifications}
              onCheckedChange={(checked) => updateSetting('questNotifications', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Label htmlFor="leaderboard">Leaderboard Updates</Label>
            <Switch
              id="leaderboard"
              checked={settings.leaderboardNotifications}
              onCheckedChange={(checked) => updateSetting('leaderboardNotifications', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Label htmlFor="social">Social Notifications</Label>
            <Switch
              id="social"
              checked={settings.socialNotifications}
              onCheckedChange={(checked) => updateSetting('socialNotifications', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Label htmlFor="system">System Notifications</Label>
            <Switch
              id="system"
              checked={settings.systemNotifications}
              onCheckedChange={(checked) => updateSetting('systemNotifications', checked)}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-medium">Delivery Methods</h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="push">Push Notifications</Label>
            <Switch
              id="push"
              checked={settings.pushNotifications}
              onCheckedChange={(checked) => updateSetting('pushNotifications', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Label htmlFor="email">Email Notifications</Label>
            <Switch
              id="email"
              checked={settings.emailNotifications}
              onCheckedChange={(checked) => updateSetting('emailNotifications', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Label htmlFor="sound">Sound Notifications</Label>
            <Switch
              id="sound"
              checked={settings.soundNotifications}
              onCheckedChange={(checked) => updateSetting('soundNotifications', checked)}
            />
          </div>
        </div>
      </div>

      <Button className="w-full" onClick={() => toast.success('Settings saved!')}>
        Save Settings
      </Button>
    </div>
  );
};