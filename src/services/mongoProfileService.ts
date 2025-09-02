// HTTP API-based ProfileService for MongoDB
export interface UserProfileType {
  uid: string;
  email: string;
  displayName: string;
  fullName?: string;
  hallTicket?: string;
  phone?: string;
  department?: string;
  academicYear?: string;
  profilePictureUrl?: string;
  activityPoints: number;
  status: 'active' | 'inactive' | 'banned';
  isProfileComplete: boolean;
  createdAt: string;
  lastLoginAt: string;
  isFirstTimeLogin: boolean;
  role: 'student' | 'admin';
  dailyClaims?: {
    checkIn?: string;
    profileView?: string;
    activity?: string;
    event?: string;
  };
}

export interface ActivityPointType {
  id: string;
  userId: string;
  points: number;
  reason: string;
  type: 'earned' | 'spent' | 'bonus' | 'penalty';
  createdAt: string;
  createdBy?: string;
}

// HTTP API-based ProfileService
export class MongoProfileService {
  private static baseUrl = MongoProfileService.getApiBaseUrl();

  private static getApiBaseUrl(): string {
    // Always use environment variable if available, fallback to empty string for local development
    return import.meta.env.VITE_API_URL || '';
  }

  // Helper method for API calls
  private static async apiCall(endpoint: string, options: RequestInit = {}): Promise<any> {
    // Use full URL in production, /api prefix for local development proxy
    const url = this.baseUrl ? `${this.baseUrl}/api${endpoint}` : `/api${endpoint}`;
    console.log('API Call:', url); // Debug logging
    console.log('Environment:', {
      hostname: window.location.hostname,
      baseUrl: this.baseUrl,
      isProduction: this.baseUrl !== ''
    });
    
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      console.log('API Response Status:', response.status); // Debug logging

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.text();
          console.log('API Error Response:', errorData); // Debug logging
          // Try to parse as JSON
          errorData = JSON.parse(errorData);
        } catch (parseError) {
          console.log('API Error (Raw):', errorData); // Debug logging
          errorData = { error: `HTTP ${response.status}: ${errorData || 'Unknown error'}` };
        }
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('API Success Response:', data); // Debug logging
      return data;
    } catch (error) {
      console.error('API Call Failed:', error); // Debug logging
      throw error;
    }
  }

  // Check if hall ticket is unique
  static async isHallTicketUnique(hallTicket: string, excludeUid?: string): Promise<boolean> {
    const params = excludeUid ? `?excludeUid=${excludeUid}` : '';
    const result = await this.apiCall(`/hall-ticket/check/${encodeURIComponent(hallTicket)}${params}`);
    return result.isUnique;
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
    const profileData = {
      uid,
      email,
      displayName,
      isGoogleAuth,
      additionalData
    };

    return this.apiCall('/profile', {
      method: 'POST',
      body: JSON.stringify(profileData),
    });
  }

  // Get user profile by UID
  static async getProfile(uid: string): Promise<UserProfileType | null> {
    try {
      return await this.apiCall(`/profile/${uid}`);
    } catch (error: any) {
      if (error.message.includes('404') || error.message.includes('Profile not found')) {
        return null;
      }
      throw error;
    }
  }

  // Update user profile
  static async updateProfile(uid: string, updates: Partial<UserProfileType>): Promise<UserProfileType> {
    return this.apiCall(`/profile/${uid}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // Complete user profile
  static async completeProfile(uid: string, profileData: {
    fullName: string;
    hallTicket: string;
    phone?: string;
    department?: string;
    academicYear?: string;
  }): Promise<UserProfileType> {
    return this.apiCall(`/profile/${uid}/complete`, {
      method: 'POST',
      body: JSON.stringify(profileData),
    });
  }

  // Add activity point
  static async addActivityPoint(point: ActivityPointType): Promise<void> {
    await this.apiCall('/activity', {
      method: 'POST',
      body: JSON.stringify({
        userId: point.userId,
        points: point.points,
        reason: point.reason,
        type: point.type,
        createdBy: point.createdBy
      }),
    });
  }

  // Admin method to add points to any user
  static async adminAddPoints(userId: string, points: number, reason: string, adminId: string = 'admin'): Promise<boolean> {
    await this.apiCall('/admin/points/add', {
      method: 'POST',
      body: JSON.stringify({ userId, points, reason, adminId }),
    });
    return true;
  }

  // Admin method to remove points from any user
  static async adminRemovePoints(userId: string, points: number, reason: string, adminId: string = 'admin'): Promise<boolean> {
    await this.apiCall('/admin/points/remove', {
      method: 'POST',
      body: JSON.stringify({ userId, points, reason, adminId }),
    });
    return true;
  }

  // Admin method to delete a user
  static async deleteUser(uid: string): Promise<boolean> {
    await this.apiCall(`/admin/user/${uid}`, {
      method: 'DELETE',
    });
    return true;
  }

  // Get user activity history
  static async getUserActivityHistory(uid: string): Promise<ActivityPointType[]> {
    return this.apiCall(`/activity/${uid}`);
  }

  // Get all profiles
  static async getAllProfiles(): Promise<UserProfileType[]> {
    return this.apiCall('/profiles');
  }

  // Get all profiles for admin dashboard (includes all fields)
  static async getAllProfilesAdmin(): Promise<UserProfileType[]> {
    return this.apiCall('/profiles?admin=true');
  }

  // Daily claim methods
  static canClaimDaily(profile: UserProfileType, claimType: 'checkIn' | 'profileView' | 'activity' | 'event'): boolean {
    if (!profile.dailyClaims) return true;

    const lastClaimDate = profile.dailyClaims[claimType];
    if (!lastClaimDate) return true;

    const today = new Date().toDateString();
    const lastClaim = new Date(lastClaimDate).toDateString();

    return today !== lastClaim;
  }

  static async recordDailyClaim(uid: string, claimType: 'checkIn' | 'profileView' | 'activity' | 'event'): Promise<void> {
    await this.apiCall(`/claim/${uid}/${claimType}`, {
      method: 'POST',
    });
  }

  static getDailyClaimStatus(profile: UserProfileType) {
    return {
      checkIn: this.canClaimDaily(profile, 'checkIn'),
      profileView: this.canClaimDaily(profile, 'profileView'),
      activity: this.canClaimDaily(profile, 'activity'),
      event: this.canClaimDaily(profile, 'event')
    };
  }

  // Check and update admin role
  static async checkAndUpdateAdminRole(uid: string, email: string): Promise<boolean> {
    const profile = await this.getProfile(uid);
    if (!profile) return false;

    const shouldBeAdmin = email === 'maheshch1094@gmail.com' || email === 'nikhilnakka52@gmail.com';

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
      department: profile.department || 'No Department'
    };
  }

  static getUserInitials(profile: UserProfileType): string {
    if (profile.fullName) {
      return profile.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    if (profile.displayName) {
      return profile.displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return profile.email[0].toUpperCase();
  }

  // Test API connection
  static async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      const result = await this.apiCall('/test');
      return {
        connected: result.connected,
        message: result.message
      };
    } catch (error: any) {
      return {
        connected: false,
        message: error.message || 'Connection failed'
      };
    }
  }
}
