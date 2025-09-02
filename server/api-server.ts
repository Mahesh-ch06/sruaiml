import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from '../src/lib/mongodb';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: ['http://localhost:8080', 'http://localhost:8081'],
  credentials: true
}));
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Campus Connect API Server is running',
    timestamp: new Date().toISOString(),
    mongodb: 'Connected'
  });
});

// User Profile Routes  
app.get('/api/profile/:userId', async (req, res) => {
  const { userId } = req.params;
  
  // Return mock data for now
  const mockProfile = {
    _id: userId,
    name: "John Doe",
    email: "john.doe@university.edu",
    studentId: "STU2024001",
    department: "Computer Science",
    year: "3rd Year",
    totalPoints: 1250,
    rank: 15,
    joinedDate: "2024-01-15",
    achievements: [
      { title: "Early Bird", description: "First to register for events", earned: "2024-01-20" },
      { title: "Team Player", description: "Participated in 5+ group activities", earned: "2024-02-10" },
      { title: "Point Master", description: "Earned 1000+ activity points", earned: "2024-03-01" }
    ]
  };
  
  res.json(mockProfile);
});

// Activity Points Routes
app.get('/api/activities/:userId', async (req, res) => {
  const { userId } = req.params;
  const limit = parseInt(req.query.limit as string) || 50;
  
  // Return mock activity data
  const mockActivities = [
    {
      _id: "1",
      type: "Event Participation",
      title: "Tech Talk: AI in Modern Development",
      description: "Attended guest lecture on artificial intelligence",
      points: 50,
      date: "2024-03-15",
      category: "Academic",
      status: "completed"
    },
    {
      _id: "2", 
      type: "Club Activity",
      title: "Coding Club Weekly Challenge",
      description: "Solved advanced algorithms problem",
      points: 30,
      date: "2024-03-14",
      category: "Programming",
      status: "completed"
    },
    {
      _id: "3",
      type: "Volunteer Work", 
      title: "Campus Cleanup Drive",
      description: "Participated in environmental awareness campaign",
      points: 40,
      date: "2024-03-12",
      category: "Community Service",
      status: "completed"
    }
  ].slice(0, limit);
  
  res.json(mockActivities);
});

// Activity Stats Route
app.get('/api/activities/:userId/stats', async (req, res) => {
  const { userId } = req.params;
  
  const mockStats = {
    totalPoints: 1250,
    thisWeek: 120,
    thisMonth: 450,
    rank: 15,
    categoryBreakdown: {
      "Academic": 500,
      "Programming": 350,
      "Community Service": 250,
      "Sports": 150
    },
    weeklyProgress: [
      { week: "Week 1", points: 80 },
      { week: "Week 2", points: 120 },
      { week: "Week 3", points: 90 },
      { week: "Week 4", points: 160 }
    ]
  };
  
  res.json(mockStats);
});

// Notifications Routes
app.get('/api/notifications/:userId', async (req, res) => {
  const { userId } = req.params;
  const limit = parseInt(req.query.limit as string) || 20;
  
  const mockNotifications = [
    {
      _id: "1",
      title: "New Event Available",
      message: "Register for the upcoming Tech Symposium 2024",
      type: "event",
      read: false,
      createdAt: "2024-03-15T10:30:00Z"
    },
    {
      _id: "2", 
      title: "Points Earned",
      message: "You earned 50 points for attending the AI workshop",
      type: "points",
      read: false,
      createdAt: "2024-03-14T15:45:00Z"
    },
    {
      _id: "3",
      title: "Club Meeting Reminder", 
      message: "Coding Club meeting tomorrow at 5 PM in Room 301",
      type: "reminder",
      read: true,
      createdAt: "2024-03-13T09:15:00Z"
    }
  ].slice(0, limit);
  
  res.json(mockNotifications);
});

// Unread notifications count
app.get('/api/notifications/:userId/unread-count', async (req, res) => {
  res.json({ count: 2 });
});

// Mark notification as read
app.put('/api/notifications/:id/read/:userId', async (req, res) => {
  const { id, userId } = req.params;
  res.json({ success: true, message: `Notification ${id} marked as read` });
});

// Mark all notifications as read
app.put('/api/notifications/read-all/:userId', async (req, res) => {
  const { userId } = req.params;
  res.json({ success: true, message: 'All notifications marked as read' });
});

// Delete notification
app.delete('/api/notifications/:id/:userId', async (req, res) => {
  const { id, userId } = req.params;
  res.json({ success: true, message: `Notification ${id} deleted` });
});

// Leaderboard Route
app.get('/api/leaderboard', async (req, res) => {
  const mockLeaderboard = [
    { _id: "1", name: "Alice Johnson", department: "Computer Science", totalPoints: 1850, rank: 1 },
    { _id: "2", name: "Bob Smith", department: "Engineering", totalPoints: 1720, rank: 2 },
    { _id: "3", name: "Carol Davis", department: "Mathematics", totalPoints: 1650, rank: 3 },
    { _id: "4", name: "David Wilson", department: "Physics", totalPoints: 1580, rank: 4 },
    { _id: "5", name: "John Doe", department: "Computer Science", totalPoints: 1250, rank: 15 }
  ];
  
  res.json(mockLeaderboard);
});

// Events Routes
app.get('/api/events', async (req, res) => {
  const mockEvents = [
    {
      _id: "1",
      title: "Tech Symposium 2024",
      description: "Annual technology conference featuring industry experts",
      date: "2024-04-15",
      time: "09:00 AM",
      location: "Main Auditorium",
      maxParticipants: 300,
      currentParticipants: 150,
      points: 100,
      category: "Academic"
    },
    {
      _id: "2",
      title: "Coding Competition",
      description: "Inter-college programming contest",
      date: "2024-04-20", 
      time: "02:00 PM",
      location: "Computer Lab",
      maxParticipants: 50,
      currentParticipants: 35,
      points: 150,
      category: "Programming"
    }
  ];
  
  res.json(mockEvents);
});

// Clubs Routes
app.get('/api/clubs', async (req, res) => {
  const mockClubs = [
    {
      _id: "1",
      name: "Coding Club",
      description: "Learn programming languages and compete in hackathons",
      members: 145,
      category: "Technology",
      meetingTime: "Every Friday 5 PM"
    },
    {
      _id: "2",
      name: "Drama Society",
      description: "Explore theater arts and stage performances",
      members: 89,
      category: "Arts",
      meetingTime: "Every Tuesday 4 PM"
    }
  ];
  
  res.json(mockClubs);
});

// Initialize sample data endpoint
app.post('/api/init-sample-data/:userId', async (req, res) => {
  const { userId } = req.params;
  res.json({ 
    success: true, 
    message: `Sample data initialized for user ${userId}`,
    data: {
      profile: true,
      activities: true,
      notifications: true
    }
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();
    console.log('✅ MongoDB connected successfully');
    
    app.listen(PORT, () => {
      console.log(`🚀 Campus Connect API Server running on http://localhost:${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
      console.log(`👤 Profile API: http://localhost:${PORT}/api/profile/:userId`);
      console.log(`🏆 Activities API: http://localhost:${PORT}/api/activities/:userId`);
      console.log(`🔔 Notifications API: http://localhost:${PORT}/api/notifications/:userId`);
      console.log(`🏅 Leaderboard API: http://localhost:${PORT}/api/leaderboard`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
