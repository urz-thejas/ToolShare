import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../common';
import { APP_NAME } from '../../utils/constants';
import { notificationService } from '../../services/otherServices';

const Navbar = () => {
  const { isAuthenticated, user, isOwnerMode, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [markingAll, setMarkingAll] = useState(false);
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const fetchNotifications = useCallback(() => {
    if (!isAuthenticated) return;
    notificationService.getNotifications()
      .then(d => {
        setNotifications(d.notifications || []);
        setUnreadCount((d.notifications || []).filter(n => !n.isRead).length);
      })
      .catch(() => {});
  }, [isAuthenticated]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Re-fetch when dropdown opens so count is fresh
  useEffect(() => {
    if (notifOpen) fetchNotifications();
  }, [notifOpen, fetchNotifications]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  /** Mark a single notification as read (optimistic update + API call) */
  const handleMarkRead = async (notif) => {
    if (notif.isRead) return;
    // Optimistic update
    setNotifications(prev =>
      prev.map(n => n._id === notif._id ? { ...n, isRead: true } : n)
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
    try {
      await notificationService.markRead(notif._id);
    } catch {
      // Revert on failure
      setNotifications(prev =>
        prev.map(n => n._id === notif._id ? { ...n, isRead: false } : n)
      );
      setUnreadCount(prev => prev + 1);
    }
  };

  /** Mark all notifications as read */
  const handleMarkAllRead = async () => {
    if (markingAll || unreadCount === 0) return;
    setMarkingAll(true);
    // Optimistic update
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
    try {
      await notificationService.markAllRead();
    } catch {
      // Revert by re-fetching
      fetchNotifications();
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <nav style={{
      background: '#fff',
      borderBottom: '1px solid #e2e8f0',
      position: 'sticky',
      top: 0,
      zIndex: 40,
    }}>
      <div style={{
        maxWidth: 1480,
        margin: '0 auto',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 60,
      }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 22 }}>🔧</span>
          <span style={{ fontWeight: 800, fontSize: 17, color: '#0f172a', letterSpacing: '0.04em' }}>
            {APP_NAME}
          </span>
        </Link>

        {/* Desktop nav links */}
        <div className="hide-mobile" style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <NavLink to="/browse" active={isActive('/browse')}>Browse</NavLink>
          <NavLink to="/about" active={isActive('/about')}>About</NavLink>
          <NavLink to="/contact" active={isActive('/contact')}>Contact</NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/bookings" active={isActive('/bookings')}>My Bookings</NavLink>
              <NavLink to="/wishlist" active={isActive('/wishlist')}>Wishlist</NavLink>
              {isOwnerMode && (
                <NavLink to="/owner" active={location.pathname.startsWith('/owner')}>My Listings</NavLink>
              )}
            </>
          )}
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {isAuthenticated ? (
            <>
              {/* Notifications bell */}
              <div ref={notifRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: 18, position: 'relative', padding: '4px 8px',
                  }}
                  aria-label="Notifications"
                >
                  🔔
                  {unreadCount > 0 && (
                    <span style={{
                      position: 'absolute', top: 2, right: 4,
                      background: '#ef4444', color: '#fff',
                      borderRadius: '50%', width: 16, height: 16,
                      fontSize: 10, fontWeight: 700,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>{unreadCount > 9 ? '9+' : unreadCount}</span>
                  )}
                </button>
                {notifOpen && (
                  <div className="dropdown animate-fadein" style={{
                    right: 0, top: '100%', width: 340, maxHeight: 420, overflowY: 'auto',
                  }}>
                    {/* Dropdown header */}
                    <div style={{
                      padding: '12px 14px', borderBottom: '1px solid #f1f5f9',
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      position: 'sticky', top: 0, background: '#fff', zIndex: 1,
                    }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          disabled={markingAll}
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            fontSize: 12, color: '#2563eb', fontWeight: 600,
                            opacity: markingAll ? 0.5 : 1,
                          }}
                        >
                          {markingAll ? 'Marking…' : 'Mark all as read'}
                        </button>
                      )}
                    </div>

                    {/* Notification list */}
                    {notifications.length === 0
                      ? <div style={{ padding: 20, textAlign: 'center', color: '#64748b', fontSize: 13 }}>No notifications</div>
                      : notifications.slice(0, 10).map(n => (
                          <div
                            key={n._id}
                            style={{
                              display: 'flex', alignItems: 'flex-start', gap: 8,
                              padding: '11px 14px',
                              background: n.isRead ? '#fff' : '#eff6ff',
                              borderBottom: '1px solid #f1f5f9',
                              transition: 'background 0.2s',
                            }}
                          >
                            {/* Unread dot */}
                            <span style={{
                              width: 8, height: 8, borderRadius: '50%', flexShrink: 0, marginTop: 4,
                              background: n.isRead ? 'transparent' : '#2563eb',
                            }} />
                            {/* Message */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{
                                fontSize: 13, color: '#1e293b',
                                fontWeight: n.isRead ? 400 : 600,
                                lineHeight: 1.4,
                              }}>
                                {n.message}
                              </div>
                            </div>
                            {/* Mark as read button — only for unread */}
                            {!n.isRead && (
                              <button
                                onClick={(e) => { e.stopPropagation(); handleMarkRead(n); }}
                                title="Mark as read"
                                style={{
                                  flexShrink: 0, background: 'none', border: '1px solid #bfdbfe',
                                  borderRadius: 6, cursor: 'pointer', fontSize: 11,
                                  color: '#2563eb', padding: '2px 6px', fontWeight: 600,
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                ✓ Read
                              </button>
                            )}
                          </div>
                        ))
                    }
                  </div>
                )}
              </div>

              {/* Profile dropdown */}
              <div ref={profileRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  <Avatar src={user?.avatarUrl} name={user?.name} size={36} />
                </button>
                {profileOpen && (
                  <div className="dropdown animate-fadein" style={{ right: 0, top: 'calc(100% + 8px)' }}>
                    <div style={{ padding: '12px 14px', borderBottom: '1px solid #f1f5f9' }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{user?.name}</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{user?.email}</div>
                    </div>
                    <Link to="/dashboard" className="dropdown-item" onClick={() => setProfileOpen(false)} style={{ display: 'block', textDecoration: 'none' }}>Dashboard</Link>
                    <Link to="/profile" className="dropdown-item" onClick={() => setProfileOpen(false)} style={{ display: 'block', textDecoration: 'none' }}>Profile settings</Link>
                    {isOwnerMode && (
                      <Link to="/owner" className="dropdown-item" onClick={() => setProfileOpen(false)} style={{ display: 'block', textDecoration: 'none' }}>Owner dashboard</Link>
                    )}
                    {user?.role === 'admin' && (
                      <Link to="/admin" className="dropdown-item" onClick={() => setProfileOpen(false)} style={{ display: 'block', textDecoration: 'none', color: '#dc2626' }}>Admin panel</Link>
                    )}
                    <div style={{ borderTop: '1px solid #f1f5f9' }}>
                      <button
                        className="dropdown-item"
                        onClick={handleSignOut}
                        style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626' }}
                      >Sign out</button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm hide-mobile">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </>
          )}

          {/* Mobile hamburger */}
          <button
            className="hide-desktop"
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22 }}
            aria-label="Menu"
          >☰</button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="hide-desktop animate-fadein" style={{
          background: '#fff', borderTop: '1px solid #e2e8f0',
          padding: '12px 24px 16px',
        }}>
          <MobileLink to="/browse" onClick={() => setMenuOpen(false)}>Browse</MobileLink>
          <MobileLink to="/about" onClick={() => setMenuOpen(false)}>About</MobileLink>
          <MobileLink to="/contact" onClick={() => setMenuOpen(false)}>Contact</MobileLink>
          {isAuthenticated ? (
            <>
              <MobileLink to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</MobileLink>
              <MobileLink to="/bookings" onClick={() => setMenuOpen(false)}>My Bookings</MobileLink>
              <MobileLink to="/wishlist" onClick={() => setMenuOpen(false)}>Wishlist</MobileLink>
              {isOwnerMode && <MobileLink to="/owner" onClick={() => setMenuOpen(false)}>My Listings</MobileLink>}
              <button
                onClick={() => { setMenuOpen(false); handleSignOut(); }}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 0', background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', fontSize: 14 }}
              >Sign out</button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <Link to="/login" className="btn btn-ghost btn-sm" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

const NavLink = ({ to, active, children }) => (
  <Link
    to={to}
    style={{
      textDecoration: 'none',
      padding: '6px 12px',
      borderRadius: 8,
      fontSize: 14,
      fontWeight: active ? 600 : 500,
      color: active ? '#2563eb' : '#374151',
      background: active ? '#eff6ff' : 'transparent',
      transition: 'all 0.15s',
    }}
  >{children}</Link>
);

const MobileLink = ({ to, children, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    style={{
      display: 'block',
      padding: '10px 0',
      textDecoration: 'none',
      fontSize: 14,
      fontWeight: 500,
      color: '#374151',
      borderBottom: '1px solid #f1f5f9',
    }}
  >{children}</Link>
);

export default Navbar;
