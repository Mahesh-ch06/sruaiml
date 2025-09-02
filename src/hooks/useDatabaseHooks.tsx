import { useState, useEffect } from 'react';
import { useAuth } from './useFirebaseAuth';

const API_BASE_URL = 'http://localhost:3001/api';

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

// User Profile Hook
export const useUserProfileDB = (userId: string) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useAuth();

  const fetchProfile = async () => {
    if (!currentUser?.uid || !userId) return;
    
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/profile/${userId}`);
      if (!response.ok) throw new Error('Failed to fetch profile');
      const data = await response.json();
      setProfile(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch profile');
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [currentUser?.uid, userId]);

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!currentUser?.uid || !userId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...updates, userId: userId })
      });
      if (!response.ok) throw new Error('Failed to update profile');
      await fetchProfile(); // Refresh profile data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
      console.error('Error updating profile:', err);
    }
  };

  return { profile, loading, error, refetch: fetchProfile, updateProfile };
};

// Activity Points Hook
export const useActivityPointsDB = (userId: string) => {
  const [activities, setActivities] = useState<ActivityPoint[]>([]);
  const [stats, setStats] = useState<ActivityStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useAuth();

  const fetchActivities = async (limit = 50) => {
    if (!currentUser?.uid || !userId) return;
    
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/activities/${userId}?limit=${limit}`);
      if (!response.ok) throw new Error('Failed to fetch activities');
      const data = await response.json();
      setActivities(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch activities');
      console.error('Error fetching activities:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    if (!currentUser?.uid || !userId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/activities/${userId}/stats`);
      if (!response.ok) throw new Error('Failed to fetch stats');
      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  useEffect(() => {
    if (currentUser?.uid && userId) {
      fetchActivities();
      fetchStats();
    }
  }, [currentUser?.uid, userId]);

  const addActivity = async (activity: Omit<ActivityPoint, '_id'>) => {
    if (!currentUser?.uid || !userId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/activities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...activity, userId: userId })
      });
      if (!response.ok) throw new Error('Failed to add activity');
      await fetchActivities(); // Refresh activities
      await fetchStats(); // Refresh stats
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add activity');
      console.error('Error adding activity:', err);
    }
  };

  return { 
    activities, 
    stats, 
    loading, 
    error, 
    refetch: () => { fetchActivities(); fetchStats(); },
    addActivity,
    fetchActivities 
  };
};

// Notifications Hook  
export const useNotificationsDB = (userId: string) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useAuth();

  const fetchNotifications = async (limit = 20) => {
    if (!currentUser?.uid || !userId) return;
    
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/notifications/${userId}?limit=${limit}`);
      if (!response.ok) throw new Error('Failed to fetch notifications');
      const data = await response.json();
      setNotifications(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch notifications');
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    if (!currentUser?.uid || !userId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/${userId}/unread-count`);
      if (!response.ok) throw new Error('Failed to fetch unread count');
      const data = await response.json();
      setUnreadCount(data.count);
    } catch (err) {
      console.error('Error fetching unread count:', err);
    }
  };

  useEffect(() => {
    if (currentUser?.uid && userId) {
      fetchNotifications();
      fetchUnreadCount();
    }
  }, [currentUser?.uid, userId]);

  const markAsRead = async (notificationId: string) => {
    if (!currentUser?.uid || !userId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read/${userId}`, {
        method: 'PUT'
      });
      if (!response.ok) throw new Error('Failed to mark as read');
      await fetchNotifications();
      await fetchUnreadCount();
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const markAllAsRead = async () => {
    if (!currentUser?.uid || !userId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/read-all/${userId}`, {
        method: 'PUT'
      });
      if (!response.ok) throw new Error('Failed to mark all as read');
      await fetchNotifications();
      await fetchUnreadCount();
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    if (!currentUser?.uid || !userId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/${userId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete notification');
      await fetchNotifications();
      await fetchUnreadCount();
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  return { 
    notifications, 
    unreadCount, 
    loading, 
    error, 
    refetch: fetchNotifications, 
    markAsRead, 
    markAllAsRead, 
    deleteNotification 
  };
};

// Leaderboard Hook
export const useLeaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/leaderboard`);
      if (!response.ok) throw new Error('Failed to fetch leaderboard');
      const data = await response.json();
      setLeaderboard(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch leaderboard');
      console.error('Error fetching leaderboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  return { leaderboard, loading, error, refetch: fetchLeaderboard };
};

// Initialize Sample Data Hook
export const useInitializeSampleData = () => {
  const { currentUser } = useAuth();
  
  const initializeSampleData = async (userId: string) => {
    if (!currentUser?.uid || !userId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/init-sample-data/${userId}`, {
        method: 'POST'
      });
      if (!response.ok) throw new Error('Failed to initialize sample data');
      const data = await response.json();
      console.log('Sample data initialized:', data);
      return data;
    } catch (err) {
      console.error('Error initializing sample data:', err);
      throw err;
    }
  };

  return { initializeSampleData };
};
