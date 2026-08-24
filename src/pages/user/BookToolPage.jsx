import { useState, useEffect } from 'react';
import { Link, useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { toolService } from '../../services/toolService';
import { bookingService } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner, ErrorState } from '../../components/common';
import { formatCurrency, formatPricePerDay } from '../../utils/formatCurrency';
import { getDaysBetween, today, formatDateRange, toInputDate } from '../../utils/formatDate';
import { SERVICE_FEE_PERCENT } from '../../utils/constants';
import toast from 'react-hot-toast';

const STEPS = ['Select dates', 'Fulfillment details', 'Confirm & book'];

const BookToolPage = () => {
  const { toolId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [tool, setTool] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(0);

  // Maximum booking date: 365 days from today
  const maxDateObj = new Date();
  maxDateObj.setDate(maxDateObj.getDate() + 365);
  const maxDate = toInputDate(maxDateObj);

  const [form, setForm] = useState({
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || '',
    pickupMethod: 'pickup',
    deliveryAddress: {
      addressLine: user?.address || '',
      city: user?.city || '',
      state: '',
      postalCode: '',
      instructions: '',
    },
    notes: '',
    agreedToTerms: false,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setLoading(true);
    toolService.getTool(toolId)
      .then(d => setTool(d.tool))
      .catch((err) => {
        toast.error('Could not load tool');
        setError(err.response?.data?.message || 'Unable to load tool');
      })
      .finally(() => setLoading(false));
  }, [toolId]);

  const days = getDaysBetween(form.startDate, form.endDate);
  const rentalCost = days * (tool?.pricePerDay || 0);
  const serviceFee = Math.round(rentalCost * SERVICE_FEE_PERCENT);
  const total = rentalCost + serviceFee;

  const handleDeliveryChange = (field, value) => {
    setForm(p => ({
      ...p,
      deliveryAddress: {
        ...p.deliveryAddress,
        [field]: value,
      },
    }));
    if (errors[field]) {
      setErrors(p => ({ ...p, [field]: '' }));
    }
  };

  const validateStep = () => {
    const e = {};
    if (step === 0) {
      if (!form.startDate) e.startDate = 'Select a start date';
      if (!form.endDate) e.endDate = 'Select an end date';
      if (form.startDate && form.startDate < today()) e.startDate = 'Start date cannot be in the past';
      if (form.startDate && form.startDate > maxDate) e.startDate = 'Booking date cannot be more than 365 days in advance';
      if (form.endDate && form.endDate > maxDate) e.endDate = 'Booking date cannot be more than 365 days in advance';
      if (form.startDate && form.endDate && form.endDate < form.startDate) e.endDate = 'End date must be after start date';
      if (form.startDate && form.endDate && form.endDate <= form.startDate) e.endDate = 'End date must be after start date';
      if (tool?.minRentalDays && days < tool.minRentalDays) e.endDate = `Minimum rental is ${tool.minRentalDays} day(s)`;
      if (tool?.maxRentalDays && days > tool.maxRentalDays) e.endDate = `Maximum rental is ${tool.maxRentalDays} day(s)`;
    }
    if (step === 1) {
      if (form.pickupMethod === 'delivery') {
        if (!form.deliveryAddress.addressLine?.trim()) e.addressLine = 'Street address is required for delivery';
        if (!form.deliveryAddress.city?.trim()) e.city = 'City is required for delivery';
        if (!form.deliveryAddress.postalCode?.trim()) e.postalCode = 'Postal code is required for delivery';
      }
    }
    if (step === 2 && !form.agreedToTerms) e.terms = 'You must agree to the rental terms';
    return e;
  };

  const handleNext = () => {
    const e = validateStep();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setErrors({});
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    const e = validateStep();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setSubmitting(true);
    try {
      const data = await bookingService.createBooking({
        toolId,
        startDate: form.startDate,
        endDate: form.endDate,
        pickupMethod: form.pickupMethod,
        deliveryAddress: form.pickupMethod === 'delivery' ? form.deliveryAddress : undefined,
        notes: form.notes,
      });
      toast.success('Booking request sent!');
      navigate(`/booking-confirmation/${data.booking._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed. Try different dates.');
    } finally { setSubmitting(false); }
  };

  if (loading) return <LoadingSpinner center />;
  if (error || !tool) return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '60px 24px', textAlign: 'center' }}>
      <ErrorState message={error || 'Unable to load this tool.'} />
      <div style={{ marginTop: 20 }}>
        <Link to="/browse" className="btn btn-primary">Back to Browse</Link>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '32px 24px' }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 24 }}>Book a Tool</h1>

      {/* Stepper */}
      <div className="stepper" style={{ marginBottom: 32 }}>
        {STEPS.map((s, i) => (
          <div key={s} style={{ display: 'contents' }}>
            <div className={`stepper-step ${i < step ? 'done' : i === step ? 'active' : ''}`}>
              <div className="stepper-dot">{i < step ? '✓' : i + 1}</div>
              <div className="wf-steplabel" style={{ fontSize: 11, color: i === step ? '#2563eb' : '#64748b', textAlign: 'center', marginTop: 4, maxWidth: 80, fontWeight: i === step ? 700 : 500 }}>{s}</div>
            </div>
            {i < STEPS.length - 1 && <div className="stepper-line" key={`line-${i}`} />}
          </div>
        ))}
      </div>

      {/* Tool summary */}
      {tool && (
        <div className="card" style={{ padding: 16, display: 'flex', gap: 16, alignItems: 'center', marginBottom: 24 }}>
          <div style={{ width: 72, height: 72, borderRadius: 8, overflow: 'hidden', background: '#f1f5f9', flexShrink: 0 }}>
            {tool.images?.[0] ? <img src={tool.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: 32 }}>🔧</div>}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{tool.name}</div>
            <div style={{ fontSize: 13, color: '#64748b' }}>{formatPricePerDay(tool.pricePerDay)}</div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>Location: {tool.location?.city || 'Local'}</div>
          </div>
        </div>
      )}

      {/* Step 0: Dates */}
      {step === 0 && (
        <div className="card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18 }}>Select dates</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
            <div>
              <label className="form-label">Start date *</label>
              <input type="date" className={`form-input${errors.startDate ? ' error' : ''}`}
                value={form.startDate} min={today()} max={maxDate} onChange={e => { setForm(p => ({ ...p, startDate: e.target.value })); setErrors(p => ({ ...p, startDate: '' })); }} />
              {errors.startDate && <p className="form-error">{errors.startDate}</p>}
            </div>
            <div>
              <label className="form-label">End date *</label>
              <input type="date" className={`form-input${errors.endDate ? ' error' : ''}`}
                value={form.endDate} min={form.startDate || today()} max={maxDate} onChange={e => { setForm(p => ({ ...p, endDate: e.target.value })); setErrors(p => ({ ...p, endDate: '' })); }} />
              {errors.endDate && <p className="form-error">{errors.endDate}</p>}
            </div>
          </div>
          {days > 0 && (
            <div style={{ background: '#eff6ff', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#1e40af', fontWeight: 500 }}>
              📅 {days} day rental: {formatDateRange(form.startDate, form.endDate)}
            </div>
          )}
        </div>
      )}

      {/* Step 1: Pickup / Delivery Details */}
      {step === 1 && (
        <div className="card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18 }}>Fulfillment method</h2>
          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            {['pickup', 'delivery'].map(m => (
              <button key={m} type="button" onClick={() => setForm(p => ({ ...p, pickupMethod: m }))}
                style={{
                  flex: 1, padding: '14px', borderRadius: 10, border: `2px solid ${form.pickupMethod === m ? '#2563eb' : '#e2e8f0'}`,
                  background: form.pickupMethod === m ? '#eff6ff' : '#fff', cursor: 'pointer',
                  fontWeight: 700, fontSize: 14, color: form.pickupMethod === m ? '#2563eb' : '#374151',
                  transition: 'all 0.15s',
                }}>
                {m === 'pickup' ? '🏠 Local Pickup' : '🚚 Home Delivery'}
              </button>
            ))}
          </div>

          {/* Delivery Location Section */}
          {form.pickupMethod === 'delivery' ? (
            <div style={{ background: '#f8fafc', padding: 20, borderRadius: 10, border: '1px solid #e2e8f0', marginBottom: 20 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 14 }}>
                Delivery Address Details
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label className="form-label">Street Address / Flat No. *</label>
                  <input
                    type="text"
                    className={`form-input${errors.addressLine ? ' error' : ''}`}
                    placeholder="e.g. Flat 302, Green Acres Apt, M.G. Road"
                    value={form.deliveryAddress.addressLine}
                    onChange={e => handleDeliveryChange('addressLine', e.target.value)}
                  />
                  {errors.addressLine && <p className="form-error">{errors.addressLine}</p>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div>
                    <label className="form-label">City *</label>
                    <input
                      type="text"
                      className={`form-input${errors.city ? ' error' : ''}`}
                      placeholder="e.g. Bengaluru"
                      value={form.deliveryAddress.city}
                      onChange={e => handleDeliveryChange('city', e.target.value)}
                    />
                    {errors.city && <p className="form-error">{errors.city}</p>}
                  </div>
                  <div>
                    <label className="form-label">State</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Karnataka"
                      value={form.deliveryAddress.state}
                      onChange={e => handleDeliveryChange('state', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label">Postal Code *</label>
                    <input
                      type="text"
                      className={`form-input${errors.postalCode ? ' error' : ''}`}
                      placeholder="e.g. 560001"
                      value={form.deliveryAddress.postalCode}
                      onChange={e => handleDeliveryChange('postalCode', e.target.value)}
                    />
                    {errors.postalCode && <p className="form-error">{errors.postalCode}</p>}
                  </div>
                </div>
                <div>
                  <label className="form-label">Delivery Instructions (optional)</label>
                  <textarea
                    className="form-input"
                    rows={2}
                    placeholder="Gate code, landmark, or best call time..."
                    value={form.deliveryAddress.instructions}
                    onChange={e => handleDeliveryChange('instructions', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 20, fontSize: 13, color: '#64748b' }}>
              📍 <strong>Pickup Location:</strong> {tool?.location?.city || 'Local area'} ({tool?.location?.address || 'Owner will share exact address upon booking acceptance'})
            </div>
          )}

          <div>
            <label className="form-label">Notes for owner (optional)</label>
            <textarea className="form-input" rows={3} placeholder="Any special instructions or questions..."
              value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
          </div>
        </div>
      )}

      {/* Step 2: Confirm */}
      {step === 2 && (
        <div className="card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18 }}>Price breakdown</h2>
          {[
            [` ${days} day${days !== 1 ? 's' : ''} × ${formatCurrency(tool?.pricePerDay || 0)}`, formatCurrency(rentalCost)],
            ['Service fee (10%)', formatCurrency(serviceFee)],
            tool?.depositAmount > 0 && ['Deposit (refundable)', formatCurrency(tool.depositAmount)],
          ].filter(Boolean).map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 10, color: '#374151' }}>
              <span>{k}</span><span>{v}</span>
            </div>
          ))}

          {form.pickupMethod === 'delivery' && (
            <div style={{ background: '#eff6ff', padding: '10px 14px', borderRadius: 8, fontSize: 13, color: '#1e40af', marginBottom: 12 }}>
              🚚 <strong>Delivery Address:</strong> {form.deliveryAddress.addressLine}, {form.deliveryAddress.city} {form.deliveryAddress.postalCode}
            </div>
          )}

          <div style={{ borderTop: '2px solid #e2e8f0', paddingTop: 12, display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 16 }}>
            <span>Total due now</span><span>{formatCurrency(total)}</span>
          </div>
          <div style={{ marginTop: 20, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <input type="checkbox" id="terms-agree" checked={form.agreedToTerms}
              onChange={e => { setForm(p => ({ ...p, agreedToTerms: e.target.checked })); setErrors(p => ({ ...p, terms: '' })); }} style={{ marginTop: 2 }} />
            <label htmlFor="terms-agree" style={{ fontSize: 13, color: '#374151', lineHeight: 1.5 }}>
              I agree to the rental terms and understand the cancellation policy
            </label>
          </div>
          {errors.terms && <p className="form-error">{errors.terms}</p>}
        </div>
      )}

      {/* Navigation buttons */}
      <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
        {step > 0 && (
          <button className="btn btn-secondary" onClick={() => setStep(s => s - 1)}>← Back</button>
        )}
        <div style={{ flex: 1 }} />
        {step < STEPS.length - 1 ? (
          <button className="btn btn-primary" onClick={handleNext}>Continue →</button>
        ) : (
          <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? <span className="spinner" style={{ width: 16, height: 16 }} /> : null}
            Confirm booking
          </button>
        )}
      </div>
    </div>
  );
};

export default BookToolPage;
