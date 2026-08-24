import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toolService } from '../../services/toolService';
import ToolCard from '../../components/tools/ToolCard';
import { LoadingSpinner, EmptyState, Select } from '../../components/common';
import { wishlistService } from '../../services/otherServices';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES, SORT_OPTIONS } from '../../utils/constants';
import toast from 'react-hot-toast';

const BrowseToolsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();

  const [tools, setTools] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  // Filter state from URL params
  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
  });

  const fetchTools = useCallback(() => {
    setLoading(true);
    const params = { status: 'active', ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) };
    toolService.getTools(params)
      .then(d => { setTools(d.tools || []); setTotal(d.total || 0); })
      .catch(() => toast.error('Failed to load tools'))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { fetchTools(); }, [fetchTools]);

  useEffect(() => {
    toolService.getCategories().then(d => setCategories(d.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      wishlistService.getWishlist()
        .then(d => setWishlistIds(new Set((d.wishlist || []).map(w => w.toolId?._id || w.toolId))))
        .catch(() => {});
    }
  }, [isAuthenticated]);

  const updateFilter = (key, value) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    const params = {};
    Object.entries(next).forEach(([k, v]) => { if (v) params[k] = v; });
    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters({ q: '', category: '', minPrice: '', maxPrice: '', sort: 'newest' });
    setSearchParams({});
  };

  const handleWishlist = async (toolId) => {
    if (!isAuthenticated) { toast.error('Please login to save tools'); return; }
    const isIn = wishlistIds.has(toolId);
    try {
      if (isIn) {
        await wishlistService.removeFromWishlist(toolId);
        setWishlistIds(prev => { const s = new Set(prev); s.delete(toolId); return s; });
        toast.success('Removed from wishlist');
      } else {
        await wishlistService.addToWishlist(toolId);
        setWishlistIds(prev => new Set([...prev, toolId]));
        toast.success('Added to wishlist');
      }
    } catch { toast.error('Failed to update wishlist'); }
  };

  const activeFilters = Object.entries(filters)
    .filter(([k, v]) => v && k !== 'sort')
    .map(([k, v]) => ({ k, v }));

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Browse Tools</h1>

      {/* Search bar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        <input
          type="text"
          placeholder="Search tools..."
          value={filters.q}
          onChange={e => updateFilter('q', e.target.value)}
          className="form-input"
          style={{ flex: 1, maxWidth: 480 }}
        />
        <button
          className="btn btn-ghost hide-desktop"
          onClick={() => setFilterDrawerOpen(true)}
        >🎛️ Filters</button>
      </div>

      {/* Active filter chips */}
      {activeFilters.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          {activeFilters.map(({ k, v }) => (
            <span key={k} style={{
              fontSize: 12, background: '#dbeafe', color: '#2563eb',
              padding: '4px 10px', borderRadius: 99, fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              {k}: {v}
              <button onClick={() => updateFilter(k, '')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2563eb', fontWeight: 700, padding: 0, lineHeight: 1 }}>✕</button>
            </span>
          ))}
          <button onClick={clearFilters} style={{ fontSize: 12, color: '#64748b', background: 'none', border: 'none', cursor: 'pointer' }}>Clear all</button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 24 }}>
        {/* Sidebar filters (desktop) */}
        <aside className="hide-mobile" style={{ width: 200, flexShrink: 0 }}>
          <div className="card" style={{ padding: 18, position: 'sticky', top: 80 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 14, color: '#374151' }}>Filters</h3>

            <div style={{ marginBottom: 16 }}>
              <label className="form-label">Category</label>
              <select
                value={filters.category}
                onChange={e => updateFilter('category', e.target.value)}
                className="form-input"
                style={{ fontSize: 12 }}
              >
                <option value="">All categories</option>
                {categories.map(c => <option key={c._id} value={c.slug}>{c.icon} {c.name}</option>)}
              </select>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label className="form-label">Min price (₹/day)</label>
              <input type="number" className="form-input" style={{ fontSize: 12 }}
                placeholder="0" value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)} min="0" />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label className="form-label">Max price (₹/day)</label>
              <input type="number" className="form-input" style={{ fontSize: 12 }}
                placeholder="Any" value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} min="0" />
            </div>

            {activeFilters.length > 0 && (
              <button onClick={clearFilters} className="btn btn-ghost btn-sm" style={{ width: '100%' }}>Clear filters</button>
            )}
          </div>
        </aside>

        {/* Results */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Results header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 13, color: '#64748b' }}>
              {loading ? 'Loading...' : `${total} tool${total !== 1 ? 's' : ''} found`}
            </span>
            <select
              value={filters.sort}
              onChange={e => updateFilter('sort', e.target.value)}
              className="form-input"
              style={{ width: 'auto', fontSize: 12, padding: '6px 10px' }}
            >
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {loading ? (
            <LoadingSpinner center />
          ) : tools.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No tools found"
              description="Try adjusting your search or filters."
              action={<button onClick={clearFilters} className="btn btn-secondary btn-sm">Clear filters</button>}
            />
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: 20,
            }}>
              {tools.map(tool => (
                <ToolCard
                  key={tool._id}
                  tool={tool}
                  onWishlistToggle={handleWishlist}
                  isWishlisted={wishlistIds.has(tool._id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {filterDrawerOpen && (
        <div className="modal-overlay" onClick={() => setFilterDrawerOpen(false)}>
          <div
            className="card animate-fadein"
            onClick={e => e.stopPropagation()}
            style={{ position: 'fixed', bottom: 0, left: 0, right: 0, borderRadius: '16px 16px 0 0', padding: 24, maxHeight: '80vh', overflowY: 'auto' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Filters</h3>
              <button onClick={() => setFilterDrawerOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22 }}>✕</button>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label className="form-label">Category</label>
              <select value={filters.category} onChange={e => updateFilter('category', e.target.value)} className="form-input">
                <option value="">All categories</option>
                {categories.map(c => <option key={c._id} value={c.slug}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="form-label">Min price</label>
                <input type="number" className="form-input" value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)} placeholder="₹0" />
              </div>
              <div>
                <label className="form-label">Max price</label>
                <input type="number" className="form-input" value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} placeholder="Any" />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button onClick={clearFilters} className="btn btn-secondary" style={{ flex: 1 }}>Reset</button>
              <button onClick={() => setFilterDrawerOpen(false)} className="btn btn-primary" style={{ flex: 2 }}>
                Show {total} results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrowseToolsPage;
