import { useState, useEffect } from 'react';
import { adminService } from '../../services/otherServices';
import { AdminSidebar } from '../../components/layout/Sidebar';
import { LoadingSpinner, EmptyState, Modal } from '../../components/common';
import { formatDate } from '../../utils/formatDate';
import toast from 'react-hot-toast';

const ReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('open');
  const [selectedReport, setSelectedReport] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState('');

  const loadReports = () => {
    setLoading(true);
    adminService.getReports({ status: statusFilter })
      .then(d => setReports(d.reports || []))
      .catch(() => toast.error('Failed to load reports'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadReports(); }, [statusFilter]);

  const handleResolve = async (action) => {
    if (!selectedReport) return;
    try {
      await adminService.resolveReport(selectedReport._id, {
        status: action,
        resolutionNotes,
      });
      toast.success(`Report marked as ${action}`);
      setSelectedReport(null);
      setResolutionNotes('');
      loadReports();
    } catch {
      toast.error('Failed to update report');
    }
  };

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Dispute & Incident Reports</h1>
      <div style={{ display: 'flex', gap: 28 }}>
        <AdminSidebar />
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Tabs */}
          <div className="tab-bar" style={{ marginBottom: 20 }}>
            {['open', 'resolved', 'dismissed', ''].map(s => (
              <button
                key={s}
                className={`tab-item ${statusFilter === s ? 'active' : ''}`}
                onClick={() => setStatusFilter(s)}
              >
                {s === '' ? 'All Reports' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSpinner center />
          ) : reports.length === 0 ? (
            <EmptyState icon="🚨" title="No reports found" description="There are no reports matching this filter." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {reports.map(r => (
                <div key={r._id} className="card" style={{ padding: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <span className={r.status === 'open' ? 'badge-danger' : r.status === 'resolved' ? 'badge-success' : 'badge-neutral'} style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>
                        {r.status.toUpperCase()}
                      </span>
                      <span style={{ fontSize: 12, color: '#64748b', marginLeft: 8 }}>
                        Type: <strong>{r.type}</strong> · Filed on {formatDate(r.createdAt)}
                      </span>
                    </div>
                    {r.status === 'open' && (
                      <button className="btn btn-primary btn-sm" onClick={() => setSelectedReport(r)}>Review & Action</button>
                    )}
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0f172a', marginBottom: 4 }}>
                    Reporter: {r.reporterId?.name || 'User'} ({r.reporterId?.email})
                  </div>
                  <p style={{ fontSize: 13, color: '#374151', margin: '0 0 10px', background: '#f8fafc', padding: 10, borderRadius: 6 }}>
                    "{r.reason}"
                  </p>
                  {r.resolutionNotes && (
                    <div style={{ fontSize: 12, color: '#059669', fontStyle: 'italic' }}>
                      Resolution Notes: {r.resolutionNotes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Resolution modal */}
      <Modal isOpen={!!selectedReport} onClose={() => setSelectedReport(null)} title="Resolve Incident Report">
        {selectedReport && (
          <div>
            <div style={{ fontSize: 13, color: '#374151', marginBottom: 12 }}>
              Reported by <strong>{selectedReport.reporterId?.name}</strong>:
            </div>
            <div style={{ background: '#f8fafc', padding: 10, borderRadius: 6, fontSize: 13, marginBottom: 16 }}>
              {selectedReport.reason}
            </div>
            <textarea
              className="form-input"
              rows={3}
              placeholder="Enter resolution details or notes..."
              value={resolutionNotes}
              onChange={e => setResolutionNotes(e.target.value)}
              style={{ marginBottom: 16 }}
            />
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => handleResolve('dismissed')} style={{ flex: 1 }}>Dismiss</button>
              <button className="btn btn-primary btn-sm" onClick={() => handleResolve('resolved')} style={{ flex: 1 }}>Mark Resolved</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ReportsPage;
