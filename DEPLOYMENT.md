# Campus Connect - Deployment Guide

🎓 **Campus Connect** is a comprehensive student dashboard application with Firebase authentication, MongoDB integration, and activity points system.

## 🚀 Quick Deployment

### Prerequisites
- GitHub account
- Vercel account (free)
- Railway account (free)
- MongoDB Atlas account (free)

### 1. Deploy Backend to Railway

1. **Push to GitHub first:**
   ```bash
   # Create a new repository on GitHub: campus-connect
   git remote add origin https://github.com/yourusername/campus-connect.git
   git push -u origin master
   ```

2. **Deploy to Railway:**
   - Go to [railway.app](https://railway.app)
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your `campus-connect` repository
   - Railway will auto-detect the Dockerfile and deploy
   - Add these environment variables in Railway:
     ```
     MONGODB_URI=mongodb+srv://maheshch1094:yourpassword@cluster0.fobsg7g.mongodb.net/campusconnect
     PORT=3001
     NODE_ENV=production
     ```
   - Your backend will be available at: `https://your-app-name.railway.app`

### 2. Deploy Frontend to Vercel

1. **Deploy to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project" → Import your GitHub repo
   - Vercel auto-detects Vite/React
   - Add environment variables:
     ```
     VITE_API_URL=https://your-railway-app.railway.app
     VITE_FIREBASE_API_KEY=AIzaSyCtZsGnCUWJz-B0mQ4_p6gE-nYDy6O1EEg
     VITE_FIREBASE_AUTH_DOMAIN=campus-connect-55ba6.firebaseapp.com
     VITE_FIREBASE_PROJECT_ID=campus-connect-55ba6
     VITE_FIREBASE_STORAGE_BUCKET=campus-connect-55ba6.firebasestorage.app
     VITE_FIREBASE_MESSAGING_SENDER_ID=655932669041
     VITE_FIREBASE_APP_ID=1:655932669041:web:bf5e1abbd5932ec8f3bc6a
     VITE_FIREBASE_MEASUREMENT_ID=G-0W6M4P0KDL
     ```
   - Deploy! Your app will be live at: `https://your-app.vercel.app`

### 3. Update CORS Settings

After deployment, update the backend CORS settings:

```javascript
// In server/server.cjs, update the CORS origins:
app.use(cors({
  origin: [
    'http://localhost:8081',
    'https://your-app.vercel.app',  // Replace with your Vercel URL
    'https://campus-connect-your-name.vercel.app'
  ],
  credentials: true
}));
```

Commit and redeploy to Railway.

## 🔧 Features Included

✅ **Authentication System**
- Firebase Auth with Google OAuth
- Email verification required
- Password reset functionality
- Admin role management

✅ **User Profile Management**
- Complete profile completion system
- Hall ticket uniqueness validation
- Profile editing capabilities
- Profile picture support

✅ **Activity Points System**
- 150 points for complete signup
- 50 points for profile completion
- Daily claim system
- Activity history tracking
- Admin point management

✅ **Admin Dashboard**
- User management
- Points management
- Activity monitoring
- Status controls

✅ **Dashboard Features**
- Real-time leaderboard
- Activity points display
- Profile completion tracking
- Events and clubs section
- Campus store
- ID card display

## 📊 Database Schema

### MongoDB Collections:
- **UserProfiles**: User data, points, status
- **ActivityPoints**: Point transaction history
- **DailyClaims**: Daily activity tracking

## 🔒 Environment Variables

### Frontend (.env):
```
VITE_API_URL=your-backend-url
VITE_FIREBASE_API_KEY=your-firebase-key
VITE_FIREBASE_AUTH_DOMAIN=your-firebase-domain
# ... other Firebase config
```

### Backend (.env):
```
MONGODB_URI=your-mongodb-connection-string
PORT=3001
NODE_ENV=production
```

## 🎯 Post-Deployment Checklist

- [ ] Backend deployed and accessible
- [ ] Frontend deployed and loading
- [ ] Database connection working
- [ ] Firebase authentication working
- [ ] Email verification working
- [ ] Activity points system working
- [ ] Admin dashboard accessible
- [ ] CORS properly configured

## 🐛 Troubleshooting

**CORS Issues**: Update backend CORS origins with your deployed URLs
**Firebase Issues**: Verify all Firebase config variables are set
**Database Issues**: Check MongoDB URI and network access
**Build Issues**: Run `npm run build` locally first

## 📞 Support

For issues or questions, check the console logs in both frontend and backend for detailed error messages.

---

**Live Demo**: `https://your-app.vercel.app`
**API Endpoint**: `https://your-app.railway.app`
