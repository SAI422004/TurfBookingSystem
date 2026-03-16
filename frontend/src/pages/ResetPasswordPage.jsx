import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../api';
import toast from 'react-hot-toast';

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [form, setForm] = useState({ newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) {
      toast.error('Missing reset token. Please use the link from your email.');
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword(token, form.newPassword);
      setDone(true);
      toast.success('Password reset successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        {!done ? (
          <>
            <div className="auth-logo">🔒</div>
            <h1>Set New Password</h1>
            <p className="subtitle">Choose a strong new password for your account.</p>

            {!token && (
              <div className="reset-error-banner">
                ⚠️ Invalid or missing reset token.{' '}
                <Link to="/forgot-password">Request a new link</Link>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  required
                  minLength={6}
                  value={form.newPassword}
                  onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  required
                  minLength={6}
                  value={form.confirm}
                  onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-block btn-lg"
                disabled={loading || !token}
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>

            <div className="auth-footer">
              <Link to="/login">← Back to Sign In</Link>
            </div>
          </>
        ) : (
          <>
            <div className="auth-logo">🎉</div>
            <h1>Password Updated!</h1>
            <p className="subtitle">
              Your password has been changed successfully. You can now sign in with
              your new password.
            </p>
            <button
              className="btn btn-primary btn-block btn-lg"
              style={{ marginTop: '16px' }}
              onClick={() => navigate('/login')}
            >
              Go to Sign In
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default ResetPasswordPage;
