import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * ProtectedRoute — agar user logged in nahi hai to /login pe redirect karo
 * Login ke baad returnTo URL par wapas aao
 */
const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const isLoggedIn = localStorage.getItem('jalmitraLogin') === 'true';
  const hasUser = localStorage.getItem('jalmitraUser');

  if (!isLoggedIn || !hasUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ returnTo: location.pathname + location.search, from: location }}
      />
    );
  }

  return children;
};

export default ProtectedRoute;

