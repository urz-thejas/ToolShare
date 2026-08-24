import { useState, useEffect } from 'react';
import { adminService } from '../../services/otherServices';
import { AdminSidebar } from '../../components/layout/Sidebar';
import { LoadingSpinner, EmptyState, Modal } from '../../components/common';
import { formatPricePerDay } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';

const ManageListingsPage = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedTool, setSelectedTool] = useState(null);

  const loadListings = () => {
    setLoading(true);
    adminService.getListings({ q: search, status: statusFilter })
      .then(d => setListings(d.tools || []))
      .catch(() => toast.error('Failed to load listings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadListings(); }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadListings();
  };

  const handleUpdateStatus = async (toolId, newStatus) => {
    try {
      await adminService.updateListing(toolId, { status: newStatus });
      setListings(prev => prev.map(t => t._id === toolId ? { ...t, status: newStatus } : t));
      toast.success(`Listing status updated to ${newStatus}`);
      setSelectedTool(null);
    } catch {
      toast.error('Failed to update listing');
    }
  };

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Manage Listings</h1>
      <div style={{ display: 'flex', gap: 28 }}>
        <AdminSidebar />
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Filter bar */}
          <div className="card" style={{ padding: 16, marginBottom: 20 }}>
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Search listing title, owner..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ flex: 1, minWidth: 200 }}
              />
              <select
                className="form-input"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                style={{ width: 140 }}
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="deleted">Deleted</option>
              </select>
              <button type="submit" className="btn btn-primary btn-sm">Search</button>
            </form>
          </div>

          {loading ? (
            <LoadingSpinner center />
          ) : listings.length === 0 ? (
            <EmptyState icon="🔧" title="No listings found" description="No tool listings match your filter criteria." />
          ) : (
            <div className="card" style={{ overflow: 'hidden' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Listing</th>
                    <th>Owner</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {listings.map(tool => (
                    <tr key={tool._id}>
                      <td>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          <div style={{ width: 44, height: 36, borderRadius: 6, overflow: 'hidden', background: '#f1f5f9', flexShrink: 0 }}>
                            {tool.images?.[0] ? (
                              <img src={tool.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: 16 }}>🔧</div>
                            )}
                          </div>
                          <span style={{ fontWeight: 600, fontSize: 13 }}>{tool.name}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: 12, color: '#374151' }}>{tool.ownerId?.name || '—'}</td>
                      <td style={{ fontSize: 12, color: '#64748b' }}>{tool.category?.name || '—'}</td>
                      <td style={{ fontWeight: 600, fontSize: 13 }}>{formatPricePerDay(tool.pricePerDay)}</td>
                      <td>
                        <span className={tool.status === 'active' ? 'badge-success' : tool.status === 'paused' ? 'badge-warning' : 'badge-danger'} style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>
                          {tool.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => setSelectedTool(tool)}>Manage</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={!!selectedTool} onClose={() => setSelectedTool(null)} title="Manage Listing Status">
        {selectedTool && (
          <div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{selectedTool.name}</div>
              <span className={selectedTool.status === 'active' ? 'badge-success' : 'badge-danger'}>{selectedTool.status}</span>
            </div>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>
              Change status for listing posted by {selectedTool.ownerId?.name}:
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(selectedTool._id, 'active')}>Activate</button>
              <button className="btn btn-secondary btn-sm" onClick={() => handleUpdateStatus(selectedTool._id, 'paused')}>Pause</button>
              <button className="btn btn-danger btn-sm" onClick={() => handleUpdateStatus(selectedTool._id, 'deleted')}>Delete (Remove)</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageListingsPage;
