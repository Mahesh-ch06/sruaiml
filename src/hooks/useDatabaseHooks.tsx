import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useFirebaseAuth';
import { localStore } from '@/lib/local-store';

interface UserProfile {
  _id: string;
  name: string;
  fullName: string;
  email: string;
  studentId: string;
  hallTicket: string;
  phone: string;
  department: string;
  year: string;
  semester: string;
  cgpa: number;
  totalPoints: number;
  activityPoints: number;
  rank: number;
  joinedDate: string;
  profilePictureUrl?: string;
  clubsJoined: Array<{
    id: string;
    name: string;
    joinedDate: string;
  }>;
  eventsAttended: Array<{
    id: string;
    name: string;
    date: string;
  }>;
  achievements: Array<{
    title: string;
    description: string;
    earned: string;
  }>;
}

interface ActivityPoint {
  _id: string;
  type: string;
  title: string;
  description: string;
  points: number;
  date: string;
  category: string;
  status: string;
}

interface ActivityStats {
  totalPoints: number;
  thisWeek: number;
  thisMonth: number;
  rank: number;
  categoryBreakdown: Record<string, number>;
  weeklyProgress: Array<{ week: string; points: number }>;
  earned: {
    totalPoints: number;
  };
  spent: {
    totalPoints: number;
  };
}

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

// Local-only User Profile Hook (no external backend or database)
export const useUserProfileDB = (userId: string) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useAuth();

  const fetchProfile = useCallback(async () => {
    const targetUid = currentUser?.uid || userId;
    if (!targetUid) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const localProfile = localStore.getProfile(targetUid);
      if (localProfile) {
        const all = localStore
          .getAllProfiles()
          .sort((a, b) => b.activityPoints - a.activityPoints);
        const rank = all.findIndex((p) => p.uid === localProfile.uid) + 1 || 1;
        setProfile({
          _id: localProfile.uid,
          name: localProfile.fullName || localProfile.displayName,
          fullName: localProfile.fullName || localProfile.displayName,
          email: localProfile.email,
          studentId: localProfile.hallTicket || localProfile.uid,
          hallTicket: localProfile.hallTicket || '',
          phone: localProfile.phone || '',
          department: localProfile.department || '',
          year: localProfile.academicYear || '',
          semester: '',
          cgpa: 8.5,
          totalPoints: localProfile.activityPoints,
          activityPoints: localProfile.activityPoints,
          rank,
          joinedDate: localProfile.createdAt,
          profilePictureUrl: localProfile.profilePictureUrl,
          clubsJoined: [],
          eventsAttended: [],
          achievements: [],
        });
        setError(null);
      } else {
        setProfile(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  }, [currentUser?.uid, userId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (updates: Partial<UserProfile>) => {
    const targetUid = currentUser?.uid || userId;
    if (!targetUid) return;

    try {
      localStore.updateProfile(targetUid, {
        fullName: updates.fullName,
        hallTicket: updates.hallTicket,
        phone: updates.phone,
        department: updates.department,
        academicYear: updates.year,
        profilePictureUrl: updates.profilePictureUrl,
      });
      await fetchProfile();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    }
  };

  return { profile, loading, error, refetch: fetchProfile, updateProfile };
};

// Local-only Activity Points Hook
export const useActivityPointsDB = (userId: string) => {
  const [activities, setActivities] = useState<ActivityPoint[]>([]);
  const [stats, setStats] = useState<ActivityStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useAuth();

  const fetchActivities = useCallback(
    async (limit = 50) => {
      const targetUid = currentUser?.uid || userId;
      if (!targetUid) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const list = localStore.getUserActivityHistory(targetUid).slice(0, limit);
        const mapped: ActivityPoint[] = list.map((a) => ({
          _id: a.id,
          type: a.type,
          title: a.reason,
          description: a.reason,
          points: a.points,
          date: a.createdAt,
          category: a.type,
          status: 'completed',
        }));
        setActivities(mapped);

        const earnedTotal = list
          .filter((a) => a.type === 'earned' || a.type === 'bonus')
          .reduce((s, a) => s + a.points, 0);
        const spentTotal = list
          .filter((a) => a.type === 'spent' || a.type === 'penalty')
          .reduce((s, a) => s + a.points, 0);

        setStats({
          totalPoints: Math.max(0, earnedTotal - spentTotal),
          thisWeek: earnedTotal,
          thisMonth: earnedTotal,
          rank: 1,
          categoryBreakdown: {},
          weeklyProgress: [],
          earned: { totalPoints: earnedTotal },
          spent: { totalPoints: spentTotal },
        });
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch activities');
      } finally {
        setLoading(false);
      }
    },
    [currentUser?.uid, userId]
  );

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const addActivity = async (activity: Omit<ActivityPoint, '_id'>) => {
    const targetUid = currentUser?.uid || userId;
    if (!targetUid) return;

    try {
      const allowedType = ['earned', 'spent', 'bonus', 'penalty'].includes(activity.type)
        ? (activity.type as 'earned' | 'spent' | 'bonus' | 'penalty')
        : 'earned';
      localStore.addActivityPoint({
        id: `act-${Date.now()}`,
        userId: targetUid,
        points: activity.points,
        reason: activity.title || activity.description,
        type: allowedType,
        createdAt: new Date().toISOString(),
      });
      await fetchActivities();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add activity');
    }
  };

  return {
    activities,
    stats,
    loading,
    error,
    refetch: () => fetchActivities(),
    addActivity,
    fetchActivities,
  };
};

// Local-only Notifications Hook
export const useNotificationsDB = (_userId: string) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = useCallback(async (limit = 20) => {
    try {
      setLoading(true);
      const list = localStore.getNotifications().slice(0, limit);
      setNotifications(
        list.map((n) => ({
          _id: n._id,
          title: n.title,
          message: n.message,
          type: n.type,
          read: n.isRead,
          createdAt: n.createdAt,
        }))
      );
      setUnreadCount(list.filter((n) => !n.isRead).length);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (notificationId: string) => {
    localStore.markNotificationAsRead(notificationId);
    await fetchNotifications();
  };

  const markAllAsRead = async () => {
    localStore.markAllNotificationsAsRead();
    await fetchNotifications();
  };

  const deleteNotification = async (notificationId: string) => {
    localStore.deleteNotification(notificationId);
    await fetchNotifications();
  };

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refetch: fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
};

// Local-only Leaderboard Hook
export const useLeaderboard = () => {
  const [leaderboard, setLeaderboard] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      const profiles = localStore
        .getAllProfiles()
        .sort((a, b) => b.activityPoints - a.activityPoints)
        .map((p, idx) => ({ ...p, rank: idx + 1 }));
      setLeaderboard(profiles);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch leaderboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  return { leaderboard, loading, error, refetch: fetchLeaderboard };
};

// Initialize Sample Data Hook
export const useInitializeSampleData = () => {
  const initializeSampleData = async (userId: string) => {
    return { success: true, userId };
  };

  return { initializeSampleData };
};
