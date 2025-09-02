const express = require('express');
const cors = require('cors');
require('dotenv').config();
const mongoose = require('mongoose');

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
  'https://campusconnect-demo-j3ag.onrender.com',
  'https://www.campus-connect.dev',
  'https://campus-connect.dev'
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Check exact matches first
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    // Allow any Vercel preview URL for campus-connect-demo-ark2
    } else if (origin && origin.match(/^https:\/\/campus-connect-demo-ark2.*\.vercel\.app$/)) {
      callback(null, true);
    } else {
      console.log('CORS blocked origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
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
  hallTicket: { type: String, sparse: true },
  phone: { type: String },
  department: { type: String },
  academicYear: { type: String },
  profilePictureUrl: { type: String },
  activityPoints: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive', 'banned'], default: 'active' },
  isProfileComplete: { type: Boolean, default: false },
  isFirstTimeLogin: { type: Boolean, default: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  lastLoginAt: { type: String },
}, {
  timestamps: true
});

// Add index for hall ticket uniqueness (excluding null values)
userProfileSchema.index({ hallTicket: 1 }, { unique: true, sparse: true });

const UserProfile = mongoose.model('UserProfile', userProfileSchema);

// Activity Point Schema
const activityPointSchema = new mongoose.Schema({
  uid: { type: String, required: true },
  pointType: { 
    type: String, 
    required: true,
    enum: ['signup_bonus', 'profile_completion', 'daily_claim', 'admin_reward', 'admin_deduction', 'event_participation', 'achievement']
  },
  points: { type: Number, required: true },
  reason: { type: String, required: true },
  adminId: { type: String }, // Only for admin-awarded points
  adminName: { type: String }, // Only for admin-awarded points
}, {
  timestamps: true
});

const ActivityPoint = mongoose.model('ActivityPoint', activityPointSchema);

// POST /api/profiles - Create new profile
app.post('/api/profiles', async (req, res) => {
  try {
    const { uid, email, displayName, isGoogleAuth, additionalData } = req.body;
    
    console.log('=== Creating Profile ===');
    console.log('UID:', uid);
    console.log('Email:', email);
    console.log('Display Name:', displayName);
    console.log('Is Google Auth:', isGoogleAuth);
    console.log('Additional Data:', additionalData);
    
    // Check if profile already exists
    const existingProfile = await UserProfile.findOne({ uid });
    if (existingProfile) {
      console.log('Profile already exists');
      return res.status(400).json({ error: 'Profile already exists' });
    }

    // Validate hall ticket uniqueness if provided
    if (additionalData?.hallTicket) {
      const existingHallTicket = await UserProfile.findOne({ 
        hallTicket: additionalData.hallTicket 
      });
      if (existingHallTicket) {
        console.log('Hall ticket already exists:', additionalData.hallTicket);
        return res.status(400).json({ error: 'Hall ticket number already exists' });
      }
    }

    // Determine if profile is complete
    const isProfileComplete = !isGoogleAuth && !!additionalData?.fullName;
    console.log('Profile Complete Status:', isProfileComplete);
    
    // Determine admin role
    const isAdmin = email === 'maheshch1094@gmail.com' || email === 'nikhilnakka52@gmail.com';
    
    // Calculate initial activity points
    let initialPoints = 0;
    if (isProfileComplete) {
      initialPoints = 150; // Complete signup bonus
      console.log('Awarding 150 points for complete profile');
    }
    
    // Create profile
    const profileData = {
      uid,
      email,
      displayName,
      fullName: additionalData?.fullName || '',
      hallTicket: additionalData?.hallTicket || null,
      phone: additionalData?.phone || '',
      department: additionalData?.department || '',
      academicYear: additionalData?.academicYear || '',
      profilePictureUrl: additionalData?.profilePictureUrl || '',
      activityPoints: initialPoints,
      isProfileComplete,
      role: isAdmin ? 'admin' : 'student',
      lastLoginAt: new Date().toISOString()
    };
    
    console.log('Creating profile with data:', profileData);
    const profile = new UserProfile(profileData);
    await profile.save();
    console.log('Profile saved successfully');

    // Create activity point record if points awarded
    if (initialPoints > 0) {
      console.log('Creating activity point record for', initialPoints, 'points');
      const activityPoint = new ActivityPoint({
        uid,
        pointType: 'signup_bonus', 
        points: initialPoints,
        reason: `Welcome bonus for complete profile signup`
      });
      await activityPoint.save();
      console.log('Activity point record saved');
    }

    console.log('=== Profile Creation Complete ===');
    res.status(201).json(profile);
  } catch (error) {
    console.error('❌ Error creating profile:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/profiles - Get all profiles (for leaderboard)
app.get('/api/profiles', async (req, res) => {
  try {
    // Check if this is for admin dashboard (needs all fields)
    const isAdmin = req.query.admin === 'true';
    
    let query;
    if (isAdmin) {
      // Return all fields for admin dashboard
      query = UserProfile.find({}).sort({ createdAt: -1 });
    } else {
      // Return limited fields for leaderboard
      query = UserProfile.find({}, {
        uid: 1,
        displayName: 1,
        fullName: 1,
        activityPoints: 1,
        department: 1,
        academicYear: 1,
        profilePictureUrl: 1,
        isProfileComplete: 1,
        role: 1
      }).sort({ activityPoints: -1 });
    }
    
    const profiles = await query;
    res.json(profiles);
  } catch (error) {
    console.error('Error fetching profiles:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/profile/:uid - Get user profile by UID (note: singular 'profile')
app.get('/api/profile/:uid', async (req, res) => {
  try {
    const { uid } = req.params;
    const profile = await UserProfile.findOne({ uid });
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    res.json(profile);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/profile/:uid - Update user profile  
app.put('/api/profile/:uid', async (req, res) => {
  try {
    const { uid } = req.params;
    const updates = req.body;
    
    const profile = await UserProfile.findOneAndUpdate(
      { uid },
      { ...updates, updatedAt: new Date() },
      { new: true }
    );
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    res.json(profile);
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/activity/:uid - Get user activity history
app.get('/api/activity/:uid', async (req, res) => {
  try {
    const { uid } = req.params;
    const activities = await ActivityPoint.find({ uid }).sort({ createdAt: -1 });
    res.json(activities);
  } catch (error) {
    console.error('Error fetching activity history:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/role/check - Check and update admin role
app.post('/api/admin/role/check', async (req, res) => {
  try {
    const { uid, email } = req.body;
    
    const isAdmin = email === 'maheshch1094@gmail.com' || email === 'nikhilnakka52@gmail.com';
    
    if (isAdmin) {
      await UserProfile.findOneAndUpdate(
        { uid },
        { role: 'admin' },
        { new: true }
      );
    }
    
    res.json({ isAdmin });
  } catch (error) {
    console.error('Error checking admin role:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/hall-ticket/check/:hallTicket - Check hall ticket uniqueness
app.get('/api/hall-ticket/check/:hallTicket', async (req, res) => {
  try {
    const { hallTicket } = req.params;
    const excludeUid = req.query.excludeUid;
    
    let query = { hallTicket };
    if (excludeUid) {
      query.uid = { $ne: excludeUid };
    }
    
    const existingProfile = await UserProfile.findOne(query);
    res.json({ isUnique: !existingProfile });
  } catch (error) {
    console.error('Error checking hall ticket:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/profiles/:uid - Get user profile (keeping for backward compatibility)
app.get('/api/profiles/:uid', async (req, res) => {
  try {
    const { uid } = req.params;
    const profile = await UserProfile.findOne({ uid });
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    res.json(profile);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: error.message });
  }
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ message: 'MongoDB API Server is running!', timestamp: new Date().toISOString() });
});

// Start server
const startServer = async () => {
  await connectMongoDB();
  
  app.listen(PORT, () => {
    console.log(`🚀 MongoDB API Server running on http://localhost:${PORT}`);
    console.log(`📊 Test endpoint: http://localhost:${PORT}/api/test`);
  });
};

startServer().catch(console.error);
