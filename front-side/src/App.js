import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthForm from './pages';
import HealthProfileForm from './pages/HealthProfile';
import OAuthSuccess from './pages/OAuthSuccess';
import ProtectedRoute from './components/ProtectedRoute';
import ProfileProtectedRoute from './components/ProfileProtectedRoute';
import AdminProtectedRoute from './components/AdminProtectedRoute';

// Admin pages
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import ManageUsers from './pages/ManageUsers';
import ManageAllergens from './pages/ManageAllergens';
import FoodDataset from './pages/FoodDataset';
import AnalysisLogs from './pages/AnalysisLogs';

// User pages
import Prediction from './pages/Prediction';
import Userdashboard from './pages/Userdashboard';

function App() {
  return (
    <Router>
      <Routes>
        {/* ============ PUBLIC ROUTES ============ */}
        <Route path="/" element={<AuthForm />} />
        <Route path="/oauth-success" element={<OAuthSuccess />} />

        {/* ============ ADMIN ROUTES ============ */}
        {/* Admin Login - Public */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Admin Protected Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminProtectedRoute>
              <ManageUsers />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/allergens"
          element={
            <AdminProtectedRoute>
              <ManageAllergens />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/foods"
          element={
            <AdminProtectedRoute>
              <FoodDataset />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/logs"
          element={
            <AdminProtectedRoute>
              <AnalysisLogs />
            </AdminProtectedRoute>
          }
        />

        {/* ============ USER PROTECTED ROUTES ============ */}
        <Route
          path="/health-profile"
          element={
            <ProtectedRoute>
              <HealthProfileForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProfileProtectedRoute>
              <Userdashboard />
            </ProfileProtectedRoute>
          }
        />
        <Route
          path="/predict"
          element={
            <ProfileProtectedRoute>
              <Prediction />
            </ProfileProtectedRoute>
          }
        />

        {/* ============ FALLBACK ============ */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
