# Vercel + Render Deployment Guide

## Architecture Overview
- **Frontend**: Vercel (React + Vite)  
- **Backend**: Render (Node.js + Express)
- **Database**: MongoDB Atlas

## Vercel Configuration (Frontend)

### Deployment Settings:
- **Root Directory**: `.` (leave blank)
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### Environment Variables (Vercel):
```bash
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_API_URL=https://your-render-app.onrender.com
```

## Render Configuration (Backend)

### Deployment Settings:
- **Root Directory**: `.` (leave blank)
- **Environment**: Node.js
- **Build Command**: `npm install`
- **Start Command**: `node server/server.cjs`
- **Node Version**: 18.x or 20.x

### Environment Variables (Render):
```bash
NODE_ENV=production
MONGODB_URI=your_mongodb_connection_string
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=your_auth_domain
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_storage_bucket
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
PORT=3001
```

## Step-by-Step Deployment

### 1. Deploy Backend to Render

1. Go to [render.com](https://render.com) and sign in
2. Click "New +" → "Web Service"
3. Connect your GitHub repository: `Mahesh-ch06/CampusConnect---Demo`
4. Configure:
   - **Name**: `campusconnect-api`
   - **Root Directory**: Leave blank
   - **Environment**: Node.js
   - **Build Command**: `npm install`
   - **Start Command**: `node server/server.cjs`
5. Add environment variables (see above)
6. Click "Create Web Service"

### 2. Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New..." → "Project"
3. Import your GitHub repository: `Mahesh-ch06/CampusConnect---Demo`
4. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: Leave blank
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add environment variables (see above)
6. Set `VITE_API_URL` to your Render backend URL
7. Click "Deploy"

### 3. Update API Configuration

Once deployed, update your frontend to use the Render backend URL.

## URLs After Deployment
- **Frontend**: `https://your-project.vercel.app`
- **Backend**: `https://your-render-app.onrender.com`
- **API Endpoints**: `https://your-render-app.onrender.com/api/*`

## Benefits of Vercel + Render

### Vercel (Frontend):
- ✅ Excellent for React/Vite apps
- ✅ Global CDN
- ✅ Automatic deployments
- ✅ Great performance

### Render (Backend):
- ✅ Full Node.js support
- ✅ Persistent connections
- ✅ Database connections
- ✅ Background processes
- ✅ Free tier available

## Local Development
```bash
# Start both servers
npm run dev          # Frontend on :8080
node server/server.cjs  # Backend on :3001
```

## Production URLs
- Frontend: `https://your-vercel-app.vercel.app`
- Backend: `https://your-render-app.onrender.com`
- API: `https://your-render-app.onrender.com/api`
