import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { wishlistService } from '../../services/otherServices';
import { LoadingSpinner, EmptyState } from '../../components/common';
import { formatPricePerDay } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';

const WishlistPage = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    wishlistService.getWishlist()
      .then(d => setWishlist(d.wishlist || []))
      .catch(() => toast.error('Failed to load wishlist'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleRemove = async (toolId) => {
    try {
      await wishlistService.removeFromWishlist(toolId);
      setWishlist(prev => prev.filter(w => (w.toolId?._id || w.toolId) !== toolId));
      toast.success('Removed from wishlist');
    } catch { toast.error('Failed to remove'); }
  };

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 20 }}>My Wishlist</h1>

      {loading ? <LoadingSpinner center /> : wishlist.length === 0 ? (
        <EmptyState icon="🤍" title="Your wishlist is empty"
          description="Browse tools and save the ones you like!"
          action={<Link to="/browse" className="btn btn-primary btn-sm">Browse tools</Link>} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
          {wishlist.map(w => {
            const tool = w.toolId;
            if (!tool) return null;
            return (
              <div key={w._id} className="card" style={{ overflow: 'hidden', position: 'relative' }}>
                {/* Remove button */}
                <button
                  onClick={() => handleRemove(tool._id)}
                  style={{
                    position: 'absolute', top: 10, right: 10, zIndex: 2,
                    background: '#fff', border: 'none', borderRadius: '50%',
                    width: 30, height: 30, cursor: 'pointer', fontSize: 14,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 1px 4px rgb(0 0 0 / 0.15)',
                  }}
                  aria-label="Remove from wishlist"
                >✕</button>

                <Link to={`/tools/${tool._id}`} style={{ display: 'block' }}>
                  {tool.images?.[0] ? (
                    <img src={tool.images[0]} alt={tool.name} style={{ width: '100%', height: 150, objectFit: 'cover' }} />
                  ) : (
                    <div className="img-placeholder" style={{ height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>🔧</div>
                  )}
                </Link>

                <div style={{ padding: '12px 14px' }}>
                  <div style={{ fontSize: 11, background: '#dbeafe', color: '#2563eb', borderRadius: 99, padding: '2px 8px', display: 'inline-block', fontWeight: 600, marginBottom: 6 }}>
                    {tool.category?.icon} {tool.category?.name}
                  </div>
                  <Link to={`/tools/${tool._id}`} style={{ textDecoration: 'none' }}>
                    <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {tool.name}
                    </h3>
                  </Link>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{formatPricePerDay(tool.pricePerDay)}</span>
                    <Link to={`/book/${tool._id}`} className="btn btn-primary btn-sm">Book now</Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
