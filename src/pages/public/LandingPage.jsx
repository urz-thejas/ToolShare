import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toolService } from '../../services/toolService';
import ToolCard from '../../components/tools/ToolCard';
import { LoadingSpinner } from '../../components/common';
import { CATEGORIES } from '../../utils/constants';

const LandingPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [popularTools, setPopularTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    toolService.getTools({ sort: 'rating', limit: 8, status: 'active' })
      .then(d => setPopularTools(d.tools || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/browse?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div>
      {/* ===== Hero ===== */}
      <section style={{
        background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 60%, #3b82f6 100%)',
        padding: '72px 24px',
        textAlign: 'center',
        color: '#fff',
      }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <h1 style={{ fontSize: 42, fontWeight: 800, color: '#fff', margin: '0 0 14px', lineHeight: 1.15 }}>
            Rent tools from your community
          </h1>
          <p style={{ fontSize: 17, color: '#bfdbfe', margin: '0 0 36px', lineHeight: 1.6 }}>
            Borrow power drills, ladders, garden tools and more from neighbours near you. 
            Save money, reduce waste, build community.
          </p>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, maxWidth: 540, margin: '0 auto' }}>
            <input
              type="text"
              placeholder="Search tools near you..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ flex: 1, borderColor: 'transparent', fontSize: 15 }}
            />
            <button type="submit" className="btn btn-primary" style={{ background: '#0f172a', borderColor: '#0f172a', whiteSpace: 'nowrap' }}>
              Search
            </button>
          </form>
        </div>
      </section>

      <div style={{ maxWidth: 1480, margin: '0 auto', padding: '0 24px' }}>
        {/* ===== Stats ===== */}
        <section style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 1,
          background: '#e2e8f0',
          borderRadius: 12,
          overflow: 'hidden',
          margin: '-28px auto 48px',
          maxWidth: 640,
          boxShadow: '0 4px 16px rgb(0 0 0 / 0.1)',
        }}>
          {[
            { value: '2,400+', label: 'Tools listed' },
            { value: '900+', label: 'Verified owners' },
            { value: '30+', label: 'Communities' },
          ].map(s => (
            <div key={s.label} style={{ background: '#fff', textAlign: 'center', padding: '20px 16px' }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: '#2563eb' }}>{s.value}</div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </section>

        {/* ===== How it works ===== */}
        <section style={{ marginBottom: 56 }}>
          <h2 style={{ fontSize: 24, textAlign: 'center', marginBottom: 32 }}>How it works</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
            {[
              {  step: '①', title: 'Browse & Search', desc: 'Find tools available near you by category, price or date.' },
              { step: '②', title: 'Book & Confirm', desc: 'Select your rental dates and confirm. The owner accepts your request.' },
              {  step: '③', title: 'Pick Up & Use', desc: 'Collect the tool, use it safely, and return when done.' },
            ].map(item => (
              <div key={item.step} className="card" style={{ padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>{item.icon}</div>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', background: '#dbeafe',
                  color: '#2563eb', fontWeight: 800, fontSize: 16,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 12px',
                }}>{item.step}</div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{item.title}</h3>
                <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6, margin: 0 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ===== Browse by category ===== */}
        <section style={{ marginBottom: 56 }}>
          <h2 style={{ fontSize: 22, marginBottom: 20 }}>Browse by category</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 14 }}>
            {CATEGORIES.map(cat => (
              <Link
                key={cat.slug}
                to={`/browse?category=${cat.slug}`}
                className="card"
                style={{
                  padding: '18px 10px',
                  textAlign: 'center',
                  textDecoration: 'none',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#eff6ff'; e.currentTarget.style.borderColor = '#bfdbfe'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
              >
                <div style={{ fontSize: 28, marginBottom: 8 }}>{cat.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{cat.name}</div>
              </Link>
            ))}
          </div>
        </section>

        {/* ===== Popular Tools ===== */}
        <section style={{ marginBottom: 56 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 22, margin: 0 }}>Popular tools</h2>
            <Link to="/browse" style={{ fontSize: 13, color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>
              View all →
            </Link>
          </div>
          {loading ? (
            <LoadingSpinner center />
          ) : popularTools.length === 0 ? (
            <p style={{ color: '#64748b', textAlign: 'center', padding: 40 }}>
              No tools listed yet. <Link to="/register" style={{ color: '#2563eb' }}>Be the first to list one!</Link>
            </p>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: 20,
            }}>
              {popularTools.map(tool => <ToolCard key={tool._id} tool={tool} />)}
            </div>
          )}
        </section>

        {/* ===== Testimonials ===== */}
        <section style={{ marginBottom: 56 }}>
          <h2 style={{ fontSize: 22, marginBottom: 24 }}>What our community says</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
            {[
              { name: 'Priya S.', text: 'Borrowed a drill for a weekend project. Saved ₹3,000 vs buying! The owner was super friendly.', stars: 5 },
              { name: 'Rahul M.', text: 'Listed my idle power tools and earned ₹8,000 last month. Great platform for tool owners!', stars: 5 },
              { name: 'Anita K.', text: 'Easy booking process, quick confirmation. Will definitely use ToolShare again.', stars: 5 },
            ].map(t => (
              <div key={t.name} className="card" style={{ padding: 20 }}>
                <div style={{ color: '#f59e0b', fontSize: 16, marginBottom: 10 }}>{'★'.repeat(t.stars)}</div>
                <p style={{ fontSize: 13.5, color: '#374151', lineHeight: 1.6, margin: '0 0 14px', fontStyle: 'italic' }}>"{t.text}"</p>
                <div style={{ fontWeight: 600, fontSize: 13, color: '#0f172a' }}>— {t.name}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ===== CTA ===== */}
        <section style={{
          background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
          borderRadius: 16,
          padding: '48px 32px',
          textAlign: 'center',
          color: '#fff',
          marginBottom: 56,
        }}>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 10 }}>
            Ready to list your first tool?
          </h2>
          <p style={{ fontSize: 15, color: '#bfdbfe', marginBottom: 24 }}>
            Join 900+ verified tool owners in your community and start earning today.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn" style={{ background: '#fff', color: '#2563eb', fontWeight: 700, padding: '12px 28px' }}>
              Get started free
            </Link>
            <Link to="/browse" className="btn btn-ghost" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }}>
              Browse tools
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LandingPage;
