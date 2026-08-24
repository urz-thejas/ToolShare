import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingService } from '../../services/bookingService';
import { reviewService } from '../../services/reviewService';
import { LoadingSpinner, EmptyState, Modal, StarRating } from '../../components/common';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateRange } from '../../utils/formatDate';
import { BOOKING_STATUS_LABELS } from '../../utils/constants';
import toast from 'react-hot-toast';

const TABS = [
  { key: '', label: 'All' },
  { key: 'accepted', label: 'Upcoming' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const MyBookingsPage = () => {
  const [activeTab, setActiveTab] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  // Edit / Delete Review state
  const [editReviewModal, setEditReviewModal] = useState(null); // review object
  const [editForm, setEditForm] = useState({ rating: 5, comment: '' });
  const [submittingEdit, setSubmittingEdit] = useState(false);

  const [deleteReviewModal, setDeleteReviewModal] = useState(null); // review object
  const [submittingDelete, setSubmittingDelete] = useState(false);

  const [cancelModal, setCancelModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  const load = () => {
    setLoading(true);
    bookingService.getMyBookings(activeTab || undefined)
      .then(d => setBookings(d.bookings || []))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [activeTab]);

  const handleCancel = async () => {
    try {
      await bookingService.cancelBooking(cancelModal._id, cancelReason);
      toast.success('Booking cancelled');
      setCancelModal(null);
      setCancelReason('');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to cancel'); }
  };

  const handleOpenReviewModal = (booking) => {
    setReviewForm({ rating: 5, comment: '' });
    setReviewModal(booking);
  };

  const handleCloseReviewModal = () => {
    setReviewModal(null);
    setReviewForm({ rating: 5, comment: '' });
  };

  const handleReview = async () => {
    if (!reviewForm.rating || reviewForm.rating < 1 || reviewForm.rating > 5) {
      toast.error('Please select a rating between 1 and 5');
      return;
    }
    if (!reviewForm.comment.trim()) {
      toast.error('Please write a comment');
      return;
    }
    setSubmittingReview(true);
    try {
      await reviewService.createReview({
        bookingId: reviewModal._id,
        toolId: reviewModal.toolId?._id,
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment.trim(),
      });
      toast.success('Review submitted! Thank you for your feedback.');
      handleCloseReviewModal();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Open Edit Review Modal
  const handleOpenEditReview = async (booking) => {
    try {
      const data = await reviewService.getBookingReview(booking._id);
      if (data?.review) {
        setEditReviewModal(data.review);
        setEditForm({ rating: data.review.rating, comment: data.review.comment });
      } else {
        toast.error('Review details not found');
      }
    } catch {
      toast.error('Failed to load review');
    }
  };

  const handleUpdateReview = async () => {
    if (!editForm.rating || editForm.rating < 1 || editForm.rating > 5) {
      toast.error('Please select a valid rating');
      return;
    }
    if (!editForm.comment.trim()) {
      toast.error('Please write a comment');
      return;
    }
    setSubmittingEdit(true);
    try {
      await reviewService.editReview(editReviewModal._id, {
        rating: Number(editForm.rating),
        comment: editForm.comment.trim(),
      });
      toast.success('Review updated successfully!');
      setEditReviewModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update review');
    } finally {
      setSubmittingEdit(false);
    }
  };

  // Open Delete Review Modal
  const handleOpenDeleteReview = async (booking) => {
    try {
      const data = await reviewService.getBookingReview(booking._id);
      if (data?.review) {
        setDeleteReviewModal(data.review);
      } else {
        toast.error('Review details not found');
      }
    } catch {
      toast.error('Failed to load review');
    }
  };

  const handleDeleteReview = async () => {
    setSubmittingDelete(true);
    try {
      await reviewService.deleteReview(deleteReviewModal._id);
      toast.success('Review deleted successfully!');
      setDeleteReviewModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete review');
    } finally {
      setSubmittingDelete(false);
    }
  };

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 20 }}>My Bookings</h1>

      {/* Tabs */}
      <div className="tab-bar" style={{ marginBottom: 20 }}>
        {TABS.map(t => (
          <button key={t.key} className={`tab-item ${activeTab === t.key ? 'active' : ''}`}
            onClick={() => setActiveTab(t.key)}>{t.label}</button>
        ))}
      </div>

      {loading ? <LoadingSpinner center /> : bookings.length === 0 ? (
        <EmptyState icon="📋" title="No bookings found"
          description="Browse tools and make your first booking!"
          action={<Link to="/browse" className="btn btn-primary btn-sm">Browse tools</Link>} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {bookings.map(b => {
            const s = BOOKING_STATUS_LABELS[b.status] || BOOKING_STATUS_LABELS.pending;
            const isDelivery = b.pickupMethod === 'delivery';
            return (
              <div key={b._id} className="card" style={{ padding: 18 }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
                  {/* Tool image */}
                  <div style={{ width: 72, height: 56, borderRadius: 8, overflow: 'hidden', background: '#f1f5f9', flexShrink: 0 }}>
                    {b.toolId?.images?.[0]
                      ? <img src={b.toolId.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: 24 }}>🔧</div>}
                  </div>
                  {/* Details */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>{b.toolId?.name}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{formatDateRange(b.startDate, b.endDate)}</div>

                    {/* Delivery Address display */}
                    {isDelivery && b.deliveryAddress?.addressLine && (
                      <div style={{ fontSize: 12, color: '#2563eb', marginTop: 3 }}>
                        🚚 Delivery to: {b.deliveryAddress.addressLine}, {b.deliveryAddress.city} {b.deliveryAddress.postalCode}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4, flexWrap: 'wrap' }}>
                      <span className={s.cls} style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>{s.label}</span>
                      <span style={{ fontSize: 12, color: '#374151', fontWeight: 600 }}>{formatCurrency(b.totalAmount)}</span>
                      {b.status === 'completed' && b.hasReview && (
                        <span style={{
                          fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 99,
                          background: '#d1fae5', color: '#065f46',
                        }}>
                          ✓ Reviewed
                        </span>
                      )}
                    </div>
                  </div>
                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {['pending', 'accepted'].includes(b.status) && (
                      <button className="btn btn-danger btn-sm" onClick={() => setCancelModal(b)}>Cancel</button>
                    )}
                    {b.status === 'completed' && !b.hasReview && (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleOpenReviewModal(b)}
                        style={{ fontWeight: 700 }}
                      >
                        ✍️ Write a Review
                      </button>
                    )}
                    {b.status === 'completed' && b.hasReview && (
                      <>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleOpenEditReview(b)}
                        >
                          ✏️ Edit Review
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleOpenDeleteReview(b)}
                        >
                          🗑️ Delete
                        </button>
                      </>
                    )}
                    <Link to={`/tools/${b.toolId?._id}`} className="btn btn-ghost btn-sm">View tool</Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Modal */}
      <Modal isOpen={!!cancelModal} onClose={() => setCancelModal(null)} title="Cancel booking">
        <p style={{ fontSize: 13.5, color: '#64748b', marginBottom: 16 }}>
          Are you sure you want to cancel this booking for <strong>{cancelModal?.toolId?.name}</strong>?
        </p>
        <textarea className="form-input" rows={3} placeholder="Reason for cancellation (optional)"
          value={cancelReason} onChange={e => setCancelReason(e.target.value)} style={{ marginBottom: 16 }} />
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => setCancelModal(null)} style={{ flex: 1 }}>Keep booking</button>
          <button className="btn btn-danger" onClick={handleCancel} style={{ flex: 1 }}>Yes, cancel</button>
        </div>
      </Modal>

      {/* Write Review Modal */}
      <Modal isOpen={!!reviewModal} onClose={handleCloseReviewModal} title="Write a Review">
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 16 }}>
          How was your experience renting <strong>{reviewModal?.toolId?.name}</strong>?
        </p>
        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Rating *</label>
          <div style={{ marginTop: 4 }}>
            <StarRating value={reviewForm.rating} max={5} interactive onChange={v => setReviewForm(p => ({ ...p, rating: v }))} />
          </div>
          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
            {reviewForm.rating ? `${reviewForm.rating} out of 5 stars` : 'Click to rate'}
          </div>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Your review *</label>
          <textarea
            className="form-input"
            rows={4}
            placeholder="Share your experience — was the tool in good condition? Was pickup easy?"
            value={reviewForm.comment}
            onChange={e => setReviewForm(p => ({ ...p, comment: e.target.value }))}
            style={{ marginTop: 4 }}
          />
        </div>
        <button
          className="btn btn-primary btn-full"
          onClick={handleReview}
          disabled={submittingReview}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
        >
          {submittingReview && <span className="spinner" style={{ width: 16, height: 16 }} />}
          {submittingReview ? 'Submitting…' : 'Submit Review'}
        </button>
      </Modal>

      {/* Edit Review Modal */}
      <Modal isOpen={!!editReviewModal} onClose={() => setEditReviewModal(null)} title="Edit Review">
        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Rating *</label>
          <div style={{ marginTop: 4 }}>
            <StarRating value={editForm.rating} max={5} interactive onChange={v => setEditForm(p => ({ ...p, rating: v }))} />
          </div>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Your review *</label>
          <textarea
            className="form-input"
            rows={4}
            value={editForm.comment}
            onChange={e => setEditForm(p => ({ ...p, comment: e.target.value }))}
            style={{ marginTop: 4 }}
          />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => setEditReviewModal(null)} style={{ flex: 1 }}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={handleUpdateReview}
            disabled={submittingEdit}
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            {submittingEdit && <span className="spinner" style={{ width: 16, height: 16 }} />}
            {submittingEdit ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </Modal>

      {/* Delete Review Modal */}
      <Modal isOpen={!!deleteReviewModal} onClose={() => setDeleteReviewModal(null)} title="Delete Review">
        <p style={{ fontSize: 13.5, color: '#64748b', marginBottom: 20 }}>
          Are you sure you want to delete this review? This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => setDeleteReviewModal(null)} style={{ flex: 1 }}>Keep review</button>
          <button
            className="btn btn-danger"
            onClick={handleDeleteReview}
            disabled={submittingDelete}
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            {submittingDelete && <span className="spinner" style={{ width: 16, height: 16 }} />}
            {submittingDelete ? 'Deleting…' : 'Yes, Delete Review'}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default MyBookingsPage;
