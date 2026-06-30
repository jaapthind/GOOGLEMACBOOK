import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut, GoogleAuthProvider, UserCredential } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';

interface GoogleAuthContextType {
  user: User | null;
  accessToken: string | null;
  authLoading: boolean;
  authError: string | null;
  hasWorkspaceToken: boolean;
  login: () => Promise<string | null>;
  logout: () => Promise<void>;
  getFreshToken: () => Promise<string | null>;
}

const GoogleAuthContext = createContext<GoogleAuthContextType | undefined>(undefined);

export const GoogleAuthProviderComponent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      // When user logs out, clear token
      if (!currentUser) {
        setAccessToken(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (): Promise<string | null> => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setAccessToken(credential.accessToken);
        return credential.accessToken;
      }
      throw new Error('Failed to retrieve Google Access Token.');
    } catch (err: any) {
      console.error('Sign-in / Sync Error:', err);
      setAuthError(err?.message || 'Failed to authenticate with Google.');
      throw err;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setAccessToken(null);
    setUser(null);
  };

  const getFreshToken = async (): Promise<string | null> => {
    if (accessToken) return accessToken;
    // If we have a user but no access token, we can trigger login() to get one
    if (user) {
      return await login();
    }
    return null;
  };

  const hasWorkspaceToken = !!accessToken;

  return (
    <GoogleAuthContext.Provider
      value={{
        user,
        accessToken,
        authLoading,
        authError,
        hasWorkspaceToken,
        login,
        logout,
        getFreshToken,
      }}
    >
      {children}
    </GoogleAuthContext.Provider>
  );
};

export const useGoogleAuth = () => {
  const context = useContext(GoogleAuthContext);
  if (!context) {
    throw new Error('useGoogleAuth must be used within a GoogleAuthProviderComponent');
  }
  return context;
};
