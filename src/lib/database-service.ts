import connectDB from './mongodb';
import { UserProfile, ActivityPoints, Notification, Event, Club } from './models';

// User Profile Operations
export class UserProfileService {
  static async createOrUpdateProfile(userData: any) {
    await connectDB();
    
    const profile = await (UserProfile as any).findOneAndUpdate(
      { userId: userData.userId },
      { ...userData },
      { upsert: true, new: true }
    );
    
    return profile;
  }

  static async getProfile(userId: string) {
    await connectDB();
    return await (UserProfile as any).findOne({ userId });
  }

  static async updateActivityPoints(userId: string, points: number) {
    await connectDB();
    
    const profile = await (UserProfile as any).findOneAndUpdate(
      { userId },
      { $inc: { activityPoints: points } },
      { new: true }
    );
    
    return profile;
  }

  static async getLeaderboard(limit: number = 50) {
    await connectDB();
    
    const leaderboard = await (UserProfile as any)
      .find({})
      .sort({ activityPoints: -1 })
      .limit(limit)
      .select('fullName hallTicket activityPoints department')
      .lean();
    
    return leaderboard.map((user: any, index: number) => ({
      ...user,
      rank: index + 1
    }));
  }
}

// Activity Points Operations
export class ActivityPointsService {
  static async addActivity(activityData: any) {
    await connectDB();
    
    // Create activity record
    const activity = new ActivityPoints(activityData);
    await activity.save();
    
    // Update user's total points
    const pointsToAdd = activityData.type === 'earned' ? activityData.points : -activityData.points;
    await UserProfileService.updateActivityPoints(activityData.userId, pointsToAdd);
    
    return activity;
  }

  static async getUserActivities(userId: string, limit: number = 50) {
    await connectDB();
    
    return await (ActivityPoints as any)
      .find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  }

  static async getActivityStats(userId: string) {
    await connectDB();
    
    const stats = await ActivityPoints.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: '$type',
          totalPoints: { $sum: '$points' },
          count: { $sum: 1 }
        }
      }
    ]);
    
    return stats.reduce((acc, stat) => {
      acc[stat._id] = {
        totalPoints: stat.totalPoints,
        count: stat.count
      };
      return acc;
    }, {});
  }
}

// Notifications Operations
export class NotificationService {
  static async createNotification(notificationData: any) {
    await connectDB();
    
    const notification = new Notification(notificationData);
    return await notification.save();
  }

  static async getUserNotifications(userId: string, limit: number = 20) {
    await connectDB();
    
    return await (Notification as any)
      .find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  }

  static async markAsRead(notificationId: string, userId: string) {
    await connectDB();
    
    return await (Notification as any).findOneAndUpdate(
      { _id: notificationId, userId },
      { isRead: true },
      { new: true }
    );
  }

  static async markAllAsRead(userId: string) {
    await connectDB();
    
    return await (Notification as any).updateMany(
      { userId, isRead: false },
      { isRead: true }
    );
  }

  static async deleteNotification(notificationId: string, userId: string) {
    await connectDB();
    
    return await (Notification as any).findOneAndDelete({
      _id: notificationId,
      userId
    });
  }

  static async getUnreadCount(userId: string) {
    await connectDB();
    
    return await Notification.countDocuments({
      userId,
      isRead: false
    });
  }
}

// Events Operations
export class EventService {
  static async createEvent(eventData: any) {
    await connectDB();
    
    const event = new Event(eventData);
    return await event.save();
  }

  static async getEvents(filters: any = {}, limit: number = 20) {
    await connectDB();
    
    return await (Event as any)
      .find(filters)
      .sort({ startDate: 1 })
      .limit(limit)
      .lean();
  }

  static async registerForEvent(eventId: string, userData: any) {
    await connectDB();
    
    const event = await (Event as any).findByIdAndUpdate(
      eventId,
      {
        $addToSet: {
          registeredParticipants: {
            ...userData,
            registeredAt: new Date()
          }
        }
      },
      { new: true }
    );
    
    return event;
  }

  static async getUpcomingEvents(limit: number = 10) {
    await connectDB();
    
    return await (Event as any)
      .find({
        startDate: { $gte: new Date() },
        status: 'upcoming'
      })
      .sort({ startDate: 1 })
      .limit(limit)
      .lean();
  }

  static async deleteEvent(eventId: string) {
    await connectDB();
    
    return await (Event as any).findByIdAndDelete(eventId);
  }

  static async updateEvent(eventId: string, updateData: any) {
    await connectDB();
    
    return await (Event as any).findByIdAndUpdate(
      eventId,
      updateData,
      { new: true }
    );
  }
}

// Clubs Operations
export class ClubService {
  static async createClub(clubData: any) {
    await connectDB();
    
    const club = new Club(clubData);
    return await club.save();
  }

  static async getClubs(filters: any = {}) {
    await connectDB();
    
    return await (Club as any)
      .find({ ...filters, isActive: true })
      .sort({ name: 1 })
      .lean();
  }

  static async joinClub(clubId: string, userData: any) {
    await connectDB();
    
    const club = await (Club as any).findByIdAndUpdate(
      clubId,
      {
        $addToSet: {
          members: {
            ...userData,
            role: 'member',
            joinedAt: new Date()
          }
        }
      },
      { new: true }
    );
    
    return club;
  }

  static async getUserClubs(userId: string) {
    await connectDB();
    
    return await (Club as any)
      .find({
        'members.userId': userId,
        isActive: true
      })
      .select('name description category logoUrl')
      .lean();
  }
}

// Initialize sample data
export async function initializeSampleData(userId: string) {
  try {
    await connectDB();
    
    // Create sample user profile
    const sampleProfile = {
      userId,
      email: 'john.smith@campus.edu',
      fullName: 'John Smith',
      hallTicket: 'CS21B0001',
      department: 'Computer Science & Engineering',
      year: '3rd Year',
      semester: '6th Semester',
      phone: '+1 (555) 123-4567',
      cgpa: 8.75,
      activityPoints: 1250,
    };
    
    await UserProfileService.createOrUpdateProfile(sampleProfile);
    
    // Create sample activity points
    const sampleActivities = [
      {
        userId,
        activity: 'Tech Fest Participation',
        points: 150,
        type: 'earned',
        category: 'Event',
        description: 'Participated in annual tech fest competitions'
      },
      {
        userId,
        activity: 'Coding Club Workshop',
        points: 100,
        type: 'earned',
        category: 'Workshop',
        description: 'Attended advanced React.js workshop'
      },
      {
        userId,
        activity: 'Campus Store Purchase',
        points: 25,
        type: 'spent',
        category: 'Purchase',
        description: 'Purchased study materials'
      }
    ];
    
    for (const activity of sampleActivities) {
      await ActivityPointsService.addActivity(activity);
    }
    
    // Create sample notifications
    const sampleNotifications = [
      {
        userId,
        title: 'New Event: Tech Fest 2024',
        message: 'Registration is now open for the annual Tech Fest. Don\'t miss out!',
        type: 'info',
        category: 'event',
        isRead: false
      },
      {
        userId,
        title: 'Activity Points Earned!',
        message: 'You earned 150 points for participating in the Coding Workshop.',
        type: 'success',
        category: 'points',
        isRead: false
      }
    ];
    
    for (const notification of sampleNotifications) {
      await NotificationService.createNotification(notification);
    }
    
    console.log('✅ Sample data initialized successfully');
    
  } catch (error) {
    console.error('❌ Error initializing sample data:', error);
  }
}
