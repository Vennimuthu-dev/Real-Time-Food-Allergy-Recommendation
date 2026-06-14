import React from "react";
import { Navigate } from "react-router-dom";

/**
 * ProtectedRoute Component
 * Only allows access if token exists in localStorage
 * Otherwise redirects to login page
 */
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
