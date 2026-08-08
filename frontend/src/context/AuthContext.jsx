import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load session from local storage on startup
  useEffect(() => {
    const savedToken = localStorage.getItem('menugen_token');
    const savedUser = localStorage.getItem('menugen_user');
    const savedRestaurant = localStorage.getItem('menugen_restaurant');
    const savedSubscription = localStorage.getItem('menugen_subscription');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      if (savedRestaurant) {
        setRestaurant(JSON.parse(savedRestaurant));
      }
      if (savedSubscription) {
        setSubscription(JSON.parse(savedSubscription));
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { data } = response.data;
      
      setToken(data.access_token);
      setUser(data.user);
      setRestaurant(data.restaurant);
      setSubscription(data.user?.subscription || null);

      localStorage.setItem('menugen_token', data.access_token);
      localStorage.setItem('menugen_user', JSON.stringify(data.user));
      if (data.restaurant) {
        localStorage.setItem('menugen_restaurant', JSON.stringify(data.restaurant));
      }
      if (data.user?.subscription) {
        localStorage.setItem('menugen_subscription', JSON.stringify(data.user.subscription));
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'فشل تسجيل الدخول. تحقق من البريد وكلمة المرور.'
      };
    }
  };

  const register = async (name, email, password, restaurantName) => {
    try {
      const response = await api.post('/auth/register', {
        name,
        email,
        password,
        restaurant_name: restaurantName
      });
      const { data } = response.data;

      setToken(data.access_token);
      setUser(data.user);
      setRestaurant(data.restaurant);
      setSubscription(data.user?.subscription || null);

      localStorage.setItem('menugen_token', data.access_token);
      localStorage.setItem('menugen_user', JSON.stringify(data.user));
      localStorage.setItem('menugen_restaurant', JSON.stringify(data.restaurant));
      if (data.user?.subscription) {
        localStorage.setItem('menugen_subscription', JSON.stringify(data.user.subscription));
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'فشل إنشاء الحساب. حاول مرة أخرى.'
      };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setRestaurant(null);
    setSubscription(null);

    localStorage.removeItem('menugen_token');
    localStorage.removeItem('menugen_user');
    localStorage.removeItem('menugen_restaurant');
    localStorage.removeItem('menugen_subscription');
  };

  const refreshSubscription = async () => {
    try {
      const response = await api.get('/subscription/status');
      const { data } = response.data;
      setSubscription(data);
      localStorage.setItem('menugen_subscription', JSON.stringify(data));
      
      // Also update user's subscription inside saved user object
      const savedUser = localStorage.getItem('menugen_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        parsed.subscription = data;
        setUser(parsed);
        localStorage.setItem('menugen_user', JSON.stringify(parsed));
      }
      return { success: true, data };
    } catch (error) {
      console.error("Failed to refresh subscription:", error);
      return { success: false, message: error.response?.data?.message || "Failed to fetch status" };
    }
  };

  // Profile update action hooks
  const updateRestaurantProfile = (updatedRestaurant) => {
    setRestaurant(updatedRestaurant);
    localStorage.setItem('menugen_restaurant', JSON.stringify(updatedRestaurant));
  };

  const value = {
    user,
    restaurant,
    subscription,
    token,
    isAuthenticated: !!token,
    loading,
    login,
    register,
    logout,
    refreshSubscription,
    updateRestaurantProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be utilized within an AuthProvider');
  }
  return context;
};
