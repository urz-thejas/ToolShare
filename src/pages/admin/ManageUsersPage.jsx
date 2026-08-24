import { useState, useEffect } from 'react';
import { adminService } from '../../services/otherServices';
import { AdminSidebar } from '../../components/layout/Sidebar';
import { LoadingSpinner, EmptyState, Modal, Avatar } from '../../components/common';
import { formatDate } from '../../utils/formatDate';
import toast from 'react-hot-toast';

const ManageUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [actionModal, setActionModal] = useState(null);

  const loadUsers = () => {
    setLoading(true);
    adminService.getUsers({ q: search, role: roleFilter })
      .then(d => setUsers(d.users || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadUsers(); }, [roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadUsers();
  };

  const handleToggleStatus = async (user, newStatus) => {
    try {
      await adminService.updateUserStatus(user._id, newStatus);
      setUsers(prev => prev.map(u => u._id === user._id ? { ...u, status: newStatus } : u));
      toast.success(`User ${newStatus === 'banned' ? 'banned' : 'activated'}`);
      setActionModal(null);
    } catch {
      toast.error('Failed to update user status');
    }
  };

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Manage Users</h1>
      <div style={{ display: 'flex', gap: 28 }}>
        <AdminSidebar />
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Filters */}
          <div className="card" style={{ padding: 16, marginBottom: 20 }}>
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Search name, email, phone..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ flex: 1, minWidth: 200 }}
              />
              <select
                className="form-input"
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
                style={{ width: 140 }}
              >
                <option value="">All Roles</option>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
              <button type="submit" className="btn btn-primary btn-sm">Filter</button>
            </form>
          </div>

          {loading ? (
            <LoadingSpinner center />
          ) : users.length === 0 ? (
            <EmptyState icon="👥" title="No users found" description="Try clearing filters or search terms." />
          ) : (
            <div className="card" style={{ overflow: 'hidden' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Owner Mode</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          <Avatar src={u.avatarUrl} name={u.name} size={32} />
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{u.name}</div>
                            <div style={{ fontSize: 11, color: '#64748b' }}>{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={u.role === 'admin' ? 'badge-danger' : 'badge-neutral'} style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <span className={u.isOwnerModeEnabled ? 'badge-primary' : 'badge-neutral'} style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>
                          {u.isOwnerModeEnabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: '#64748b' }}>{formatDate(u.createdAt)}</td>
                      <td>
                        <span className={u.status === 'banned' ? 'badge-danger' : 'badge-success'} style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>
                          {u.status || 'active'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {u.status === 'banned' ? (
                            <button className="btn btn-ghost btn-sm" onClick={() => handleToggleStatus(u, 'active')}>
                              Unban
                            </button>
                          ) : (
                            <button className="btn btn-danger btn-sm" onClick={() => setActionModal(u)}>
                              Ban
                            </button>
                          )}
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

      <Modal isOpen={!!actionModal} onClose={() => setActionModal(null)} title="Ban User">
        <p style={{ fontSize: 13.5, color: '#374151', marginBottom: 20 }}>
          Are you sure you want to ban user <strong>{actionModal?.name}</strong> ({actionModal?.email})? They will be unable to log in or post listings.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => setActionModal(null)} style={{ flex: 1 }}>Cancel</button>
          <button className="btn btn-danger" onClick={() => handleToggleStatus(actionModal, 'banned')} style={{ flex: 1 }}>Ban User</button>
        </div>
      </Modal>
    </div>
  );
};

export default ManageUsersPage;
