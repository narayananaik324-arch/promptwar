import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { DEMO_USERS } from '../lib/mockData';
import { auth, isFirebaseConfigured, googleProvider } from '../lib/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';

interface AuthContextType {
  currentUser: User | null;
  role: UserRole;
  isAdmin: boolean;
  loading: boolean;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, pass: string, role?: UserRole) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  switchDemoUser: (userId: string) => void;
  availableDemoUsers: User[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'smart_campus_current_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEMO_USERS[0]; // Default to Student A
      }
    }
    return DEMO_USERS[0]; // Default to Student A
  });

  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [currentUser]);

  // Firebase auth state listener if Firebase is live
  useEffect(() => {
    if (!isFirebaseConfigured() || !auth) return;

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // Map firebase user
        const existingDemo = DEMO_USERS.find(u => u.email === firebaseUser.email);
        const mappedUser: User = {
          userId: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Campus User',
          email: firebaseUser.email || '',
          photoURL: firebaseUser.photoURL || undefined,
          role: existingDemo?.role || 'USER',
          department: existingDemo?.department || 'Student Body',
          createdAt: new Date().toISOString(),
        };
        setCurrentUser(mappedUser);
      }
    });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    try {
      if (isFirebaseConfigured() && auth) {
        await signInWithEmailAndPassword(auth, email, pass);
      } else {
        // Match demo user or create session user
        const matched = DEMO_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (matched) {
          setCurrentUser(matched);
        } else {
          setCurrentUser({
            userId: `user_${Date.now()}`,
            name: email.split('@')[0],
            email,
            role: 'USER',
            createdAt: new Date().toISOString(),
          });
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (name: string, email: string, pass: string, role: UserRole = 'USER') => {
    setLoading(true);
    try {
      if (isFirebaseConfigured() && auth) {
        await createUserWithEmailAndPassword(auth, email, pass);
      } else {
        const newUser: User = {
          userId: `user_${Date.now()}`,
          name,
          email,
          role,
          createdAt: new Date().toISOString(),
        };
        setCurrentUser(newUser);
      }
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured() && auth && googleProvider) {
        await signInWithPopup(auth, googleProvider);
      } else {
        // Instant Google mock login for Student A
        setCurrentUser(DEMO_USERS[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    if (isFirebaseConfigured() && auth) {
      await signOut(auth);
    }
    setCurrentUser(null);
  };

  const switchDemoUser = (userId: string) => {
    const selected = DEMO_USERS.find(u => u.userId === userId);
    if (selected) {
      setCurrentUser(selected);
    }
  };

  const role: UserRole = currentUser?.role || 'USER';
  const isAdmin = role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        isAdmin,
        loading,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        logout,
        switchDemoUser,
        availableDemoUsers: DEMO_USERS,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
