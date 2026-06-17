import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { AdminLayout } from '../components/layout/AdminLayout';
import { PageLoader } from '../components/ui/LoadingSpinner';

const LoginPage = lazy(() => import('../pages/LoginPage'));
const DashboardPage = lazy(() => import('../pages/DashboardPage'));
const ElectionsPage = lazy(() => import('../pages/ElectionsPage'));
const CreateElectionPage = lazy(() => import('../pages/CreateElectionPage'));
const VotersPage = lazy(() => import('../pages/VotersPage'));
const ResultsPage = lazy(() => import('../pages/ResultsPage'));
const AuditLogsPage = lazy(() => import('../pages/AuditLogsPage'));
const KioskPage = lazy(() => import('../pages/KioskPage'));

const AppRoutes = () => (
  <AuthProvider>
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="elections" element={<ElectionsPage />} />
            <Route path="elections/create" element={<CreateElectionPage />} />
            <Route path="voters" element={<VotersPage />} />
            <Route path="results" element={<ResultsPage />} />
            <Route path="audit" element={<AuditLogsPage />} />
            <Route path="kiosk" element={<KioskPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  </AuthProvider>
);

export default AppRoutes;
