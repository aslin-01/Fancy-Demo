import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

const clearSessionAuth = () => {
  sessionStorage.removeItem('cf_admin_token');
  sessionStorage.removeItem('cf_admin_user');
  sessionStorage.removeItem('cf_admin_tab_id');
  localStorage.clear();
};

const isDuplicateTabSession = () => {
  const tabId = sessionStorage.getItem('cf_admin_tab_id');
  return !tabId || window.name !== `cf_tab:${tabId}`;
};

export const AuthProvider = ({ children }) => {
  const instanceIdRef = useRef(`${Date.now()}-${Math.random().toString(36).slice(2)}`);

  const [user, setUser] = useState(() => {
    try {
      // Ensure localStorage stays completely empty
      localStorage.clear();
      if (isDuplicateTabSession()) {
        clearSessionAuth();
        return null;
      }
      const saved = sessionStorage.getItem('cf_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => {
    if (isDuplicateTabSession()) return '';
    return sessionStorage.getItem('cf_admin_token') || '';
  });
  const [backendOnline, setBackendOnline] = useState(true);

  const logout = useCallback(() => {
    setUser(null);
    setToken('');
    clearSessionAuth();
    window.name = '';
  }, []);

  useEffect(() => {
    // Check backend connection health
    api.checkHealth().then((isOnline) => setBackendOnline(isOnline));
    const interval = setInterval(() => {
      api.checkHealth().then((isOnline) => setBackendOnline(isOnline));
    }, 15000);

    // If token exists, verify validity and sync latest user permissions from backend
    if (token) {
      api.getProfile()
        .then((res) => {
          if (!res || !res.success || res.data?.status === 'Suspended') {
            logout();
            return;
          }
          if (res.data) {
            setUser((prev) => {
              const merged = {
                ...(prev || {}),
                ...res.data,
                token: prev?.token || token,
              };
              sessionStorage.setItem('cf_admin_user', JSON.stringify(merged));
              return merged;
            });
          }
        })
        .catch(() => {
          logout();
        });
    }

    const handleUserAccessUpdated = (event) => {
      const updated = event?.detail;
      if (!updated) return;
      setUser((prev) => {
        if (!prev) return prev;
        const sameId = updated.id && prev._id && String(updated.id) === String(prev._id);
        const sameEmail =
          updated.email && prev.email && updated.email.toLowerCase() === prev.email.toLowerCase();
        if (!sameId && !sameEmail) return prev;
        if (updated.status === 'Suspended') {
          setTimeout(() => logout(), 0);
          return prev;
        }
        const merged = {
          ...prev,
          name: updated.name ?? prev.name,
          role: updated.role ?? prev.role,
          allowedPages: Array.isArray(updated.allowedPages) ? updated.allowedPages : prev.allowedPages,
          status: updated.status ?? prev.status,
          canAccessWebsite:
            updated.canAccessWebsite !== undefined ? updated.canAccessWebsite : prev.canAccessWebsite,
        };
        sessionStorage.setItem('cf_admin_user', JSON.stringify(merged));
        return merged;
      });
    };
    window.addEventListener('cf_admin_user_updated', handleUserAccessUpdated);

    // Auto-logout when any API call returns 401 Unauthorized
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);

    // Block duplicated tabs: if another live tab already owns this tabId, force login page
    let channel = null;
    const currentTabId = sessionStorage.getItem('cf_admin_tab_id');
    if (token && currentTabId && typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('cf_admin_tab_guard');
      channel.onmessage = (event) => {
        const msg = event.data || {};
        if (
          msg.type === 'TAB_PING' &&
          msg.tabId === currentTabId &&
          msg.instanceId !== instanceIdRef.current
        ) {
          channel.postMessage({
            type: 'TAB_EXISTS',
            tabId: currentTabId,
            targetInstanceId: msg.instanceId,
          });
        } else if (
          msg.type === 'TAB_EXISTS' &&
          msg.tabId === currentTabId &&
          msg.targetInstanceId === instanceIdRef.current
        ) {
          logout();
        }
      };
      channel.postMessage({
        type: 'TAB_PING',
        tabId: currentTabId,
        instanceId: instanceIdRef.current,
      });
    }

    return () => {
      clearInterval(interval);
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
      window.removeEventListener('cf_admin_user_updated', handleUserAccessUpdated);
      if (channel) channel.close();
    };
  }, [token, logout]);

  const completeAuth = useCallback((userData) => {
    const normalizedRole = String(userData?.role || '').trim().toLowerCase();
    if (normalizedRole === 'customer' || normalizedRole === 'authorized customer') {
      throw new Error('Customer accounts are restricted from accessing the Admin Portal.');
    }
    const tabId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    window.name = `cf_tab:${tabId}`;
    sessionStorage.setItem('cf_admin_tab_id', tabId);
    sessionStorage.setItem('cf_admin_token', userData.token);
    sessionStorage.setItem('cf_admin_user', JSON.stringify(userData));
    setUser(userData);
    setToken(userData.token);
    return userData;
  }, []);

  const login = async (email, password) => {
    const res = await api.login(email, password);
    if (res.success && res.data) {
      return completeAuth(res.data);
    }
    throw new Error('Invalid response from server');
  };

  const otpLogin = async (email, otp) => {
    const res = await api.adminOtpLogin(email, otp);
    if (res.success && res.data) {
      return completeAuth(res.data);
    }
    throw new Error('OTP login failed');
  };

  const verifyOtpAndSetPassword = async (email, otp, password) => {
    const res = await api.adminVerifyOtpAndSetPassword({ email, otp, password });
    if (res.success && res.data) {
      return completeAuth(res.data);
    }
    throw new Error('Verification failed');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        backendOnline,
        login,
        otpLogin,
        verifyOtpAndSetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
