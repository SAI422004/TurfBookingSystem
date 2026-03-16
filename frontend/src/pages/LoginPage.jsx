import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ROLES = [
  {
    id: 'USER',
    label: 'Player',
    emoji: '🏃',
    description: 'Book turfs & play games',
    color: '#6366f1',
    gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    bg: 'rgba(99, 102, 241, 0.08)',
    border: 'rgba(99, 102, 241, 0.3)',
  },
  {
    id: 'TURF_OWNER',
    label: 'Turf Owner',
    emoji: '🏟️',
    description: 'Manage your turfs & bookings',
    color: '#14b8a6',
    gradient: 'linear-gradient(135deg, #14b8a6, #06b6d4)',
    bg: 'rgba(20, 184, 166, 0.08)',
    border: 'rgba(20, 184, 166, 0.3)',
  },
  {
    id: 'ADMIN',
    label: 'Admin',
    emoji: '🛡️',
    description: 'Full platform control',
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)',
    bg: 'rgba(245, 158, 11, 0.08)',
    border: 'rgba(245, 158, 11, 0.3)',
  },
];

function LoginPage() {
  const [step, setStep] = useState('role'); // 'role' | 'form'
  const [selectedRole, setSelectedRole] = useState(null);
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setStep('form');
  };

  const handleBack = () => {
    setStep('role');
    setSelectedRole(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      // Validate the logged-in role matches what they selected
      const expectedRole = selectedRole.id;
      if (expectedRole !== 'USER' && user.role !== expectedRole) {
        toast.error(`This account is not registered as a ${selectedRole.label}.`);
        setLoading(false);
        return;
      }
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'ADMIN') navigate('/admin/dashboard');
      else if (user.role === 'TURF_OWNER') navigate('/owner/dashboard');
      else navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card fade-in" style={{ maxWidth: step === 'role' ? '600px' : '440px' }}>

        {/* ── STEP 1: Role Selection ── */}
        {step === 'role' && (
          <>
            <div className="auth-logo">⚽</div>
            <h1>Welcome Back</h1>
            <p className="subtitle">Choose how you'd like to sign in</p>

            <div className="role-picker-grid">
              {ROLES.map((role) => (
                <button
                  key={role.id}
                  className="role-picker-card"
                  onClick={() => handleRoleSelect(role)}
                  style={{
                    '--role-color': role.color,
                    '--role-gradient': role.gradient,
                    '--role-bg': role.bg,
                    '--role-border': role.border,
                  }}
                >
                  <div className="role-picker-icon">{role.emoji}</div>
                  <div className="role-picker-label">{role.label}</div>
                  <div className="role-picker-desc">{role.description}</div>
                  <div className="role-picker-arrow">→</div>
                </button>
              ))}
            </div>

            <div className="auth-footer">
              Don't have an account? <Link to="/register">Sign up</Link>
            </div>
          </>
        )}

        {/* ── STEP 2: Login Form ── */}
        {step === 'form' && selectedRole && (
          <>
            <button className="back-btn" onClick={handleBack}>← Back</button>

            <div className="auth-role-badge" style={{ background: selectedRole.gradient }}>
              {selectedRole.emoji} {selectedRole.label}
            </div>
            <h1>Sign In</h1>
            <p className="subtitle">Enter your {selectedRole.label.toLowerCase()} credentials</p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                {selectedRole.id !== 'ADMIN' && (
                  <div style={{ textAlign: 'right', marginTop: '6px' }}>
                    <Link
                      to="/forgot-password"
                      style={{ fontSize: '0.82rem', color: 'var(--primary)', opacity: 0.85 }}
                    >
                      Forgot password?
                    </Link>
                  </div>
                )}
              </div>
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
                {loading ? 'Signing in...' : `Sign In as ${selectedRole.label}`}
              </button>
            </form>

            <div className="auth-footer">
              Don't have an account? <Link to="/register">Sign up</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default LoginPage;
