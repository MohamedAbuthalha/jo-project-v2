import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export function ProtectedRoute({ roles = [], children }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  // Prevent redirect flicker while auth state is resolving
  if (loading) {
    return (
      <div className="route-loading">
        <div className="route-spinner" />
      </div>
    );
  }

  // Not logged in
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // Role-based restriction
  if (roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children ? children : <Outlet />;
}