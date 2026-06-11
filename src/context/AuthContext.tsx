"use client";

import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

interface Address {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phone?: string;
  address?: Address;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  updateProfile: (data: { name: string; phone?: string; password?: string; address?: Address }) => Promise<{ success: boolean; message?: string }>;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('techverse_token');
      const storedUser = localStorage.getItem('techverse_user');

      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          
          // Verify token is still valid by fetching fresh profile
          const res = await axios.get(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${storedToken}` },
          });

          if (res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('techverse_user', JSON.stringify(res.data.user));
          } else {
            // Invalid token
            handleClearAuth();
          }
        } catch (error) {
          console.error('Auth initialization error:', error);
          // Don't log out immediately if offline, but if 401 unauth then yes
          if (axios.isAxiosError(error) && error.response?.status === 401) {
            handleClearAuth();
          }
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const handleClearAuth = () => {
    localStorage.removeItem('techverse_token');
    localStorage.removeItem('techverse_user');
    setToken(null);
    setUser(null);
  };

  const login = async (email: string, password: string) => {
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { email, password });
      
      if (res.data.success) {
        const { token: userToken, ...userData } = res.data;
        
        localStorage.setItem('techverse_token', userToken);
        localStorage.setItem('techverse_user', JSON.stringify(userData));
        
        setToken(userToken);
        setUser(userData);
        return { success: true };
      }
      return { success: false, message: 'Invalid response from server' };
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Login failed. Please check your credentials.';
      return { success: false, message: msg };
    }
  };

  const register = async (name: string, email: string, password: string, phone?: string) => {
    try {
      const res = await axios.post(`${API_URL}/auth/register`, { name, email, password, phone });
      
      if (res.data.success) {
        const { token: userToken, ...userData } = res.data;
        
        localStorage.setItem('techverse_token', userToken);
        localStorage.setItem('techverse_user', JSON.stringify(userData));
        
        setToken(userToken);
        setUser(userData);
        return { success: true };
      }
      return { success: false, message: 'Invalid response from server' };
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Registration failed. Try again.';
      return { success: false, message: msg };
    }
  };

  const logout = () => {
    handleClearAuth();
    window.location.href = '/';
  };

  const updateProfile = async (data: { name: string; phone?: string; password?: string; address?: Address }) => {
    try {
      const res = await axios.put(`${API_URL}/auth/me`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (res.data.success) {
        const updatedUser = res.data;
        localStorage.setItem('techverse_user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        return { success: true };
      }
      return { success: false, message: 'Failed to update profile' };
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Profile update failed.';
      return { success: false, message: msg };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        updateProfile,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
