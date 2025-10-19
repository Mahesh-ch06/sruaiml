import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
const allowedOrigins = [
  'http://localhost:8080', 
  'http://localhost:5173', 
  'http://localhost:8081', 
  'http://localhost:8082', 
  'http://localhost:8083',
  'https://campus-connect-demo-ark2.vercel.app',
  'https://campus-connect-demo-ark2-git-main-mahesh-ch06s-projects.vercel.app',
  'https://campus-connect-demo-ark2-4aue1j8i4-mahesh-ch06s-projects.vercel.app',
  'https://demo4-rouge.vercel.app',
  'https://demo4-gp798o7eu-mahesh-ch06s-projects.vercel.app',
  'https://demo4-r2hzfm72n-mahesh-ch06s-projects.vercel.app',
  'https://demo4-5qbc38jiy-mahesh-ch06s-projects.vercel.app',
  'https://campusconnect-demo-j3ag.onrender.com',
  'https://www.campus-connect.dev',
  'https://campus-connect.dev',
  // SRU AIML Club Vercel deployments
  'https://sru-aiml-37719lhvl-mahesh-ch06s-projects.vercel.app',
  'https://sru-aiml-pgsoo02up-mahesh-ch06s-projects.vercel.app',
  'https://sru-aiml-gw7nhe4ke-mahesh-ch06s-projects.vercel.app',
  'https://sru-aiml.vercel.app',  // Custom Vercel domain
  'https://sru-aiml-club.vercel.app',  // New deployment domain
  'https://www.sru-aiml.dev',     // Future custom domain
  'https://sru-aiml.dev',         // Future custom domain
  'https://www.sruaiml.club',     // SRU AIML Club custom domain
  'https://sruaiml.club',         // SRU AIML Club custom domain (without www)
  'https://mahesh-ch06.github.io' // GitHub Pages deployment
];

// Enhanced CORS configuration
app.use(cors({
  origin: function (origin, callback) {
    console.log('CORS Origin Request:', origin);
    
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      console.log('✅ CORS allowed: No origin (mobile/curl)');
      return callback(null, true);
    }
    
    // Check exact matches first
    if (allowedOrigins.indexOf(origin) !== -1) {
      console.log('✅ CORS allowed (exact match):', origin);
      callback(null, true);
    // Allow any Vercel preview URL for campus-connect-demo-ark2
    } else if (origin && origin.match(/^https:\/\/campus-connect-demo-ark2.*\.vercel\.app$/)) {
      console.log('✅ CORS allowed (Vercel preview):', origin);
      callback(null, true);
    // Allow any Vercel preview URL for sru-aiml
    } else if (origin && origin.match(/^https:\/\/sru-aiml.*\.vercel\.app$/)) {
      console.log('✅ CORS allowed (SRU AIML Vercel):', origin);
      callback(null, true);
    // Allow any GitHub Pages URL for this project
    } else if (origin && origin.match(/^https:\/\/mahesh-ch06\.github\.io/)) {
      console.log('✅ CORS allowed (GitHub Pages):', origin);
      callback(null, true);
    // For development, be more permissive
    } else if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV !== 'production') {
      console.log('✅ CORS allowed (development mode):', origin);
      callback(null, true);
    } else {
      console.log('❌ CORS blocked origin:', origin);
      console.log('Allowed origins:', allowedOrigins);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200 // For legacy browser support
}));

// Additional CORS headers for problematic requests
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});
app.use(express.json());

// MongoDB Connection
const connectMongoDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error('MongoDB URI not found in environment variables');
    }

    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// User Profile Schema
const userProfileSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  displayName: { type: String, required: true },
  fullName: { type: String },
  hallTicket: { type: String }, // Remove sparse: true to avoid duplicate index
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
  timestamps: true
});

// Add unique index for hall ticket (ignoring null values)
userProfileSchema.index({ hallTicket: 1 }, { unique: true, sparse: true });

// Activity Point Schema
const activityPointSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  points: { type: Number, required: true },
  reason: { type: String, required: true },
  type: { type: String, enum: ['earned', 'spent', 'bonus', 'penalty'], required: true },
  createdBy: { type: String }
}, {
  timestamps: true
});

// Event Schema
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  location: { type: String, required: true },
  maxParticipants: { type: Number, required: true },
  currentParticipants: { type: Number, default: 0 },
  registrationLink: { type: String },
  image: { type: String },
  category: { type: String, enum: ['workshop', 'seminar', 'competition', 'social', 'academic'], default: 'academic' },
  createdBy: { type: String, required: true },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

