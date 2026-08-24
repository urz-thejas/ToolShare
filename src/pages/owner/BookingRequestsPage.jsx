import { useState, useEffect } from 'react';
import { bookingService } from '../../services/bookingService';
import { OwnerSidebar } from '../../components/layout/Sidebar';
import { LoadingSpinner, EmptyState, Modal } from '../../components/common';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateRange } from '../../utils/formatDate';
import { BOOKING_STATUS_LABELS } from '../../utils/constants';
import toast from 'react-hot-toast';

const TABS = [
  { key: 'pending', label: 'Pending' },
  { key: 'accepted', label: 'Upcoming' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: '', label: 'All' },
];

const BookingRequestsPage = () => {
  const [tab, setTab] = useState('pending');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [declineModal, setDeclineModal] = useState(null);
  const [declineReason, setDeclineReason] = useState('');

  const load = () => {
    setLoading(true);
    bookingService.getOwnerRequests(tab || undefined)
      .then(d => setBookings(d.bookings || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [tab]);

  const handleAccept = async (id) => {
    try {
      await bookingService.acceptBooking(id);
      toast.success('Booking accepted!');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDecline = async () => {
    try {
      await bookingService.declineBooking(declineModal, declineReason);
      toast.success('Booking declined');
      setDeclineModal(null); setDeclineReason('');
      load();
    } catch { toast.error('Failed to decline'); }
  };

  const handleComplete = async (id) => {
    try {
      await bookingService.completeBooking(id);
      toast.success('Marked as completed!');
      load();
    } catch { toast.error('Failed'); }
  };

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Booking Requests</h1>
      <div style={{ display: 'flex', gap: 28 }}>
        <OwnerSidebar />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="tab-bar" style={{ marginBottom: 20 }}>
            {TABS.map(t => <button key={t.key} className={`tab-item ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>{t.label}</button>)}
          </div>

          {loading ? <LoadingSpinner center /> : bookings.length === 0 ? (
            <EmptyState icon="📭" title="No bookings here" description="No requests in this category." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {bookings.map(b => {
                const s = BOOKING_STATUS_LABELS[b.status] || BOOKING_STATUS_LABELS.pending;
                return (
                  <div key={b._id} className="card" style={{ padding: 18 }}>
                    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                      <div style={{ width: 72, height: 56, borderRadius: 8, overflow: 'hidden', background: '#f1f5f9', flexShrink: 0 }}>
                        {b.toolId?.images?.[0] ? <img src={b.toolId.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: 22 }}>🔧</div>}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{b.toolId?.name}</div>
                        <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>
                          Requested by <strong>{b.renterId?.name}</strong> · {formatDateRange(b.startDate, b.endDate)}
                        </div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span className={s.cls} style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>{s.label}</span>
                          <span style={{ fontSize: 13, fontWeight: 700 }}>{formatCurrency(b.totalAmount)}</span>
                          <span style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>
                            {b.pickupMethod === 'delivery' ? '🚚 Delivery' : '🏠 Pickup'}
                          </span>
                        </div>
                        {b.pickupMethod === 'delivery' && b.deliveryAddress?.addressLine && (
                          <div style={{ fontSize: 12, background: '#eff6ff', color: '#1d4ed8', padding: '6px 10px', borderRadius: 6, marginTop: 6 }}>
                            <strong>Delivery Address:</strong> {b.deliveryAddress.addressLine}, {b.deliveryAddress.city} {b.deliveryAddress.postalCode}
                            {b.deliveryAddress.instructions && <div><em>Instructions: {b.deliveryAddress.instructions}</em></div>}
                          </div>
                        )}
                        {b.notes && <div style={{ fontSize: 12, color: '#64748b', marginTop: 6, fontStyle: 'italic' }}>Note: {b.notes}</div>}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {b.status === 'pending' && (<>
                          <button className="btn btn-primary btn-sm" onClick={() => handleAccept(b._id)}>Accept</button>
                          <button className="btn btn-danger btn-sm" onClick={() => setDeclineModal(b._id)}>Decline</button>
                        </>)}
                        {b.status === 'accepted' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => handleComplete(b._id)}>Mark completed</button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={!!declineModal} onClose={() => setDeclineModal(null)} title="Decline booking">
        <p style={{ fontSize: 13.5, color: '#64748b', marginBottom: 12 }}>Please provide a reason (optional):</p>
        <textarea className="form-input" rows={3} value={declineReason} onChange={e => setDeclineReason(e.target.value)} placeholder="e.g. Tool not available on those dates" style={{ marginBottom: 16 }} />
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => setDeclineModal(null)} style={{ flex: 1 }}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDecline} style={{ flex: 1 }}>Decline booking</button>
        </div>
      </Modal>
    </div>
  );
};

export default BookingRequestsPage;
