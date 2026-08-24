import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toolService } from '../../services/toolService';
import { reviewService } from '../../services/reviewService';
import { wishlistService } from '../../services/otherServices';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner, ErrorState, Avatar, StarRating, Badge, Modal } from '../../components/common';
import { formatCurrency, formatPricePerDay } from '../../utils/formatCurrency';
import { formatDate, formatRelativeTime, getDaysBetween, toInputDate, today } from '../../utils/formatDate';
import { SERVICE_FEE_PERCENT } from '../../utils/constants';
import toast from 'react-hot-toast';

const ToolDetailPage = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [tool, setTool] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  // Booking form
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      toolService.getTool(id),
      reviewService.getToolReviews(id),
    ]).then(([toolData, reviewData]) => {
      setTool(toolData.tool);
      setReviews(reviewData.reviews || []);
    }).catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (isAuthenticated) {
      wishlistService.getWishlist()
        .then(d => {
          const ids = (d.wishlist || []).map(w => w.toolId?._id || w.toolId);
          setIsWishlisted(ids.includes(id));
        }).catch(() => {});
    }
  }, [isAuthenticated, id]);

  const handleWishlist = async () => {
    if (!isAuthenticated) { toast.error('Please login to save tools'); navigate('/login'); return; }
    try {
      if (isWishlisted) {
        await wishlistService.removeFromWishlist(id);
        setIsWishlisted(false);
        toast.success('Removed from wishlist');
      } else {
        await wishlistService.addToWishlist(id);
        setIsWishlisted(true);
        toast.success('Added to wishlist');
      }
    } catch { toast.error('Failed to update wishlist'); }
  };

  // Date limit: 365 days from today
  const maxDateObj = new Date();
  maxDateObj.setDate(maxDateObj.getDate() + 365);
  const maxDate = toInputDate(maxDateObj);

  // Review Edit/Delete state
  const [editReviewModal, setEditReviewModal] = useState(null);
  const [editForm, setEditForm] = useState({ rating: 5, comment: '' });
  const [submittingEdit, setSubmittingEdit] = useState(false);

  const [deleteReviewModal, setDeleteReviewModal] = useState(null);
  const [submittingDelete, setSubmittingDelete] = useState(false);

  const refreshReviews = () => {
    Promise.all([
      toolService.getTool(id),
      reviewService.getToolReviews(id),
    ]).then(([toolData, reviewData]) => {
      setTool(toolData.tool);
      setReviews(reviewData.reviews || []);
    }).catch(() => {});
  };

  const handleOpenEditReview = (r) => {
    setEditReviewModal(r);
    setEditForm({ rating: r.rating, comment: r.comment });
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
      toast.success('Review updated!');
      setEditReviewModal(null);
      refreshReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update review');
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handleDeleteReview = async () => {
    setSubmittingDelete(true);
    try {
      await reviewService.deleteReview(deleteReviewModal._id);
      toast.success('Review deleted!');
      setDeleteReviewModal(null);
      refreshReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete review');
    } finally {
      setSubmittingDelete(false);
    }
  };

  const handleBookNow = () => {
    if (!isAuthenticated) { navigate('/login', { state: { from: { pathname: `/tools/${id}` } } }); return; }
    if (tool.ownerId?._id === user?._id || tool.ownerId === user?._id) {
      toast.error("You can't book your own tool"); return;
    }
    if (startDate && startDate < today()) {
      toast.error('Start date cannot be in the past'); return;
    }
    if (startDate && startDate > maxDate) {
      toast.error('Booking date cannot be more than 365 days in advance'); return;
    }
    if (endDate && endDate > maxDate) {
      toast.error('Booking date cannot be more than 365 days in advance'); return;
    }
    if (startDate && endDate && endDate < startDate) {
      toast.error('End date must be after start date'); return;
    }
    const params = startDate && endDate ? `?startDate=${startDate}&endDate=${endDate}` : '';
    navigate(`/book/${id}${params}`);
  };

  // Price calculation
  const days = startDate && endDate ? getDaysBetween(startDate, endDate) : 0;
  const rentalCost = days * (tool?.pricePerDay || 0);
  const serviceFee = Math.round(rentalCost * SERVICE_FEE_PERCENT);
  const total = rentalCost + serviceFee;

  if (loading) return <LoadingSpinner center />;
  if (error || !tool) return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '60px 24px', textAlign: 'center' }}>
      <ErrorState message={error || 'Unable to load this tool.'} />
      <div style={{ marginTop: 20 }}>
        <Link to="/browse" className="btn btn-primary">Back to Browse</Link>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>
        <Link to="/browse" style={{ color: '#2563eb', textDecoration: 'none' }}>Browse</Link>
        {' / '}
        <span>{tool.category?.name}</span>
        {' / '}
        <span style={{ color: '#0f172a' }}>{tool.name}</span>
      </div>

      <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {/* Left column */}
        <div style={{ flex: '1 1 500px', minWidth: 0 }}>
          {/* Image gallery */}
          <div style={{ marginBottom: 12 }}>
            {tool.images?.length > 0 ? (
              <img
                src={tool.images[selectedImage]}
                alt={tool.name}
                style={{ width: '100%', height: 340, objectFit: 'cover', borderRadius: 12, border: '1px solid #e2e8f0' }}
              />
            ) : (
              <div className="img-placeholder card" style={{ height: 340, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, borderRadius: 12 }}>🔧</div>
            )}
          </div>
          {tool.images?.length > 1 && (
            <div style={{ display: 'flex', gap: 8 }}>
              {tool.images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)} style={{
                  padding: 0, border: `2px solid ${selectedImage === i ? '#2563eb' : '#e2e8f0'}`,
                  borderRadius: 8, cursor: 'pointer', overflow: 'hidden', background: 'none',
                }}>
                  <img src={img} alt="" style={{ width: 64, height: 48, objectFit: 'cover', display: 'block' }} />
                </button>
              ))}
            </div>
          )}

          {/* Title row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 18 }}>
            <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>{tool.name}</h1>
            <button
              onClick={handleWishlist}
              style={{ background: 'none', border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', fontSize: 18 }}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >{isWishlisted ? '❤️' : '🤍'}</button>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '10px 0 16px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, background: '#dbeafe', color: '#2563eb', padding: '3px 10px', borderRadius: 99, fontWeight: 600 }}>
              {tool.category?.icon} {tool.category?.name}
            </span>
            <StarRating value={Math.round(tool.avgRating || 0)} />
            <span style={{ fontSize: 13, color: '#64748b' }}>{tool.avgRating?.toFixed(1) || 'New'} ({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>
            <span style={{ fontSize: 13, color: '#64748b' }}>👁️ {tool.viewCount || 0} views</span>
          </div>

          {/* Description */}
          <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.7, marginBottom: 20 }}>{tool.description}</p>

          {/* Owner */}
          <div className="card" style={{ padding: 16, marginBottom: 20 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: '#64748b', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Owner</h3>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Avatar src={tool.ownerId?.avatarUrl} name={tool.ownerId?.name} size={44} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{tool.ownerId?.name}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Member since {formatDate(tool.ownerId?.createdAt)}</div>
              </div>
            </div>
          </div>

          {/* Specifications */}
          <div className="card" style={{ padding: 16, marginBottom: 20 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: '#64748b', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Details</h3>
            <table style={{ width: '100%', fontSize: 13 }}>
              <tbody>
                {[
                  ['Rental price', formatPricePerDay(tool.pricePerDay)],
                  ['Deposit', formatCurrency(tool.depositAmount)],
                  ['Min rental', `${tool.minRentalDays || 1} day(s)`],
                  ['Max rental', tool.maxRentalDays ? `${tool.maxRentalDays} day(s)` : 'No limit'],
                  ['Location', `${tool.location?.city || ''}, ${tool.location?.address || ''}`],
                ].map(([k, v]) => (
                  <tr key={k}>
                    <td style={{ padding: '7px 0', color: '#64748b', fontWeight: 500 }}>{k}</td>
                    <td style={{ padding: '7px 0', fontWeight: 600 }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Location */}
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: '#64748b', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Location</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
              <span>📍</span>
              <span>{tool.location?.city}{tool.location?.address ? `, ${tool.location.address}` : ''}</span>
            </div>
          </div>

          {/* Reviews */}
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Reviews ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p style={{ color: '#64748b', fontSize: 13 }}>No reviews yet. Be the first to rent and review!</p>
            ) : reviews.map(r => {
              const isMyReview = isAuthenticated && user && (r.reviewerId?._id === user._id || r.reviewerId === user._id);
              return (
                <div key={r._id} className="card" style={{ padding: 16, marginBottom: 12 }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 8 }}>
                    <Avatar src={r.reviewerId?.avatarUrl} name={r.reviewerId?.name} size={36} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 600, fontSize: 13 }}>{r.reviewerId?.name}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 12, color: '#94a3b8' }}>{formatRelativeTime(r.createdAt)}</span>
                          {isMyReview && (
                            <>
                              <button
                                onClick={() => handleOpenEditReview(r)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#2563eb', fontWeight: 600, padding: 0 }}
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => setDeleteReviewModal(r)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#dc2626', fontWeight: 600, padding: 0 }}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <StarRating value={r.rating} />
                    </div>
                  </div>
                  <p style={{ fontSize: 13.5, color: '#374151', margin: '0 0 8px', lineHeight: 1.6 }}>{r.comment}</p>
                  {r.ownerReply && (
                    <div style={{ background: '#f8fafc', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#374151' }}>
                      <span style={{ fontWeight: 600, color: '#2563eb' }}>Owner reply: </span>
                      {r.ownerReply}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Booking card */}
        <div style={{ flex: '0 0 320px', minWidth: 280, position: 'sticky', top: 80, alignSelf: 'flex-start' }}>
          <div className="card" style={{ padding: 24 }}>
            <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 4 }}>{formatPricePerDay(tool.pricePerDay)}</div>
            {tool.depositAmount > 0 && (
              <div style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>
                + {formatCurrency(tool.depositAmount)} refundable deposit
              </div>
            )}

            {/* Date inputs */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              <div>
                <label className="form-label">Start date</label>
                <input type="date" className="form-input" style={{ fontSize: 12 }}
                  value={startDate} onChange={e => setStartDate(e.target.value)}
                  min={today()} max={maxDate} />
              </div>
              <div>
                <label className="form-label">End date</label>
                <input type="date" className="form-input" style={{ fontSize: 12 }}
                  value={endDate} onChange={e => setEndDate(e.target.value)}
                  min={startDate || today()} max={maxDate} />
              </div>
            </div>

            {/* Price breakdown */}
            {days > 0 && (
              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 12, marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6, color: '#374151' }}>
                  <span>{formatCurrency(tool.pricePerDay)} × {days} day{days !== 1 ? 's' : ''}</span>
                  <span>{formatCurrency(rentalCost)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6, color: '#374151' }}>
                  <span>Service fee (10%)</span>
                  <span>{formatCurrency(serviceFee)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 700, borderTop: '1px solid #f1f5f9', paddingTop: 8 }}>
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>
            )}

            <button
              className="btn btn-primary btn-full"
              style={{ marginBottom: 10 }}
              onClick={handleBookNow}
            >
              {isAuthenticated ? 'Book now' : 'Login to book'}
            </button>
            <button className="btn btn-ghost btn-full" onClick={handleWishlist}>
              {isWishlisted ? '❤️ Saved' : '🤍 Save to wishlist'}
            </button>

            <div style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', marginTop: 12 }}>
              You won't be charged until the owner accepts
            </div>
          </div>
        </div>
      </div>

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

export default ToolDetailPage;
