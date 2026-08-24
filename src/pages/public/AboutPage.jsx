import { Link } from 'react-router-dom';

const AboutPage = () => (
  <div style={{ maxWidth: 1480, margin: '0 auto', padding: '48px 24px' }}>
    {/* Mission */}
    <div className="card" style={{ padding: '36px 40px', marginBottom: 32, textAlign: 'center' }}>
      <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 14 }}>Our Mission</h1>
      <p style={{ fontSize: 16, color: '#64748b', lineHeight: 1.7, maxWidth: 600, margin: '0 auto' }}>
        ToolShare is a community-powered rental marketplace that connects people who need tools
        with neighbours who are willing to share them. We believe in reducing waste, saving money,
        and building stronger communities through the sharing economy.
      </p>
    </div>

    {/* Values */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 40 }}>
      {[
        { title: 'Sustainability', desc: 'Every rented tool is one fewer tool manufactured and sitting idle. Together we reduce waste and carbon footprint.' },
        { title: 'Community', desc: 'Building trust and connection between neighbours through the simple act of sharing tools and knowledge.' },
        { title: 'Savings', desc: 'Why buy a ₹10,000 drill for one project? Rent it for ₹300 and save the rest for what matters.' },
      ].map(v => (
        <div key={v.title} className="card" style={{ padding: 24, textAlign: 'center' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{v.title}</h3>
          <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6, margin: 0 }}>{v.desc}</p>
        </div>
      ))}
    </div>

    {/* How the rental system works */}
    <div className="card" style={{ padding: '28px 32px', marginBottom: 32 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>How our rental system works</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div>
          <h4 style={{ fontSize: 14, fontWeight: 700, color: '#2563eb', marginBottom: 10 }}>For Renters</h4>
          {['Browse or search for the tool you need', 'Select your rental dates and submit a booking request', 'The owner reviews and accepts your request', 'Pick up the tool and complete your project', 'Return the tool and leave a review'].map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8, fontSize: 13, color: '#374151' }}>
              <span style={{ color: '#2563eb', fontWeight: 700, minWidth: 20 }}>{i + 1}.</span>
              {step}
            </div>
          ))}
        </div>
        <div>
          <h4 style={{ fontSize: 14, fontWeight: 700, color: '#2563eb', marginBottom: 10 }}>For Tool Owners</h4>
          {['Enable owner mode in your profile', 'List your tool with photos, description and pricing', 'Review incoming booking requests', 'Accept or decline bookings', 'Earn money from tools sitting idle in your garage'].map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8, fontSize: 13, color: '#374151' }}>
              <span style={{ color: '#2563eb', fontWeight: 700, minWidth: 20 }}>{i + 1}.</span>
              {step}
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Team photo placeholder */}
    <div style={{ display: 'flex', gap: 24, alignItems: 'center', marginBottom: 40, flexWrap: 'wrap' }}>
      
      <div style={{ flex: 1, minWidth: 200 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>Built for Indian communities</h2>
        <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.7, marginBottom: 12 }}>
          ToolShare was built with Indian neighbourhoods in mind — from apartment complexes in Bengaluru
          to residential colonies in Delhi. Our platform supports INR pricing and is optimised for
          local tool sharing at community scale.
        </p>
        <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.7 }}>
          We're a student capstone project working to make the sharing economy accessible and practical
          for everyday Indians.
        </p>
      </div>
    </div>

    {/* CTA */}
    <div className="card" style={{
      padding: '28px 32px',
      background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
      borderColor: '#bfdbfe',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 16,
    }}>
      <div>
        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Join the community</h3>
        <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 13 }}>Start renting or sharing tools today — it's free to join.</p>
      </div>
      <Link to="/register" className="btn btn-primary" style={{ padding: '12px 28px' }}>Register now</Link>
    </div>
  </div>
);

export default AboutPage;
