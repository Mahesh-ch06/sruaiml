# MongoDB Integration Guide

## 🚀 Quick Start

Your Campus Connect application is now fully integrated with MongoDB! Here's everything you need to know:

### 📋 Prerequisites
- MongoDB Atlas account with cluster setup ✅
- Environment variables configured ✅
- All dependencies installed ✅

### 🏃‍♂️ Running the Application

#### Option 1: MongoDB + Frontend (Recommended)
```bash
npm run start:mongo
```
This runs both the frontend (port 8083) and MongoDB API server (port 3001) concurrently.

#### Option 2: Manual Start
```bash
# Terminal 1: Start MongoDB API Server
npm run mongo-server:dev

# Terminal 2: Start Frontend
npm run dev
```

### 🗄️ MongoDB Connection Details

- **Database**: `campusconnect`
- **Collections**: 
  - `userprofiles` - User account data
  - `activitypoints` - Point transaction history
- **Connection**: MongoDB Atlas (cloud-hosted)
- **API Server**: http://localhost:3001

### 🧪 Testing the Setup

1. **Test MongoDB Connection**: Visit `/mongodb-test`
2. **Test Dashboard**: Visit `/dashboard` (requires login)
3. **API Health Check**: Visit http://localhost:3001/api/test

### 🔑 Key Features Now in MongoDB

- ✅ **Persistent User Profiles**: No data loss on browser refresh
- ✅ **Activity Points History**: Complete transaction tracking
- ✅ **Hall Ticket Uniqueness**: Database-level constraint
- ✅ **Email Verification**: Required before database access
- ✅ **Admin Functions**: Point management with full audit trail
- ✅ **Daily Claims**: Persistent tracking across sessions
- ✅ **Real-time Updates**: Data syncs across all user sessions

### 📊 Database Schema

#### UserProfile Collection
```javascript
{
  uid: String (unique),
  email: String (unique),
  displayName: String,
  fullName: String,
  hallTicket: String (unique, sparse),
  phone: String,
  department: String,
  academicYear: String,
  activityPoints: Number (default: 0),
  status: String (enum: ['active', 'inactive', 'banned']),
  isProfileComplete: Boolean (default: false),
  isFirstTimeLogin: Boolean (default: true),
  role: String (enum: ['student', 'admin']),
  dailyClaims: {
    checkIn: Date,
    profileView: Date,
    activity: Date,
    event: Date
  },
  createdAt: Date,
  updatedAt: Date
}
```

#### ActivityPoint Collection
```javascript
{
  userId: String (indexed),
  points: Number,
  reason: String,
  type: String (enum: ['earned', 'spent', 'bonus', 'penalty']),
  createdBy: String,
  createdAt: Date,
  updatedAt: Date
}
```

### 🔧 API Endpoints

- `GET /api/test` - Health check
- `GET /api/profile/:uid` - Get user profile
- `POST /api/profile` - Create user profile
- `PUT /api/profile/:uid` - Update user profile
- `POST /api/profile/:uid/complete` - Complete profile
- `GET /api/activity/:uid` - Get user activity history
- `GET /api/profiles` - Get all profiles (leaderboard)
- `GET /api/hall-ticket/check/:hallTicket` - Check uniqueness
- `POST /api/admin/points/add` - Admin add points
- `POST /api/admin/points/remove` - Admin remove points
- `POST /api/claim/:uid/:claimType` - Record daily claim

### 🛠️ Environment Variables

```env
# MongoDB Configuration
MONGODB_URI=mongodb+srv://...your-connection-string...
VITE_MONGODB_URI=mongodb+srv://...your-connection-string...

# API Configuration
VITE_API_URL=http://localhost:3001
PORT=3001
```

### 🔐 Security Features

- **Database-level Validation**: Prevents duplicate hall tickets
- **Email Verification**: Required before any database operations
- **Admin Protection**: Only `maheshch1094@gmail.com` gets admin access
- **SSL Encryption**: All database connections are encrypted
- **Input Validation**: All API inputs are validated before processing

### 🎯 User Flow

1. **Signup**: User creates account → Email verification sent
2. **Verification**: User clicks email link → Email marked as verified
3. **Profile**: User completes profile → Data saved to MongoDB
4. **Points**: User gets welcome bonus → Activity tracked in database
5. **Usage**: All app features now persist across sessions

### 🔍 Troubleshooting

**MongoDB Connection Issues:**
- Check `.env` file has correct `MONGODB_URI`
- Ensure MongoDB Atlas cluster is running
- Verify network access from your IP

**API Server Issues:**
- Make sure port 3001 is available
- Check console for error messages
- Visit http://localhost:3001/api/test for health check

**Frontend Issues:**
- Ensure `VITE_API_URL` points to http://localhost:3001
- Check browser console for error messages
- Verify both servers are running

### 💡 Development Tips

- **Data Migration**: Use `/mongodb-test` to migrate localStorage data
- **Admin Access**: Use `maheshch1094@gmail.com` for admin features
- **Testing**: MongoDB test page available at `/mongodb-test`
- **Logs**: Check terminal outputs for detailed error messages

---

🎉 **Your application is now running with full MongoDB integration!** All data is persistent, secure, and scalable.
