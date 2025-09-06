import { useState, useEffect } from 'react';
import { useAuth } from './useFirebaseAuth';
import { toast } from 'sonner';
import { MongoProfileService, UserProfileType, ActivityPointType } from '../services/profileService';

export interface UserProfile extends UserProfileType {}
export interface ActivityPoint extends ActivityPointType {}

export const useEnhancedUserProfile = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activityHistory, setActivityHistory] = useState<ActivityPoint[]>([]);
  const { currentUser } = useAuth();

  useEffect(() => {
    const loadProfile = async () => {
      if (!currentUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      // Only proceed if email is verified
      if (!currentUser.emailVerified) {
        setProfile(null);
        setLoading(false);
        return;
      }

      try {
        let userProfile = await MongoProfileService.getProfile(currentUser.uid);
        
        if (!userProfile) {
          // Check for pending signup data
          const pendingData = localStorage.getItem('pending_signup_data');
          let additionalData = null;
          
          if (pendingData) {
            try {
              additionalData = JSON.parse(pendingData);
              localStorage.removeItem('pending_signup_data'); // Clean up
            } catch (error) {
              console.error('Error parsing pending signup data:', error);
            }
          }
          
          // Create new profile for first-time user
          const isGoogleAuth = currentUser.providerData.some(provider => provider.providerId === 'google.com');
          userProfile = await MongoProfileService.createProfile(
            currentUser.uid,
            currentUser.email || '',
            currentUser.displayName || currentUser.email?.split('@')[0] || 'User',
            isGoogleAuth,
            additionalData
          );
          
          // Show appropriate welcome message based on profile completeness
          if (userProfile.isProfileComplete) {
            toast.success('Welcome! Your account has been created with complete profile and 150 activity points!');
          } else {
            toast.success('Welcome! Complete your profile to start earning activity points!');
          }
        } else {
          // Update last login and ensure first-time login is marked false if profile is complete
          const updates: Partial<UserProfile> = {
            lastLoginAt: new Date().toISOString()
          };
          
          // If profile is complete but still marked as first time login, fix it
          if (userProfile.isProfileComplete && userProfile.isFirstTimeLogin) {
            updates.isFirstTimeLogin = false;
          }
          
          // Check and update admin role if needed (only if role is currently 'student')
          if (userProfile.role !== 'admin') {
            const isAdmin = await MongoProfileService.checkAndUpdateAdminRole(currentUser.uid, currentUser.email || '');
            if (isAdmin) {
              updates.role = 'admin';
              toast.success('🔑 Admin privileges activated!');
            }
          }
          
          userProfile = await MongoProfileService.updateProfile(currentUser.uid, updates);
        }

        setProfile(userProfile);

        // Load activity history
        const history = await MongoProfileService.getUserActivityHistory(currentUser.uid);
        setActivityHistory(history);

      } catch (error) {
        console.error('Error loading profile:', error);
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [currentUser]);

  const completeProfile = async (profileData: {
    fullName: string;
    hallTicket: string;
    phone?: string;
    department?: string;
    academicYear?: string;
  }) => {
    if (!currentUser) return;

    try {
      const updatedProfile = await MongoProfileService.completeProfile(currentUser.uid, profileData);
      setProfile(updatedProfile);
      
      // Reload activity history
      const history = await MongoProfileService.getUserActivityHistory(currentUser.uid);
      setActivityHistory(history);
      
      // Show appropriate message based on what bonuses were awarded
      const existingActivities = history.filter(a => 
        a.reason.includes('Welcome bonus') || a.reason.includes('Profile completion')
      );
      
      if (existingActivities.some(a => a.reason.includes('Welcome bonus'))) {
        toast.success('Profile completed! You earned activity points for completing your profile!');
      } else {
        toast.success('Profile completed! You earned your welcome bonus and completion bonus!');
      }
      
      return updatedProfile;
    } catch (error: any) {
      console.error('Error completing profile:', error);
      if (error.message?.includes('Hall ticket')) {
        toast.error(error.message);
      } else {
        toast.error('Failed to complete profile');
      }
      throw error;
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!currentUser || !profile) return;

    try {
      // Validate hall ticket uniqueness if it's being updated
      if (updates.hallTicket) {
        const isUnique = await MongoProfileService.isHallTicketUnique(updates.hallTicket, currentUser.uid);
        if (!isUnique) {
          throw new Error('Hall ticket number already exists. Please use a different hall ticket number.');
        }
      }

      const updatedProfile = await MongoProfileService.updateProfile(currentUser.uid, updates);
      setProfile(updatedProfile);
      toast.success('Profile updated successfully!');
      return updatedProfile;
    } catch (error: any) {
      console.error('Error updating profile:', error);
      if (error.message?.includes('Hall ticket')) {
        toast.error(error.message);
      } else {
        toast.error('Failed to update profile');
      }
      throw error;
    }
  };

  const addActivityPoints = async (points: number, reason: string, type: 'earned' | 'bonus' = 'earned', claimType?: 'checkIn' | 'profileView' | 'activity' | 'event') => {
    if (!currentUser || !profile) return;

    try {
      // Check if it's a daily claim and if user can claim it
      if (claimType && !MongoProfileService.canClaimDaily(profile, claimType)) {
        toast.error('You have already claimed this reward today! Come back tomorrow.');
        return false;
      }

      // For one-time rewards, check if already claimed
      if (type === 'bonus' && reason.includes('One time reward')) {
        if (activityHistory.some(activity => activity.reason === reason)) {
          toast.error('You have already claimed this one-time reward!');
          return false;
        }
      }

      await MongoProfileService.addActivityPoint({
        id: `${type}-${currentUser.uid}-${Date.now()}`,
        userId: currentUser.uid,
        points,
        reason,
        type,
        createdAt: new Date().toISOString()
      });

      // Record the daily claim if applicable
      if (claimType) {
        await MongoProfileService.recordDailyClaim(currentUser.uid, claimType);
      }

      // Reload profile to get updated points
      const updatedProfile = await MongoProfileService.getProfile(currentUser.uid);
      if (updatedProfile) {
        setProfile(updatedProfile);
      }

      // Reload activity history
      const history = await MongoProfileService.getUserActivityHistory(currentUser.uid);
      setActivityHistory(history);

      toast.success(`You earned ${points} activity points!`);
      return true;
    } catch (error: any) {
      console.error('Error adding activity points:', error);
      
      // Handle specific server errors
      if (error.message?.includes('Already claimed today')) {
        toast.error('You have already claimed this reward today! Come back tomorrow.');
      } else if (error.message?.includes('One-time reward already claimed')) {
        toast.error('You have already claimed this one-time reward!');
      } else if (error.message?.includes('Invalid claim type')) {
        toast.error('Invalid reward type. Please try again.');
      } else {
        toast.error('Failed to add activity points. Please try again.');
      }
      return false;
    }
  };

  const getDailyClaimStatus = () => {
    if (!profile) return { checkIn: false, profileView: false, activity: false, event: false };
    return MongoProfileService.getDailyClaimStatus(profile);
  };

  return {
    profile,
    loading,
    activityHistory,
    completeProfile,
    updateProfile,
    addActivityPoints,
    getDailyClaimStatus,
    ProfileService: MongoProfileService // Export for admin use
  };
};
