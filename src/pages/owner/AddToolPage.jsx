import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toolService } from '../../services/toolService';
import { uploadService } from '../../services/otherServices';
import { OwnerSidebar } from '../../components/layout/Sidebar';
import toast from 'react-hot-toast';

const STEPS = ['Basic info', 'Photos', 'Pricing & availability', 'Location & pickup'];

const AddToolPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', categoryId: '', description: '',
    images: [],
    pricePerDay: '', depositAmount: '', minRentalDays: 1, maxRentalDays: '',
    location: { city: '', address: '' }, pickupInstructions: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    toolService.getCategories().then(d => setCategories(d.categories || [])).catch(() => {});
  }, []);

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const uploads = await Promise.all(files.map(file => {
        const fd = new FormData(); fd.append('image', file); fd.append('folder', 'tools');
        return uploadService.uploadImage(fd).then(r => r.url);
      }));
      setForm(p => ({ ...p, images: [...p.images, ...uploads] }));
      toast.success(uploads.length + ' image(s) uploaded');
    } catch { toast.error('Image upload failed'); }
    finally { setUploading(false); }
  };

  const removeImage = (i) => setForm(p => ({ ...p, images: p.images.filter((_, idx) => idx !== i) }));

  const validateStep = () => {
    const e = {};
    if (step === 0) {
      if (!form.name.trim()) e.name = 'Tool name required';
      if (!form.categoryId) e.categoryId = 'Select a category';
      if (form.description.trim().length < 20) e.description = 'Description must be at least 20 characters';
    }
    if (step === 1 && form.images.length === 0) e.images = 'Upload at least one photo';
    if (step === 2) {
      if (!form.pricePerDay || isNaN(form.pricePerDay) || Number(form.pricePerDay) <= 0) e.pricePerDay = 'Enter a valid price';
    }
    if (step === 3) {
      if (!form.location.city.trim()) e.city = 'City is required';
    }
    return e;
  };

  const handleNext = () => {
    const e = validateStep();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setErrors({});
    setStep(s => s + 1);
  };

  const handlePublish = async () => {
    const e = validateStep();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        pricePerDay: Number(form.pricePerDay),
        depositAmount: Number(form.depositAmount) || 0,
        minRentalDays: Number(form.minRentalDays) || 1,
        maxRentalDays: form.maxRentalDays ? Number(form.maxRentalDays) : undefined,
        status: 'active',
      };
      await toolService.createTool(payload);
      toast.success('Tool listed successfully!');
      navigate('/owner/tools');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to publish'); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '28px 24px' }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Add New Tool</h1>
      <div style={{ display: 'flex', gap: 28 }}>
        <OwnerSidebar />
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Stepper */}
          <div className="stepper" style={{ marginBottom: 28 }}>
            {STEPS.map((s, i) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
                <div className={`stepper-step ${i < step ? 'done' : i === step ? 'active' : ''}`}>
                  <div className="stepper-dot">{i < step ? '✓' : i + 1}</div>
                  <div style={{ fontSize: 10, color: i === step ? '#2563eb' : '#94a3b8', textAlign: 'center', marginTop: 3, maxWidth: 64 }}>{s}</div>
                </div>
                {i < STEPS.length - 1 && <div className="stepper-line" />}
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20 }}>
            {/* Form card */}
            <div className="card" style={{ padding: 24 }}>
              {/* Step 0: Basic info */}
              {step === 0 && (
                <>
                  <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18 }}>Basic Information</h2>
                  <div style={{ marginBottom: 14 }}>
                    <label className="form-label">Tool name *</label>
                    <input className={`form-input${errors.name ? ' error' : ''}`} value={form.name} placeholder="e.g. Bosch Power Drill"
                      onChange={e => { set('name', e.target.value); setErrors(p => ({ ...p, name: '' })); }} />
                    {errors.name && <p className="form-error">{errors.name}</p>}
                  </div>
                  <div style={{ marginBottom: 14 }}>
                    <label className="form-label">Category *</label>
                    <select className={`form-input${errors.categoryId ? ' error' : ''}`} value={form.categoryId}
                      onChange={e => { set('categoryId', e.target.value); setErrors(p => ({ ...p, categoryId: '' })); }}>
                      <option value="">Select category</option>
                      {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
                    </select>
                    {errors.categoryId && <p className="form-error">{errors.categoryId}</p>}
                  </div>
                  <div>
                    <label className="form-label">Description *</label>
                    <textarea className={`form-input${errors.description ? ' error' : ''}`} rows={5} value={form.description}
                      placeholder="Describe the tool, its condition, included accessories..."
                      onChange={e => { set('description', e.target.value); setErrors(p => ({ ...p, description: '' })); }} />
                    {errors.description && <p className="form-error">{errors.description}</p>}
                  </div>
                </>
              )}

              {/* Step 1: Photos */}
              {step === 1 && (
                <>
                  <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18 }}>Photos</h2>
                  <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '2px dashed #cbd5e1', borderRadius: 10, padding: '32px 20px', cursor: 'pointer', marginBottom: 16, background: '#f8fafc' }}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>📸</div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Click to upload photos</div>
                    <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>JPEG, PNG or WebP — max 5MB each</div>
                    <input type="file" accept="image/*" multiple onChange={handleImageUpload} style={{ display: 'none' }} />
                  </label>
                  {uploading && <p style={{ textAlign: 'center', color: '#64748b', fontSize: 13 }}>⏳ Uploading to Cloudinary...</p>}
                  {errors.images && <p className="form-error">{errors.images}</p>}
                  {form.images.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                      {form.images.map((url, i) => (
                        <div key={i} style={{ position: 'relative' }}>
                          <img src={url} alt="" style={{ width: 90, height: 68, objectFit: 'cover', borderRadius: 8, border: '1px solid #e2e8f0' }} />
                          <button onClick={() => removeImage(i)} style={{ position: 'absolute', top: -6, right: -6, background: '#dc2626', color: '#fff', border: 'none', borderRadius: '50%', width: 20, height: 20, cursor: 'pointer', fontSize: 11 }}>✕</button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Step 2: Pricing */}
              {step === 2 && (
                <>
                  <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18 }}>Pricing & Availability</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <div>
                      <label className="form-label">Price per day (₹) *</label>
                      <input className={`form-input${errors.pricePerDay ? ' error' : ''}`} type="number" min="1" value={form.pricePerDay} placeholder="500"
                        onChange={e => { set('pricePerDay', e.target.value); setErrors(p => ({ ...p, pricePerDay: '' })); }} />
                      {errors.pricePerDay && <p className="form-error">{errors.pricePerDay}</p>}
                    </div>
                    <div>
                      <label className="form-label">Deposit (₹)</label>
                      <input className="form-input" type="number" min="0" value={form.depositAmount} placeholder="0" onChange={e => set('depositAmount', e.target.value)} />
                    </div>
                    <div>
                      <label className="form-label">Min rental days</label>
                      <input className="form-input" type="number" min="1" value={form.minRentalDays} onChange={e => set('minRentalDays', e.target.value)} />
                    </div>
                    <div>
                      <label className="form-label">Max rental days</label>
                      <input className="form-input" type="number" min="1" value={form.maxRentalDays} placeholder="No limit" onChange={e => set('maxRentalDays', e.target.value)} />
                    </div>
                  </div>
                </>
              )}

              {/* Step 3: Location */}
              {step === 3 && (
                <>
                  <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18 }}>Location & Pickup</h2>
                  <div style={{ marginBottom: 14 }}>
                    <label className="form-label">City *</label>
                    <input className={`form-input${errors.city ? ' error' : ''}`} value={form.location.city} placeholder="Bengaluru"
                      onChange={e => { setForm(p => ({ ...p, location: { ...p.location, city: e.target.value } })); setErrors(p => ({ ...p, city: '' })); }} />
                    {errors.city && <p className="form-error">{errors.city}</p>}
                  </div>
                  <div style={{ marginBottom: 14 }}>
                    <label className="form-label">Area / address</label>
                    <input className="form-input" value={form.location.address} placeholder="Koramangala, 4th Block"
                      onChange={e => setForm(p => ({ ...p, location: { ...p.location, address: e.target.value } }))} />
                  </div>
                  <div>
                    <label className="form-label">Pickup instructions</label>
                    <textarea className="form-input" rows={3} value={form.pickupInstructions} placeholder="e.g. Call before coming, available on weekends..."
                      onChange={e => set('pickupInstructions', e.target.value)} />
                  </div>
                </>
              )}

              {/* Navigation */}
              <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
                {step > 0 && <button className="btn btn-secondary" onClick={() => setStep(s => s - 1)}>← Back</button>}
                <div style={{ flex: 1 }} />
                {step < STEPS.length - 1
                  ? <button className="btn btn-primary" onClick={handleNext}>Continue →</button>
                  : <button className="btn btn-primary" onClick={handlePublish} disabled={saving}>
                      {saving ? '⏳ Publishing...' : '🚀 Publish listing'}
                    </button>
                }
              </div>
            </div>

            {/* Live preview */}
            <div className="card" style={{ padding: 16, alignSelf: 'flex-start', position: 'sticky', top: 80 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>Live preview</div>
              <div style={{ borderRadius: 8, overflow: 'hidden', marginBottom: 10 }}>
                {form.images[0]
                  ? <img src={form.images[0]} alt="" style={{ width: '100%', height: 120, objectFit: 'cover' }} />
                  : <div className="img-placeholder" style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>🔧</div>}
              </div>
              {form.categoryId && categories.find(c => c._id === form.categoryId) && (
                <span style={{ fontSize: 10.5, background: '#dbeafe', color: '#2563eb', padding: '2px 8px', borderRadius: 99, fontWeight: 600 }}>
                  {categories.find(c => c._id === form.categoryId)?.icon} {categories.find(c => c._id === form.categoryId)?.name}
                </span>
              )}
              <div style={{ fontWeight: 700, fontSize: 14, margin: '8px 0 4px' }}>{form.name || 'Tool name'}</div>
              {form.pricePerDay && <div style={{ fontWeight: 700, color: '#0f172a' }}>₹{form.pricePerDay}/day</div>}
              {form.location.city && <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>📍 {form.location.city}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddToolPage;
