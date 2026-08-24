import { useState, useEffect } from 'react';
import { reviewService } from '../../services/reviewService';
import { OwnerSidebar } from '../../components/layout/Sidebar';
import { LoadingSpinner, EmptyState, StarRating, Avatar } from '../../components/common';
import { formatRelativeTime } from '../../utils/formatDate';
import toast from 'react-hot-toast';

const ReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyStates, setReplyStates] = useState({});

  useEffect(() => {
    reviewService.getOwnerReviews()
      .then(d => setReviews(d.reviews || []))
      .catch(() => toast.error('Failed to load reviews'))
      .finally(() => setLoading(false));
  }, []);

  const handleReply = async (id) => {
    const reply = replyStates[id]?.text || '';
    if (!reply.trim()) { toast.error('Write a reply first'); return; }
    try {
      await reviewService.replyToReview(id, reply);
      setReviews(prev => prev.map(r => r._id === id ? { ...r, ownerReply: reply } : r));
      setReplyStates(prev => ({ ...prev, [id]: { ...prev[id], open: false } }));
      toast.success('Reply posted!');
    } catch { toast.error('Failed to post reply'); }
  };

  const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Reviews</h1>
      <div style={{ display: 'flex', gap: 28 }}>
        <OwnerSidebar />
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Summary */}
          {!loading && reviews.length > 0 && (
            <div className="card" style={{ padding: '18px 22px', display: 'flex', gap: 24, alignItems: 'center', marginBottom: 20 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 36, fontWeight: 800, color: '#0f172a' }}>{avgRating.toFixed(1)}</div>
                <StarRating value={Math.round(avgRating)} />
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>{reviews.length} review{reviews.length !== 1 ? 's' : ''}</div>
              </div>
              <div style={{ flex: 1 }}>
                {[5, 4, 3, 2, 1].map(star => {
                  const count = reviews.filter(r => r.rating === star).length;
                  const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                  return (
                    <div key={star} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, fontSize: 12 }}>
                      <span style={{ minWidth: 20 }}>{star}★</span>
                      <div style={{ flex: 1, height: 6, background: '#f1f5f9', borderRadius: 3 }}>
                        <div style={{ height: '100%', background: '#f59e0b', borderRadius: 3, width: `${pct}%` }} />
                      </div>
                      <span style={{ color: '#64748b', minWidth: 20 }}>{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {loading ? <LoadingSpinner center /> : reviews.length === 0 ? (
            <EmptyState icon="⭐" title="No reviews yet" description="Reviews from renters will appear here after completed rentals." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {reviews.map(r => (
                <div key={r._id} className="card" style={{ padding: 18 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 10 }}>
                    <Avatar src={r.reviewerId?.avatarUrl} name={r.reviewerId?.name} size={38} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{r.reviewerId?.name}</div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>{formatRelativeTime(r.createdAt)}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <StarRating value={r.rating} />
                        <span style={{ fontSize: 11, color: '#64748b' }}>on {r.toolId?.name}</span>
                      </div>
                    </div>
                  </div>
                  <p style={{ fontSize: 13.5, color: '#374151', margin: '0 0 10px', lineHeight: 1.6 }}>{r.comment}</p>

                  {r.ownerReply ? (
                    <div style={{ background: '#f8fafc', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
                      <span style={{ fontWeight: 600, color: '#2563eb' }}>Your reply: </span>{r.ownerReply}
                    </div>
                  ) : (
                    <div>
                      {replyStates[r._id]?.open ? (
                        <div>
                          <textarea className="form-input" rows={3} placeholder="Write a reply..." value={replyStates[r._id]?.text || ''}
                            onChange={e => setReplyStates(p => ({ ...p, [r._id]: { ...p[r._id], text: e.target.value } }))}
                            style={{ marginBottom: 8 }} />
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button className="btn btn-ghost btn-sm" onClick={() => setReplyStates(p => ({ ...p, [r._id]: { ...p[r._id], open: false } }))}>Cancel</button>
                            <button className="btn btn-primary btn-sm" onClick={() => handleReply(r._id)}>Post reply</button>
                          </div>
                        </div>
                      ) : (
                        <button className="btn btn-ghost btn-sm" onClick={() => setReplyStates(p => ({ ...p, [r._id]: { open: true, text: '' } }))}>
                          Reply to this review
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewsPage;
