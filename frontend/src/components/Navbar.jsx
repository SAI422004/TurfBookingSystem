import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span>⚽</span> TurfBooking
        </Link>

        <div className="navbar-links">
          <Link to="/search" className="nav-link">Search</Link>

          {user && user.role === 'USER' && (
            <>
              <Link to="/bookings" className="nav-link">My Bookings</Link>
              <Link to="/wallet" className="nav-link">Wallet</Link>
            </>
          )}

          {user && user.role === 'TURF_OWNER' && (
            <>
              <Link to="/owner/dashboard" className="nav-link">Dashboard</Link>
              <Link to="/wallet" className="nav-link">Wallet</Link>
            </>
          )}

          {user && user.role === 'ADMIN' && (
            <Link to="/admin/dashboard" className="nav-link">Admin Panel</Link>
          )}

          {user ? (
            <div className="user-menu">
              <Link to="/profile" className="user-avatar">
                {user.name?.charAt(0).toUpperCase()}
              </Link>
              <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="nav-btn nav-btn-outline">Login</Link>
              <Link to="/register" className="nav-btn nav-btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
