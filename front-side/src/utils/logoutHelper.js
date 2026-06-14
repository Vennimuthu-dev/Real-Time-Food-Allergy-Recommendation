/**
 * Logout Utility Function
 * Clears all auth data and navigates to login page
 * Note: profileCompleted persists across logout/login cycles
 */
export const handleLogout = (navigate) => {
  // Clear only authentication data (token & user info)
  // Keep profileCompleted flag so users aren't re-asked to complete profile
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  
  // Navigate to login page
  navigate("/", { replace: true });
};
