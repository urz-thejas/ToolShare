import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute, OwnerRoute, AdminRoute, GuestRoute } from './guards';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

// Public pages
import LandingPage from '../pages/public/LandingPage';
import AboutPage from '../pages/public/AboutPage';
import ContactPage from '../pages/public/ContactPage';
import BrowseToolsPage from '../pages/public/BrowseToolsPage';
import ToolDetailPage from '../pages/public/ToolDetailPage';
import TermsPage from '../pages/public/TermsPage';
import PrivacyPage from '../pages/public/PrivacyPage';

// Auth pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';

// User pages
import DashboardPage from '../pages/user/DashboardPage';
import BookToolPage from '../pages/user/BookToolPage';
import BookingConfirmationPage from '../pages/user/BookingConfirmationPage';
import MyBookingsPage from '../pages/user/MyBookingsPage';
import WishlistPage from '../pages/user/WishlistPage';
import ProfilePage from '../pages/user/ProfilePage';

// Owner pages
import AddToolPage from '../pages/owner/AddToolPage';
import EditToolPage from '../pages/owner/EditToolPage';
import OwnerDashboardPage from '../pages/owner/OwnerDashboardPage';
import ManageToolsPage from '../pages/owner/ManageToolsPage';
import BookingRequestsPage from '../pages/owner/BookingRequestsPage';
import EarningsPage from '../pages/owner/EarningsPage';
import ReviewsPage from '../pages/owner/ReviewsPage';
import OwnerAnalyticsPage from '../pages/owner/OwnerAnalyticsPage';

// Admin pages
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import ManageUsersPage from '../pages/admin/ManageUsersPage';
import ManageListingsPage from '../pages/admin/ManageListingsPage';
import ReportsPage from '../pages/admin/ReportsPage';
import AdminAnalyticsPage from '../pages/admin/AdminAnalyticsPage';

const Layout = ({ children, noFooter }) => (
  <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
    <Navbar />
    <main style={{ flex: 1 }}>{children}</main>
    {!noFooter && <Footer />}
  </div>
);

const AppRouter = () => (
  <BrowserRouter>
    <Routes>
      {/* Public */}
      <Route path="/" element={<Layout><LandingPage /></Layout>} />
      <Route path="/about" element={<Layout><AboutPage /></Layout>} />
      <Route path="/contact" element={<Layout><ContactPage /></Layout>} />
      <Route path="/browse" element={<Layout><BrowseToolsPage /></Layout>} />
      <Route path="/tools/:id" element={<Layout><ToolDetailPage /></Layout>} />
      <Route path="/terms" element={<Layout><TermsPage /></Layout>} />
      <Route path="/privacy" element={<Layout><PrivacyPage /></Layout>} />

      {/* Auth (guest only) */}
      <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
      <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />

      {/* User (protected) */}
      <Route path="/dashboard" element={<ProtectedRoute><Layout><DashboardPage /></Layout></ProtectedRoute>} />
      <Route path="/book/:toolId" element={<ProtectedRoute><Layout noFooter><BookToolPage /></Layout></ProtectedRoute>} />
      <Route path="/booking-confirmation/:bookingId" element={<ProtectedRoute><Layout><BookingConfirmationPage /></Layout></ProtectedRoute>} />
      <Route path="/bookings" element={<ProtectedRoute><Layout><MyBookingsPage /></Layout></ProtectedRoute>} />
      <Route path="/wishlist" element={<ProtectedRoute><Layout><WishlistPage /></Layout></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Layout><ProfilePage /></Layout></ProtectedRoute>} />

      {/* Owner (protected + owner mode) */}
      <Route path="/tools/new" element={<OwnerRoute><Layout><AddToolPage /></Layout></OwnerRoute>} />
      <Route path="/tools/:id/edit" element={<OwnerRoute><Layout><EditToolPage /></Layout></OwnerRoute>} />
      <Route path="/owner" element={<OwnerRoute><Layout><OwnerDashboardPage /></Layout></OwnerRoute>} />
      <Route path="/owner/tools" element={<OwnerRoute><Layout><ManageToolsPage /></Layout></OwnerRoute>} />
      <Route path="/owner/requests" element={<OwnerRoute><Layout><BookingRequestsPage /></Layout></OwnerRoute>} />
      <Route path="/owner/earnings" element={<OwnerRoute><Layout><EarningsPage /></Layout></OwnerRoute>} />
      <Route path="/owner/reviews" element={<OwnerRoute><Layout><ReviewsPage /></Layout></OwnerRoute>} />
      <Route path="/owner/analytics" element={<OwnerRoute><Layout><OwnerAnalyticsPage /></Layout></OwnerRoute>} />

      {/* Admin (protected + admin role) */}
      <Route path="/admin" element={<AdminRoute><Layout><AdminDashboardPage /></Layout></AdminRoute>} />
      <Route path="/admin/users" element={<AdminRoute><Layout><ManageUsersPage /></Layout></AdminRoute>} />
      <Route path="/admin/listings" element={<AdminRoute><Layout><ManageListingsPage /></Layout></AdminRoute>} />
      <Route path="/admin/reports" element={<AdminRoute><Layout><ReportsPage /></Layout></AdminRoute>} />
      <Route path="/admin/analytics" element={<AdminRoute><Layout><AdminAnalyticsPage /></Layout></AdminRoute>} />

      {/* 404 */}
      <Route path="*" element={
        <Layout>
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🔍</div>
            <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Page not found</h1>
            <p style={{ color: '#64748b', marginBottom: 24 }}>The page you're looking for doesn't exist.</p>
            <a href="/" className="btn btn-primary">Go Home</a>
          </div>
        </Layout>
      } />
    </Routes>
  </BrowserRouter>
);

export default AppRouter;
