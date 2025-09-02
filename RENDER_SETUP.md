# Render Configuration for SRU AIML Club Backend

## Service Configuration

### Web Service
- **Root Directory**: `(Leave EMPTY)` - Your backend is in the repository root
- **Environment**: Node
- **Build Command**: `npm install`
- **Start Command**: `npm run mongo-server`
- **Node Version**: 18 or later

### Environment Variables
Set these in your Render dashboard:

```
MONGODB_URI=mongodb+srv://campusconnect56:eLZ3AlTkSzDOpzL8@cluster0.izy0744.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
VITE_MONGODB_URI=mongodb+srv://campusconnect56:eLZ3AlTkSzDOpzL8@cluster0.izy0744.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=SRU_AIML_CLUB_2025_SecureJWTKey_mahesh_sru_aiml_super_secret_key_12345678901234567890
PORT=10000
NODE_ENV=production
```

### Health Check
- **Health Check Path**: `/api/test`
- **Expected Response**: 200 OK

## Deployment Steps

1. **Create Render Account**: Go to [render.com](https://render.com)
2. **Connect Repository**: Link your GitHub repository
3. **Create Web Service**: 
   - Select "Web Service"
   - Choose your repository
   - Set runtime to "Node"

4. **Configure Service Settings**:
   - **Root Directory**: `(Leave EMPTY)`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm run mongo-server`

5. **Advanced Settings**:
   - **Node Version**: `18` (or latest)
   - **Auto-Deploy**: `Yes` (enabled by default)

6. **Set Environment Variables**: Add all variables listed above
7. **Deploy**: Click "Create Web Service"

## Your Render URL
After deployment, your backend will be available at:
`https://your-app-name.onrender.com`

## Update Frontend Configuration
Update your frontend environment variables:
- `VITE_API_URL=https://your-app-name.onrender.com`

## Benefits of Render
- ✅ Free tier available
- ✅ Automatic HTTPS
- ✅ Easy deployment from Git
- ✅ Built-in monitoring
- ✅ Environment variable management
- ✅ Auto-deploy on git push
