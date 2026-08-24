import { Link } from 'react-router-dom';
import { APP_NAME } from '../../utils/constants';

const TermsPage = () => {
  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '32px 24px' }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>
        <Link to="/" style={{ color: '#2563eb', textDecoration: 'none' }}>Home</Link>
        {' / '}
        <span style={{ color: '#0f172a' }}>Terms of Service</span>
      </div>

      <div className="card" style={{ padding: '36px 40px', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', marginBottom: 12 }}>Terms of Service</h1>
        <p style={{ fontSize: 13.5, color: '#64748b', margin: 0 }}>
          Last updated: August 23, 2026
        </p>
      </div>

      <div className="card" style={{ padding: '36px 40px', display: 'flex', flexDirection: 'column', gap: 28, lineHeight: 1.7, color: '#374151', fontSize: 14.5 }}>
        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>1. Acceptance of Terms</h2>
          <p>
            By accessing or using {APP_NAME}, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you may not access or use our platform services.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>2. Description of Platform</h2>
          <p>
            {APP_NAME} is a peer-to-peer community tool rental platform connecting tool owners with renters in local neighbourhoods. {APP_NAME} provides the technology to list tools, arrange bookings, facilitate communication, and publish reviews.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>3. User Accounts</h2>
          <p>
            To browse tool listings, make bookings, or list tools, you must register for an account. You are responsible for maintaining the confidentiality of your credentials and for all activities occurring under your account. You agree to provide accurate and complete registration information.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>4. Tool Listings & Owner Responsibilities</h2>
          <p>
            Owners who list tools warrant that they own or have the legal right to share the listed items. Tools must be safe, functional, clean, and accurately described in listings including any hazards or operating instructions. Owners reserve the right to accept or decline booking requests.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>5. Rental & Booking Agreements</h2>
          <p>
            A rental agreement is established between the Renter and the Owner upon acceptance of a booking request. Renters agree to use the tool responsibly, strictly for its intended purpose, and return it by the agreed end date in the condition received.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>6. Pickup & Delivery</h2>
          <p>
            Renters and Owners agree on the fulfillment method (Pickup or Delivery) at the time of booking. For delivery rentals, renters must provide valid delivery address details. Delivery details are shared exclusively with the owner of the booked tool to fulfill the rental.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>7. Cancellations & Disputes</h2>
          <p>
            Bookings may be cancelled by either party prior to fulfillment in accordance with platform policies. In the event of damaged equipment, missing accessories, or non-returns, users can submit a formal dispute report through the platform for administrative review.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>8. User Reviews & Community Safety</h2>
          <p>
            Users may post reviews for completed bookings. Reviews must reflect genuine personal experiences and remain truthful, respectful, and free of hate speech, defamation, or spam. Users may edit or delete their own published reviews.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>9. Prohibited Activities</h2>
          <p>
            Users agree not to:
          </p>
          <ul style={{ paddingLeft: 20, margin: '8px 0' }}>
            <li>List stolen, illegal, or hazardous equipment.</li>
            <li>Sublet or re-rent tools obtained through {APP_NAME} to third parties.</li>
            <li>Misrepresent identity or delivery address details.</li>
            <li>Attempt to bypass platform security or authorization rules.</li>
          </ul>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>10. Limitation of Liability</h2>
          <p>
            {APP_NAME} acts solely as an intermediary venue. To the maximum extent permitted by applicable law, {APP_NAME} assumes no liability for personal injury, property damage, tool failure, financial loss, or disputes arising between platform users.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>11. Disclaimer</h2>
          <div style={{ background: '#f8fafc', padding: 16, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13.5, color: '#64748b' }}>
            <strong>Note:</strong> These Terms of Service provide general platform information for {APP_NAME}. Platform users should consult legal counsel regarding specific jurisdictional laws or regulations governing tool rentals and peer-to-peer agreements.
          </div>
        </section>

        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>12. Contact Us</h2>
          <p>
            If you have questions regarding these terms, please contact us via our <Link to="/contact" style={{ color: '#2563eb', textDecoration: 'none' }}>Contact Page</Link>.
          </p>
        </section>
      </div>
    </div>
  );
};

export default TermsPage;
