import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../api';
import toast from 'react-hot-toast';

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [resetLink, setResetLink] = useState(''); // shown in demo mode

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authApi.forgotPassword(email);
      setSubmitted(true);
      // In production this link arrives by email.
      // In demo mode the API returns it directly so we show it.
      if (data.resetLink) setResetLink(data.resetLink);
      toast.success('Reset link generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        {!submitted ? (
          <>
            <div className="auth-logo">🔑</div>
            <h1>Forgot Password</h1>
            <p className="subtitle">
              Enter the email linked to your Player or Turf&nbsp;Owner account.
              We'll generate a reset link for you.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-block btn-lg"
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>

            <div className="auth-footer">
              <Link to="/login">← Back to Sign In</Link>
            </div>
          </>
        ) : (
          <>
            <div className="auth-logo">✅</div>
            <h1>Check Your Email</h1>
            <p className="subtitle">
              A password reset link has been sent to <strong>{email}</strong>.
              It expires in <strong>1 hour</strong>.
            </p>

            {resetLink && (
              <div className="reset-link-demo">
                <p className="reset-link-label">🛠️ Demo mode — your reset link:</p>
                <a
                  href={resetLink}
                  className="reset-link-url"
                  target="_blank"
                  rel="noreferrer"
                >
                  {resetLink}
                </a>
              </div>
            )}

            <div style={{ marginTop: '24px' }}>
              <button
                className="btn btn-secondary btn-block"
                onClick={() => { setSubmitted(false); setEmail(''); setResetLink(''); }}
              >
                Try another email
              </button>
            </div>

            <div className="auth-footer">
              <Link to="/login">← Back to Sign In</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
