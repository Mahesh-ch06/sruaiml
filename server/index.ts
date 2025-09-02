import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { 
  UserProfileService, 
  ActivityPointsService, 
  NotificationService, 
  EventService, 
  ClubService,
  initializeSampleData 
} from '../src/lib/database-service';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: ['http://localhost:8080', 'http://localhost:5173'],
  credentials: true
}));
app.use(express.json());

// User Profile Routes
app.get('/api/profile/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const profile = await UserProfileService.getProfile(userId);
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    res.json(profile);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/profile', async (req, res) => {
  try {
    const profile = await UserProfileService.createOrUpdateProfile(req.body);
    res.json(profile);
  } catch (error) {
    console.error('Error creating/updating profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Activity Points Routes
app.get('/api/activities/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;
    
    const activities = await ActivityPointsService.getUserActivities(userId, limit);
    res.json(activities);
  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/activities', async (req, res) => {
  try {
    const activity = await ActivityPointsService.addActivity(req.body);
    res.json(activity);
  } catch (error) {
    console.error('Error adding activity:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/activities/:userId/stats', async (req, res) => {
  try {
    const { userId } = req.params;
    const stats = await ActivityPointsService.getActivityStats(userId);
    res.json(stats);
  } catch (error) {
    console.error('Error fetching activity stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Notifications Routes
app.get('/api/notifications/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const limit = parseInt(req.query.limit as string) || 20;
    
    const notifications = await NotificationService.getUserNotifications(userId, limit);
    res.json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/notifications', async (req, res) => {
  try {
    const notification = await NotificationService.createNotification(req.body);
    res.json(notification);
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/notifications/:id/read/:userId', async (req, res) => {
  try {
    const { id, userId } = req.params;
    const notification = await NotificationService.markAsRead(id, userId);
    res.json(notification);
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/notifications/read-all/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await NotificationService.markAllAsRead(userId);
    res.json(result);
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/notifications/:id/:userId', async (req, res) => {
  try {
    const { id, userId } = req.params;
    const result = await NotificationService.deleteNotification(id, userId);
    res.json(result);
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/notifications/:userId/unread-count', async (req, res) => {
  try {
    const { userId } = req.params;
    const count = await NotificationService.getUnreadCount(userId);
    res.json({ count });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Leaderboard Route
app.get('/api/leaderboard', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const leaderboard = await UserProfileService.getLeaderboard(limit);
    res.json(leaderboard);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Events Routes
app.get('/api/events', async (req, res) => {
  try {
    const events = await EventService.getEvents();
    res.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/events/upcoming', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const events = await EventService.getUpcomingEvents(limit);
    res.json(events);
  } catch (error) {
    console.error('Error fetching upcoming events:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Clubs Routes
app.get('/api/clubs', async (req, res) => {
  try {
    const clubs = await ClubService.getClubs();
    res.json(clubs);
  } catch (error) {
    console.error('Error fetching clubs:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/clubs/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const clubs = await ClubService.getUserClubs(userId);
    res.json(clubs);
  } catch (error) {
    console.error('Error fetching user clubs:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Initialize sample data route (for testing)
app.post('/api/init-sample-data/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    await initializeSampleData(userId);
    res.json({ message: 'Sample data initialized successfully' });
  } catch (error) {
    console.error('Error initializing sample data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API Health: http://localhost:${PORT}/api/health`);
});

export default app;
