import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { loginWithEmail, loginWithGoogle } from '../../services/authService';
import { Input, Button } from '../../components/common';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    try {
      await loginWithEmail(form.email, form.password);
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.code === 'auth/user-not-found' ? 'No account with this email'
        : err.code === 'auth/wrong-password' ? 'Incorrect password'
          : err.code === 'auth/invalid-credential' ? 'Invalid email or password'
            : 'Login failed. Please try again.';
      toast.error(msg);
    } finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      toast.success('Welcome!');
      navigate(from, { replace: true });
    } catch { toast.error('Google sign-in failed'); }
    finally { setGoogleLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#f8fafc' }}>
      {/* Left panel */}
      <div className="auth-panel hide-mobile" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 48, color: '#fff' }}>
        <div style={{ fontSize: 60, marginBottom: 20 }}>🔧</div>
        <h2 style={{ fontSize: 28, fontWeight: 800, color: '#fff', margin: '0 0 12px', textAlign: 'center' }}>ToolShare</h2>
        <p style={{ fontSize: 16, color: '#bfdbfe', textAlign: 'center', lineHeight: 1.6, maxWidth: 300 }}>
          Rent tools from your community.Save money, share resources.
        </p>
        <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {['✓ 2,400+ tools available', '✓ Verified owners', '✓ Secure bookings'].map(f => (
            <div key={f} style={{ fontSize: 14, color: '#bfdbfe' }}>{f}</div>
          ))}
        </div>
      </div>

      {/* Right: form */}
      <div style={{ flex: '0 0 420px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <div style={{ width: '100%', maxWidth: 380 }}>
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Welcome back</h1>
            <p style={{ color: '#64748b', fontSize: 14 }}>Sign in to your ToolShare account</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} required placeholder="you@example.com" />
            <div style={{ marginBottom: 4 }}>
              <div style={{ position: 'relative' }}>
                <Input
                  label="Password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  error={errors.password}
                  required
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: 12, top: 34, background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: 13 }}
                >{showPassword ? 'Hide' : 'Show'}</button>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16, marginTop: -8 }}>
              <Link to="/forgot-password" style={{ fontSize: 13, color: '#2563eb', textDecoration: 'none' }}>Forgot password?</Link>
            </div>
            <Button type="submit" variant="primary" fullWidth loading={loading}>Log in</Button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
            <span style={{ fontSize: 12, color: '#94a3b8' }}>or</span>
            <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
          </div>

          <Button variant="secondary" fullWidth loading={googleLoading} onClick={handleGoogle}>
            <span style={{ marginRight: 6 }}>🌐</span> Continue with Google
          </Button>

          <p style={{ textAlign: 'center', fontSize: 13, color: '#64748b', marginTop: 20 }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
