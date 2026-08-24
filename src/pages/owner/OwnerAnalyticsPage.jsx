import { useState, useEffect } from 'react';
import { adminService } from '../../services/otherServices';
import { OwnerSidebar } from '../../components/layout/Sidebar';
import { LoadingSpinner } from '../../components/common';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const OwnerAnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // For owner analytics, we use a simplified version
    fetch('/api/tools/owner/me')
      .then(r => r.json())
      .then(d => {
        // Generate mock chart data based on tools
        const views = Array.from({ length: 7 }, (_, i) => ({
          day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
          views: Math.round(Math.random() * 20 + 5),
          bookings: Math.round(Math.random() * 3),
        }));
        setData({ tools: d.tools || [], viewData: views });
      }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Analytics</h1>
      <div style={{ display: 'flex', gap: 28 }}>
        <OwnerSidebar />
        <div style={{ flex: 1, minWidth: 0 }}>
          {loading ? <LoadingSpinner center /> : (
            <>
              <div className="card" style={{ padding: 24, marginBottom: 20 }}>
                <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Views this week</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={data?.viewData || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="views" stroke="#2563eb" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="card" style={{ padding: 24 }}>
                <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Bookings by day</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={data?.viewData || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="bookings" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnerAnalyticsPage;
