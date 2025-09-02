import { useState, useEffect } from 'react';

interface UserProfile {
  full_name: string;
  hall_ticket: string;
  profile_picture_url?: string;
  engagement?: {
    activity_points: number;
  };
}

export const useUserProfile = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    // Simulate profile data
    setProfile({
      full_name: 'John Smith',
      hall_ticket: 'CS21B0001',
      engagement: {
        activity_points: 1250
      }
    });
  }, []);

  return { profile };
};