import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PortalRouteGuard } from './components/PortalRouteGuard';
import { PortalGatewayPage } from './pages/PortalGatewayPage';
import { DonorLoginPage } from './pages/DonorLoginPage';
import { DonorProfilePage } from './pages/DonorProfilePage';
import { DonorHistoryPage } from './pages/DonorHistoryPage';
import { DonorEligibilityPage } from './pages/DonorEligibilityPage';
import { DonorCentersPage } from './pages/DonorCentersPage';
import { DonorSchedulePage } from './pages/DonorSchedulePage';
import { DonorCrossMatchPage } from './pages/DonorCrossMatchPage';
import { DonorLogoutPage } from './pages/DonorLogoutPage';
import { DoctorLoginPage } from './pages/DoctorLoginPage';
import { DoctorOverviewPage } from './pages/DoctorOverviewPage';
import { DoctorInventoryPage } from './pages/DoctorInventoryPage';
import { DoctorDonorsPage } from './pages/DoctorDonorsPage';
import { DoctorDispatchPage } from './pages/DoctorDispatchPage';
import { DoctorLabPage } from './pages/DoctorLabPage';
import { DoctorStoragePage } from './pages/DoctorStoragePage';
import { DoctorCrossMatchPage } from './pages/DoctorCrossMatchPage';
import { DoctorLogoutPage } from './pages/DoctorLogoutPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<PortalGatewayPage />} />

      {/* Donor Portal Routes */}
      <Route path="/donor/login" element={<DonorLoginPage />} />
      <Route
        path="/donor/profile"
        element={
          <PortalRouteGuard requiredRole="DONOR">
            <DonorProfilePage />
          </PortalRouteGuard>
        }
      />
      <Route
        path="/donor/history"
        element={
          <PortalRouteGuard requiredRole="DONOR">
            <DonorHistoryPage />
          </PortalRouteGuard>
        }
      />
      <Route
        path="/donor/eligibility"
        element={
          <PortalRouteGuard requiredRole="DONOR">
            <DonorEligibilityPage />
          </PortalRouteGuard>
        }
      />
      <Route
        path="/donor/centers"
        element={
          <PortalRouteGuard requiredRole="DONOR">
            <DonorCentersPage />
          </PortalRouteGuard>
        }
      />
      <Route
        path="/donor/schedule"
        element={
          <PortalRouteGuard requiredRole="DONOR">
            <DonorSchedulePage />
          </PortalRouteGuard>
        }
      />
      <Route
        path="/donor/cross-match"
        element={
          <PortalRouteGuard requiredRole="DONOR">
            <DonorCrossMatchPage />
          </PortalRouteGuard>
        }
      />
      <Route path="/donor/logout" element={<DonorLogoutPage />} />

      {/* Doctor Portal Routes */}
      <Route path="/doctor/login" element={<DoctorLoginPage />} />
      <Route
        path="/doctor/overview"
        element={
          <PortalRouteGuard requiredRole="DOCTOR">
            <DoctorOverviewPage />
          </PortalRouteGuard>
        }
      />
      <Route
        path="/doctor/inventory"
        element={
          <PortalRouteGuard requiredRole="DOCTOR">
            <DoctorInventoryPage />
          </PortalRouteGuard>
        }
      />
      <Route
        path="/doctor/donors"
        element={
          <PortalRouteGuard requiredRole="DOCTOR">
            <DoctorDonorsPage />
          </PortalRouteGuard>
        }
      />
      <Route
        path="/doctor/dispatch"
        element={
          <PortalRouteGuard requiredRole="DOCTOR">
            <DoctorDispatchPage />
          </PortalRouteGuard>
        }
      />
      <Route
        path="/doctor/lab"
        element={
          <PortalRouteGuard requiredRole="DOCTOR">
            <DoctorLabPage />
          </PortalRouteGuard>
        }
      />
      <Route
        path="/doctor/storage"
        element={
          <PortalRouteGuard requiredRole="DOCTOR">
            <DoctorStoragePage />
          </PortalRouteGuard>
        }
      />
      <Route
        path="/doctor/cross-match"
        element={
          <PortalRouteGuard requiredRole="DOCTOR">
            <DoctorCrossMatchPage />
          </PortalRouteGuard>
        }
      />
      <Route path="/doctor/logout" element={<DoctorLogoutPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
