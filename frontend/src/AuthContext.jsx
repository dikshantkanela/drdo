import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL?.trim() || 'http://localhost:5000';

// API Helper function
const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`.trim();
  const token = localStorage.getItem('drdo_token');
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...options,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(url, config);
    
    // Handle different content types
    let data;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { message: text };
    }

    if (!response.ok) {
      // Handle specific HTTP status codes
      if (response.status === 401) {
        // Token expired or invalid - clear storage
        localStorage.removeItem('drdo_token');
        localStorage.removeItem('drdo_user');
        throw new Error('Session expired. Please login again.');
      } else if (response.status === 403) {
        throw new Error('Access denied. Insufficient permissions.');
      } else if (response.status === 404) {
        throw new Error('Resource not found.');
      } else if (response.status >= 500) {
        throw new Error('Server error. Please try again later.');
      }
      
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return { success: true, data: data.data || data, message: data.message };
  } catch (error) {
    console.error('API call error:', error);
    
    // If it's a network error or fetch failed
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return { success: false, message: 'Network error. Please check your connection.' };
    }
    
    return { success: false, message: error.message || 'Network error occurred' };
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  // Check for existing auth on app load
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('drdo_token');
      const storedUser = localStorage.getItem('drdo_user');
      
      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          
          // Parse stored user data
          const userData = JSON.parse(storedUser);
          
          // Verify token with backend
          const response = await apiCall('/auth/me');
          if (response.success) {
            setUser(response.data.user);
          } else {
            // Token is invalid, clear storage
            localStorage.removeItem('drdo_token');
            localStorage.removeItem('drdo_user');
            setToken(null);
            setUser(null);
          }
        } catch (error) {
          console.error('Error validating stored auth:', error);
          localStorage.removeItem('drdo_token');
          localStorage.removeItem('drdo_user');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials) => {
    try {
      setLoading(true);
      
      // Validate required fields
      if (!credentials.username || !credentials.password || !credentials.department) {
        return { success: false, message: 'All fields are required' };
      }
      
      const response = await apiCall('/auth/login', {
        method: 'POST',
        body: credentials,
      });
      
      if (response.success) {
        const { user: userData, token: authToken } = response.data;
        
        // Store in localStorage
        localStorage.setItem('drdo_token', authToken);
        localStorage.setItem('drdo_user', JSON.stringify(userData));
        
        // Update state
        setToken(authToken);
        setUser(userData);
        
        return { success: true, message: response.message || 'Login successful' };
      } else {
        return { success: false, message: response.message || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: error.message || 'An error occurred during login' };
    } finally {
      setLoading(false);
    }
  };

  const signup = async (userData) => {
    try {
      setLoading(true);
      
      // Validate required fields
      if (!userData.username || !userData.password || !userData.department) {
        return { success: false, message: 'Username, password, and department are required' };
      }
      
      const response = await apiCall('/auth/register', {
        method: 'POST',
        body: userData,
      });
      
      if (response.success) {
        return { success: true, message: response.message || 'Account created successfully! Please log in.' };
      } else {
        return { success: false, message: response.message || 'Signup failed' };
      }
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, message: error.message || 'An error occurred during signup' };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      // Call backend logout endpoint (optional for JWT)
      if (token) {
        await apiCall('/auth/logout', {
          method: 'POST',
        });
      }
    } catch (error) {
      console.error('Logout API error:', error);
      // Continue with local logout even if API call fails
    } finally {
      // Always clear local storage and state
      localStorage.removeItem('drdo_token');
      localStorage.removeItem('drdo_user');
      setToken(null);
      setUser(null);
    }
  };

  const refreshToken = async () => {
    try {
      if (!token) {
        return { success: false, message: 'No token to refresh' };
      }

      const response = await apiCall('/auth/refresh', {
        method: 'POST',
      });
      
      if (response.success) {
        const newToken = response.data.token;
        localStorage.setItem('drdo_token', newToken);
        setToken(newToken);
        return { success: true, token: newToken };
      } else {
        // Token refresh failed, logout user
        await logout();
        return { success: false, message: 'Session expired. Please login again.' };
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      await logout();
      return { success: false, message: 'Session expired. Please login again.' };
    }
  };

  const updateProfile = async (profileData) => {
    try {
      setLoading(true);
      
      if (!user?._id) {
        return { success: false, message: 'User not found' };
      }
      
      const response = await apiCall(`/users/${user._id}`, {
        method: 'PUT',
        body: profileData,
      });
      
      if (response.success) {
        const updatedUser = response.data;
        localStorage.setItem('drdo_user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        return { success: true, message: response.message || 'Profile updated successfully' };
      } else {
        return { success: false, message: response.message || 'Failed to update profile' };
      }
    } catch (error) {
      console.error('Update profile error:', error);
      return { success: false, message: error.message || 'Error updating profile' };
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (passwordData) => {
    try {
      setLoading(true);
      
      // Validate required fields
      if (!passwordData.currentPassword || !passwordData.newPassword) {
        return { success: false, message: 'Current password and new password are required' };
      }
      
      const response = await apiCall('/auth/change-password', {
        method: 'PUT',
        body: passwordData,
      });
      
      if (response.success) {
        return { success: true, message: response.message || 'Password changed successfully' };
      } else {
        return { success: false, message: response.message || 'Failed to change password' };
      }
    } catch (error) {
      console.error('Change password error:', error);
      return { success: false, message: error.message || 'Error changing password' };
    } finally {
      setLoading(false);
    }
  };

  // Helper function for making authenticated API calls
  const authenticatedFetch = async (endpoint, options = {}) => {
    let response = await apiCall(endpoint, options);
    
    // If token is expired, try to refresh
    if (!response.success && response.message.includes('expired')) {
      const refreshResult = await refreshToken();
      if (refreshResult.success) {
        // Retry original request with new token
        response = await apiCall(endpoint, options);
      } else {
        // Refresh failed, redirect to login
        await logout();
        return { success: false, message: 'Session expired. Please login again.' };
      }
    }
    
    return response;
  };

  // Helper function to check if user has permission
  const hasPermission = (permission) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return user.permissions?.[permission] || false;
  };

  // Helper function to check if user can access resource
  const canAccessResource = (resource, resourceOwnerId) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (user._id === resourceOwnerId) return true;
    return false;
  };

  const value = {
    user,
    token,
    loading,
    login,
    signup,
    logout,
    refreshToken,
    updateProfile,
    changePassword,
    authenticatedFetch,
    hasPermission,
    canAccessResource,
    isAuthenticated: !!user && !!token
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};