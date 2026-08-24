import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/otherServices';
import { uploadService } from '../../services/otherServices';
import { Input, Textarea, Button, Avatar, Modal } from '../../components/common';
import toast from 'react-hot-toast';

const SIDEBAR_TABS = ['Profile', 'Security', 'Notifications'];

const ProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('Profile');
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address?.full || '',
    bio: user?.bio || '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [ownerToggling, setOwnerToggling] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  const handleChange = (e) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(p => ({ ...p, [e.target.name]: '' }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setErrors({ name: 'Name is required' }); return; }
    setSaving(true);
    try {
      await userService.updateProfile(user._id, { name: form.name, phone: form.phone, bio: form.bio, address: { full: form.address } });
      await refreshUser();
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Please upload a JPEG, PNG or WebP image'); return;
    }
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('folder', 'avatars');
      const { url } = await uploadService.uploadImage(fd);
      await userService.updateProfile(user._id, { avatarUrl: url });
      await refreshUser();
      toast.success('Avatar updated!');
    } catch { toast.error('Upload failed'); }
    finally { setUploadingAvatar(false); }
  };

  const handleOwnerToggle = async () => {
    setOwnerToggling(true);
    try {
      await userService.toggleOwnerMode(user._id, !user.isOwnerModeEnabled);
      await refreshUser();
      toast.success(user.isOwnerModeEnabled ? 'Owner mode disabled' : 'Owner mode enabled! You can now list tools.');
    } catch { toast.error('Failed to update owner mode'); }
    finally { setOwnerToggling(false); }
  };

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 24 }}>Account Settings</h1>

      <div style={{ display: 'flex', gap: 28 }}>
        {/* Sidebar */}
        <aside style={{ width: 180, flexShrink: 0 }}>
          {SIDEBAR_TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              display: 'block', width: '100%', textAlign: 'left',
              padding: '9px 12px', borderRadius: 8, border: 'none',
              cursor: 'pointer', fontSize: 13.5, fontWeight: activeTab === tab ? 600 : 400,
              color: activeTab === tab ? '#2563eb' : '#374151',
              background: activeTab === tab ? '#dbeafe' : 'transparent',
              marginBottom: 2,
            }}>{tab}</button>
          ))}
        </aside>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {activeTab === 'Profile' && (
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Profile Information</h2>

              {/* Avatar */}
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 24 }}>
                <Avatar src={user?.avatarUrl} name={user?.name} size={72} />
                <div>
                  <label htmlFor="avatar-upload" className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                    {uploadingAvatar ? '⏳ Uploading...' : '📷 Change photo'}
                  </label>
                  <input id="avatar-upload" type="file" accept="image/*" onChange={handleAvatarUpload} style={{ display: 'none' }} />
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>JPEG, PNG or WebP, max 5MB</div>
                </div>
              </div>

              <form onSubmit={handleSave} noValidate>
                <Input label="Full name" name="name" value={form.name} onChange={handleChange} error={errors.name} required />
                <Input label="Email" name="email" value={user?.email || ''} readOnly disabled />
                <Input label="Phone" name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" />
                <Input label="Address" name="address" value={form.address} onChange={handleChange} placeholder="123, Main St, Bengaluru" />
                <Textarea label="Bio" name="bio" value={form.bio} onChange={handleChange} rows={3} placeholder="Tell the community a bit about yourself..." />

                {/* Owner mode toggle */}
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '16px 0', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9',
                  marginBottom: 20,
                }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>Owner mode</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      {user?.isOwnerModeEnabled ? 'You can list tools for rent' : 'Enable to list your tools for rent'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleOwnerToggle}
                    disabled={ownerToggling}
                    className={`toggle ${user?.isOwnerModeEnabled ? 'on' : ''}`}
                    aria-label="Toggle owner mode"
                  />
                </div>

                <Button type="submit" variant="primary" loading={saving}>Save changes</Button>
              </form>

              {/* Danger zone */}
              <div className="danger-zone" style={{ marginTop: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: '#dc2626' }}>Delete account</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>This action is permanent and cannot be undone</div>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteModal(true)}>Delete</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Security' && (
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Security</h2>
              <p style={{ color: '#64748b', fontSize: 13.5 }}>
                Your account uses Firebase Authentication. To change your password, use the{' '}
                <a href="/forgot-password" style={{ color: '#2563eb' }}>forgot password</a> flow.
              </p>
            </div>
          )}

          {activeTab === 'Notifications' && (
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Notification preferences</h2>
              <p style={{ color: '#64748b', fontSize: 13.5 }}>All platform notifications are currently enabled.</p>
            </div>
          )}
        </div>
      </div>

      {/* Delete account modal */}
      <Modal isOpen={deleteModal} onClose={() => { setDeleteModal(false); setDeleteConfirm(''); }} title="Delete account">
        <p style={{ fontSize: 13.5, color: '#374151', marginBottom: 16 }}>
          This will permanently delete your account, all bookings and listings. Type <strong>DELETE</strong> to confirm.
        </p>
        <input className="form-input" placeholder="Type DELETE" value={deleteConfirm} onChange={e => setDeleteConfirm(e.target.value)} style={{ marginBottom: 16 }} />
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => setDeleteModal(false)} style={{ flex: 1 }}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteConfirm !== 'DELETE'} style={{ flex: 1 }}
            onClick={async () => {
              try { await userService.deleteAccount(user._id); window.location.href = '/'; }
              catch { toast.error('Failed to delete account'); }
            }}>Delete account</button>
        </div>
      </Modal>
    </div>
  );
};

export default ProfilePage;
