import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Guards
import ProtectedRoute from './routes/ProtectedRoute';
import AdminRoute from './routes/AdminRoute';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import OtpVerification from './pages/auth/OtpVerification';
import ResetPassword from './pages/auth/ResetPassword';

import Dashboard from './pages/dashboard/Dashboard';
import ResourceList from './pages/resources/ResourceList';
import ResourceDetails from './pages/resources/ResourceDetails';
import Monitoring from './pages/monitoring/Monitoring';
import AIRecommendations from './pages/optimization/AIRecommendations';
import BillingDashboard from './pages/billing/BillingDashboard';
import ReportsCenter from './pages/reports/ReportsCenter';
import UserManagement from './pages/users/UserManagement';
import Settings from './pages/settings/Settings';
import Profile from './pages/profile/Profile';
import NotificationsList from './pages/notifications/NotificationsList';

import NotFound from './pages/errors/NotFound';
import Unauthorized from './pages/errors/Unauthorized';

import AWSLogin from './pages/auth/AWSLogin';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <Router>
            <Routes>
              
              {/* Public Routes */}
              <Route path="/" element={<PublicLayout />}>
                <Route index element={<LandingPage />} />
              </Route>

              {/* Auth Routes - Replaced with AWS Login */}
              <Route path="/auth" element={<AuthLayout />}>
                <Route path="login" element={<AWSLogin />} />
                <Route path="*" element={<Navigate to="/auth/login" replace />} />
              </Route>

              {/* Console Private Routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="resources" element={<ResourceList />} />
                <Route path="resources/:id" element={<ResourceDetails />} />
                <Route path="monitoring" element={<Monitoring />} />
                <Route path="optimization" element={<AIRecommendations />} />
                <Route path="billing" element={<BillingDashboard />} />
                <Route path="reports" element={<ReportsCenter />} />
                <Route path="settings" element={<Settings />} />
                <Route path="profile" element={<Profile />} />
                <Route path="notifications" element={<NotificationsList />} />
                
                {/* Admin-only user panel */}
                <Route path="users" element={
                  <AdminRoute>
                    <UserManagement />
                  </AdminRoute>
                } />
              </Route>

              {/* Error Routes */}
              <Route path="/unauthorized" element={<Unauthorized />} />
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<Navigate to="/404" replace />} />

            </Routes>
          </Router>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
