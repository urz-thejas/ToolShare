import { useState, useEffect } from 'react';
import { paymentService } from '../../services/otherServices';
import { OwnerSidebar } from '../../components/layout/Sidebar';
import { LoadingSpinner } from '../../components/common';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

const EarningsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30d');

  useEffect(() => {
    setLoading(true);
    paymentService.getOwnerEarnings({ period })
      .then(d => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [period]);

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Earnings</h1>
      <div style={{ display: 'flex', gap: 28 }}>
        <OwnerSidebar />
        <div style={{ flex: 1, minWidth: 0 }}>
          {loading ? <LoadingSpinner center /> : (
            <>
              {/* Period filter */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                {[{ v: '7d', l: '7 days' }, { v: '30d', l: '30 days' }, { v: '90d', l: '3 months' }, { v: 'all', l: 'All time' }].map(o => (
                  <button key={o.v} onClick={() => setPeriod(o.v)} className={`btn btn-sm ${period === o.v ? 'btn-primary' : 'btn-ghost'}`}>{o.l}</button>
                ))}
              </div>

              {/* Summary cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 24 }}>
                {[
                  { label: 'Total earned', value: formatCurrency(data?.totalEarnings || 0) },
                  { label: 'This period', value: formatCurrency(data?.periodEarnings || 0) },
                  { label: 'Pending payout', value: formatCurrency(data?.pendingPayout || 0) },
                  { label: 'Completed rentals', value: data?.completedCount || 0 },
                ].map(c => (
                  <div key={c.label} className="card" style={{ padding: '16px 18px' }}>
                    <div style={{ fontSize: 20, marginBottom: 6 }}>{c.icon}</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>{c.value}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{c.label}</div>
                  </div>
                ))}
              </div>

              {/* Transactions table */}
              <div className="card" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '14px 18px', borderBottom: '1px solid #e2e8f0', fontWeight: 700, fontSize: 14 }}>Transaction history</div>
                {!data?.transactions?.length ? (
                  <div style={{ textAlign: 'center', padding: '32px', color: '#64748b', fontSize: 13 }}>No transactions yet</div>
                ) : (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Tool</th>
                        <th>Renter</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Net (after fee)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.transactions.map(t => (
                        <tr key={t._id}>
                          <td style={{ fontWeight: 600 }}>{t.bookingId?.toolId?.name || 'Tool'}</td>
                          <td>{t.bookingId?.renterId?.name || '—'}</td>
                          <td style={{ color: '#64748b' }}>{formatDate(t.createdAt)}</td>
                          <td>{formatCurrency(t.amount)}</td>
                          <td style={{ fontWeight: 700, color: '#16a34a' }}>{formatCurrency(t.netAmount || t.amount * 0.9)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default EarningsPage;
