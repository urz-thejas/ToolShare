import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { bookingService } from '../../services/bookingService';
import { toolService } from '../../services/toolService';
import { LoadingSpinner } from '../../components/common';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateRange, formatRelativeTime } from '../../utils/formatDate';
import { BOOKING_STATUS_LABELS } from '../../utils/constants';
import ToolCard from '../../components/tools/ToolCard';

const StatCard = ({ value, label, icon, color = '#2563eb' }) => (
  <div className="card" style={{ padding: '18px 20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ fontSize: 26, fontWeight: 800, color }}>{value}</div>
        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{label}</div>
      </div>
      <div style={{ fontSize: 24 }}>{icon}</div>
    </div>
  </div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      bookingService.getMyBookings(),
      toolService.getTools({ status: 'active', limit: 4, sort: 'newest' }),
    ]).then(([bData, tData]) => {
      setBookings(bData.bookings || []);
      setTools(tData.tools || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const activeBookings = bookings.filter(b => ['active', 'accepted'].includes(b.status));
  const upcomingBooking = bookings.find(b => b.status === 'accepted');

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      {/* Welcome */}
      <div className="card" style={{ padding: '24px 28px', marginBottom: 24, background: 'linear-gradient(135deg, #eff6ff, #fff)' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 6px' }}>
          Welcome back, {user?.name?.split(' ')[0] || 'there'} 👋
        </h1>
        <p style={{ color: '#64748b', fontSize: 13.5, margin: 0 }}>
          Here's what's happening with your rentals today.
        </p>
      </div>

      {/* Stat cards */}
      {loading ? <LoadingSpinner center /> : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 24 }}>
            <StatCard value={activeBookings.length} label="Active bookings" />
            <StatCard value={bookings.filter(b => b.status === 'completed').length} label="Completed rentals" />
            <StatCard value={bookings.length} label="Total bookings" />
          </div>

          {/* Upcoming booking */}
          {upcomingBooking && (
            <div className="card" style={{ padding: 20, marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>Upcoming booking</h2>
                <span className={`badge-${BOOKING_STATUS_LABELS[upcomingBooking.status]?.cls.replace('badge-', '')}`}
                  style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99 }}>
                  {BOOKING_STATUS_LABELS[upcomingBooking.status]?.label}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <div style={{ width: 60, height: 60, borderRadius: 10, overflow: 'hidden', background: '#f1f5f9', flexShrink: 0 }}>
                  {upcomingBooking.toolId?.images?.[0]
                    ? <img src={upcomingBooking.toolId.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🔧</div>}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{upcomingBooking.toolId?.name || 'Tool'}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{formatDateRange(upcomingBooking.startDate, upcomingBooking.endDate)}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>Total: {formatCurrency(upcomingBooking.totalAmount)}</div>
                </div>
                <Link to="/bookings" className="btn btn-secondary btn-sm">View</Link>
              </div>
            </div>
          )}

          {/* Recent bookings */}
          {bookings.length > 0 && (
            <div className="card" style={{ padding: 20, marginBottom: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                <h2 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>Recent bookings</h2>
                <Link to="/bookings" style={{ fontSize: 13, color: '#2563eb', textDecoration: 'none' }}>View all</Link>
              </div>
              {bookings.slice(0, 3).map(b => {
                const s = BOOKING_STATUS_LABELS[b.status] || BOOKING_STATUS_LABELS.pending;
                return (
                  <div key={b._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
                    <span style={{ fontWeight: 500 }}>{b.toolId?.name || 'Tool'}</span>
                    <span style={{ color: '#64748b' }}>{formatDateRange(b.startDate, b.endDate)}</span>
                    <span className={`${s.cls}`} style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>{s.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick actions */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap' }}>
            <Link to="/browse" className="btn btn-primary">Browse tools</Link>
            <Link to="/bookings" className="btn btn-secondary">My bookings</Link>
            <Link to="/wishlist" className="btn btn-ghost">My wishlist</Link>
            {!user?.isOwnerModeEnabled && (
              <Link to="/profile" className="btn btn-ghost">Enable owner mode</Link>
            )}
          </div>

          {/* Recommended tools */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Recommended tools</h2>
              <Link to="/browse" style={{ fontSize: 13, color: '#2563eb', textDecoration: 'none' }}>View all →</Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 18 }}>
              {tools.map(tool => <ToolCard key={tool._id} tool={tool} />)}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
