import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch current user & profile
  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    
    try {
      const data = await api.get('/auth/me');
      if (data.success) {
        setUser(data.user);
        setProfile(data.profile);
      } else {
        logout();
      }
    } catch (error) {
      console.error('Fetch me failed:', error);
      logout();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  // Login
  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await api.post('/auth/login', { email, password });
      if (data.success) {
        localStorage.setItem('token', data.token);
        await fetchMe();
        return data.user;
      }
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  // Register
  const register = async (name, email, password, role, profileDetails = {}) => {
    setLoading(true);
    try {
      const data = await api.post('/auth/register', {
        name,
        email,
        password,
        role,
        ...profileDetails,
      });
      if (data.success) {
        localStorage.setItem('token', data.token);
        await fetchMe();
        return data.user;
      }
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  // Logout
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
    setProfile(null);
    setLoading(false);
  }, []);

  // Update profile details
  const updateProfile = async (updatedDetails) => {
    if (!user) return;
    try {
      const endpoint = user.role === 'student' ? '/students/profile' : '/hr/profile';
      const data = await api.put(endpoint, updatedDetails);
      if (data.success) {
        setProfile(data.profile || data.student || data.company);
        return data;
      }
    } catch (error) {
      console.error('Update profile failed:', error);
      throw error;
    }
  };

  // Upload Student Resume
  const uploadResume = async (file) => {
    if (!user || user.role !== 'student') return;
    try {
      const formData = new FormData();
      formData.append('resume', file);
      
      const data = await api.upload('/students/resume', formData);
      if (data.success) {
        setProfile((prev) => ({
          ...prev,
          resumeUrl: data.resumeUrl,
          resumeVersion: data.resumeVersion,
        }));
        return data;
      }
    } catch (error) {
      console.error('Upload resume failed:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        register,
        logout,
        updateProfile,
        uploadResume,
        fetchProfile: fetchMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
