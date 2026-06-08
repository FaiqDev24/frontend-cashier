//
// useAuth.js
// Custom hook untuk mengakses AuthContext dengan mudah.
// Digunakan di semua komponen yang butuh data auth.
//
// Usage:
// const { user, isAuthenticated, login, logout } = useAuth();
//

import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export function useAuth() {
  const context = useContext(AuthContext);

  // Pastikan hook digunakan di dalam AuthProvider
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }

  return context;
}
