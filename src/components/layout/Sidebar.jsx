import { Link, useLocation } from 'react-router-dom';

const OwnerSidebar = () => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const items = [
    { to: '/owner', label: 'Dashboard', exact: true },
    { to: '/owner/tools', label: 'Manage Tools' },
    { to: '/owner/requests', label: 'Booking Requests' },
    { to: '/owner/earnings', label: 'Earnings' },
    { to: '/owner/reviews', label: 'Reviews' },
    { to: '/owner/analytics', label: 'Analytics' },
  ];

  return (
    <aside style={{
      width: 200,
      flexShrink: 0,
      borderRight: '1px solid #e2e8f0',
      paddingRight: 16,
      marginRight: 24,
    }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', padding: '4px 10px', marginBottom: 4 }}>
          Owner Mode
        </div>
      </div>
      {items.map(item => {
        const active = item.exact
          ? location.pathname === item.to
          : isActive(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 10px',
              borderRadius: 8,
              textDecoration: 'none',
              fontSize: 13.5,
              fontWeight: active ? 600 : 400,
              color: active ? '#2563eb' : '#374151',
              background: active ? '#dbeafe' : 'transparent',
              marginBottom: 2,
              transition: 'all 0.15s',
            }}
          >
            <span style={{ fontSize: 15 }}>{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
      <div style={{ borderTop: '1px solid #e2e8f0', marginTop: 16, paddingTop: 12 }}>
        <Link
          to="/browse"
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 10px', borderRadius: 8, textDecoration: 'none', fontSize: 13, color: '#64748b' }}
        >
          ← Browse as renter
        </Link>
      </div>
    </aside>
  );
};

const AdminSidebar = () => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const items = [
    { to: '/admin', label: 'Dashboard', exact: true },
    { to: '/admin/users', label: 'Manage Users' },
    { to: '/admin/listings', label: 'Manage Listings' },
    { to: '/admin/reports', label: 'Reports' },
    { to: '/admin/analytics', label: 'Analytics' },
  ];

  return (
    <aside style={{
      width: 200,
      flexShrink: 0,
      borderRight: '1px solid #e2e8f0',
      paddingRight: 16,
      marginRight: 24,
    }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#dc2626', padding: '4px 10px', marginBottom: 4 }}>
          Admin Panel
        </div>
      </div>
      {items.map(item => {
        const active = item.exact ? location.pathname === item.to : isActive(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 10px',
              borderRadius: 8,
              textDecoration: 'none',
              fontSize: 13.5,
              fontWeight: active ? 600 : 400,
              color: active ? '#2563eb' : '#374151',
              background: active ? '#dbeafe' : 'transparent',
              marginBottom: 2,
              transition: 'all 0.15s',
            }}
          >
            <span style={{ fontSize: 15 }}>{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </aside>
  );
};

export { OwnerSidebar, AdminSidebar };
