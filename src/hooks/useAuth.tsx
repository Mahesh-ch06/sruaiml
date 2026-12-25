import { useAuth as useLocalAuth } from './useFirebaseAuth';

interface User {
  email: string;
  id: string;
  displayName?: string;
  emailVerified?: boolean;
}

interface AuthContextType {
  user: User | null;
  signOut: () => Promise<void>;
  loading: boolean;
}

export const useAuth = (): AuthContextType => {
  const { currentUser, logout, loading } = useLocalAuth();

  return {
    user: currentUser
      ? {
          email: currentUser.email || '',
          id: currentUser.uid,
          displayName: currentUser.displayName || undefined,
          emailVerified: currentUser.emailVerified,
        }
      : null,
    signOut: logout,
    loading,
  };
};
