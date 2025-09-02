import { MongoProfileService } from '@/services/mongoProfileService';

export class DataMigrationService {
  static async migrateFromLocalStorage(): Promise<{ success: boolean; message: string; migrated: number }> {
    try {
      // Check if there's localStorage data to migrate
      const savedProfiles = localStorage.getItem('sru_aiml_club_profiles_v2');
      const savedHistory = localStorage.getItem('sru_aiml_club_activity_history_v2');

      if (!savedProfiles && !savedHistory) {
        return {
          success: true,
          message: 'No localStorage data found to migrate',
          migrated: 0
        };
      }

      let migratedCount = 0;

      // Migrate profiles
      if (savedProfiles) {
        try {
          const profilesArray = JSON.parse(savedProfiles);
          console.log('Found profiles to migrate:', profilesArray.length);

          for (const profile of profilesArray) {
            try {
              // Check if profile already exists in MongoDB
              const existingProfile = await MongoProfileService.getProfile(profile.uid);
              if (!existingProfile) {
                // Create profile in MongoDB
                await MongoProfileService.createProfile(
                  profile.uid,
                  profile.email,
                  profile.displayName,
                  profile.isFirstTimeLogin && !profile.isProfileComplete, // Assume Google auth if incomplete on first login
                  {
                    fullName: profile.fullName,
                    hallTicket: profile.hallTicket,
                    phone: profile.phone,
                    department: profile.department,
                    academicYear: profile.academicYear
                  }
                );
                
                // Update additional fields
                if (profile.activityPoints > 0 || profile.status !== 'active' || profile.role === 'admin') {
                  await MongoProfileService.updateProfile(profile.uid, {
                    activityPoints: profile.activityPoints,
                    status: profile.status,
                    role: profile.role,
                    dailyClaims: profile.dailyClaims
                  });
                }
                
                migratedCount++;
                console.log(`Migrated profile for ${profile.email}`);
              }
            } catch (error) {
              console.error(`Failed to migrate profile ${profile.email}:`, error);
            }
          }
        } catch (error) {
          console.error('Error parsing profiles from localStorage:', error);
        }
      }

      // Migrate activity history
      if (savedHistory) {
        try {
          const historyArray = JSON.parse(savedHistory);
          console.log('Found activity history to migrate:', historyArray.length);

          for (const activity of historyArray) {
            try {
              // Check if this activity doesn't duplicate what's already awarded
              const existingHistory = await MongoProfileService.getUserActivityHistory(activity.userId);
              const isDuplicate = existingHistory.some(existing => 
                existing.reason === activity.reason && 
                existing.points === activity.points &&
                Math.abs(new Date(existing.createdAt).getTime() - new Date(activity.createdAt).getTime()) < 60000 // Within 1 minute
              );

              if (!isDuplicate) {
                await MongoProfileService.addActivityPoint(activity);
                console.log(`Migrated activity: ${activity.reason} for user ${activity.userId}`);
              }
            } catch (error) {
              console.error(`Failed to migrate activity ${activity.reason}:`, error);
            }
          }
        } catch (error) {
          console.error('Error parsing activity history from localStorage:', error);
        }
      }

      // Backup localStorage data before clearing
      const backupData = {
        profiles: savedProfiles,
        history: savedHistory,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem('sru_aiml_club_backup_' + Date.now(), JSON.stringify(backupData));

      // Clear localStorage data after successful migration
      localStorage.removeItem('sru_aiml_club_profiles_v2');
      localStorage.removeItem('sru_aiml_club_activity_history_v2');

      return {
        success: true,
        message: `Successfully migrated ${migratedCount} profiles and activity history to MongoDB`,
        migrated: migratedCount
      };

    } catch (error: any) {
      console.error('Migration failed:', error);
      return {
        success: false,
        message: `Migration failed: ${error.message}`,
        migrated: 0
      };
    }
  }

  static async clearBackupData(): Promise<void> {
    // Remove backup files older than 7 days
    const keys = Object.keys(localStorage);
    for (const key of keys) {
      if (key.startsWith('sru_aiml_club_backup_')) {
        const timestamp = parseInt(key.split('_').pop() || '0');
        const backupDate = new Date(timestamp);
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        
        if (backupDate < weekAgo) {
          localStorage.removeItem(key);
        }
      }
    }
  }
}
