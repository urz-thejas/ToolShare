import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerWithEmail, loginWithGoogle } from '../../services/authService';
import { Input, Button } from '../../components/common';
import toast from 'react-hot-toast';

const getPwStrength = (pw) => {
  if (pw.length === 0) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
};

const PwStrengthMeter = ({ strength }) => {
  const levels = ['', 'weak', 'fair', 'strong', 'very-strong'];
  const labels = ['', 'Weak', 'Fair', 'Strong', 'Very strong'];
  const colors = ['', '#ef4444', '#f59e0b', '#10b981', '#059669'];
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= strength ? colors[strength] : '#e2e8f0', transition: 'background 0.2s' }} />
        ))}
      </div>
      {strength > 0 && <div style={{ fontSize: 11, color: colors[strength] }}>{labels[strength]}</div>}
    </div>
  );
};

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const navigate = useNavigate();

  const pwStrength = getPwStrength(form.password);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (form.phone && !/^\+?[\d\s-]{8,15}$/.test(form.phone)) e.phone = 'Invalid phone number';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    if (!agreed) e.terms = 'You must agree to the terms';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    try {
      await registerWithEmail({ name: form.name, email: form.email, password: form.password, phone: form.phone });
      toast.success('Account created! Welcome to ToolShare 🎉');
      navigate('/dashboard');
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') toast.error('Email already registered. Try logging in.');
      else toast.error(err.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      toast.success('Welcome to ToolShare!');
      navigate('/dashboard');
    } catch { toast.error('Google sign-up failed'); }
    finally { setGoogleLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#f8fafc' }}>
      {/* Left panel */}
      <div className="auth-panel hide-mobile" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 48, color: '#fff' }}>
        <div style={{ fontSize: 60, marginBottom: 20 }}>🔧</div>
        <h2 style={{ fontSize: 28, fontWeight: 800, color: '#fff', margin: '0 0 12px', textAlign: 'center' }}>Join ToolShare</h2>
        <p style={{ fontSize: 15, color: '#bfdbfe', textAlign: 'center', lineHeight: 1.6, maxWidth: 300 }}>
          List your tools. Rent from neighbours. Build community.
        </p>
      </div>

      {/* Right: form */}
      <div style={{ flex: '0 0 440px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Create your account</h1>
            <p style={{ color: '#64748b', fontSize: 14 }}>Start renting and sharing tools today</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <Input label="Full name" name="name" value={form.name} onChange={handleChange} error={errors.name} required placeholder="Priya Sharma" />
            <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} required placeholder="you@example.com" />
            <Input label="Phone (optional)" name="phone" type="tel" value={form.phone} onChange={handleChange} error={errors.phone} placeholder="+91 98765 43210" />
            <div>
              <Input label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} required placeholder="At least 8 characters" />
              {form.password && <PwStrengthMeter strength={pwStrength} />}
            </div>
            <Input label="Confirm password" name="confirm" type="password" value={form.confirm} onChange={handleChange} error={errors.confirm} required placeholder="Repeat password" />

            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 16 }}>
              <input type="checkbox" id="terms" checked={agreed} onChange={e => setAgreed(e.target.checked)} style={{ marginTop: 2 }} />
              <label htmlFor="terms" style={{ fontSize: 13, color: '#374151' }}>
                I agree to the <Link to="/terms" style={{ color: '#2563eb' }}>Terms of Service</Link> and <Link to="/privacy" style={{ color: '#2563eb' }}>Privacy Policy</Link>
              </label>
            </div>
            {errors.terms && <p className="form-error" style={{ marginTop: -8, marginBottom: 12 }}>{errors.terms}</p>}

            <Button type="submit" variant="primary" fullWidth loading={loading}>Create account</Button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
            <span style={{ fontSize: 12, color: '#94a3b8' }}>or</span>
            <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
          </div>

          <Button variant="secondary" fullWidth loading={googleLoading} onClick={handleGoogle}>
            <span style={{ marginRight: 6 }}>🌐</span> Sign up with Google
          </Button>

          <p style={{ textAlign: 'center', fontSize: 13, color: '#64748b', marginTop: 20 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
