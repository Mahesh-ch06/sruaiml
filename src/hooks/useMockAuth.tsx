import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { toast } from 'sonner';

// Mock user type that matches Firebase user structure
interface MockUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
  photoURL: string | null;
}

interface MockAuthContextType {
  currentUser: MockUser | null;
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

const MockAuthContext = createContext<MockAuthContextType | undefined>(undefined);

export const useMockAuth = () => {
  const context = useContext(MockAuthContext);
  if (context === undefined) {
    throw new Error('useMockAuth must be used within a MockAuthProvider');
  }
  return context;
};

interface MockAuthProviderProps {
  children: ReactNode;
}

export const MockAuthProvider = ({ children }: MockAuthProviderProps) => {
  const [currentUser, setCurrentUser] = useState<MockUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock users database
  const mockUsers = new Map([
    ['demo@campus.edu', { 
      uid: 'demo-user-1', 
      email: 'demo@campus.edu', 
      password: 'demo123',
      displayName: 'Demo Student',
      emailVerified: true,
      photoURL: null
    }],
    ['test@campus.edu', { 
      uid: 'test-user-1', 
      email: 'test@campus.edu', 
      password: 'test123',
      displayName: 'Test User',
      emailVerified: false,
      photoURL: null
    }]
  ]);

  useEffect(() => {
    // Check localStorage for saved session
    const savedUser = localStorage.getItem('mockAuthUser');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
      } catch (error) {
        localStorage.removeItem('mockAuthUser');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
    
    const user = mockUsers.get(email);
    if (!user || user.password !== password) {
      throw new Error('Invalid email or password');
    }

    const authUser: MockUser = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      emailVerified: user.emailVerified,
      photoURL: user.photoURL
    };

    setCurrentUser(authUser);
    localStorage.setItem('mockAuthUser', JSON.stringify(authUser));
    toast.success('Successfully signed in!');
  };

  const signup = async (email: string, password: string, displayName?: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
    
    if (mockUsers.has(email)) {
      throw new Error('An account with this email already exists.');
    }

    // Create new user
    const newUser = {
      uid: `user-${Date.now()}`,
      email,
      password,
      displayName: displayName || email.split('@')[0],
      emailVerified: false,
      photoURL: null
    };

    mockUsers.set(email, newUser);

    const authUser: MockUser = {
      uid: newUser.uid,
      email: newUser.email,
      displayName: newUser.displayName,
      emailVerified: newUser.emailVerified,
      photoURL: newUser.photoURL
    };

    setCurrentUser(authUser);
    localStorage.setItem('mockAuthUser', JSON.stringify(authUser));
    toast.success('Account created successfully! Please check your email for verification.');
  };

  const signInWithGoogle = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
    
    const googleUser: MockUser = {
      uid: 'google-user-' + Date.now(),
      email: 'google.user@campus.edu',
      displayName: 'Google User',
      emailVerified: true,
      photoURL: 'https://via.placeholder.com/40'
    };

    setCurrentUser(googleUser);
    localStorage.setItem('mockAuthUser', JSON.stringify(googleUser));
    toast.success('Successfully signed in with Google!');
  };

  const logout = async () => {
    setCurrentUser(null);
    localStorage.removeItem('mockAuthUser');
    toast.success('Successfully signed out!');
  };

  const resetPassword = async (email: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
    
    if (!mockUsers.has(email)) {
      throw new Error('No account found with this email address.');
    }
    
    toast.success('Password reset email sent! Check your inbox.');
  };

  const updateUserProfile = async (displayName: string) => {
    if (currentUser) {
      const updatedUser = { ...currentUser, displayName };
      setCurrentUser(updatedUser);
      localStorage.setItem('mockAuthUser', JSON.stringify(updatedUser));
      toast.success('Profile updated successfully!');
    }
  };

  const updateUserPassword = async (currentPassword: string, newPassword: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
    toast.success('Password updated successfully!');
  };

  const sendVerificationEmail = async () => {
    if (currentUser) {
      // Simulate email verification
      const updatedUser = { ...currentUser, emailVerified: true };
      setCurrentUser(updatedUser);
      localStorage.setItem('mockAuthUser', JSON.stringify(updatedUser));
      toast.success('Email verified successfully!');
    }
  };

  const isEmailVerified = currentUser?.emailVerified || false;

  const value: MockAuthContextType = {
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
    <MockAuthContext.Provider value={value}>
      {!loading && children}
    </MockAuthContext.Provider>
  );
};

// Export as default auth system for development
export const useAuth = useMockAuth;
export const AuthProvider = MockAuthProvider;
