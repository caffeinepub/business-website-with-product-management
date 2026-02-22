import { useState, useEffect } from 'react';

const CUSTOM_ADMIN_KEY = 'customAdminAuth';
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin';

/**
 * Custom hook for username/password admin authentication
 * 
 * WARNING: This is a frontend-only implementation for demonstration purposes.
 * In production, credentials should NEVER be validated on the frontend.
 * This must be implemented on the backend with proper password hashing and session management.
 */
export function useCustomAdminAuth() {
  const [isCustomAdminAuthenticated, setIsCustomAdminAuthenticated] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(CUSTOM_ADMIN_KEY) === 'true';
  });

  useEffect(() => {
    const handleStorageChange = () => {
      setIsCustomAdminAuthenticated(localStorage.getItem(CUSTOM_ADMIN_KEY) === 'true');
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const login = (username: string, password: string): boolean => {
    // WARNING: This is insecure and for demonstration only
    // In production, this check must happen on the backend
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      localStorage.setItem(CUSTOM_ADMIN_KEY, 'true');
      setIsCustomAdminAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem(CUSTOM_ADMIN_KEY);
    setIsCustomAdminAuthenticated(false);
  };

  return {
    isCustomAdminAuthenticated,
    login,
    logout,
  };
}
