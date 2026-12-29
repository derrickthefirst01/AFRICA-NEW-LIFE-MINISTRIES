import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './components/PublicLayout';
import Home from './pages/Home';
import About from './pages/About';
import OurMinistry from './pages/OurMinistry';
import ChildSponsorship from './pages/ChildSponsorship';
import Programs from './pages/Programs';
import Gallery from './pages/Gallery';
import NewsEvents from './pages/NewsEvents';
import NewsDetail from './pages/NewsDetail';
import Contact from './pages/Contact';
import Give from './pages/Give';
import DeveloperTeam from './pages/DeveloperTeam';
import ManageDeveloperTeam from './pages/admin/ManageDeveloperTeam';
import NotFound from './pages/NotFound';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import WebsiteAnalytics from './pages/admin/WebsiteAnalytics';
import ManagePrograms from './pages/admin/ManagePrograms';
import ManageGallery from './pages/admin/ManageGallery';
import ManageNews from './pages/admin/ManageNews';
import ManageEvents from './pages/admin/ManageEvents';
import ManageImpact from './pages/admin/ManageImpact';
import ManageMessages from './pages/admin/ManageMessages';
import ManageUsers from './pages/admin/ManageUsers';
import ManageSettings from './pages/admin/ManageSettings';
import AccountSecurity from './pages/admin/AccountSecurity';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';

const ALL_STAFF = ['super_admin', 'branch_admin', 'content_editor'];
const CONTENT_ADMINS = ['super_admin', 'branch_admin'];

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ToastProvider>
        <AuthProvider>
          <SiteSettingsProvider>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route index element={<Home />} />
                <Route path="about" element={<About />} />
                <Route path="our-ministry" element={<OurMinistry />} />
                <Route path="child-sponsorship" element={<ChildSponsorship />} />
                <Route path="programs" element={<Programs />} />
                <Route path="gallery" element={<Gallery />} />
                <Route path="news" element={<NewsEvents />} />
                <Route path="news/:slug" element={<NewsDetail />} />
                <Route path="contact" element={<Contact />} />
                <Route path="give" element={<Give />} />
                <Route path="developers" element={<DeveloperTeam />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              <Route path="/admin/login" element={<AdminLogin />} />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="analytics" element={<ProtectedRoute roles={CONTENT_ADMINS}><WebsiteAnalytics /></ProtectedRoute>} />
                <Route
                  path="developer-team"
                  element={
                    <ProtectedRoute roles={CONTENT_ADMINS}>
                      <ManageDeveloperTeam />
                    </ProtectedRoute>
                  }
                />
                <Route path="account" element={<AccountSecurity />} />
                <Route
                  path="programs"
                  element={
                    <ProtectedRoute roles={CONTENT_ADMINS}>
                      <ManagePrograms />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="gallery"
                  element={
                    <ProtectedRoute roles={ALL_STAFF}>
                      <ManageGallery />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="news"
                  element={
                    <ProtectedRoute roles={ALL_STAFF}>
                      <ManageNews />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="events"
                  element={
                    <ProtectedRoute roles={ALL_STAFF}>
                      <ManageEvents />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="impact"
                  element={
                    <ProtectedRoute roles={CONTENT_ADMINS}>
                      <ManageImpact />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="messages"
                  element={
                    <ProtectedRoute roles={CONTENT_ADMINS}>
                      <ManageMessages />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="users"
                  element={
                    <ProtectedRoute roles={['super_admin']}>
                      <ManageUsers />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="settings"
                  element={
                    <ProtectedRoute roles={['super_admin']}>
                      <ManageSettings />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </SiteSettingsProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
