import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/otherServices';
import { AdminSidebar } from '../../components/layout/Sidebar';
import { LoadingSpinner } from '../../components/common';
import { formatCurrency } from '../../utils/formatCurrency';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getStats()
      .then(d => setStats(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Admin Dashboard</h1>
      <div style={{ display: 'flex', gap: 28 }}>
        <AdminSidebar />
        <div style={{ flex: 1, minWidth: 0 }}>
          {loading ? <LoadingSpinner center /> : (
            <>
              {/* Stat cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 24 }}>
                {[
                  { label: 'Total users', value: stats?.totalUsers || 0, color: '#2563eb' },
                  { label: 'Total listings', value: stats?.totalListings || 0,color: '#7c3aed' },
                  { label: 'Total bookings', value: stats?.totalBookings || 0, color: '#d97706' },
                  { label: 'Platform revenue', value: formatCurrency(stats?.platformRevenue || 0), color: '#16a34a' },
                  { label: 'Open reports', value: stats?.openReports || 0, color: '#dc2626' },
                ].map(c => (
                  <div key={c.label} className="card" style={{ padding: '16px 18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: c.color }}>{c.value}</div>
                        <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>{c.label}</div>
                      </div>
                      <div style={{ fontSize: 20 }}>{c.icon}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Registrations trend chart */}
              {stats?.registrationTrend && (
                <div className="card" style={{ padding: 24, marginBottom: 24 }}>
                  <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>User registrations (last 30 days)</h2>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={stats.registrationTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Quick links */}
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to="/admin/users" className="btn btn-secondary btn-sm">Manage users</Link>
                <Link to="/admin/listings" className="btn btn-secondary btn-sm">Manage listings</Link>
                <Link to="/admin/reports" className="btn btn-secondary btn-sm">View reports</Link>
                <Link to="/admin/analytics" className="btn btn-secondary btn-sm">Analytics</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