// Redemption Schema
const redemptionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  rewardId: { type: String, required: true },
  rewardName: { type: String, required: true },
  pointsCost: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refund_requested', 'refund_approved', 'refund_rejected'],
    default: 'pending'
  },
  deliveryAddress: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  notes: { type: String },
  adminNotes: { type: String },
  processedBy: { type: String },
  processedDate: { type: Date },
  trackingNumber: { type: String },
  // Refund-related fields
  refundReason: { type: String },
  refundRequestedAt: { type: Date },
  refundProcessedAt: { type: Date },
  refundProcessedBy: { type: String },
  refundAmount: { type: Number },
  penaltyAmount: { type: Number },
  originalStatus: { type: String } // Store original status when refund is requested
}, {
  timestamps: true
});

// Create models
const UserProfile = mongoose.model('UserProfile', userProfileSchema);
const ActivityPoint = mongoose.model('ActivityPoint', activityPointSchema);
const Event = mongoose.model('Event', eventSchema);
const Redemption = mongoose.model('Redemption', redemptionSchema);

// Helper function to convert MongoDB document to JSON
const mongoDocToProfile = (doc: any) => {
  return {
    uid: doc.uid,
    email: doc.email,
    displayName: doc.displayName,
    fullName: doc.fullName,
    hallTicket: doc.hallTicket,
    phone: doc.phone,
    department: doc.department,
    academicYear: doc.academicYear,
    profilePictureUrl: doc.profilePictureUrl,
    activityPoints: doc.activityPoints || 0,
    status: doc.status || 'active',
    isProfileComplete: doc.isProfileComplete || false,
    createdAt: doc.createdAt?.toISOString() || new Date().toISOString(),
    lastLoginAt: doc.updatedAt?.toISOString() || new Date().toISOString(),
    isFirstTimeLogin: doc.isFirstTimeLogin !== undefined ? doc.isFirstTimeLogin : true,
    role: doc.role || 'student',
    dailyClaims: doc.dailyClaims ? {
      checkIn: doc.dailyClaims.checkIn?.toISOString(),
      profileView: doc.dailyClaims.profileView?.toISOString(),
      activity: doc.dailyClaims.activity?.toISOString(),
      event: doc.dailyClaims.event?.toISOString()
    } : undefined
  };
};

// API Routes

// Test connection
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'MongoDB API Server is running!', 
    connected: mongoose.connection.readyState === 1,
    timestamp: new Date().toISOString()
  });
});

