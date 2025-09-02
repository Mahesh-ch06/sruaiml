const express = require('express');
const cors = require('cors');
require('dotenv').config();
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3001;

// Updated CORS configuration with SRU AIML Club domains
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
  'https://sru-aiml.vercel.app',          // SRU AIML Club Vercel
  'https://sru-aiml-gw7nhe4ke-mahesh-ch06s-projects.vercel.app', // Latest deployment
  'https://campusconnect-demo-j3ag.onrender.com',
  'https://www.campus-connect.dev',      
  'https://campus-connect.dev',          
  'https://www.sru-aiml.dev',            // Future custom domain
  'https://sru-aiml.dev',                // Future custom domain
  'https://www.sruaiml.club',            // SRU AIML Club custom domain
  'https://sruaiml.club'                 // SRU AIML Club custom domain (without www)
];

app.use(cors({
  origin: function (origin, callback) {
    console.log('CORS Origin Request:', origin);
    
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Check exact matches first
    if (allowedOrigins.indexOf(origin) !== -1) {
      console.log('✅ CORS allowed:', origin);
      callback(null, true);
    // Allow any Vercel preview URL for campus-connect-demo-ark2
    } else if (origin && origin.match(/^https:\/\/campus-connect-demo-ark2.*\.vercel\.app$/)) {
      console.log('✅ CORS allowed (Vercel preview):', origin);
      callback(null, true);
    // Allow any Vercel preview URL for SRU AIML
    } else if (origin && origin.match(/^https:\/\/sru-aiml.*\.vercel\.app$/)) {
      console.log('✅ CORS allowed (SRU AIML Vercel):', origin);
      callback(null, true);
    } else {
      console.log('❌ CORS blocked origin:', origin);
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

// POST /api/profile - Alternative endpoint for creating profiles (frontend compatibility)
app.post('/api/profile', async (req, res) => {
  try {
    const { uid, email, displayName, isGoogleAuth, additionalData } = req.body;
    
    console.log('=== Creating Profile (Alternative Endpoint) ===');
    console.log('UID:', uid);
    console.log('Email:', email);
    console.log('Display Name:', displayName);
    console.log('Is Google Auth:', isGoogleAuth);
    console.log('Additional Data:', additionalData);
    
    // Check if profile already exists
    const existingProfile = await UserProfile.findOne({ uid });
    if (existingProfile) {
      console.log('Profile already exists, returning existing profile');
      return res.status(200).json(existingProfile);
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

// GET /api/profile/:uid - Get user profile by UID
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

// POST /api/profile/:uid/complete - Complete user profile
app.post('/api/profile/:uid/complete', async (req, res) => {
  try {
    const { uid } = req.params;
    const { fullName, hallTicket, phone, department, academicYear } = req.body;
    
    console.log('=== Completing Profile ===');
    console.log('UID:', uid);
    console.log('Profile data:', { fullName, hallTicket, phone, department, academicYear });
    
    // Check if hall ticket is unique (if provided)
    if (hallTicket) {
      const existingHallTicket = await UserProfile.findOne({ 
        hallTicket,
        uid: { $ne: uid } // Exclude current user
      });
      if (existingHallTicket) {
        console.log('Hall ticket already exists:', hallTicket);
        return res.status(400).json({ error: 'Hall ticket number already exists' });
      }
    }
    
    // Find current profile
    const currentProfile = await UserProfile.findOne({ uid });
    if (!currentProfile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    // Calculate points to award
    let pointsToAward = 0;
    if (!currentProfile.isProfileComplete) {
      pointsToAward = 50; // Profile completion bonus
      console.log('Awarding 50 points for profile completion');
    }
    
    // Update profile
    const updatedProfile = await UserProfile.findOneAndUpdate(
      { uid },
      {
        fullName,
        hallTicket: hallTicket || null,
        phone,
        department,
        academicYear,
        isProfileComplete: true,
        isFirstTimeLogin: false,
        activityPoints: currentProfile.activityPoints + pointsToAward,
        updatedAt: new Date()
      },
      { new: true }
    );
    
    // Create activity point record if points awarded
    if (pointsToAward > 0) {
      console.log('Creating activity point record for', pointsToAward, 'points');
      const activityPoint = new ActivityPoint({
        uid,
        pointType: 'profile_completion',
        points: pointsToAward,
        reason: 'Profile completion bonus'
      });
      await activityPoint.save();
      console.log('Activity point record saved');
    }
    
    console.log('=== Profile Completion Complete ===');
    res.json(updatedProfile);
  } catch (error) {
    console.error('❌ Error completing profile:', error);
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

// Daily claim endpoint
app.post('/api/claim/:uid/:claimType', async (req, res) => {
  try {
    const { uid, claimType } = req.params;

    const updateObj = {};
    updateObj[`dailyClaims.${claimType}`] = new Date();

    await UserProfile.findOneAndUpdate({ uid }, updateObj);
    res.json({ success: true });
  } catch (error) {
    console.error('Error recording daily claim:', error);
    res.status(500).json({ error: 'Internal server error' });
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
