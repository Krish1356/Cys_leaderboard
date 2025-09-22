import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentUser, loginWithEmail, logoutUser } from './firebase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session on component mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        setLoading(true);
        const currentUser = await getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
        } else {
          // Fallback to localStorage for testing
          const storedUser = localStorage.getItem('cyscom_user');
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }
        }
      } catch (error) {
        console.error("Auth check failed:", error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (username, password) => {
    try {
      // First try Firebase authentication
      try {
        const email = `${username}@cyscom.org`; // Convert username to email format
        const userData = await loginWithEmail(email, password);
        setUser(userData);
        return true;
      } catch (firebaseError) {
        console.log("Firebase auth failed, trying local auth:", firebaseError);
        
        // Fallback to local authentication for testing
        if (username === 'lead' && password === 'cyscom') {
          const userData = { username, role: 'lead' };
          setUser(userData);
          localStorage.setItem('cyscom_user', JSON.stringify(userData));
          return true;
        } else if (username === 'viewer' && password === 'cyscom') {
          const userData = { username, role: 'viewer' };
          setUser(userData);
          localStorage.setItem('cyscom_user', JSON.stringify(userData));
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error("Login failed:", error);
      return false;
    }
  };

  const logout = async () => {
    try {
      // Try Firebase logout
      await logoutUser();
    } catch (error) {
      console.error("Firebase logout error:", error);
    }
    
    // Always clear local state
    setUser(null);
    localStorage.removeItem('cyscom_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
