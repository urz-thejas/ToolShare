import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingService } from '../../services/bookingService';
import { LoadingSpinner } from '../../components/common';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate, formatDateRange } from '../../utils/formatDate';

const BookingConfirmationPage = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingService.getBooking(bookingId)
      .then(d => setBooking(d.booking))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) return <LoadingSpinner center />;

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '48px 24px', textAlign: 'center' }}>
      {/* Success icon */}
      <div style={{
        width: 72, height: 72, borderRadius: '50%',
        background: '#dcfce7', color: '#16a34a', fontSize: 36,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 20px',
      }}>✓</div>

      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Booking submitted!</h1>
      <p style={{ color: '#64748b', fontSize: 14, marginBottom: 28 }}>
        Your booking request has been sent to the owner. You'll be notified when they accept.
      </p>

      {booking && (
        <div className="card" style={{ padding: 20, textAlign: 'left', marginBottom: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>{booking.toolId?.name}</div>
          {[
            ['Dates', formatDateRange(booking.startDate, booking.endDate)],
            ['Pickup method', booking.pickupMethod],
            ['Total amount', formatCurrency(booking.totalAmount)],
            ['Booking ID', `#${booking._id?.slice(-8)?.toUpperCase()}`],
            ['Status', booking.status],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#64748b' }}>{k}</span>
              <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{v}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/bookings" className="btn btn-primary">View my bookings</Link>
        <Link to="/browse" className="btn btn-ghost">Continue browsing</Link>
      </div>

      <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 20 }}>
        A confirmation email will be sent when the owner responds.
      </p>
    </div>
  );
};

export default BookingConfirmationPage;
