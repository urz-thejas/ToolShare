import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toolService } from '../../services/toolService';
import { bookingService } from '../../services/bookingService';
import { paymentService } from '../../services/otherServices';
import { OwnerSidebar } from '../../components/layout/Sidebar';
import { LoadingSpinner } from '../../components/common';
import { formatCurrency } from '../../utils/formatCurrency';
import { BOOKING_STATUS_LABELS } from '../../utils/constants';
import { formatDateRange } from '../../utils/formatDate';

const StatCard = ({ value, label, icon, color = '#2563eb' }) => (
  <div className="card" style={{ padding: '18px 20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div><div style={{ fontSize: 24, fontWeight: 800, color }}>{value}</div><div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{label}</div></div>
      <div style={{ fontSize: 22 }}>{icon}</div>
    </div>
  </div>
);

const OwnerDashboardPage = () => {
  const [data, setData] = useState({ tools: [], requests: [], earnings: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      toolService.getMyTools({ limit: 5 }),
      bookingService.getOwnerRequests('pending'),
      paymentService.getOwnerEarnings({}),
    ]).then(([td, rd, ed]) => {
      setData({ tools: td.tools || [], requests: rd.bookings || [], earnings: ed });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const activeTools = data.tools.filter(t => t.status === 'active').length;
  const pendingCount = data.requests.length;

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>Owner Dashboard</h1>
        <Link to="/tools/new" className="btn btn-primary btn-sm">+ Add new tool</Link>
      </div>
      <div style={{ display: 'flex', gap: 28 }}>
        <OwnerSidebar />
        <div style={{ flex: 1, minWidth: 0 }}>
          {loading ? <LoadingSpinner center /> : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 24 }}>
                <StatCard value={data.tools.length} label="Total listings"  />
                <StatCard value={activeTools} label="Active listings"  color="#16a34a" />
                <StatCard value={pendingCount} label="Pending requests"  color="#d97706" />
                <StatCard value={formatCurrency(data.earnings?.totalEarnings || 0)} label="Total earnings"  color="#7c3aed" />
              </div>

              {/* Pending requests */}
              {data.requests.length > 0 && (
                <div className="card" style={{ padding: 20, marginBottom: 24 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                    <h2 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>⏳ Pending requests ({pendingCount})</h2>
                    <Link to="/owner/requests" style={{ fontSize: 13, color: '#2563eb', textDecoration: 'none' }}>View all</Link>
                  </div>
                  {data.requests.slice(0, 3).map(r => {
                    const s = BOOKING_STATUS_LABELS[r.status];
                    return (
                      <div key={r._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
                        <div>
                          <div style={{ fontWeight: 600 }}>{r.toolId?.name}</div>
                          <div style={{ color: '#64748b', fontSize: 12 }}>by {r.renterId?.name} · {formatDateRange(r.startDate, r.endDate)}</div>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{formatCurrency(r.totalAmount)}</span>
                          <Link to="/owner/requests" className="btn btn-primary btn-sm">Review</Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Tools quick view */}
              <div className="card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                  <h2 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>My listings</h2>
                  <Link to="/owner/tools" style={{ fontSize: 13, color: '#2563eb', textDecoration: 'none' }}>Manage all</Link>
                </div>
                {data.tools.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '20px 0', color: '#64748b', fontSize: 13 }}>
                    No tools yet. <Link to="/tools/new" style={{ color: '#2563eb' }}>List your first tool →</Link>
                  </div>
                ) : data.tools.slice(0, 5).map(t => (
                  <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div style={{ width: 40, height: 32, borderRadius: 6, overflow: 'hidden', background: '#f1f5f9', flexShrink: 0 }}>
                        {t.images?.[0] ? <img src={t.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: 16 }}>🔧</div>}
                      </div>
                      <span style={{ fontWeight: 600 }}>{t.name}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ color: '#374151' }}>₹{t.pricePerDay}/day</span>
                      <span className={t.status === 'active' ? 'badge-success' : 'badge-warning'} style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>{t.status}</span>
                      <Link to={`/tools/${t._id}/edit`} className="btn btn-ghost btn-sm">Edit</Link>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboardPage;
