import React, { createContext, useContext, useReducer, useEffect } from 'react';

const AuthContext = createContext();

// Cookie utilities
const setCookie = (name, value, hours = 24) => {
  const expires = new Date(Date.now() + hours * 60 * 60 * 1000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Strict; Secure=${location.protocol === 'https:'}`;
};

const getCookie = (name) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return decodeURIComponent(parts.pop().split(';').shift());
  }
  return null;
};

const deleteCookie = (name) => {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Strict`;
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      setCookie('auth_token', action.payload.token);
      setCookie('auth_user', JSON.stringify(action.payload.user));
      return action.payload;
    case 'LOGOUT':
      deleteCookie('auth_token');
      deleteCookie('auth_user');
      return { user: null, token: null, isAuthenticated: false };
    case 'RESTORE':
      return action.payload;
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [auth, dispatch] = useReducer(authReducer, {
    user: null,
    token: null,
    isAuthenticated: false
  });

  useEffect(() => {
    const token = getCookie('auth_token');
    const userStr = getCookie('auth_user');
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        dispatch({ 
          type: 'RESTORE', 
          payload: { user, token, isAuthenticated: true } 
        });
      } catch (error) {
        // Clear invalid cookies
        deleteCookie('auth_token');
        deleteCookie('auth_user');
      }
    }
  }, []);

  const login = (authData) => {
    dispatch({ type: 'LOGIN', payload: authData });
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};