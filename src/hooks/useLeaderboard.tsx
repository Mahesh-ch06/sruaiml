import { useState, useEffect } from 'react';
import { useAuth } from './useFirebaseAuth';
import { MongoProfileService } from '../services/profileService';

interface LeaderboardUser {
  uid: string;
  displayName: string;
  fullName?: string;
  email: string;
  activityPoints: number;
  department?: string;
  rank: number;
  isCurrentUser?: boolean;
}

interface LeaderboardData {
  activity_points: number;
  rank: number;
}

export const useLeaderboard = () => {
  const [leaderboardUsers, setLeaderboardUsers] = useState<LeaderboardUser[]>([]);
  const [currentUserRank, setCurrentUserRank] = useState<number | null>(null);
  const [currentUserData, setCurrentUserData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Get all profiles from MongoProfileService
        const allProfiles = await MongoProfileService.getAllProfiles();
        
        // Sort by activity points and assign ranks
        const sortedProfiles = allProfiles
          .sort((a, b) => b.activityPoints - a.activityPoints)
          .map((profile, index) => ({
            uid: profile.uid,
            displayName: profile.displayName,
            fullName: profile.fullName,
            email: profile.email,
            activityPoints: profile.activityPoints,
            department: profile.department,
            rank: index + 1,
            isCurrentUser: currentUser ? profile.uid === currentUser.uid : false
          }));

        setLeaderboardUsers(sortedProfiles);

        // Find current user's rank and data
        if (currentUser) {
          const currentUserProfile = sortedProfiles.find(profile => profile.uid === currentUser.uid);
          
          if (currentUserProfile) {
            setCurrentUserRank(currentUserProfile.rank);
            setCurrentUserData({
              activity_points: currentUserProfile.activityPoints,
              rank: currentUserProfile.rank
            });
          } else {
            setCurrentUserRank(null);
            setCurrentUserData(null);
          }
        }
      } catch (error) {
        setError('Failed to load leaderboard data');
      } finally {
        setLoading(false);
      }
    };

    loadLeaderboard();
  }, [currentUser]);

  return {
    leaderboardUsers,
    currentUserRank,
    currentUserData,
    loading,
    error
  };
};