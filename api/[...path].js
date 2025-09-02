// Vercel API Route for all backend functionality
const { MongoClient } = require('mongodb');

let cachedClient = null;

async function connectToDatabase() {
  if (cachedClient) {
    return cachedClient;
  }

  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  cachedClient = client;
  return client;
}

// User Profile Schema simulation
const createUserProfile = (data) => ({
  uid: data.uid,
  email: data.email,
  displayName: data.displayName,
  fullName: data.fullName || '',
  hallTicket: data.hallTicket || null,
  phone: data.phone || '',
  department: data.department || '',
  academicYear: data.academicYear || '',
  profilePictureUrl: data.profilePictureUrl || '',
  activityPoints: data.activityPoints || 0,
  status: data.status || 'active',
  isProfileComplete: data.isProfileComplete || false,
  isFirstTimeLogin: data.isFirstTimeLogin !== false,
  role: data.role || 'student',
  lastLoginAt: data.lastLoginAt || new Date().toISOString(),
  createdAt: data.createdAt || new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    const client = await connectToDatabase();
    const db = client.db('sruaimlclub');
    const profilesCollection = db.collection('userprofiles');
    const activityCollection = db.collection('activitypoints');
    const eventsCollection = db.collection('events');

    const { path } = req.query;
    const route = '/' + (Array.isArray(path) ? path.join('/') : path || '');

    console.log('API Route:', req.method, route);

    // Test endpoint
    if (route === '/test') {
      return res.status(200).json({ 
        message: 'Vercel API is working!', 
        timestamp: new Date().toISOString() 
      });
    }

    // Create profile - POST /api/profiles
    if (route === '/profiles' && req.method === 'POST') {
      const { uid, email, displayName, isGoogleAuth, additionalData } = req.body;
      
      console.log('Creating profile:', { uid, email, displayName, isGoogleAuth, additionalData });
      
      // Check if profile exists
      const existingProfile = await profilesCollection.findOne({ uid });
      if (existingProfile) {
        return res.status(400).json({ error: 'Profile already exists' });
      }

      // Validate hall ticket uniqueness
      if (additionalData?.hallTicket) {
        const existingHallTicket = await profilesCollection.findOne({ 
          hallTicket: additionalData.hallTicket 
        });
        if (existingHallTicket) {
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
      const profileData = createUserProfile({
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
        role: isAdmin ? 'admin' : 'student'
      });
      
      const result = await profilesCollection.insertOne(profileData);
      console.log('Profile created successfully');

      // Create activity point record if points awarded
      if (initialPoints > 0) {
        console.log('Creating activity point record for', initialPoints, 'points');
        const activityPoint = {
          uid,
          pointType: 'signup_bonus', 
          points: initialPoints,
          reason: `Welcome bonus for complete profile signup`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await activityCollection.insertOne(activityPoint);
        console.log('Activity point record saved');
      }

      const createdProfile = await profilesCollection.findOne({ _id: result.insertedId });
      return res.status(201).json(createdProfile);
    }

    // Get single profile - GET /api/profile/:uid
    if (route.startsWith('/profile/') && req.method === 'GET') {
      const uid = route.split('/')[2];
      const profile = await profilesCollection.findOne({ uid });
      
      if (!profile) {
        return res.status(404).json({ error: 'Profile not found' });
      }
      
      return res.status(200).json(profile);
    }

    // Update profile - PUT /api/profile/:uid
    if (route.startsWith('/profile/') && req.method === 'PUT') {
      const uid = route.split('/')[2];
      const updates = req.body;
      
      const profile = await profilesCollection.findOneAndUpdate(
        { uid },
        { 
          $set: { 
            ...updates, 
            updatedAt: new Date().toISOString() 
          } 
        },
        { returnDocument: 'after' }
      );
      
      if (!profile) {
        return res.status(404).json({ error: 'Profile not found' });
      }
      
      return res.status(200).json(profile);
    }

    // Get all profiles - GET /api/profiles
    if (route === '/profiles' && req.method === 'GET') {
      const isAdmin = req.query.admin === 'true';
      
      let query;
      if (isAdmin) {
        // Return all fields for admin dashboard
        const profiles = await profilesCollection.find({}).sort({ createdAt: -1 }).toArray();
        return res.status(200).json(profiles);
      } else {
        // Return limited fields for leaderboard
        const profiles = await profilesCollection.find({}, {
          projection: {
            uid: 1,
            displayName: 1,
            fullName: 1,
            activityPoints: 1,
            department: 1,
            academicYear: 1,
            profilePictureUrl: 1,
            isProfileComplete: 1,
            role: 1
          }
        }).sort({ activityPoints: -1 }).toArray();
        return res.status(200).json(profiles);
      }
    }

    // Get activity history - GET /api/activity/:uid
    if (route.startsWith('/activity/') && req.method === 'GET') {
      const uid = route.split('/')[2];
      const activities = await activityCollection.find({ uid }).sort({ createdAt: -1 }).toArray();
      return res.status(200).json(activities);
    }

    // Check hall ticket uniqueness - GET /api/hall-ticket/check/:hallTicket  
    if (route.startsWith('/hall-ticket/check/') && req.method === 'GET') {
      const hallTicket = decodeURIComponent(route.split('/')[3]);
      const excludeUid = req.query.excludeUid;
      
      let query = { hallTicket };
      if (excludeUid) {
        query.uid = { $ne: excludeUid };
      }
      
      const existingProfile = await profilesCollection.findOne(query);
      return res.status(200).json({ isUnique: !existingProfile });
    }

    // Events API - GET /api/events (get all events)
    if (route === '/events' && req.method === 'GET') {
      const { limit = 20, upcoming = false } = req.query;
      
      let query = {};
      if (upcoming === 'true') {
        query = {
          startDate: { $gte: new Date() },
          status: 'upcoming'
        };
      }
      
      const events = await eventsCollection
        .find(query)
        .sort({ startDate: 1 })
        .limit(parseInt(limit))
        .toArray();
      
      return res.status(200).json(events);
    }

    // Events API - POST /api/events (create new event)
    if (route === '/events' && req.method === 'POST') {
      const eventData = req.body;
      
      // Add timestamps
      eventData.createdAt = new Date();
      eventData.updatedAt = new Date();
      
      // Ensure required fields
      if (!eventData.title || !eventData.startDate || !eventData.venue) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      // Convert date strings to Date objects
      if (typeof eventData.startDate === 'string') {
        eventData.startDate = new Date(eventData.startDate);
      }
      if (typeof eventData.endDate === 'string') {
        eventData.endDate = new Date(eventData.endDate);
      }
      
      const result = await eventsCollection.insertOne(eventData);
      const newEvent = await eventsCollection.findOne({ _id: result.insertedId });
      
      return res.status(201).json(newEvent);
    }

    // Events API - DELETE /api/events/:id (delete event)
    if (route.startsWith('/events/') && req.method === 'DELETE') {
      const { ObjectId } = require('mongodb');
      const eventId = route.split('/')[2];
      
      if (!ObjectId.isValid(eventId)) {
        return res.status(400).json({ error: 'Invalid event ID' });
      }
      
      const result = await eventsCollection.deleteOne({ _id: new ObjectId(eventId) });
      
      if (result.deletedCount === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      return res.status(200).json({ message: 'Event deleted successfully' });
    }

    // ===== REDEMPTION ENDPOINTS =====

    // Get redemptions collection
    const redemptionsCollection = db.collection('redemptions');

    // Create a new redemption request - POST /api/redemptions
    if (route === '/redemptions' && req.method === 'POST') {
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
      const userProfile = await profilesCollection.findOne({ uid: userId });
      if (!userProfile) {
        return res.status(404).json({ error: 'User not found' });
      }

      if ((userProfile.activityPoints || 0) < pointsCost) {
        return res.status(400).json({ error: 'Insufficient points' });
      }

      // Create redemption
      const redemptionData = {
        userId,
        userName,
        userEmail,
        rewardId,
        rewardName,
        pointsCost,
        deliveryAddress,
        phoneNumber,
        notes,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = await redemptionsCollection.insertOne(redemptionData);
      const newRedemption = await redemptionsCollection.findOne({ _id: result.insertedId });

      // Deduct points from user
      await profilesCollection.updateOne(
        { uid: userId },
        { 
          $inc: { activityPoints: -pointsCost },
          $set: { updatedAt: new Date() }
        }
      );

      return res.status(201).json(newRedemption);
    }

    // Get user's redemption history - GET /api/redemptions/user/:userId
    if (route.startsWith('/redemptions/user/') && req.method === 'GET') {
      const userId = route.split('/')[3];
      
      const redemptions = await redemptionsCollection
        .find({ userId })
        .sort({ createdAt: -1 })
        .toArray();
      
      return res.json(redemptions);
    }

    // Get all redemptions for admin - GET /api/redemptions
    if (route === '/redemptions' && req.method === 'GET') {
      const { status, limit = 50, skip = 0 } = req.query;
      
      const filter = status ? { status } : {};
      
      const redemptions = await redemptionsCollection
        .find(filter)
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .skip(parseInt(skip))
        .toArray();
      
      const total = await redemptionsCollection.countDocuments(filter);
      
      return res.json({
        redemptions,
        total,
        hasMore: total > parseInt(skip) + redemptions.length
      });
    }

    // Update redemption status - PUT /api/redemptions/:id
    if (route.startsWith('/redemptions/') && req.method === 'PUT') {
      const { ObjectId } = require('mongodb');
      const redemptionId = route.split('/')[2];
      
      if (!ObjectId.isValid(redemptionId)) {
        return res.status(400).json({ error: 'Invalid redemption ID' });
      }

      const {
        status,
        adminNotes,
        processedBy,
        trackingNumber
      } = req.body;

      const updateData = { updatedAt: new Date() };
      
      if (status) updateData.status = status;
      if (adminNotes !== undefined) updateData.adminNotes = adminNotes;
      if (processedBy) updateData.processedBy = processedBy;
      if (trackingNumber !== undefined) updateData.trackingNumber = trackingNumber;
      
      if (status && status !== 'pending') {
        updateData.processedDate = new Date();
      }

      const result = await redemptionsCollection.updateOne(
        { _id: new ObjectId(redemptionId) },
        { $set: updateData }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({ error: 'Redemption not found' });
      }

      const updatedRedemption = await redemptionsCollection.findOne({ _id: new ObjectId(redemptionId) });
      return res.json(updatedRedemption);
    }

    // Get redemption statistics for admin - GET /api/admin/redemptions/stats
    if (route === '/admin/redemptions/stats' && req.method === 'GET') {
      const totalRedemptions = await redemptionsCollection.countDocuments();
      const pendingRedemptions = await redemptionsCollection.countDocuments({ status: 'pending' });
      const processingRedemptions = await redemptionsCollection.countDocuments({ status: 'processing' });
      const shippedRedemptions = await redemptionsCollection.countDocuments({ status: 'shipped' });
      const deliveredRedemptions = await redemptionsCollection.countDocuments({ status: 'delivered' });
      
      const totalPointsRedeemed = await redemptionsCollection.aggregate([
        { $group: { _id: null, total: { $sum: '$pointsCost' } } }
      ]).toArray();

      return res.json({
        totalRedemptions,
        pendingRedemptions,
        processingRedemptions,
        shippedRedemptions,
        deliveredRedemptions,
        totalPointsRedeemed: totalPointsRedeemed[0]?.total || 0
      });
    }

    // Default 404 for unmatched routes
    return res.status(404).json({ error: 'API route not found' });

  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: error.message });
  }
};
