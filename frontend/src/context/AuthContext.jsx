import React, { createContext, useState, useEffect, useContext } from 'react';
// jwt-decode removed, using manual parser for MVP
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Simple JWT Decode for MVP
function parseJwt (token) {
    try {
        var base64Url = token.split('.')[1];
        var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        var jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        return JSON.parse(jsonPayload);
    } catch (e) {
        return null; // fallback if invalid
    }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('parkease_token');
    if (token) {
      const decodedUser = parseJwt(token);
      if (decodedUser && decodedUser.exp * 1000 > Date.now()) {
        setUser({ id: decodedUser.sub, role: decodedUser.role });
      } else {
        localStorage.removeItem('parkease_token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (phone, password) => {
    const res = await authAPI.login({ phone, password });
    const { access_token } = res.data;
    localStorage.setItem('parkease_token', access_token);
    const decodedUser = parseJwt(access_token);
    setUser({ id: decodedUser.sub, role: decodedUser.role });
  };

  const register = async (name, phone, password) => {
    await authAPI.register({ name, phone, password });
  };

  const logout = () => {
    localStorage.removeItem('parkease_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
