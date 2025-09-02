import mongoose from 'mongoose';

// User Profile Schema
const userProfileSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  displayName: { type: String, required: true },
  fullName: { type: String },
  hallTicket: { type: String },
  phone: { type: String },
  department: { type: String },
  academicYear: { type: String },
  profilePictureUrl: { type: String },
  activityPoints: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive', 'banned'], default: 'active' },
  isProfileComplete: { type: Boolean, default: false },
  isFirstTimeLogin: { type: Boolean, default: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  dailyClaims: {
    checkIn: { type: Date },
    profileView: { type: Date },
    activity: { type: Date },
    event: { type: Date }
  }
}, {
  timestamps: true // This adds createdAt and updatedAt automatically
});

// Activity Point Schema
const activityPointSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  points: { type: Number, required: true },
  reason: { type: String, required: true },
  type: { type: String, enum: ['earned', 'spent', 'bonus', 'penalty'], required: true },
  createdBy: { type: String } // For admin-added points
}, {
  timestamps: true
});

// Create models
export const UserProfile = mongoose.model('UserProfile', userProfileSchema);
export const ActivityPoint = mongoose.model('ActivityPoint', activityPointSchema);

// MongoDB connection
class MongoDBService {
  private static instance: MongoDBService;
  private isConnected = false;

  public static getInstance(): MongoDBService {
    if (!MongoDBService.instance) {
      MongoDBService.instance = new MongoDBService();
    }
    return MongoDBService.instance;
  }

  async connect(): Promise<void> {
    if (this.isConnected) return;

    try {
      const mongoUri = import.meta.env.VITE_MONGODB_URI || process.env.MONGODB_URI;
      if (!mongoUri) {
        throw new Error('MongoDB URI not found in environment variables');
      }

      await mongoose.connect(mongoUri);
      this.isConnected = true;
      console.log('Connected to MongoDB');
    } catch (error) {
      console.error('MongoDB connection error:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (!this.isConnected) return;

    try {
      await mongoose.disconnect();
      this.isConnected = false;
      console.log('Disconnected from MongoDB');
    } catch (error) {
      console.error('MongoDB disconnection error:', error);
      throw error;
    }
  }

  isConnectedToMongoDB(): boolean {
    return this.isConnected && mongoose.connection.readyState === 1;
  }
}

export default MongoDBService;
