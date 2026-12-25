import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { toast } from 'sonner';
import { localStore, LocalUser, LOCAL_EVENTS } from '@/lib/local-store';

interface AuthContextType {
  currentUser: LocalUser | null;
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
  const [currentUser, setCurrentUser] = useState<LocalUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const syncAuth = () => {
      setCurrentUser(localStore.getCurrentUser());
      setLoading(false);
    };

    syncAuth();
    window.addEventListener(LOCAL_EVENTS.auth, syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener(LOCAL_EVENTS.auth, syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const signup = async (email: string, password: string, displayName?: string) => {
    const user = localStore.signup(email, password, displayName);
    setCurrentUser(user);
    toast.success('Account created locally! Signing you in...');
  };

  const login = async (email: string, password: string) => {
    const user = localStore.login(email, password);
    setCurrentUser(user);
    toast.success('Successfully signed in!');
  };

  const signInWithGoogle = async () => {
    const { user, isNew } = localStore.signInWithGoogle();
    setCurrentUser(user);
    if (isNew) {
      toast.success(`Welcome ${user.displayName || 'User'}! Please complete your profile to get started.`);
    } else {
      toast.success(`Welcome back ${user.displayName || 'User'}!`);
    }
  };

  const logout = async () => {
    localStore.logout();
    setCurrentUser(null);
    toast.success('Successfully signed out!');
  };

  const resetPassword = async (email: string) => {
    localStore.resetPassword(email);
    toast.success('Local mode: Password reset confirmed for your account.');
  };

  const updateUserProfile = async (displayName: string) => {
    if (currentUser) {
      const updated = localStore.updateUserDisplayName(currentUser.uid, displayName);
      if (updated) {
        setCurrentUser(updated);
      }
      toast.success('Profile updated successfully!');
    }
  };

  const updateUserPassword = async (currentPassword: string, newPassword: string) => {
    if (currentUser) {
      localStore.updateUserPassword(currentUser.uid, currentPassword, newPassword);
      toast.success('Password updated successfully!');
    }
  };

  const sendVerificationEmail = async () => {
    if (currentUser) {
      const updated = localStore.verifyUserEmail(currentUser.uid);
      if (updated) {
        setCurrentUser(updated);
      }
      toast.success('Email verified locally!');
    }
  };

  const isEmailVerified = currentUser?.emailVerified || false;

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
    isEmailVerified,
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
    user: auth.currentUser
      ? {
          id: auth.currentUser.uid,
          email: auth.currentUser.email || '',
          displayName: auth.currentUser.displayName || '',
          emailVerified: auth.currentUser.emailVerified,
          photoURL: auth.currentUser.photoURL || undefined,
        }
      : null,
    signOut: auth.logout,
  };
};
