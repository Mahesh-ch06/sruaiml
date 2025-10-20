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
        
        console.log('Loading leaderboard data...');
        
        // Get all profiles from MongoProfileService
        const allProfiles = await MongoProfileService.getAllProfiles();
        
        console.log('All profiles loaded:', allProfiles.length, 'profiles');
        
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
          console.log('Looking for current user:', currentUser.uid);
          const currentUserProfile = sortedProfiles.find(profile => profile.uid === currentUser.uid);
          console.log('Current user profile found:', currentUserProfile);
          
          if (currentUserProfile) {
            setCurrentUserRank(currentUserProfile.rank);
            setCurrentUserData({
              activity_points: currentUserProfile.activityPoints,
              rank: currentUserProfile.rank
            });
            console.log('Set current user rank:', currentUserProfile.rank);
          } else {
            console.log('Current user not found in leaderboard');
            setCurrentUserRank(null);
            setCurrentUserData(null);
          }
        }
      } catch (error) {
        console.error('Failed to load leaderboard:', error);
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