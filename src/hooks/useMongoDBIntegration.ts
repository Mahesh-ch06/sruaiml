import {
  useUserProfileDB,
  useActivityPointsDB,
  useNotificationsDB,
  useLeaderboard as useLeaderboardDB,
  useInitializeSampleData,
} from './useDatabaseHooks';
import { useState, useEffect, useCallback } from 'react';
import { localStore, LocalEvent } from '@/lib/local-store';

export {
  useUserProfileDB,
  useActivityPointsDB,
  useNotificationsDB,
  useLeaderboardDB,
  useInitializeSampleData,
};

export const useEventsDB = () => {
  const [events, setEvents] = useState<LocalEvent[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<LocalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setEvents(localStore.getEvents(50));
      setUpcomingEvents(localStore.getUpcomingEvents(10));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return {
    events,
    upcomingEvents,
    loading,
    error,
    refetch: fetchEvents,
  };
};
