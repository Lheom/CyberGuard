/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Toaster } from 'sonner';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import CitizenDashboard from './pages/CitizenDashboard';
import InvestigatorDashboard from './pages/InvestigatorDashboard';
import CaseDetails from './pages/CaseDetails';
import AwarenessPortal from './pages/AwarenessPortal';
import Settings from './pages/Settings';
import ProjectReportPage from './pages/ProjectReportPage';
import Navbar from './components/Navbar';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';

import SuspendedPage from './pages/SuspendedPage';
import InvestigatorPendingPage from './pages/InvestigatorPendingPage';
import MfaSetupPage from './pages/MfaSetupPage';

function AppRoutes() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // 1. Suspended state check for any role
  if (user && profile?.status === 'Suspended') {
    return (
      <Routes>
        <Route path="/suspended" element={<SuspendedPage />} />
        <Route path="*" element={<Navigate to="/suspended" replace />} />
      </Routes>
    );
  }

  // 2. Pending Investigator state check
  if (user && profile?.role === 'investigator' && profile?.status === 'Pending') {
    return (
      <Routes>
        <Route path="/investigator/pending" element={<InvestigatorPendingPage />} />
        <Route path="*" element={<Navigate to="/investigator/pending" replace />} />
      </Routes>
    );
  }

  // 3. MFA Setup gate check (Mandatory for investigators and admins)
  if (user && profile && (profile.role === 'investigator' || profile.role === 'admin') && !profile.mfaEnabled) {
    const redirectPath = profile.role === 'admin' ? '/admin/mfa-setup' : '/investigator/mfa-setup';
    return (
      <Routes>
        <Route path="/investigator/mfa-setup" element={<MfaSetupPage />} />
        <Route path="/admin/mfa-setup" element={<MfaSetupPage />} />
        <Route path="*" element={<Navigate to={redirectPath} replace />} />
      </Routes>
    );
  }

  // Redirect to role-specific dashboard
  const getDashboardRedirect = () => {
    if (!user) return <Navigate to="/" />;
    if (profile?.role === 'admin') return <Navigate to="/admin" />;
    if (profile?.role === 'investigator') return <Navigate to="/investigator" />;
    return <Navigate to="/citizen" />;
  };

  return (
    <Routes>
      <Route path="/" element={<Layout><LandingPage /></Layout>} />
      <Route path="/dashboard" element={getDashboardRedirect()} />
      <Route path="/admin" element={user && profile?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />} />
      <Route path="/admin/reports" element={user && profile?.role === 'admin' ? <AdminDashboard initialPage="Reports" /> : <Navigate to="/" />} />
      <Route path="/citizen" element={user && profile?.role === 'citizen' ? <CitizenDashboard /> : <Navigate to="/dashboard" />} />
      <Route path="/citizen/profile" element={user && profile?.role === 'citizen' ? <CitizenDashboard initialPage="Profile" /> : <Navigate to="/dashboard" />} />
      <Route path="/investigator" element={user && profile?.role === 'investigator' ? <InvestigatorDashboard /> : <Navigate to="/dashboard" />} />
      <Route path="/investigator/profile" element={user && profile?.role === 'investigator' ? <InvestigatorDashboard initialPage="Profile" /> : <Navigate to="/dashboard" />} />
      <Route path="/investigator/reports" element={user && profile?.role === 'investigator' ? <InvestigatorDashboard initialPage="Reports" /> : <Navigate to="/dashboard" />} />
      <Route path="/case/:id" element={user ? <Layout><CaseDetails /></Layout> : <Navigate to="/" />} />
      <Route path="/awareness" element={<Layout><AwarenessPortal /></Layout>} />
      <Route path="/project-report" element={<ProjectReportPage />} />
      <Route path="/settings" element={user ? <Layout><Settings /></Layout> : <Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <AppRoutes />
          <Toaster position="top-right" />
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

