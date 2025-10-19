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
    if (!currentUser || !profile) {
      console.error('Missing currentUser or profile');
      return false;
    }

    try {
      console.log(`🎯 Attempting to claim: ${claimType || type} - ${reason} - ${points} points`);

      // FIRST: Always fetch fresh profile data to check current status
      const freshProfile = await MongoProfileService.getProfile(currentUser.uid);
      if (!freshProfile) {
        toast.error('Unable to load profile data. Please refresh and try again.');
        return false;
      }

      // SECOND: Check daily claims with fresh data
      if (claimType) {
        const canClaimDaily = MongoProfileService.canClaimDaily(freshProfile, claimType);
        console.log(`Can claim ${claimType}:`, canClaimDaily, 'Fresh profile dailyClaims:', freshProfile.dailyClaims);
        
        if (!canClaimDaily) {
          toast.error('You have already claimed this reward today! Come back tomorrow. 🌅');
          console.log(`❌ Daily claim blocked for ${claimType}`);
          return false;
        }
      }

      // THIRD: Check one-time rewards with fresh activity history
      if (type === 'bonus' && reason.includes('One time reward')) {
        const freshHistory = await MongoProfileService.getUserActivityHistory(currentUser.uid);
        const alreadyClaimed = freshHistory.some(activity => activity.reason === reason);
        console.log(`One-time reward check for "${reason}":`, alreadyClaimed ? 'ALREADY CLAIMED' : 'AVAILABLE');
        
        if (alreadyClaimed) {
          toast.error('You have already claimed this one-time reward! 🏆');
          return false;
        }
      }

      // FOURTH: Check for duplicate claims in last 5 seconds (prevent rapid clicking)
      const recentHistory = await MongoProfileService.getUserActivityHistory(currentUser.uid);
      const fiveSecondsAgo = new Date(Date.now() - 5000).toISOString();
      const recentClaim = recentHistory.find(activity => 
        activity.reason === reason && 
        activity.createdAt > fiveSecondsAgo
      );
      
      if (recentClaim) {
        toast.error('Please wait a moment before claiming again.');
        console.log('❌ Blocked duplicate rapid claim');
        return false;
      }

      console.log(`✅ All validations passed, proceeding with claim`);

      // FIFTH: Make the actual API call with server-side validation
      await MongoProfileService.addActivityPoint({
        id: `${type}-${currentUser.uid}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId: currentUser.uid,
        points,
        reason,
        type,
        createdAt: new Date().toISOString()
      });

      // SIXTH: Record the daily claim if applicable (server will also validate)
      if (claimType) {
        await MongoProfileService.recordDailyClaim(currentUser.uid, claimType);
        console.log(`✅ Recorded daily claim for ${claimType}`);
      }

      // SEVENTH: Reload profile and history with fresh data
      const updatedProfile = await MongoProfileService.getProfile(currentUser.uid);
      if (updatedProfile) {
        setProfile(updatedProfile);
        console.log(`✅ Profile updated, new points: ${updatedProfile.activityPoints}`);
      }

      const updatedHistory = await MongoProfileService.getUserActivityHistory(currentUser.uid);
      setActivityHistory(updatedHistory);

      console.log(`🎉 Successfully claimed: ${points} points for ${reason}`);
      return true;
    } catch (error: any) {
      console.error('❌ Error adding activity points:', error);
      
      // Handle specific server errors with better messages
      if (error.message?.includes('Already claimed today')) {
        toast.error('You have already claimed this reward today! Come back tomorrow. 🌅');
      } else if (error.message?.includes('One-time reward already claimed')) {
        toast.error('You have already claimed this one-time reward! 🏆');
      } else if (error.message?.includes('Invalid claim type')) {
        toast.error('Invalid reward type. Please refresh and try again.');
      } else if (error.message?.includes('Duplicate claim detected')) {
        toast.error('This reward has already been claimed recently.');
      } else if (error.message?.includes('Rate limit')) {
        toast.error('Please wait before claiming another reward.');
      } else {
        toast.error('Failed to add activity points. Please refresh and try again.');
      }
      return false;
    }
  };

  const getDailyClaimStatus = () => {
    if (!profile) return { checkIn: false, profileView: false, activity: false, event: false };
    const status = MongoProfileService.getDailyClaimStatus(profile);
    console.log('Daily claim status:', status, 'Profile dailyClaims:', profile.dailyClaims);
    return status;
  };

  const refreshProfile = async () => {
    if (!currentUser) return;
    
    console.log('🔄 Refreshing profile data...');
    try {
      const freshProfile = await MongoProfileService.getProfile(currentUser.uid);
      if (freshProfile) {
        setProfile(freshProfile);
        console.log('✅ Profile refreshed');
      }
      
      const freshHistory = await MongoProfileService.getUserActivityHistory(currentUser.uid);
      setActivityHistory(freshHistory);
      console.log('✅ Activity history refreshed');
    } catch (error) {
      console.error('❌ Error refreshing profile:', error);
    }
  };

  return {
    profile,
    loading,
    activityHistory,
    completeProfile,
    updateProfile,
    addActivityPoints,
    getDailyClaimStatus,
    refreshProfile,
    ProfileService: MongoProfileService // Export for admin use
  };
};
