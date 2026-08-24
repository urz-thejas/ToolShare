import { useState } from 'react';
import { Input, Textarea, Button } from '../../components/common';
import toast from 'react-hot-toast';

const FAQ = [
  { q: 'Is ToolShare free to join?', a: 'Yes, creating an account and browsing tools is completely free.' },
  { q: 'How does the deposit work?', a: 'Owners may require a refundable deposit. It is returned once the tool is safely returned.' },
  { q: 'What if a tool gets damaged?', a: 'You can file a damage report through the platform. Our team will review and help resolve disputes.' },
  { q: 'How do I become a tool owner?', a: 'Simply go to your Profile, enable Owner Mode, and start listing your tools.' },
];

const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (!form.subject.trim()) e.subject = 'Subject is required';
    if (form.message.trim().length < 10) e.message = 'Message must be at least 10 characters';
    return e;
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 1000));
    setLoading(false);
    setSubmitted(true);
    toast.success('Message sent successfully!');
  };

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '48px 24px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Contact us</h1>
      <p style={{ color: '#64748b', fontSize: 14, marginBottom: 36 }}>
        Have a question or need help? We'd love to hear from you.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 40 }}>
        {/* Contact form */}
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Send a message</h2>
          {submitted ? (
            <div style={{ textAlign: 'center', padding: '28px 0' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
              <h3 style={{ fontWeight: 700, marginBottom: 6 }}>Message sent!</h3>
              <p style={{ color: '#64748b', fontSize: 13 }}>We'll get back to you within 24 hours.</p>
              <button className="btn btn-secondary btn-sm" style={{ marginTop: 16 }} onClick={() => { setSubmitted(false); setForm({ name: '', email: '', subject: '', message: '' }); }}>
                Send another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <Input label="Name" name="name" value={form.name} onChange={handleChange} error={errors.name} required placeholder="Your full name" />
              <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} required placeholder="you@example.com" />
              <Input label="Subject" name="subject" value={form.subject} onChange={handleChange} error={errors.subject} required placeholder="What is this about?" />
              <Textarea label="Message" name="message" value={form.message} onChange={handleChange} error={errors.message} required rows={5} placeholder="Tell us how we can help..." />
              <Button type="submit" variant="primary" fullWidth loading={loading}>Send message</Button>
            </form>
          )}
        </div>

        {/* Contact info */}
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Other ways to reach us</h2>
          <div style={{ marginBottom: 20 }}>
            {[
              { label: 'Email', value: 'support@toolshare.in' },
              { label: 'Community Forum', value: 'community.toolshare.in' },
              { label: 'Response time', value: 'Within 24 hours' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', gap: 14, marginBottom: 16, alignItems: 'center' }}>
                <div style={{ width: 40, height: 40, background: '#eff6ff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                  {item.icon}
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 1 }}>{item.label}</div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{item.value}</div>
                </div>
              </div>
            ))}
          </div>
          {/* Map placeholder */}
          <div className="img-placeholder card" style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>
            🗺️
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="card" style={{ padding: 28 }}>
        <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Frequently asked questions</h2>
        {FAQ.map((item, i) => (
          <div key={i} style={{ borderBottom: i < FAQ.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
            <button
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                width: '100%', padding: '14px 0', background: 'none', border: 'none',
                cursor: 'pointer', textAlign: 'left',
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{item.q}</span>
              <span style={{ fontSize: 18, color: '#64748b', marginLeft: 8 }}>{openFaq === i ? '−' : '+'}</span>
            </button>
            {openFaq === i && (
              <div style={{ padding: '0 0 14px', fontSize: 13.5, color: '#64748b', lineHeight: 1.6 }}>
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ContactPage;
