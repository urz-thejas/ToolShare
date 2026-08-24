import { Link } from 'react-router-dom';
import { APP_NAME } from '../../utils/constants';

const PrivacyPage = () => {
  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '32px 24px' }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>
        <Link to="/" style={{ color: '#2563eb', textDecoration: 'none' }}>Home</Link>
        {' / '}
        <span style={{ color: '#0f172a' }}>Privacy Policy</span>
      </div>

      <div className="card" style={{ padding: '36px 40px', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', marginBottom: 12 }}>Privacy Policy</h1>
        <p style={{ fontSize: 13.5, color: '#64748b', margin: 0 }}>
          Last updated: August 23, 2026
        </p>
      </div>

      <div className="card" style={{ padding: '36px 40px', display: 'flex', flexDirection: 'column', gap: 28, lineHeight: 1.7, color: '#374151', fontSize: 14.5 }}>
        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>1. Introduction</h2>
          <p>
            At {APP_NAME}, we value your privacy and are committed to protecting the personal information you share with us. This Privacy Policy outlines how we collect, use, store, and protect your data when you use our community tool rental platform.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>2. Information We Collect</h2>
          <p>
            We collect only the information necessary to provide and operate our services:
          </p>
          <ul style={{ paddingLeft: 20, margin: '8px 0' }}>
            <li><strong>Account & Auth Data:</strong> Your name, email address, avatar URL, and authentication credentials managed securely via Firebase Authentication.</li>
            <li><strong>Profile Information:</strong> Phone number and city/address details provided in your user profile.</li>
            <li><strong>Tool Listing Information:</strong> Tool titles, descriptions, categories, rental pricing, location, and photos uploaded to Cloudinary.</li>
            <li><strong>Booking & Delivery Data:</strong> Rental start/end dates, notes, pickup choices, and structured delivery address details (address line, city, state, postal code, instructions) provided during booking creation.</li>
            <li><strong>Reviews & Communication:</strong> Star ratings, comments, owner replies, and in-app notifications.</li>
          </ul>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>3. How We Use Your Data</h2>
          <p>
            Your information is used strictly to fulfill core platform operations:
          </p>
          <ul style={{ paddingLeft: 20, margin: '8px 0' }}>
            <li>Authenticating users and maintaining secure user sessions.</li>
            <li>Processing booking requests and facilitating tool pickups or deliveries.</li>
            <li>Sending real-time notification alerts regarding booking status updates.</li>
            <li>Calculating tool rating statistics and displaying public community reviews.</li>
          </ul>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>4. Data Privacy & Authorization Controls</h2>
          <p>
            We enforce strict role-based authorization to protect sensitive data:
          </p>
          <ul style={{ paddingLeft: 20, margin: '8px 0' }}>
            <li><strong>Delivery Addresses:</strong> Renter delivery addresses are private and accessible exclusively to the renter who placed the booking and the tool owner fulfilling the request. Delivery addresses are never exposed in public tool listings or search endpoints.</li>
            <li><strong>Notifications & Reviews:</strong> Users can only edit or delete their own published reviews and mark their own notifications as read.</li>
          </ul>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>5. Third-Party Infrastructure Services</h2>
          <p>
            {APP_NAME} utilizes trusted third-party providers for core infrastructure:
          </p>
          <ul style={{ paddingLeft: 20, margin: '8px 0' }}>
            <li><strong>MongoDB Atlas:</strong> Secure cloud database storage for platform records.</li>
            <li><strong>Firebase Authentication:</strong> Industry-standard user identity and token management.</li>
            <li><strong>Cloudinary:</strong> Secure cloud media storage and image optimization.</li>
          </ul>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>6. Data Retention & User Rights</h2>
          <p>
            You maintain full control over your personal data. You may update your profile details, edit or delete your reviews, or delete your account at any time through your Account Profile page.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>7. Contact Information</h2>
          <p>
            If you have questions or concerns regarding this Privacy Policy, please reach out via our <Link to="/contact" style={{ color: '#2563eb', textDecoration: 'none' }}>Contact Page</Link>.
          </p>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPage;