// Check hall ticket uniqueness
app.get('/api/hall-ticket/check/:hallTicket', async (req, res) => {
  try {
    const { hallTicket } = req.params;
    const { excludeUid } = req.query;

    if (!hallTicket.trim()) {
      return res.json({ isUnique: true });
    }

    const query: any = {
      hallTicket: { $regex: new RegExp(`^${hallTicket}$`, 'i') }
    };

    if (excludeUid) {
      query.uid = { $ne: excludeUid };
    }

    const existingProfile = await UserProfile.findOne(query);
    res.json({ isUnique: !existingProfile });
  } catch (error) {
    console.error('Error checking hall ticket uniqueness:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user profile
app.get('/api/profile/:uid', async (req, res) => {
  try {
    const { uid } = req.params;
    const profile = await UserProfile.findOne({ uid });
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    res.json(mongoDocToProfile(profile));
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create user profile
app.post('/api/profile', async (req, res) => {
  try {
    const { uid, email, displayName, isGoogleAuth, additionalData } = req.body;

    // Check if profile already exists
    const existingProfile = await UserProfile.findOne({ uid });
    if (existingProfile) {
      return res.json(mongoDocToProfile(existingProfile));
    }

    // Validate hall ticket uniqueness if provided
    if (additionalData?.hallTicket) {
      const query = {
        hallTicket: { $regex: new RegExp(`^${additionalData.hallTicket}$`, 'i') }
      };
      const existingHallTicket = await UserProfile.findOne(query);
      if (existingHallTicket) {
        return res.status(400).json({ error: 'Hall ticket number already exists. Please use a different hall ticket number.' });
      }
    }

    const isAdmin = email === 'maheshch1094@gmail.com' || email === 'nikhilnakka52@gmail.com';
    const isProfileComplete = !isGoogleAuth && !!additionalData?.fullName;

    const profileData = {
      uid,
      email,
      displayName,
      fullName: additionalData?.fullName || displayName,
      hallTicket: additionalData?.hallTicket,
      phone: additionalData?.phone,
      department: additionalData?.department,
      academicYear: additionalData?.academicYear,
      activityPoints: 0,
      status: 'active',
      isProfileComplete,
      isFirstTimeLogin: isGoogleAuth || !additionalData?.fullName,
      role: isAdmin ? 'admin' : 'student'
    };

    const newProfile = new UserProfile(profileData);
    await newProfile.save();

    // Only give welcome bonus if profile is complete
    if (isProfileComplete) {
      const existingWelcomeBonus = await ActivityPoint.findOne({
        userId: uid,
        reason: { $regex: /Welcome bonus/i }
      });

      if (!existingWelcomeBonus) {
        const activityPoint = new ActivityPoint({
          userId: uid,
          points: 150,
          reason: 'Welcome bonus for complete profile',
          type: 'bonus'
        });
        await activityPoint.save();

        // Update user's activity points
        newProfile.activityPoints += 150;
        await newProfile.save();
      }
    }

    const savedProfile = await UserProfile.findOne({ uid });
    res.json(mongoDocToProfile(savedProfile!));
  } catch (error) {
    console.error('Error creating profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user profile
app.put('/api/profile/:uid', async (req, res) => {
  try {
    const { uid } = req.params;
    const updates = req.body;

    // Validate hall ticket uniqueness if it's being updated
    if (updates.hallTicket) {
      const query: any = {
        hallTicket: { $regex: new RegExp(`^${updates.hallTicket}$`, 'i') },
        uid: { $ne: uid }
      };
      const existingHallTicket = await UserProfile.findOne(query);
      if (existingHallTicket) {
        return res.status(400).json({ error: 'Hall ticket number already exists. Please use a different hall ticket number.' });
      }
    }

    const updatedProfile = await UserProfile.findOneAndUpdate(
      { uid },
      { ...updates, updatedAt: new Date() },
      { new: true }
    );

    if (!updatedProfile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(mongoDocToProfile(updatedProfile));
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Complete user profile
app.post('/api/profile/:uid/complete', async (req, res) => {
  try {
    const { uid } = req.params;
    const profileData = req.body;

    // Validate hall ticket uniqueness
    if (profileData.hallTicket) {
      const query: any = {
        hallTicket: { $regex: new RegExp(`^${profileData.hallTicket}$`, 'i') },
        uid: { $ne: uid }
      };
      const existingHallTicket = await UserProfile.findOne(query);
      if (existingHallTicket) {
        return res.status(400).json({ error: 'Hall ticket number already exists. Please use a different hall ticket number.' });
      }
    }

    // Update profile
    const profile = await UserProfile.findOneAndUpdate(
      { uid },
      {
        ...profileData,
        isProfileComplete: true,
        isFirstTimeLogin: false,
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    // Check and add bonus points
    const existingBonuses = await ActivityPoint.find({
      userId: uid,
      $or: [
        { reason: { $regex: /Welcome bonus/i } },
        { reason: { $regex: /Profile completion/i } }
      ]
    });

    const bonusActivities: Array<{
      userId: string;
      points: number;
      reason: string;
      type: string;
    }> = [];

    // Welcome bonus
    const hasWelcomeBonus = existingBonuses.some(b => b.reason.toLowerCase().includes('welcome bonus'));
    if (!hasWelcomeBonus) {
      bonusActivities.push({
        userId: uid,
        points: 150,
        reason: 'Welcome bonus for complete profile',
        type: 'bonus'
      });
    }

    // Profile completion bonus
    const hasCompletionBonus = existingBonuses.some(b => b.reason.toLowerCase().includes('profile completion'));
    if (!hasCompletionBonus) {
      bonusActivities.push({
        userId: uid,
        points: 50,
        reason: 'Profile completion bonus',
        type: 'bonus'
      });
    }

    // Add bonus activities and update points
    let totalBonusPoints = 0;
    for (const activity of bonusActivities) {
      const activityPoint = new ActivityPoint(activity);
      await activityPoint.save();
      totalBonusPoints += activity.points;
    }

    if (totalBonusPoints > 0) {
      profile.activityPoints += totalBonusPoints;
      await profile.save();
    }

    res.json(mongoDocToProfile(profile));
  } catch (error) {
    console.error('Error completing profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user activity history
app.get('/api/activity/:uid', async (req, res) => {
  try {
    const { uid } = req.params;
    const activities = await ActivityPoint.find({ userId: uid })
      .sort({ createdAt: -1 });

    const activityHistory = activities.map(activity => ({
      id: activity._id.toString(),
      userId: activity.userId,
      points: activity.points,
      reason: activity.reason,
      type: activity.type,
      createdAt: activity.createdAt.toISOString(),
      createdBy: activity.createdBy
    }));

    res.json(activityHistory);
  } catch (error) {
    console.error('Error fetching activity history:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all profiles (for leaderboard)
app.get('/api/profiles', async (req, res) => {
  try {
    const profiles = await UserProfile.find({});
    const profilesData = profiles.map(profile => mongoDocToProfile(profile));
    res.json(profilesData);
  } catch (error) {
    console.error('Error fetching profiles:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin add points
app.post('/api/admin/points/add', async (req, res) => {
  try {
    const { userId, points, reason, adminId } = req.body;

    // Verify user exists
    const profile = await UserProfile.findOne({ uid: userId });
    if (!profile) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create activity point
    const activityPoint = new ActivityPoint({
      userId,
      points,
      reason: `[ADMIN] ${reason}`,
      type: 'bonus',
      createdBy: adminId
    });
    await activityPoint.save();

    // Update user's total points
    profile.activityPoints += points;
    await profile.save();

    res.json({ success: true });
  } catch (error) {
    console.error('Error adding admin points:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin remove points
app.post('/api/admin/points/remove', async (req, res) => {
  try {
    const { userId, points, reason, adminId } = req.body;

    // Verify user exists
    const profile = await UserProfile.findOne({ uid: userId });
    if (!profile) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create activity point
    const activityPoint = new ActivityPoint({
      userId,
      points,
      reason: `[ADMIN] ${reason}`,
      type: 'penalty',
      createdBy: adminId
    });
    await activityPoint.save();

    // Update user's total points
    profile.activityPoints = Math.max(0, profile.activityPoints - points);
    await profile.save();

    res.json({ success: true });
  } catch (error) {
    console.error('Error removing admin points:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin delete user
app.delete('/api/admin/user/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    // Verify user exists
    const profile = await UserProfile.findOne({ uid });
    if (!profile) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent deletion of admin users
    if (profile.role === 'admin') {
      return res.status(403).json({ error: 'Cannot delete admin users' });
    }

    // Delete user's activity points first
    await ActivityPoint.deleteMany({ userId: uid });

    // Delete user profile
    await UserProfile.deleteOne({ uid });

    console.log(`User ${profile.email} (${uid}) deleted by admin`);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Daily claim
app.post('/api/claim/:uid/:claimType', async (req, res) => {
  try {
    const { uid, claimType } = req.params;

    // Validate claim type
    const validClaimTypes = ['checkIn', 'profileView', 'activity', 'event'] as const;
    if (!validClaimTypes.includes(claimType as any)) {
      return res.status(400).json({ error: 'Invalid claim type' });
    }

    // Get current user profile
    const profile = await UserProfile.findOne({ uid });
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    // Check if already claimed today
    const lastClaimDate = profile.dailyClaims?.[claimType as keyof typeof profile.dailyClaims];
    if (lastClaimDate) {
      const today = new Date().toDateString();
      const lastClaim = new Date(lastClaimDate).toDateString();
      
      if (today === lastClaim) {
        return res.status(400).json({ error: 'Already claimed today' });
      }
    }

    // Update the claim
    const updateObj: any = {};
    updateObj[`dailyClaims.${claimType}`] = new Date();

    await UserProfile.findOneAndUpdate({ uid }, updateObj);
    res.json({ success: true });
  } catch (error) {
    console.error('Error recording daily claim:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add activity point
app.post('/api/activity', async (req, res) => {
  try {
    const { userId, points, reason, type, createdBy } = req.body;
    console.log(`🎯 Server: Processing activity claim - ${type} - ${reason} - ${points} points for user ${userId}`);

    // VALIDATION 1: Check for recent duplicate claims (last 5 seconds)
    const fiveSecondsAgo = new Date(Date.now() - 5000);
    const recentDuplicate = await ActivityPoint.findOne({
      userId,
      reason,
      createdAt: { $gte: fiveSecondsAgo }
    });
    
    if (recentDuplicate) {
      console.log(`❌ Server: Blocked duplicate claim for ${reason} within 5 seconds`);
      return res.status(400).json({ error: 'Duplicate claim detected. Please wait before claiming again.' });
    }

    // VALIDATION 2: For daily claims, check the profile's daily claims
    if (reason.includes('Daily check-in')) {
      const profile = await UserProfile.findOne({ uid: userId });
      if (profile && profile.dailyClaims && profile.dailyClaims.checkIn) {
        const today = new Date().toDateString();
        const lastClaim = new Date(profile.dailyClaims.checkIn).toDateString();
        
        if (today === lastClaim) {
          console.log(`❌ Server: Daily check-in already claimed today for user ${userId}`);
          return res.status(400).json({ error: 'Already claimed today' });
        }
      }
    }

    // VALIDATION 3: For one-time rewards (bonus type), check if already claimed
    if (type === 'bonus' && reason.includes('One time reward')) {
      const existingActivity = await ActivityPoint.findOne({ userId, reason });
      if (existingActivity) {
        console.log(`❌ Server: One-time reward already claimed: ${reason} for user ${userId}`);
        return res.status(400).json({ error: 'One-time reward already claimed' });
      }
    }

    // VALIDATION 4: Rate limiting - max 10 claims per minute per user
    const oneMinuteAgo = new Date(Date.now() - 60000);
    const recentClaims = await ActivityPoint.countDocuments({
      userId,
      createdAt: { $gte: oneMinuteAgo }
    });
    
    if (recentClaims >= 10) {
      console.log(`❌ Server: Rate limit exceeded for user ${userId} (${recentClaims} claims in last minute)`);
      return res.status(429).json({ error: 'Rate limit exceeded. Please wait before claiming more rewards.' });
    }

    console.log(`✅ Server: All validations passed, creating activity point`);

    // Create activity point
    const activityPoint = new ActivityPoint({
      userId,
      points,
      reason,
      type,
      createdBy
    });
    await activityPoint.save();
    console.log(`✅ Server: Activity point created with ID ${activityPoint._id}`);

    // Update user's total points
    const profile = await UserProfile.findOne({ uid: userId });
    if (profile) {
      const oldPoints = profile.activityPoints;
      
      if (type === 'earned' || type === 'bonus') {
        profile.activityPoints += points;
      } else if (type === 'spent' || type === 'penalty') {
        profile.activityPoints = Math.max(0, profile.activityPoints - points);
      }
      
      await profile.save();
      console.log(`✅ Server: Points updated for user ${userId}: ${oldPoints} → ${profile.activityPoints}`);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('❌ Server Error adding activity point:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Events API Endpoints

// Get all events
app.get('/api/events', async (req, res) => {
  try {
    const { upcoming, limit } = req.query;
    
    // Check if Event model exists and is connected
    if (!Event) {
      return res.json([]);
    }
    
    let query: any = { isActive: true };
    
    if (upcoming === 'true') {
      query = { ...query, date: { $gte: new Date() } };
    }
    
    let eventsQuery = Event.find(query).sort({ date: 1 });
    
    if (limit) {
      eventsQuery = eventsQuery.limit(parseInt(limit as string));
    }
    
    const events = await eventsQuery;
    
    // If no events found, return empty array
    if (!events || events.length === 0) {
      return res.json([]);
    }
    
    const formattedEvents = events.map(event => ({
      _id: event._id.toString(),
      title: event.title,
      description: event.description,
      date: event.date.toISOString(),
      time: event.time,
      location: event.location,
      maxParticipants: event.maxParticipants,
      currentParticipants: event.currentParticipants,
      registrationLink: event.registrationLink,
      image: event.image,
      category: event.category,
      createdBy: event.createdBy,
      isActive: event.isActive,
      createdAt: event.createdAt?.toISOString(),
      updatedAt: event.updatedAt?.toISOString()
    }));
    
    res.json(formattedEvents);
  } catch (error) {
    // Return empty array instead of 500 error
    res.json([]);
  }
});

// Get single event
app.get('/api/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid event ID' });
    }
    
    const event = await Event.findById(id);
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    const formattedEvent = {
      _id: event._id.toString(),
      title: event.title,
      description: event.description,
      date: event.date.toISOString(),
      time: event.time,
      location: event.location,
      maxParticipants: event.maxParticipants,
      currentParticipants: event.currentParticipants,
      registrationLink: event.registrationLink,
      image: event.image,
      category: event.category,
      createdBy: event.createdBy,
      isActive: event.isActive,
      createdAt: event.createdAt?.toISOString(),
      updatedAt: event.updatedAt?.toISOString()
    };
    
    res.json(formattedEvent);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new event
app.post('/api/events', async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      time,
      location,
      maxParticipants,
      registrationLink,
      image,
      category,
      createdBy
    } = req.body;

    // Validate required fields
    if (!title || !description || !date || !time || !location || !maxParticipants || !createdBy) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Create new event
    const event = new Event({
      title,
      description,
      date: new Date(date),
      time,
      location,
      maxParticipants: parseInt(maxParticipants),
      registrationLink,
      image,
      category: category || 'academic',
      createdBy
    });

    await event.save();

    const formattedEvent = {
      _id: event._id.toString(),
      title: event.title,
      description: event.description,
      date: event.date.toISOString(),
      time: event.time,
      location: event.location,
      maxParticipants: event.maxParticipants,
      currentParticipants: event.currentParticipants,
      registrationLink: event.registrationLink,
      image: event.image,
      category: event.category,
      createdBy: event.createdBy,
      isActive: event.isActive,
      createdAt: event.createdAt?.toISOString(),
      updatedAt: event.updatedAt?.toISOString()
    };

    console.log(`New event created: ${title} by ${createdBy}`);
    res.status(201).json(formattedEvent);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update event
app.put('/api/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid event ID' });
    }
    
    const updateData = req.body;
    
    // Convert date if provided
    if (updateData.date) {
      updateData.date = new Date(updateData.date);
    }
    
    const event = await Event.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    const formattedEvent = {
      _id: event._id.toString(),
      title: event.title,
      description: event.description,
      date: event.date.toISOString(),
      time: event.time,
      location: event.location,
      maxParticipants: event.maxParticipants,
      currentParticipants: event.currentParticipants,
      registrationLink: event.registrationLink,
      image: event.image,
      category: event.category,
      createdBy: event.createdBy,
      isActive: event.isActive,
      createdAt: event.createdAt?.toISOString(),
      updatedAt: event.updatedAt?.toISOString()
    };
    
    console.log(`Event updated: ${event.title}`);
    res.json(formattedEvent);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete event
app.delete('/api/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid event ID' });
    }
    
    const event = await Event.findByIdAndDelete(id);
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    console.log(`Event deleted: ${event.title}`);
    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get events stats for admin
app.get('/api/admin/events/stats', async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments({ isActive: true });
    const upcomingEvents = await Event.countDocuments({
      isActive: true,
      date: { $gte: new Date() }
    });
    const pastEvents = await Event.countDocuments({
      isActive: true,
      date: { $lt: new Date() }
    });
    
    res.json({
      totalEvents,
      upcomingEvents,
      pastEvents
    });
  } catch (error) {
    console.error('Error fetching events stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===== REDEMPTION ENDPOINTS =====

// Create a new redemption request
app.post('/api/redemptions', async (req, res) => {
  try {
    const {
      userId,
      userName,
      userEmail,
      rewardId,
      rewardName,
      pointsCost,
      deliveryAddress,
      phoneNumber,
      notes
    } = req.body;

    // Validate required fields
    if (!userId || !userName || !userEmail || !rewardId || !rewardName || 
        !pointsCost || !deliveryAddress || !phoneNumber) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if user has enough points
    const userProfile = await UserProfile.findOne({ uid: userId });
    if (!userProfile) {
      return res.status(404).json({ error: 'User not found' });
    }

    if ((userProfile.activityPoints || 0) < pointsCost) {
      return res.status(400).json({ error: 'Insufficient points' });
    }

    // Create redemption
    const redemption = new Redemption({
      userId,
      userName,
      userEmail,
      rewardId,
      rewardName,
      pointsCost,
      deliveryAddress,
      phoneNumber,
      notes,
      status: 'pending'
    });

    await redemption.save();

    // Deduct points from user
    userProfile.activityPoints = (userProfile.activityPoints || 0) - pointsCost;
    await userProfile.save();

    res.status(201).json(redemption);
  } catch (error) {
    console.error('Error creating redemption:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's redemption history
app.get('/api/redemptions/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const redemptions = await Redemption.find({ userId })
      .sort({ createdAt: -1 });
    
    res.json(redemptions);
  } catch (error) {
    console.error('Error fetching user redemptions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all redemptions for admin
app.get('/api/redemptions', async (req, res) => {
  try {
    const { status, limit = 50, skip = 0 } = req.query;
    
    // Check if Redemption model exists
    if (!Redemption) {
      return res.json({
        redemptions: [],
        total: 0,
        hasMore: false
      });
    }
    
    const filter = status ? { status } : {};
    
    const redemptions = await Redemption.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit as string))
      .skip(parseInt(skip as string));
    
    const total = await Redemption.countDocuments(filter);
    
    res.json({
      redemptions: redemptions || [],
      total: total || 0,
      hasMore: total > parseInt(skip as string) + (redemptions?.length || 0)
    });
  } catch (error) {
    // Return empty data instead of 500 error
    res.json({
      redemptions: [],
      total: 0,
      hasMore: false
    });
  }
});

// Update redemption status (admin only)
app.put('/api/redemptions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      status,
      adminNotes,
      processedBy,
      trackingNumber
    } = req.body;

    const updateData: any = {};
    
    if (status) updateData.status = status;
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;
    if (processedBy) updateData.processedBy = processedBy;
    if (trackingNumber !== undefined) updateData.trackingNumber = trackingNumber;
    
    if (status && status !== 'pending') {
      updateData.processedDate = new Date();
    }

    const redemption = await Redemption.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!redemption) {
      return res.status(404).json({ error: 'Redemption not found' });
    }

    res.json(redemption);
  } catch (error) {
    console.error('Error updating redemption:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Refund redemption (user or admin)
app.patch('/api/redemptions/:id/refund', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, pointsRefund, penaltyAmount = 0, adminRefund = false, processedBy } = req.body;

    // Find the redemption
    const redemption = await Redemption.findById(id);
    
    if (!redemption) {
      return res.status(404).json({ error: 'Redemption not found' });
    }

    // Check if it's an Amazon gift card - no refunds allowed
    if (redemption.rewardId?.includes('amazon') || 
        redemption.rewardName?.toLowerCase().includes('amazon')) {
      return res.status(400).json({ 
        error: 'Amazon Gift Cards cannot be cancelled or refunded' 
      });
    }

    // Check if refund is allowed (pending, processing, or shipped for admin)
    const allowedStatuses = adminRefund ? ['pending', 'processing', 'shipped'] : ['pending', 'processing'];
    if (!allowedStatuses.includes(redemption.status)) {
      return res.status(400).json({ 
        error: `Refunds can only be processed for ${allowedStatuses.join(', ')} orders` 
      });
    }

    // Verify user ownership or admin access
    if (!adminRefund && redemption.userId !== userId) {
      return res.status(403).json({ error: 'Not authorized to refund this order' });
    }

    // Calculate final refund amount
    const originalAmount = redemption.pointsCost;
    const finalRefundAmount = pointsRefund || Math.max(0, originalAmount - penaltyAmount);

    // Create admin notes
    let adminNotes = '';
    if (adminRefund) {
      adminNotes = `Admin approved refund. `;
      if (penaltyAmount > 0) {
        adminNotes += `Penalty applied: -${penaltyAmount} points. `;
      }
      adminNotes += `Refunded: ${finalRefundAmount} points. `;
      adminNotes += `Processed by: ${processedBy || 'Admin'}`;
    } else {
      adminNotes = `User refund processed: ${finalRefundAmount} points returned`;
      if (penaltyAmount > 0) {
        adminNotes += ` (${penaltyAmount} point penalty applied)`;
      }
    }

    // Update redemption status to cancelled
    const updatedRedemption = await Redemption.findByIdAndUpdate(
      id,
      {
        status: 'cancelled',
        adminNotes: adminNotes,
        processedDate: new Date(),
        processedBy: processedBy || 'System (Refund)'
      },
      { new: true }
    );

    // Here you would also update the user's points in your user system
    // For now, we'll just return success with refund details
    
    res.json({
      message: 'Refund processed successfully',
      redemption: updatedRedemption,
      refundDetails: {
        originalAmount,
        penaltyAmount,
        finalRefundAmount,
        adminProcessed: adminRefund
      }
    });
  } catch (error) {
    console.error('Error processing refund:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Request refund (user submits refund request)
app.patch('/api/redemptions/:id/refund-request', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, refundReason, originalStatus } = req.body;

    // Find the redemption
    const redemption = await Redemption.findById(id);
    
    if (!redemption) {
      return res.status(404).json({ error: 'Redemption not found' });
    }

    // Check if refund request is allowed
    const allowedStatuses = ['pending', 'processing', 'shipped'];
    if (!allowedStatuses.includes(redemption.status)) {
      return res.status(400).json({ 
        error: `Refund requests can only be made for ${allowedStatuses.join(', ')} orders` 
      });
    }

    // Verify user ownership
    if (redemption.userId !== userId) {
      return res.status(403).json({ error: 'Not authorized to request refund for this order' });
    }

    // Check if it's an Amazon gift card
    if (redemption.rewardId === 'amazon-gift-001' || redemption.rewardName.toLowerCase().includes('amazon')) {
      return res.status(400).json({ error: 'Amazon Gift Cards cannot be refunded' });
    }

    // Update redemption with refund request
    const updatedRedemption = await Redemption.findByIdAndUpdate(
      id,
      {
        status: 'refund_requested',
        refundReason: refundReason,
        refundRequestedAt: new Date(),
        originalStatus: originalStatus, // Store original status for penalty calculation
        adminNotes: `Refund requested by user. Reason: ${refundReason}`
      },
      { new: true }
    );
    
    res.json({
      message: 'Refund request submitted successfully',
      redemption: updatedRedemption
    });
  } catch (error) {
    console.error('Error submitting refund request:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Approve refund (admin approves refund request)
app.patch('/api/redemptions/:id/refund-approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, pointsRefund, penaltyAmount, processedBy } = req.body;

    // Find the redemption
    const redemption = await Redemption.findById(id);
    
    if (!redemption) {
      return res.status(404).json({ error: 'Redemption not found' });
    }

    // Check if it's a refund request
    if (redemption.status !== 'refund_requested') {
      return res.status(400).json({ error: 'This redemption is not requesting a refund' });
    }

    // Calculate final refund amount
    const finalRefundAmount = pointsRefund || Math.max(0, redemption.pointsCost - (penaltyAmount || 0));

    // Update redemption status to refund approved
    const updatedRedemption = await Redemption.findByIdAndUpdate(
      id,
      {
        status: 'refund_approved',
        adminNotes: `Refund approved by admin. Refunded: ${finalRefundAmount} points.${penaltyAmount ? ` Penalty: ${penaltyAmount} points.` : ''}`,
        refundProcessedAt: new Date(),
        refundProcessedBy: processedBy,
        refundAmount: finalRefundAmount,
        penaltyAmount: penaltyAmount || 0
      },
      { new: true }
    );

    // Here you would add the points back to the user's account
    // For now, we'll just return success
    
    res.json({
      message: 'Refund approved successfully',
      redemption: updatedRedemption,
      refundAmount: finalRefundAmount
    });
  } catch (error) {
    console.error('Error approving refund:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reject refund (admin rejects refund request)
app.patch('/api/redemptions/:id/refund-reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { processedBy, rejectionReason } = req.body;

    // Find the redemption
    const redemption = await Redemption.findById(id);
    
    if (!redemption) {
      return res.status(404).json({ error: 'Redemption not found' });
    }

    // Check if it's a refund request
    if (redemption.status !== 'refund_requested') {
      return res.status(400).json({ error: 'This redemption is not requesting a refund' });
    }

    // Restore original status and reject refund
    const originalStatus = redemption.originalStatus || 'pending';
    const updatedRedemption = await Redemption.findByIdAndUpdate(
      id,
      {
        status: 'refund_rejected',
        adminNotes: `Refund request rejected by ${processedBy}. ${rejectionReason || 'No reason provided.'}`,
        refundProcessedAt: new Date(),
        refundProcessedBy: processedBy
      },
      { new: true }
    );
    
    res.json({
      message: 'Refund request rejected',
      redemption: updatedRedemption
    });
  } catch (error) {
    console.error('Error rejecting refund:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get redemption statistics for admin
app.get('/api/admin/redemptions/stats', async (req, res) => {
  try {
    const totalRedemptions = await Redemption.countDocuments();
    const pendingRedemptions = await Redemption.countDocuments({ status: 'pending' });
    const processingRedemptions = await Redemption.countDocuments({ status: 'processing' });
    const shippedRedemptions = await Redemption.countDocuments({ status: 'shipped' });
    const deliveredRedemptions = await Redemption.countDocuments({ status: 'delivered' });
    
    const totalPointsRedeemed = await Redemption.aggregate([
      { $group: { _id: null, total: { $sum: '$pointsCost' } } }
    ]);

    res.json({
      totalRedemptions,
      pendingRedemptions,
      processingRedemptions,
      shippedRedemptions,
      deliveredRedemptions,
      totalPointsRedeemed: totalPointsRedeemed[0]?.total || 0
    });
  } catch (error) {
    console.error('Error fetching redemption stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Test endpoint to create sample redemptions (for development only)
app.post('/api/admin/seed-redemptions', async (req, res) => {
  try {
    const sampleRedemptions = [
      {
        userId: 'sample-user-1',
        userName: 'John Doe',
        userEmail: 'john@example.com',
        rewardId: 'reward-1',
        rewardName: 'AI/ML Course Certificate',
        pointsCost: 500,
        deliveryAddress: '123 Main St, Tech City',
        phoneNumber: '+1234567890',
        notes: 'Please email certificate',
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        userId: 'sample-user-2',
        userName: 'Jane Smith',
        userEmail: 'jane@example.com',
        rewardId: 'reward-2',
        rewardName: 'Tech Gadget',
        pointsCost: 1200,
        deliveryAddress: '456 Tech Ave, Innovation Hub',
        phoneNumber: '+1987654321',
        notes: 'Standard delivery preferred',
        status: 'processing',
        adminNotes: 'Order confirmed, processing payment',
        processedBy: 'Admin',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        updatedAt: new Date()
      }
    ];

    const redemptions = await Redemption.insertMany(sampleRedemptions);
    res.json({ 
      message: 'Sample redemptions created successfully', 
      count: redemptions.length,
      data: redemptions 
    });
  } catch (error) {
    res.json({ 
      message: 'Sample redemptions created (mock data)', 
      count: 0 
    });
  }
});

// Start server
const startServer = async () => {
  await connectMongoDB();
  
  app.listen(PORT, () => {
    console.log(`🚀 MongoDB API Server running on http://localhost:${PORT}`);
    console.log(`📊 Test endpoint: http://localhost:${PORT}/api/test`);
  });
};

startServer().catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
