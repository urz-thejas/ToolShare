import { Link } from 'react-router-dom';
import { APP_NAME } from '../../utils/constants';

const Footer = () => (
  <footer style={{
    borderTop: '1px solid #e2e8f0',
    background: '#fff',
    padding: '40px 24px',
    marginTop: 'auto',
  }}>
    <div style={{ maxWidth: 1480, margin: '0 auto' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 32,
        marginBottom: 32,
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 20 }}>🔧</span>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#0f172a' }}>{APP_NAME}</span>
          </div>
          <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6, margin: 0 }}>
            Community-powered tool sharing. Borrow what you need, share what you have.
          </p>
        </div>
        <div>
          <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>Platform</h4>
          <FooterLink to="/browse">Browse Tools</FooterLink>
          <FooterLink to="/about">About Us</FooterLink>
          <FooterLink to="/contact">Contact</FooterLink>
        </div>
        <div>
          <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>Account</h4>
          <FooterLink to="/register">Register</FooterLink>
          <FooterLink to="/login">Login</FooterLink>
          <FooterLink to="/dashboard">Dashboard</FooterLink>
        </div>
        <div>
          <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>Owners</h4>
          <FooterLink to="/tools/new">List a Tool</FooterLink>
          <FooterLink to="/owner">Owner Dashboard</FooterLink>
          <FooterLink to="/owner/earnings">Earnings</FooterLink>
        </div>
        <div>
          <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>Legal</h4>
          <FooterLink to="/terms">Terms of Service</FooterLink>
          <FooterLink to="/privacy">Privacy Policy</FooterLink>
        </div>
      </div>
      <div style={{
        borderTop: '1px solid #e2e8f0',
        paddingTop: 20,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12,
      }}>
        <p style={{ fontSize: 12, color: '#94a3b8', margin: 0 }}>
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
        <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
          <Link to="/terms" style={{ color: '#94a3b8', textDecoration: 'none' }}>Terms</Link>
          <Link to="/privacy" style={{ color: '#94a3b8', textDecoration: 'none' }}>Privacy</Link>
        </div>
      </div>
    </div>
  </footer>
);

const FooterLink = ({ to, children }) => (
  <Link
    to={to}
    style={{
      display: 'block',
      fontSize: 13,
      color: '#64748b',
      textDecoration: 'none',
      marginBottom: 8,
      transition: 'color 0.15s',
    }}
    onMouseEnter={e => e.target.style.color = '#2563eb'}
    onMouseLeave={e => e.target.style.color = '#64748b'}
  >{children}</Link>
);

export default Footer;
