# 🔧 Render Environment Variables - Terminal Setup Guide

## 🚨 **Current Status**
Your Render backend at `https://club-jdw0.onrender.com` is not responding, which means it needs environment variables to start properly.

## 📋 **Environment Variables to Add (Copy & Paste Ready)**

Since Render doesn't have a reliable CLI for environment variables, here are the exact values to copy and paste into the Render dashboard:

### **1. MONGODB_URI**
```
mongodb+srv://campusconnect56:eLZ3AlTkSzDOpzL8@cluster0.izy0744.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
```

### **2. VITE_MONGODB_URI**
```
mongodb+srv://campusconnect56:eLZ3AlTkSzDOpzL8@cluster0.izy0744.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
```

### **3. JWT_SECRET**
```
SRU_AIML_CLUB_2025_SecureJWTKey_mahesh_sru_aiml_super_secret_key_12345678901234567890
```

### **4. NODE_ENV**
```
production
```

### **5. PORT**
```
10000
```

## 🌐 **Quick Access Links**

**Render Dashboard**: https://dashboard.render.com/
**Your Service**: https://dashboard.render.com/web/srv-**** (find your club-jdw0 service)

## 🚀 **Step-by-Step Process**

### **Step 1: Open Render Dashboard**
1. Go to https://dashboard.render.com/
2. Sign in with your account
3. Find service named similar to `club-jdw0`

### **Step 2: Navigate to Environment**
1. Click on your service name
2. Click **"Environment"** tab on the left sidebar
3. Click **"Add Environment Variable"** button

### **Step 3: Add Variables One by One**
For each variable above:
1. Enter **Variable Name** (e.g., `MONGODB_URI`)
2. Copy and paste the **Value** from above
3. Click **"Add"**
4. Repeat for all 5 variables

### **Step 4: Save and Deploy**
1. After adding all variables, click **"Save Changes"**
2. Render will automatically redeploy (takes 2-3 minutes)
3. Watch the deployment logs

## 🧪 **Test After Deployment**

Once Render finishes deploying, test in terminal:

```bash
# PowerShell test command
powershell -Command "Invoke-WebRequest -Uri 'https://club-jdw0.onrender.com/api/test'"
```

**Expected Success Response:**
```json
{
  "message": "MongoDB API Server is running!",
  "connected": true,
  "timestamp": "2025-08-05T..."
}
```

## 📊 **Environment Variables Checklist**

- [ ] `MONGODB_URI` - Database connection
- [ ] `VITE_MONGODB_URI` - Frontend database access  
- [ ] `JWT_SECRET` - Authentication security
- [ ] `NODE_ENV` - Production mode
- [ ] `PORT` - Render's required port

## 🔍 **Troubleshooting**

### **If service still doesn't respond:**
1. Check Render logs for errors
2. Verify all 5 environment variables are added
3. Ensure deployment completed successfully
4. Wait 30-60 seconds for service to wake up

### **If MongoDB connection fails:**
1. Double-check MongoDB URI is exactly as shown above
2. Verify MongoDB Atlas allows connections from anywhere (0.0.0.0/0)
3. Check MongoDB Atlas user permissions

## ⚡ **Quick Copy-Paste Format**

```
MONGODB_URI=mongodb+srv://campusconnect56:eLZ3AlTkSzDOpzL8@cluster0.izy0744.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
VITE_MONGODB_URI=mongodb+srv://campusconnect56:eLZ3AlTkSzDOpzL8@cluster0.izy0744.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=SRU_AIML_CLUB_2025_SecureJWTKey_mahesh_sru_aiml_super_secret_key_12345678901234567890
NODE_ENV=production
PORT=10000
```

## 🎯 **After Success**

Once your Render backend is responding:
1. ✅ Backend will be live at `https://club-jdw0.onrender.com`
2. ✅ Frontend on Vercel will connect successfully
3. ✅ Full-stack application will be operational
4. ✅ Users can register, login, and use all features

**Go to Render dashboard now and add these environment variables!** 🚀
