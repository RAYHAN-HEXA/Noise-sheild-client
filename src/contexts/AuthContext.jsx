import { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/firebaseConfig';
import { getJWT } from '../api/auth';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Get JWT token from backend
        try {
          const response = await getJWT({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL
          });

          if (response.success) {
            setUser(response.user);
            setToken(response.token);
            localStorage.setItem('zoneshield_token', response.token);
            localStorage.setItem('zoneshield_user', JSON.stringify(response.user));
          }
        } catch (error) {
          console.error('Failed to get JWT:', error);
        }
      } else {
        setUser(null);
        setToken(null);
        localStorage.removeItem('zoneshield_token');
        localStorage.removeItem('zoneshield_user');
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Restore session from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem('zoneshield_token');
    const storedUser = localStorage.getItem('zoneshield_user');

    if (storedToken && storedUser && !user) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return { success: true, user: userCredential.user };
    } catch (error) {
      let message = 'Failed to login';
      if (error.code === 'auth/user-not-found') {
        message = 'User not found. Please register first.';
      } else if (error.code === 'auth/wrong-password') {
        message = 'Incorrect password.';
      } else if (error.code === 'auth/invalid-email') {
        message = 'Invalid email address.';
      } else if (error.code === 'auth/user-disabled') {
        message = 'This account has been disabled.';
      } else if (error.code === 'auth/invalid-credential') {
        message = 'Invalid credentials.';
      }
      return { success: false, message };
    }
  };

  const register = async (name, email, password) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Update profile with display name
      await updateProfile(userCredential.user, {
        displayName: name
      });

      return { success: true, user: userCredential.user };
    } catch (error) {
      let message = 'Failed to register';
      if (error.code === 'auth/email-already-in-use') {
        message = 'Email already registered. Please login.';
      } else if (error.code === 'auth/weak-password') {
        message = 'Password is too weak. Please use a stronger password.';
      } else if (error.code === 'auth/invalid-email') {
        message = 'Invalid email address.';
      }
      return { success: false, message };
    }
  };

  const googleLogin = async () => {
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      return { success: true, user: userCredential.user };
    } catch (error) {
      let message = 'Failed to login with Google';
      if (error.code === 'auth/popup-closed-by-user') {
        message = 'Google login popup was closed.';
      } else if (error.code === 'auth/cancelled-popup-request') {
        message = 'Google login was cancelled.';
      }
      return { success: false, message };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setToken(null);
      localStorage.removeItem('zoneshield_token');
      localStorage.removeItem('zoneshield_user');
      return { success: true };
    } catch (error) {
      return { success: false, message: 'Failed to logout' };
    }
  };

  const refreshUser = async () => {
    if (auth.currentUser) {
      try {
        const response = await getJWT({
          uid: auth.currentUser.uid,
          email: auth.currentUser.email,
          name: auth.currentUser.displayName,
          photoURL: auth.currentUser.photoURL
        });

        if (response.success) {
          setUser(response.user);
          setToken(response.token);
          localStorage.setItem('zoneshield_token', response.token);
          localStorage.setItem('zoneshield_user', JSON.stringify(response.user));
        }
      } catch (error) {
        console.error('Failed to refresh user:', error);
      }
    }
  };

  const value = {
    user,
    loading,
    token,
    login,
    register,
    googleLogin,
    logout,
    refreshUser,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
