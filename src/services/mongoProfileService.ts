import { localStore, LocalProfile, LocalActivityPoint } from '@/lib/local-store';

export type UserProfileType = LocalProfile;
export type ActivityPointType = LocalActivityPoint;

// LocalStorage-backed ProfileService (replaces remote MongoDB / Render HTTP API)
export class MongoProfileService {
  // Check if hall ticket is unique
  static async isHallTicketUnique(hallTicket: string, excludeUid?: string): Promise<boolean> {
    return localStore.isHallTicketUnique(hallTicket, excludeUid);
  }

  // Create a new user profile
  static async createProfile(
    uid: string,
    email: string,
    displayName: string,
    isGoogleAuth: boolean = false,
    additionalData?: {
      fullName?: string;
      hallTicket?: string;
      phone?: string;
      department?: string;
      academicYear?: string;
    }
  ): Promise<UserProfileType> {
    return localStore.createProfile(uid, email, displayName, isGoogleAuth, additionalData);
  }

  // Get user profile by UID
  static async getProfile(uid: string): Promise<UserProfileType | null> {
    return localStore.getProfile(uid);
  }

  // Update user profile
  static async updateProfile(uid: string, updates: Partial<UserProfileType>): Promise<UserProfileType> {
    return localStore.updateProfile(uid, updates);
  }

  // Complete user profile
  static async completeProfile(
    uid: string,
    profileData: {
      fullName: string;
      hallTicket: string;
      phone?: string;
      department?: string;
      academicYear?: string;
    }
  ): Promise<UserProfileType> {
    return localStore.completeProfile(uid, profileData);
  }

  // Add activity point
  static async addActivityPoint(point: ActivityPointType): Promise<void> {
    localStore.addActivityPoint(point);
  }

  // Admin method to add points to any user
  static async adminAddPoints(
    userId: string,
    points: number,
    reason: string,
    adminId: string = 'admin'
  ): Promise<boolean> {
    localStore.adminAddPoints(userId, points, reason, adminId);
    return true;
  }

  // Admin method to remove points from any user
  static async adminRemovePoints(
    userId: string,
    points: number,
    reason: string,
    adminId: string = 'admin'
  ): Promise<boolean> {
    localStore.adminRemovePoints(userId, points, reason, adminId);
    return true;
  }

  // Compatibility aliases for UnifiedPointsManager
  static async addActivityPoints(
    userId: string,
    points: number,
    reason: string,
    adminId: string = 'admin'
  ): Promise<boolean> {
    return this.adminAddPoints(userId, points, reason, adminId);
  }

  static async removeActivityPoints(
    userId: string,
    points: number,
    reason: string,
    adminId: string = 'admin'
  ): Promise<boolean> {
    return this.adminRemovePoints(userId, points, reason, adminId);
  }

  // Admin method to delete a user
  static async deleteUser(uid: string): Promise<boolean> {
    localStore.deleteUser(uid);
    return true;
  }

  // Get user activity history
  static async getUserActivityHistory(uid: string): Promise<ActivityPointType[]> {
    return localStore.getUserActivityHistory(uid);
  }

  // Get all profiles
  static async getAllProfiles(): Promise<UserProfileType[]> {
    return localStore.getAllProfiles();
  }

  // Get all profiles for admin dashboard (includes all fields)
  static async getAllProfilesAdmin(): Promise<UserProfileType[]> {
    return localStore.getAllProfiles();
  }

  // Daily claim methods
  static canClaimDaily(
    profile: UserProfileType,
    claimType: 'checkIn' | 'profileView' | 'activity' | 'event'
  ): boolean {
    if (!profile.dailyClaims) return true;

    const lastClaimDate = profile.dailyClaims[claimType];
    if (!lastClaimDate) return true;

    const today = new Date().toDateString();
    const lastClaim = new Date(lastClaimDate).toDateString();

    return today !== lastClaim;
  }

  static async recordDailyClaim(
    uid: string,
    claimType: 'checkIn' | 'profileView' | 'activity' | 'event'
  ): Promise<void> {
    localStore.recordDailyClaim(uid, claimType);
  }

  static getDailyClaimStatus(profile: UserProfileType) {
    return {
      checkIn: this.canClaimDaily(profile, 'checkIn'),
      profileView: this.canClaimDaily(profile, 'profileView'),
      activity: this.canClaimDaily(profile, 'activity'),
      event: this.canClaimDaily(profile, 'event'),
    };
  }

  // Check and update admin role
  static async checkAndUpdateAdminRole(uid: string, email: string): Promise<boolean> {
    const profile = await this.getProfile(uid);
    if (!profile) return false;

    const shouldBeAdmin =
      email === 'maheshch1094@gmail.com' ||
      email === 'nikhilnakka52@gmail.com' ||
      email === 'admin@sruaiml.local';

    if (shouldBeAdmin && profile.role !== 'admin') {
      await this.updateProfile(uid, { role: 'admin' });
      return true;
    }

    return profile.role === 'admin';
  }

  // Utility methods
  static getUserDisplayInfo(profile: UserProfileType) {
    return {
      displayName: profile.fullName || profile.displayName || profile.email.split('@')[0],
      initials: this.getUserInitials(profile),
      identifier: profile.hallTicket || profile.uid,
      department: profile.department || 'No Department',
    };
  }

  static getUserInitials(profile: UserProfileType): string {
    if (profile.fullName) {
      return profile.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    if (profile.displayName) {
      return profile.displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return profile.email[0].toUpperCase();
  }

  // Local connection status (no external DB)
  static async testConnection(): Promise<{ connected: boolean; message: string }> {
    return {
      connected: true,
      message: 'Local Browser Storage Mode Active (No Database or Render Backend Required)',
    };
  }
}
