import { useState, useEffect } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// API utility functions
const api = {
  async get(endpoint: string) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  async post(endpoint: string, data: any) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  async put(endpoint: string, data?: any) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: data ? JSON.stringify(data) : undefined,
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  async delete(endpoint: string) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },
};

// Enhanced User Profile Hook with MongoDB integration
export const useUserProfileDB = (userId: string) => {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const profileData = await api.get(`/api/profile/${userId}`);
      setProfile(profileData);
      setError(null);
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData: any) => {
    try {
      const updatedProfile = await api.post('/api/profile', { ...profileData, userId });
      setProfile(updatedProfile);
      return updatedProfile;
    } catch (err) {
      console.error('Error updating profile:', err);
      throw err;
    }
  };

  useEffect(() => {
    if (userId) {
      fetchProfile();
    }
  }, [userId]);

  return {
    profile,
    loading,
    error,
    updateProfile,
    refetch: fetchProfile,
  };
};

// Activity Points Hook with MongoDB integration
export const useActivityPointsDB = (userId: string) => {
  const [activities, setActivities] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const [activitiesData, statsData] = await Promise.all([
        api.get(`/api/activities/${userId}`),
        api.get(`/api/activities/${userId}/stats`),
      ]);
      setActivities(activitiesData);
      setStats(statsData);
      setError(null);
    } catch (err) {
      console.error('Error fetching activities:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch activities');
    } finally {
      setLoading(false);
    }
  };

  const addActivity = async (activityData: any) => {
    try {
      const newActivity = await api.post('/api/activities', { ...activityData, userId });
      await fetchActivities(); // Refresh data
      return newActivity;
    } catch (err) {
      console.error('Error adding activity:', err);
      throw err;
    }
  };

  useEffect(() => {
    if (userId) {
      fetchActivities();
    }
  }, [userId]);

  return {
    activities,
    stats,
    loading,
    error,
    addActivity,
    refetch: fetchActivities,
  };
};

// Notifications Hook with MongoDB integration
export const useNotificationsDB = (userId: string) => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const [notificationsData, unreadData] = await Promise.all([
        api.get(`/api/notifications/${userId}`),
        api.get(`/api/notifications/${userId}/unread-count`),
      ]);
      setNotifications(notificationsData);
      setUnreadCount(unreadData.count);
      setError(null);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await api.put(`/api/notifications/${notificationId}/read/${userId}`);
      await fetchNotifications(); // Refresh data
    } catch (err) {
      console.error('Error marking notification as read:', err);
      throw err;
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put(`/api/notifications/read-all/${userId}`);
      await fetchNotifications(); // Refresh data
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      throw err;
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      await api.delete(`/api/notifications/${notificationId}/${userId}`);
      await fetchNotifications(); // Refresh data
    } catch (err) {
      console.error('Error deleting notification:', err);
      throw err;
    }
  };

  const createNotification = async (notificationData: any) => {
    try {
      const newNotification = await api.post('/api/notifications', { ...notificationData, userId });
      await fetchNotifications(); // Refresh data
      return newNotification;
    } catch (err) {
      console.error('Error creating notification:', err);
      throw err;
    }
  };

  useEffect(() => {
    if (userId) {
      fetchNotifications();
    }
  }, [userId]);

  // Poll for new notifications every 30 seconds
  useEffect(() => {
    if (!userId) return;

    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [userId]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    createNotification,
    refetch: fetchNotifications,
  };
};

// Leaderboard Hook with MongoDB integration
export const useLeaderboardDB = () => {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const leaderboardData = await api.get('/api/leaderboard');
      setLeaderboard(leaderboardData);
      setError(null);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch leaderboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  return {
    leaderboard,
    loading,
    error,
    refetch: fetchLeaderboard,
  };
};

// Events Hook with MongoDB integration
export const useEventsDB = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const [allEvents, upcoming] = await Promise.all([
        api.get('/api/events'),
        api.get('/api/events/upcoming'),
      ]);
      setEvents(allEvents);
      setUpcomingEvents(upcoming);
      setError(null);
    } catch (err) {
      console.error('Error fetching events:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  return {
    events,
    upcomingEvents,
    loading,
    error,
    refetch: fetchEvents,
  };
};

// Initialize sample data utility
export const useInitializeSampleData = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initializeSampleData = async (userId: string) => {
    try {
      setLoading(true);
      await api.post(`/api/init-sample-data/${userId}`, {});
      setError(null);
      return true;
    } catch (err) {
      console.error('Error initializing sample data:', err);
      setError(err instanceof Error ? err.message : 'Failed to initialize sample data');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    initializeSampleData,
    loading,
    error,
  };
};
