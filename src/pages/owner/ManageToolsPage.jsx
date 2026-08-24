import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toolService } from '../../services/toolService';
import { OwnerSidebar } from '../../components/layout/Sidebar';
import { LoadingSpinner, EmptyState, Modal } from '../../components/common';
import { formatPricePerDay } from '../../utils/formatCurrency';
import { TOOL_STATUS_LABELS } from '../../utils/constants';
import toast from 'react-hot-toast';

const ManageToolsPage = () => {
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(null);

  const load = () => {
    setLoading(true);
    toolService.getMyTools()
      .then(d => setTools(d.tools || []))
      .catch(() => toast.error('Failed to load tools'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleToggleStatus = async (tool) => {
    const newStatus = tool.status === 'active' ? 'paused' : 'active';
    try {
      await toolService.updateToolStatus(tool._id, newStatus);
      setTools(prev => prev.map(t => t._id === tool._id ? { ...t, status: newStatus } : t));
      toast.success(`Listing ${newStatus === 'active' ? 'reactivated' : 'paused'}`);
    } catch { toast.error('Failed to update status'); }
  };

  const handleDelete = async () => {
    try {
      await toolService.deleteTool(deleteModal._id);
      setTools(prev => prev.filter(t => t._id !== deleteModal._id));
      toast.success('Listing deleted');
      setDeleteModal(null);
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>Manage Listings</h1>
        <Link to="/tools/new" className="btn btn-primary btn-sm">+ Add tool</Link>
      </div>
      <div style={{ display: 'flex', gap: 28 }}>
        <OwnerSidebar />
        <div style={{ flex: 1, minWidth: 0 }}>
          {loading ? <LoadingSpinner center /> : tools.length === 0 ? (
            <EmptyState icon="🔧" title="No tools listed yet"
              description="Start earning by listing your first tool."
              action={<Link to="/tools/new" className="btn btn-primary btn-sm">Add your first tool</Link>} />
          ) : (
            <div className="card" style={{ overflow: 'hidden' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tool</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Rating</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tools.map(t => {
                    const s = TOOL_STATUS_LABELS[t.status] || TOOL_STATUS_LABELS.active;
                    return (
                      <tr key={t._id}>
                        <td>
                          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                            <div style={{ width: 48, height: 36, borderRadius: 6, overflow: 'hidden', background: '#f1f5f9', flexShrink: 0 }}>
                              {t.images?.[0] ? <img src={t.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: 18 }}>🔧</div>}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</div>
                              <div style={{ fontSize: 11, color: '#64748b' }}>{t.category?.name}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ fontWeight: 600 }}>{formatPricePerDay(t.pricePerDay)}</td>
                        <td>
                          <span className={s.cls} style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>{s.label}</span>
                        </td>
                        <td style={{ color: '#374151' }}>★ {t.avgRating?.toFixed(1) || '—'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <Link to={`/tools/${t._id}/edit`} className="btn btn-ghost btn-sm">Edit</Link>
                            <button className="btn btn-ghost btn-sm" onClick={() => handleToggleStatus(t)}>
                              {t.status === 'active' ? 'Pause' : 'Activate'}
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={() => setDeleteModal(t)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete listing">
        <p style={{ fontSize: 13.5, color: '#374151', marginBottom: 20 }}>
          Are you sure you want to delete <strong>{deleteModal?.name}</strong>? This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => setDeleteModal(null)} style={{ flex: 1 }}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDelete} style={{ flex: 1 }}>Delete</button>
        </div>
      </Modal>
    </div>
  );
};

export default ManageToolsPage;
