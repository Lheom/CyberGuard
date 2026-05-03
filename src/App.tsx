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
import Navbar from './components/Navbar';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';

function AppRoutes() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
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
      <Route path="/citizen" element={user && profile?.role === 'citizen' ? <CitizenDashboard /> : <Navigate to="/dashboard" />} />
      <Route path="/investigator" element={user && profile?.role === 'investigator' ? <InvestigatorDashboard /> : <Navigate to="/dashboard" />} />
      <Route path="/case/:id" element={user ? <Layout><CaseDetails /></Layout> : <Navigate to="/" />} />
      <Route path="/awareness" element={<Layout><AwarenessPortal /></Layout>} />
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

