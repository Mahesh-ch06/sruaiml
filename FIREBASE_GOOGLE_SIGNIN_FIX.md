# Firebase Google Sign-In Setup Guide

## Error: auth/operation-not-allowed

This error occurs when Google Sign-In is not enabled in your Firebase project. Follow these steps to enable it:

## Step 1: Enable Google Authentication in Firebase Console

1. **Go to Firebase Console**: https://console.firebase.google.com/
2. **Select your project**: `aiml---club`
3. **Navigate to Authentication**:
   - Click on "Authentication" in the left sidebar
   - Click on "Sign-in method" tab
4. **Enable Google Provider**:
   - Find "Google" in the list of providers
   - Click on "Google"
   - Toggle "Enable" to ON
   - **Project support email**: Enter your email (required)
   - Click "Save"

## Step 2: Configure OAuth Consent Screen (if needed)

1. **Go to Google Cloud Console**: https://console.cloud.google.com/
2. **Select your project**: `aiml---club`
3. **APIs & Services > OAuth consent screen**:
   - Choose "External" user type
   - Fill in required fields:
     - App name: "SRU AIML Club"
     - User support email: Your email
     - Developer contact: Your email
   - Click "Save and Continue"

## Step 3: Add Authorized Domains

In Firebase Console > Authentication > Settings > Authorized domains:
- Add your Vercel domain: `sru-aiml-n816nzqgx-mahesh-ch06s-projects.vercel.app`
- Add localhost for development: `localhost`

## Step 4: Update Environment Variables (if using any)

Make sure your environment variables match the Firebase config:
- VITE_FIREBASE_API_KEY=AIzaSyAOKxwMcsDipfEA6_74Y_ltODcgQ6GMm0M
- VITE_FIREBASE_AUTH_DOMAIN=aiml---club.firebaseapp.com
- VITE_FIREBASE_PROJECT_ID=aiml---club

## Step 5: Redeploy to Vercel

After enabling Google sign-in, redeploy your project:
```bash
npx vercel --prod
```

## Testing

1. **Local Development**: Test at http://localhost:8085/
2. **Production**: Test at your Vercel URL

## Common Issues

### Issue 1: "This app isn't verified"
- This is normal for new apps
- Users can click "Advanced" > "Go to SRU AIML Club (unsafe)"
- To remove this warning, you need to verify your app in Google Cloud Console

### Issue 2: Domain not authorized
- Add your domain to Firebase > Authentication > Settings > Authorized domains

### Issue 3: OAuth consent screen not configured
- Complete the OAuth consent screen setup in Google Cloud Console

## Current Firebase Project Details

- **Project ID**: aiml---club
- **Auth Domain**: aiml---club.firebaseapp.com
- **Current Status**: Google Sign-In NOT ENABLED ❌

## Next Steps

1. ✅ Enable Google sign-in provider in Firebase Console
2. ✅ Configure OAuth consent screen
3. ✅ Add authorized domains
4. ✅ Redeploy to Vercel
5. ✅ Test login functionality

Once completed, Google sign-in will work properly on your website!
