import { useState } from 'react';
import { Link } from 'react-router-dom';
import { sendPasswordReset } from '../../services/authService';
import { Input, Button } from '../../components/common';
import toast from 'react-hot-toast';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setError('Please enter a valid email address');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
      toast.success('Reset link sent!');
    } catch {
      toast.error('Failed to send reset email. Check the address and try again.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="card" style={{ width: '100%', maxWidth: 400, padding: 36, textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}></div>
        <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Reset your password</h1>
        <p style={{ fontSize: 13.5, color: '#64748b', marginBottom: 28, lineHeight: 1.6 }}>
          Enter your email address and we'll send you a password reset link via Firebase.
        </p>

        {sent ? (
          <div>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: 20, marginBottom: 24 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}></div>
              <div style={{ fontWeight: 600, color: '#15803d', marginBottom: 4 }}>Check your inbox!</div>
              <div style={{ fontSize: 13, color: '#16a34a' }}>We sent a reset link to <strong>{email}</strong></div>
            </div>
            <button
              onClick={() => setSent(false)}
              className="btn btn-ghost btn-sm"
              style={{ marginBottom: 12 }}
            >Resend email</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <Input
              label="Email address"
              name="email"
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(''); }}
              error={error}
              required
              placeholder="you@example.com"
            />
            <Button type="submit" variant="primary" fullWidth loading={loading}>Send reset link</Button>
          </form>
        )}

        <Link to="/login" style={{ display: 'block', marginTop: 16, fontSize: 13, color: '#64748b', textDecoration: 'none' }}>
          ← Back to login
        </Link>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
