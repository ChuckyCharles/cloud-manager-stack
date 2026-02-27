import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/client';
import authService from '../api/services/authService';

const AuthContext = createContext(null);

const TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Load user from localStorage on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem(TOKEN_KEY);
        const storedUser = localStorage.getItem(USER_KEY);

        if (token && storedUser) {
          try {
            // Set token in axios default headers
            apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            // Verify token is still valid by fetching user with timeout
            const timeoutPromise = new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Request timeout')), 5000)
            );
            
            const userDataPromise = authService.getCurrentUser();
            const userData = await Promise.race([userDataPromise, timeoutPromise]);
            
            setUser(userData);
            setIsAuthenticated(true);
          } catch (error) {
            // Token is invalid or request failed, clear storage
            console.warn('Auth initialization failed:', error);
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(REFRESH_TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
            delete apiClient.defaults.headers.common['Authorization'];
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (tokens, userData) => {
    // Store tokens
    localStorage.setItem(TOKEN_KEY, tokens.access_token);
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh_token);
    
    // Store user data
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    
    // Set token in axios headers
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${tokens.access_token}`;
    
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = () => {
    // Clear storage
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    
    // Remove token from axios headers
    delete apiClient.defaults.headers.common['Authorization'];
    
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
  };

  const hasRole = (role) => {
    if (!user || !user.role_name) return false;
    return user.role_name === role;
  };

  const hasAnyRole = (roles) => {
    if (!user || !user.role_name || !Array.isArray(roles)) return false;
    return roles.includes(user.role_name);
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    updateUser,
    hasRole,
    hasAnyRole,
  };

  return (
    <AuthContext.Provider value={value}>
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