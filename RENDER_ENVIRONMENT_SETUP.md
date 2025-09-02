# 🔧 Render Backend Environment Variables Setup

## 🎯 **Required Environment Variables for Render**

Your Render backend service needs these environment variables to work properly with your frontend and database:

### **📋 Environment Variables to Add in Render Dashboard:**

Go to your Render service dashboard: `https://dashboard.render.com/`

#### **1. Database Configuration:**
```
MONGODB_URI=mongodb+srv://campusconnect56:eLZ3AlTkSzDOpzL8@cluster0.izy0744.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
VITE_MONGODB_URI=mongodb+srv://campusconnect56:eLZ3AlTkSzDOpzL8@cluster0.izy0744.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
```

#### **2. Authentication Configuration:**
```
JWT_SECRET=SRU_AIML_CLUB_2025_SecureJWTKey_mahesh_sru_aiml_super_secret_key_12345678901234567890
```

#### **3. Server Configuration:**
```
NODE_ENV=production
PORT=10000
```

## 🚀 **How to Add Environment Variables in Render:**

### **Step 1: Access Your Service**
1. Go to [dashboard.render.com](https://dashboard.render.com/)
2. Find your service: `club-jdw0` (your backend service)
3. Click on the service name

### **Step 2: Navigate to Environment**
1. In the service dashboard, click **"Environment"** tab
2. Click **"Add Environment Variable"**

### **Step 3: Add Each Variable**
Add these one by one:

| Variable Name | Value |
|---------------|-------|
| `MONGODB_URI` | `mongodb+srv://campusconnect56:eLZ3AlTkSzDOpzL8@cluster0.izy0744.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0` |
| `VITE_MONGODB_URI` | `mongodb+srv://campusconnect56:eLZ3AlTkSzDOpzL8@cluster0.izy0744.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0` |
| `JWT_SECRET` | `SRU_AIML_CLUB_2025_SecureJWTKey_mahesh_sru_aiml_super_secret_key_12345678901234567890` |
| `NODE_ENV` | `production` |
| `PORT` | `10000` |

### **Step 4: Save and Redeploy**
1. Click **"Save Changes"**
2. Render will automatically redeploy your service
3. Wait for deployment to complete

## 🧪 **Test Your Backend Connection**

Once environment variables are added, test your backend:

### **1. Health Check:**
```bash
curl https://club-jdw0.onrender.com/api/test
```

Expected response:
```json
{
  "message": "MongoDB API Server is running!",
  "connected": true,
  "timestamp": "2025-08-05T..."
}
```

### **2. Database Connection:**
The backend should now be able to:
- ✅ Connect to MongoDB Atlas
- ✅ Handle JWT authentication
- ✅ Process API requests from your Vercel frontend

## 🔍 **Environment Variables Verification**

Your backend will use these variables:
- **Database**: MongoDB Atlas connection via `MONGODB_URI`
- **Auth**: JWT tokens via `JWT_SECRET`
- **Server**: Production mode on port 10000
- **CORS**: Allow requests from Vercel frontend

## 🎯 **Full Stack Connection**

```
┌─────────────────┐    ┌─────────────────────┐    ┌─────────────┐
│     Vercel      │────│      Render         │────│  MongoDB    │
│   (Frontend)    │    │    (Backend)        │    │   Atlas     │
│                 │    │                     │    │             │
│ ✅ Env Vars Set │    │ 🔧 Add Env Vars    │    │ ✅ Ready    │
│ ✅ API URL Set  │    │ 🔧 Set MongoDB URI │    │ ✅ Connected│
│ ✅ Firebase Set │    │ 🔧 Set JWT Secret  │    │             │
└─────────────────┘    └─────────────────────┘    └─────────────┘
```

## 📝 **Next Steps:**

1. **Add environment variables** to Render dashboard
2. **Wait for automatic redeploy** (2-3 minutes)
3. **Test the API endpoints** 
4. **Verify frontend-backend connection**

Once completed, your full-stack application will be fully connected and operational! 🎉
