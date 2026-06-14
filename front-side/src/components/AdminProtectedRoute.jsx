import React from 'react';
import { Navigate } from 'react-router-dom';

const AdminProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');

  try {
    const userData = user ? JSON.parse(user) : null;
    const isAdmin = userData?.role === 'admin';

    if (!token) {
      return <Navigate to="/admin/login" replace />;
    }

    if (!isAdmin) {
      return <Navigate to="/" replace />;
    }

    return children;
  } catch (err) {
    console.error('Error in AdminProtectedRoute:', err);
    return <Navigate to="/admin/login" replace />;
  }
};

export default AdminProtectedRoute;
