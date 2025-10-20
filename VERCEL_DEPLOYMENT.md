# Vercel Deployment Guide - Updated Security

## 🚨 CRITICAL SECURITY UPDATE

**Your credentials were exposed in vercel.json!** This has been fixed.

## 🔧 Proper Environment Variables Setup

### Step 1: Configure Vercel Environment Variables

In your Vercel dashboard, go to **Settings > Environment Variables** and add:

```bash
# Database
MONGODB_URI=your_mongodb_atlas_connection_string

# JWT
JWT_SECRET=your_secure_jwt_secret

# Firebase (for client-side)
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id

# Environment
VITE_NODE_ENV=production
```

### Step 2: Don't Set VITE_API_URL

❌ **Don't set** `VITE_API_URL` in Vercel - let it default to `/api` to use Vercel functions.

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **GitHub Repository**: Your code should be pushed to GitHub
3. **MongoDB Atlas**: Cloud database (already configured)
4. **Firebase Project**: Authentication service (already configured)

## Deployment Steps

### 1. Connect to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New..." → "Project"
3. Import your GitHub repository: `Mahesh-ch06/CampusConnect---Demo`

### 2. Configure Environment Variables

In your Vercel project dashboard, go to **Settings** → **Environment Variables** and add:

```bash
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/campusconnect

# Firebase (copy from your existing .env file)
VITE_FIREBASE_API_KEY=your_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_domain_here
VITE_FIREBASE_PROJECT_ID=your_project_id_here
VITE_FIREBASE_STORAGE_BUCKET=your_bucket_here
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id_here
VITE_FIREBASE_APP_ID=your_app_id_here
```

### 3. Deploy

1. Click **Deploy** - Vercel will automatically:
   - Build your React frontend
   - Deploy serverless API functions from the `/api` folder
   - Configure routing based on `vercel.json`

### 4. Post-Deployment

1. **Update Firebase**: Add your Vercel domain to Firebase authorized domains
2. **Test**: Visit your deployed URL and test all functionality
3. **Monitor**: Use Vercel's dashboard to monitor API function performance

## Architecture Changes

### Before (Separate Backend)
- Frontend: React on Vercel
- Backend: Express.js on Railway
- Database: MongoDB Atlas

### After (Vercel-Only)
- Frontend: React on Vercel
- Backend: Vercel Serverless Functions
- Database: MongoDB Atlas

## Key Files

- `/api/[...path].js`: Single serverless function handling all API routes
- `vercel.json`: Routing configuration for SPA and API routes
- `vite.config.ts`: Proxy configuration for local development

## Local Development

```bash
# Install dependencies
npm install

# Start development server (with API proxy)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Benefits of Vercel-Only Deployment

1. **Simplified**: Single platform for frontend and backend
2. **Cost-Effective**: Generous free tier
3. **Performance**: Global CDN and edge functions
4. **Scalability**: Automatic scaling based on demand
5. **Maintenance**: No server management required

## Troubleshooting

### API Routes Not Working
- Ensure `/api/[...path].js` is in the correct location
- Check Vercel function logs in the dashboard
- Verify environment variables are set correctly

### Build Failures
- Check build logs in Vercel dashboard
- Ensure all dependencies are listed in `package.json`
- Verify TypeScript configuration

### Database Connection Issues
- Confirm MongoDB Atlas connection string is correct
- Check if IP whitelist includes Vercel's IPs (or use 0.0.0.0/0)
- Verify database user permissions

### Firebase Authentication Issues
- Add Vercel domain to Firebase authorized domains
- Ensure all Firebase environment variables are set
- Check Firebase project configuration

## Monitoring

- **Vercel Dashboard**: Function performance and logs
- **MongoDB Atlas**: Database metrics and slow queries
- **Firebase Console**: Authentication metrics and users

Your application will be available at: `https://your-project-name.vercel.app`
