import mongoose, { Document, Schema } from 'mongoose';

// Interface definitions
export interface IUserProfile extends Document {
  userId: string;
  email: string;
  fullName: string;
  hallTicket: string;
  department: string;
  year: string;
  semester: string;
  phone?: string;
  cgpa?: number;
  profilePictureUrl?: string;
  activityPoints: number;
  rank?: number;
  clubsJoined: Array<{
    clubId: string;
    clubName: string;
    joinedAt: Date;
  }>;
  eventsAttended: Array<{
    eventId: string;
    eventName: string;
    attendedAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

export interface IActivityPoints extends Document {
  userId: string;
  activity: string;
  points: number;
  type: 'earned' | 'spent';
  category: 'Event' | 'Workshop' | 'Purchase' | 'Volunteer' | 'Academic' | 'Club' | 'Other';
  description?: string;
  metadata?: {
    eventId?: string;
    orderId?: string;
    clubId?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface INotification extends Document {
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  category: 'event' | 'points' | 'message' | 'system' | 'club';
  isRead: boolean;
  actionUrl?: string;
  metadata?: {
    eventId?: string;
    pointsEarned?: number;
    senderId?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
// User Profile Schema
const userProfileSchema = new Schema<IUserProfile>({
  userId: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  fullName: {
    type: String,
    required: true,
  },
  hallTicket: {
    type: String,
    required: true,
    unique: true,
  },
  department: {
    type: String,
    required: true,
  },
  year: {
    type: String,
    required: true,
  },
  semester: {
    type: String,
    required: true,
  },
  phone: String,
  cgpa: Number,
  profilePictureUrl: String,
  activityPoints: {
    type: Number,
    default: 0,
  },
  rank: Number,
  clubsJoined: [{
    clubId: String,
    clubName: String,
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  eventsAttended: [{
    eventId: String,
    eventName: String,
    attendedAt: {
      type: Date,
      default: Date.now,
    },
  }],
}, {
  timestamps: true,
});

// Activity Points History Schema
const activityPointsSchema = new Schema<IActivityPoints>({
  userId: {
    type: String,
    required: true,
  },
  activity: {
    type: String,
    required: true,
  },
  points: {
    type: Number,
    required: true,
  },
  type: {
    type: String,
    enum: ['earned', 'spent'],
    required: true,
  },
  category: {
    type: String,
    enum: ['Event', 'Workshop', 'Purchase', 'Volunteer', 'Academic', 'Club', 'Other'],
    required: true,
  },
  description: String,
  metadata: {
    eventId: String,
    orderId: String,
    clubId: String,
  },
}, {
  timestamps: true,
});

// Notifications Schema
const notificationSchema = new Schema<INotification>({
  userId: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['info', 'success', 'warning', 'error'],
    default: 'info',
  },
  category: {
    type: String,
    enum: ['event', 'points', 'message', 'system', 'club'],
    required: true,
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  actionUrl: String,
  metadata: {
    eventId: String,
    pointsEarned: Number,
    senderId: String,
  },
}, {
  timestamps: true,
});

// Events Schema
const eventSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    enum: ['Technical', 'Cultural', 'Sports', 'Academic', 'Workshop', 'Seminar'],
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  venue: {
    type: String,
    required: true,
  },
  organizer: {
    type: String,
    required: true,
  },
  maxParticipants: Number,
  registeredParticipants: [{
    userId: String,
    fullName: String,
    hallTicket: String,
    registeredAt: {
      type: Date,
      default: Date.now,
    },
  }],
  pointsReward: {
    type: Number,
    default: 100,
  },
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming',
  },
  imageUrl: String,
  registrationLink: String,
  registrationDeadline: Date,
}, {
  timestamps: true,
});

// Clubs Schema
const clubSchema = new Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    enum: ['Technical', 'Cultural', 'Sports', 'Academic', 'Social'],
    required: true,
  },
  president: {
    userId: String,
    fullName: String,
    hallTicket: String,
  },
  faculty: {
    name: String,
    email: String,
    department: String,
  },
  members: [{
    userId: String,
    fullName: String,
    hallTicket: String,
    role: {
      type: String,
      enum: ['member', 'secretary', 'treasurer', 'vice-president', 'president'],
      default: 'member',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  activities: [{
    title: String,
    description: String,
    date: Date,
    pointsAwarded: Number,
  }],
  logoUrl: String,
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// AI Chat History Schema
const chatHistorySchema = new Schema({
  userId: {
    type: String,
    required: true,
  },
  sessionId: {
    type: String,
    required: true,
  },
  messages: [{
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Create indexes for better performance
userProfileSchema.index({ userId: 1 });
userProfileSchema.index({ email: 1 });
userProfileSchema.index({ hallTicket: 1 });
userProfileSchema.index({ activityPoints: -1 }); // For leaderboard

activityPointsSchema.index({ userId: 1, createdAt: -1 });
activityPointsSchema.index({ type: 1 });
activityPointsSchema.index({ category: 1 });

notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ isRead: 1 });

eventSchema.index({ startDate: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ status: 1 });

clubSchema.index({ category: 1 });
clubSchema.index({ isActive: 1 });

chatHistorySchema.index({ userId: 1, sessionId: 1 });
chatHistorySchema.index({ createdAt: -1 });

// Export models
export const UserProfile = mongoose.models.UserProfile || mongoose.model<IUserProfile>('UserProfile', userProfileSchema);
export const ActivityPoints = mongoose.models.ActivityPoints || mongoose.model<IActivityPoints>('ActivityPoints', activityPointsSchema);
export const Notification = mongoose.models.Notification || mongoose.model<INotification>('Notification', notificationSchema);
export const Event = mongoose.models.Event || mongoose.model('Event', eventSchema);
export const Club = mongoose.models.Club || mongoose.model('Club', clubSchema);
export const ChatHistory = mongoose.models.ChatHistory || mongoose.model('ChatHistory', chatHistorySchema);
