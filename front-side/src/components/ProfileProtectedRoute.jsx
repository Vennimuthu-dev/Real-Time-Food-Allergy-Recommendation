import { Navigate } from 'react-router-dom';

/**
 * ProfileProtectedRoute Component
 * Ensures user has completed health profile before accessing prediction page
 * 
 * Flow:
 * 1. Check if user is authenticated (has token)
 * 2. Check if user has completed health profile (profileCompleted flag)
 * 3. Allow access only if both conditions are met
 * 4. Otherwise redirect to health profile
 */
const ProfileProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const profileCompleted = localStorage.getItem('profileCompleted') === 'true';

  // Not logged in - redirect to login
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Logged in but profile incomplete - redirect to profile page
  if (!profileCompleted) {
    return <Navigate to="/health-profile" replace />;
  }

  // All checks passed - allow access
  return children;
};

export default ProfileProtectedRoute;
