import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toolService } from '../../services/toolService';
import { uploadService } from '../../services/otherServices';
import { OwnerSidebar } from '../../components/layout/Sidebar';
import { LoadingSpinner } from '../../components/common';
import toast from 'react-hot-toast';

const EditToolPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(null);

  useEffect(() => {
    Promise.all([toolService.getTool(id), toolService.getCategories()])
      .then(([td, cd]) => {
        const t = td.tool;
        setForm({
          name: t.name, categoryId: t.categoryId?._id || t.categoryId || '', description: t.description,
          images: t.images || [], pricePerDay: t.pricePerDay, depositAmount: t.depositAmount || 0,
          minRentalDays: t.minRentalDays || 1, maxRentalDays: t.maxRentalDays || '',
          location: t.location || { city: '', address: '' }, pickupInstructions: t.pickupInstructions || '',
          status: t.status || 'active',
        });
        setCategories(cd.categories || []);
      }).catch(() => toast.error('Failed to load tool'))
      .finally(() => setLoading(false));
  }, [id]);

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    setUploading(true);
    try {
      const uploads = await Promise.all(files.map(f => { const fd = new FormData(); fd.append('image', f); fd.append('folder', 'tools'); return uploadService.uploadImage(fd).then(r => r.url); }));
      setForm(p => ({ ...p, images: [...p.images, ...uploads] }));
      toast.success('Images uploaded');
    } catch { toast.error('Upload failed'); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Tool name required'); return; }
    if (!form.pricePerDay || Number(form.pricePerDay) <= 0) { toast.error('Valid price required'); return; }
    setSaving(true);
    try {
      await toolService.updateTool(id, { ...form, pricePerDay: Number(form.pricePerDay), depositAmount: Number(form.depositAmount) || 0 });
      toast.success('Tool updated!');
      navigate('/owner/tools');
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  if (loading || !form) return <LoadingSpinner center />;

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Edit Tool</h1>
      <div style={{ display: 'flex', gap: 28 }}>
        <OwnerSidebar />
        <div style={{ flex: 1 }}>
          <div className="card" style={{ padding: 28 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
              <div>
                <label className="form-label">Tool name *</label>
                <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Category</label>
                <select className="form-input" value={form.categoryId} onChange={e => set('categoryId', e.target.value)}>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Price per day (₹)</label>
                <input className="form-input" type="number" value={form.pricePerDay} onChange={e => set('pricePerDay', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Deposit (₹)</label>
                <input className="form-input" type="number" value={form.depositAmount} onChange={e => set('depositAmount', e.target.value)} />
              </div>
              <div>
                <label className="form-label">City</label>
                <input className="form-input" value={form.location.city} onChange={e => setForm(p => ({ ...p, location: { ...p.location, city: e.target.value } }))} />
              </div>
              <div>
                <label className="form-label">Status</label>
                <select className="form-input" value={form.status} onChange={e => set('status', e.target.value)}>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                </select>
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              <label className="form-label">Description</label>
              <textarea className="form-input" rows={4} value={form.description} onChange={e => set('description', e.target.value)} />
            </div>
            <div style={{ marginBottom: 14 }}>
              <label className="form-label">Photos</label>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
                {form.images.map((url, i) => (
                  <div key={i} style={{ position: 'relative' }}>
                    <img src={url} alt="" style={{ width: 90, height: 68, objectFit: 'cover', borderRadius: 8, border: '1px solid #e2e8f0' }} />
                    <button onClick={() => setForm(p => ({ ...p, images: p.images.filter((_, idx) => idx !== i) }))}
                      style={{ position: 'absolute', top: -6, right: -6, background: '#dc2626', color: '#fff', border: 'none', borderRadius: '50%', width: 20, height: 20, cursor: 'pointer', fontSize: 11 }}>✕</button>
                  </div>
                ))}
                <label style={{ width: 90, height: 68, border: '2px dashed #cbd5e1', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 24 }}>
                  +<input type="file" accept="image/*" multiple onChange={handleImageUpload} style={{ display: 'none' }} />
                </label>
              </div>
              {uploading && <p style={{ fontSize: 12, color: '#64748b' }}>⏳ Uploading...</p>}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-ghost" onClick={() => navigate('/owner/tools')}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? '⏳ Saving...' : 'Save changes'}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditToolPage;
