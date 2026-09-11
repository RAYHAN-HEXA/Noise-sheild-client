import { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/firebaseConfig';
import { getJWT } from '../api/auth';

const AuthContext = createContext({});

// Server user objects carry `displayName` (not `name`) - normalize once here so
// the rest of the app can safely read user.name or user.displayName
const normalizeUser = (user) => {
  if (!user) return user;
  return { ...user, name: user.displayName || user.name || '' };
};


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
  // True while the Firebase -> backend JWT exchange is in flight, so
  // PrivateRoute can show a loader instead of bouncing to /login
  const [syncing, setSyncing] = useState(false);
  const [token, setToken] = useState(null);

  // Exchange the Firebase session for a backend JWT. Retries once - the
  // exchange is mandatory now (the server verifies the ID token), so a
  // single network blip shouldn't log the user out.
  const exchangeToken = async (firebaseUser, { silent = false } = {}) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await getJWT({
          firebaseToken: await firebaseUser.getIdToken(),
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL
        });

        if (response.success) {
          const normalizedUser = normalizeUser(response.data.user);
          setUser(normalizedUser);
          setToken(response.data.token);
          localStorage.setItem('zoneshield_token', response.data.token);
          localStorage.setItem('zoneshield_user', JSON.stringify(normalizedUser));
          return true;
        }
      } catch (error) {
        if (!silent) console.error('Failed to get JWT:', error);
        if (attempt === 1) return false;
      }
    }
    return false;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setSyncing(true);
        await exchangeToken(firebaseUser);
        setSyncing(false);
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

    if (storedToken && storedUser && storedUser !== 'undefined' && storedUser !== 'null' && !user) {
      try {
        setToken(storedToken);
        setUser(normalizeUser(JSON.parse(storedUser)));
        setLoading(false);
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('zoneshield_user');
        localStorage.removeItem('zoneshield_token');
      }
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

  const googleErrorMessage = (error) => {
    switch (error.code) {
      case 'auth/unauthorized-domain':
        return `Google sign-in is not allowed on "${window.location.hostname}". Add this domain in Firebase Console → Authentication → Settings → Authorized domains.`;
      case 'auth/operation-not-allowed':
      case 'auth/configuration-not-found':
        return 'Google sign-in is not enabled for this project. Enable it in Firebase Console → Authentication → Sign-in method.';
      case 'auth/popup-closed-by-user':
        return 'Google login popup was closed.';
      case 'auth/cancelled-popup-request':
        return 'Google login was cancelled.';
      case 'auth/account-exists-with-different-credential':
        return 'An account already exists with this email. Please sign in with your password.';
      case 'auth/network-request-failed':
        return 'Network error. Check your internet connection and try again.';
      default:
        return 'Failed to login with Google';
    }
  };

  const googleLogin = async () => {
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      return { success: true, user: userCredential.user };
    } catch (error) {
      // Some browsers (Safari/iOS, in-app webviews) block popups entirely -
      // fall back to a full-page redirect. The session is picked up by the
      // onAuthStateChanged listener when the user lands back on the app.
      if (error.code === 'auth/popup-blocked' || error.code === 'auth/operation-not-supported-in-this-environment') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return { success: true, pendingRedirect: true };
        } catch (redirectError) {
          return { success: false, message: googleErrorMessage(redirectError) };
        }
      }
      return { success: false, message: googleErrorMessage(error) };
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
      await exchangeToken(auth.currentUser, { silent: true });
    }
  };

  const value = {
    user,
    loading,
    syncing,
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
