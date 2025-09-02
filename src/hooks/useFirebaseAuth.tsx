import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { toast } from 'sonner';

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, displayName?: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (displayName: string) => Promise<void>;
  updateUserPassword: (currentPassword: string, newPassword: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  isEmailVerified: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Sign up with email and password
  const signup = async (email: string, password: string, displayName?: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile with display name if provided
      if (displayName && result.user) {
        await updateProfile(result.user, { displayName });
      }
      
      // Send email verification
      if (result.user) {
        await sendEmailVerification(result.user);
        toast.success('Account created! Please check your email for verification.');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      
      // Handle specific Firebase errors
      switch (error.code) {
        case 'auth/email-already-in-use':
          throw new Error('An account with this email already exists.');
        case 'auth/invalid-email':
          throw new Error('Please enter a valid email address.');
        case 'auth/weak-password':
          throw new Error('Password should be at least 6 characters long.');
        default:
          throw new Error('Failed to create account. Please try again.');
      }
    }
  };

  // Sign in with email and password
  const login = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success('Successfully signed in!');
    } catch (error: any) {
      console.error('Login error:', error);
      
      switch (error.code) {
        case 'auth/user-not-found':
          throw new Error('No account found with this email address.');
        case 'auth/wrong-password':
          throw new Error('Incorrect password. Please try again.');
        case 'auth/invalid-email':
          throw new Error('Please enter a valid email address.');
        case 'auth/user-disabled':
          throw new Error('This account has been disabled.');
        case 'auth/too-many-requests':
          throw new Error('Too many failed attempts. Please try again later.');
        default:
          throw new Error('Failed to sign in. Please check your credentials.');
      }
    }
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope('email');
      provider.addScope('profile');
      
      const result = await signInWithPopup(auth, provider);
      
      // Check if this is a new user
      const additionalUserInfo = result;
      if (additionalUserInfo) {
        toast.success(`Welcome ${result.user.displayName || 'User'}! Please complete your profile to get started.`);
      } else {
        toast.success(`Welcome back ${result.user.displayName || 'User'}!`);
      }
    } catch (error: any) {
      console.error('Google sign-in error:', error);
      
      switch (error.code) {
        case 'auth/operation-not-allowed':
          toast.error('Google sign-in is not enabled. Please contact the administrator to enable Google authentication.');
          throw new Error('Google sign-in is not configured. Please use email/password sign-in or contact support.');
        case 'auth/popup-closed-by-user':
          throw new Error('Sign-in cancelled.');
        case 'auth/popup-blocked':
          toast.error('Please allow popups for this site and try again.');
          throw new Error('Please allow popups for this site.');
        case 'auth/cancelled-popup-request':
          throw new Error('Sign-in request cancelled.');
        case 'auth/unauthorized-domain':
          toast.error('This domain is not authorized for Google sign-in.');
          throw new Error('Domain not authorized for Google sign-in.');
        default:
          toast.error('Google sign-in failed. Please try email/password sign-in.');
          throw new Error('Failed to sign in with Google. Please try again.');
      }
    }
  };

  // Sign out
  const logout = async () => {
    try {
      await signOut(auth);
      toast.success('Successfully signed out!');
    } catch (error: any) {
      console.error('Logout error:', error);
      throw new Error('Failed to sign out. Please try again.');
    }
  };

  // Reset password
  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
      toast.success('Password reset email sent! Check your inbox.');
    } catch (error: any) {
      console.error('Password reset error:', error);
      
      switch (error.code) {
        case 'auth/user-not-found':
          throw new Error('No account found with this email address.');
        case 'auth/invalid-email':
          throw new Error('Please enter a valid email address.');
        default:
          throw new Error('Failed to send password reset email. Please try again.');
      }
    }
  };

  // Update user profile
  const updateUserProfile = async (displayName: string) => {
    try {
      if (currentUser) {
        await updateProfile(currentUser, { displayName });
        toast.success('Profile updated successfully!');
      }
    } catch (error: any) {
      console.error('Profile update error:', error);
      throw new Error('Failed to update profile. Please try again.');
    }
  };

  // Update password
  const updateUserPassword = async (currentPassword: string, newPassword: string) => {
    try {
      if (currentUser && currentUser.email) {
        // Re-authenticate user before password change
        const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
        await reauthenticateWithCredential(currentUser, credential);
        
        // Update password
        await updatePassword(currentUser, newPassword);
        toast.success('Password updated successfully!');
      }
    } catch (error: any) {
      console.error('Password update error:', error);
      
      switch (error.code) {
        case 'auth/wrong-password':
          throw new Error('Current password is incorrect.');
        case 'auth/weak-password':
          throw new Error('New password should be at least 6 characters long.');
        case 'auth/requires-recent-login':
          throw new Error('Please sign out and sign back in before changing your password.');
        default:
          throw new Error('Failed to update password. Please try again.');
      }
    }
  };

  // Send email verification
  const sendVerificationEmail = async () => {
    try {
      if (currentUser) {
        await sendEmailVerification(currentUser);
        toast.success('Verification email sent! Check your inbox.');
      }
    } catch (error: any) {
      console.error('Email verification error:', error);
      throw new Error('Failed to send verification email. Please try again.');
    }
  };

  // Check if email is verified
  const isEmailVerified = currentUser?.emailVerified || false;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
      
      if (user && !user.emailVerified) {
        toast.info('Please verify your email address to access all features.');
      }
    });

    return unsubscribe;
  }, []);

  const value: AuthContextType = {
    currentUser,
    loading,
    login,
    signup,
    logout,
    resetPassword,
    updateUserProfile,
    updateUserPassword,
    signInWithGoogle,
    sendVerificationEmail,
    isEmailVerified
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Legacy compatibility hook for existing code
export const useFirebaseAuth = () => {
  const auth = useAuth();
  return {
    user: auth.currentUser ? {
      id: auth.currentUser.uid,
      email: auth.currentUser.email || '',
      displayName: auth.currentUser.displayName || '',
      emailVerified: auth.currentUser.emailVerified,
      photoURL: auth.currentUser.photoURL || undefined
    } : null,
    signOut: auth.logout
  };
};
