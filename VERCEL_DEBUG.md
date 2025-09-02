# ⚠️ IMPORTANT: Vercel Environment Variables Configuration

## 🔴 Critical Issue Found:
Your Vercel deployment is NOT using the correct API URL. The frontend is calling itself instead of your Render backend.

## ✅ Required Fix:

### 1. Go to Vercel Dashboard:
1. Open your project: `campus-connect-demo-ark2`
2. Go to **Settings** → **Environment Variables**

### 2. Add/Update These Environment Variables:

**Make sure EXACTLY these values are set:**

```bash
VITE_API_URL=https://campusconnect-demo-j3ag.onrender.com
VITE_FIREBASE_API_KEY=AIzaSyBf6dgB_77OMaDfKbXmOaPhd7RWiVw_3yY
VITE_FIREBASE_AUTH_DOMAIN=campusconnect-86323.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=campusconnect-86323
VITE_FIREBASE_STORAGE_BUCKET=campusconnect-86323.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=1072070232977
VITE_FIREBASE_APP_ID=1:1072070232977:web:5e9a573b1926b2c5a8a830
VITE_FIREBASE_MEASUREMENT_ID=G-0W6M4P0KDL
```

### 3. Redeploy:
After setting the environment variables, trigger a new deployment by:
- Going to **Deployments** tab
- Click **"Redeploy"** on the latest deployment
- OR push a new commit to trigger auto-deployment

## 🎯 What This Fixes:

### Before (Wrong):
```
Frontend: https://campus-connect-demo-ark2.vercel.app/
API Calls: https://campus-connect-demo-ark2.vercel.app/api/ ❌ (calling itself)
```

### After (Correct):
```
Frontend: https://campus-connect-demo-ark2.vercel.app/
API Calls: https://campusconnect-demo-j3ag.onrender.com/api/ ✅ (calling Render backend)
```

## 🔍 Debug Steps:

1. **Check Environment Variables**: 
   - In Vercel dashboard, verify `VITE_API_URL` is set correctly

2. **Check Build Logs**:
   - Look for environment variable loading during build

3. **Test API Direct**:
   - Try: `https://campusconnect-demo-j3ag.onrender.com/api/test`
   - Should return: `{"message":"MongoDB API Server is running!"}`

## 🚨 Common Vercel Issues:

1. **Environment Variables Not Set**: Variables must be set in Vercel dashboard
2. **Case Sensitivity**: Use exact variable names with `VITE_` prefix
3. **Build Cache**: May need to clear build cache and redeploy
4. **Multiple Deployments**: Git branch deployments might have different URLs

## ✅ Verification:
After redeployment, check browser console. You should see:
```javascript
API Call: https://campusconnect-demo-j3ag.onrender.com/api/profile/...
```
Instead of:
```javascript
API Call: https://campus-connect-demo-ark2.vercel.app/api/profile/...
```
