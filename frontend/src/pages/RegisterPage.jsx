import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ROLES = [
  {
    id: 'USER',
    label: 'Player',
    emoji: '🏃',
    description: 'Find & book turfs near you',
    perks: ['Browse all turfs', 'Book slots instantly', 'Manage your wallet'],
    color: '#6366f1',
    gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    bg: 'rgba(99, 102, 241, 0.08)',
    border: 'rgba(99, 102, 241, 0.3)',
  },
  {
    id: 'TURF_OWNER',
    label: 'Turf Owner',
    emoji: '🏟️',
    description: 'List & manage your turf business',
    perks: ['List your turfs', 'Accept bookings', 'Track earnings'],
    color: '#14b8a6',
    gradient: 'linear-gradient(135deg, #14b8a6, #06b6d4)',
    bg: 'rgba(20, 184, 166, 0.08)',
    border: 'rgba(20, 184, 166, 0.3)',
  },
];

function RegisterPage() {
  const [step, setStep] = useState('role'); // 'role' | 'form'
  const [selectedRole, setSelectedRole] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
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
      const user = await register({ ...form, role: selectedRole.id });
      toast.success(`Welcome, ${user.name}! Account created.`);
      if (user.role === 'TURF_OWNER') navigate('/owner/dashboard');
      else navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card fade-in" style={{ maxWidth: step === 'role' ? '560px' : '440px' }}>

        {/* ── STEP 1: Role Selection ── */}
        {step === 'role' && (
          <>
            <div className="auth-logo">⚽</div>
            <h1>Create Account</h1>
            <p className="subtitle">Who are you joining as?</p>

            <div className="role-picker-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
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
                  <ul className="role-picker-perks">
                    {role.perks.map((perk) => (
                      <li key={perk}>✓ {perk}</li>
                    ))}
                  </ul>
                  <div className="role-picker-cta" style={{ background: role.gradient }}>
                    Join as {role.label}
                  </div>
                </button>
              ))}
            </div>

            <div className="auth-footer">
              Already have an account? <Link to="/login">Sign in</Link>
            </div>
          </>
        )}

        {/* ── STEP 2: Registration Form ── */}
        {step === 'form' && selectedRole && (
          <>
            <button className="back-btn" onClick={handleBack}>← Back</button>

            <div className="auth-role-badge" style={{ background: selectedRole.gradient }}>
              {selectedRole.emoji} {selectedRole.label} Account
            </div>
            <h1>Create Account</h1>
            <p className="subtitle">Fill in your details below</p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="John Doe"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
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
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="••••••••"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(10 digits)</span></label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="9876543210"
                    maxLength={10}
                    value={form.phone}
                    onChange={(e) => {
                      // Strip non-digit characters and cap at 10
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setForm({ ...form, phone: digits });
                    }}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
                {loading ? 'Creating...' : `Create ${selectedRole.label} Account`}
              </button>
            </form>

            <div className="auth-footer">
              Already have an account? <Link to="/login">Sign in</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default RegisterPage;
