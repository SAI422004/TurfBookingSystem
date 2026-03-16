import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SearchPage from './pages/SearchPage';
import TurfDetailPage from './pages/TurfDetailPage';
import BookingHistoryPage from './pages/BookingHistoryPage';
import WalletPage from './pages/WalletPage';
import OwnerDashboard from './pages/OwnerDashboard';
import OwnerTurfForm from './pages/OwnerTurfForm';
import AdminDashboard from './pages/AdminDashboard';
import ProfilePage from './pages/ProfilePage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';

function App() {
  const { user } = useAuth();

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={
            user
              ? <Navigate to={
                  user.role === 'ADMIN' ? '/admin/dashboard'
                  : user.role === 'TURF_OWNER' ? '/owner/dashboard'
                  : '/'
                } />
              : <LoginPage />
          } />
          <Route path="/register" element={
            user
              ? <Navigate to={
                  user.role === 'ADMIN' ? '/admin/dashboard'
                  : user.role === 'TURF_OWNER' ? '/owner/dashboard'
                  : '/'
                } />
              : <RegisterPage />
          } />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/turfs/:id" element={<TurfDetailPage />} />

          {/* User Routes */}
          <Route path="/bookings" element={<ProtectedRoute><BookingHistoryPage /></ProtectedRoute>} />
          <Route path="/wallet" element={<ProtectedRoute><WalletPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

          {/* Owner Routes */}
          <Route path="/owner/dashboard" element={<ProtectedRoute roles={['TURF_OWNER']}><OwnerDashboard /></ProtectedRoute>} />
          <Route path="/owner/turfs/new" element={<ProtectedRoute roles={['TURF_OWNER']}><OwnerTurfForm /></ProtectedRoute>} />
          <Route path="/owner/turfs/:id/edit" element={<ProtectedRoute roles={['TURF_OWNER']}><OwnerTurfForm /></ProtectedRoute>} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
