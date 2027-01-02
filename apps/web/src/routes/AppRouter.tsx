
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import HomePage from '../pages/HomePage';
import NotFoundPage from '../pages/NotFoundPage';
import MainLayout from '../layouts/MainLayout';

import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import ResetPasswordPage from '../pages/ResetPasswordPage';

import CustomerLayout from '../layouts/CustomerLayout';
import CustomerDashboardPage from '../pages/customer/CustomerDashboardPage';
import CustomerEventsPage from '../pages/customer/CustomerEventsPage';
import CustomerThemesPage from '../pages/customer/CustomerThemesPage';
import CustomerEnquiriesPage from '../pages/customer/CustomerEnquiriesPage';
import CustomerServicesPage from '../pages/customer/CustomerServicesPage';
import CustomerQuotationsPage from '../pages/customer/CustomerQuotationsPage';
import CustomerBookingsPage from '../pages/customer/CustomerBookingsPage';
import CustomerThemeGalleryPage from '../pages/customer/CustomerThemeGalleryPage';
import CustomerPackageReviewPage from '../pages/customer/CustomerPackageReviewPage';

import OrganizerLayout from '../layouts/OrganizerLayout';
import OrganizerDashboardPage from '../pages/organizer/OrganizerDashboardPage';
import OrganizerProfilePage from '../pages/organizer/OrganizerProfilePage';
import OrganizerServicesPage from '../pages/organizer/OrganizerServicesPage';
import OrganizerEnquiriesPage from '../pages/organizer/OrganizerEnquiriesPage';
import OrganizerQuotationsPage from '../pages/organizer/OrganizerQuotationsPage';
import OrganizerGalleryPage from '../pages/organizer/OrganizerGalleryPage';
import OrganizerAvailableEventsPage from '../pages/organizer/OrganizerAvailableEventsPage';
import OrganizerBookingsPage from '../pages/organizer/OrganizerBookingsPage';
import OrganizerPaymentsPage from '../pages/organizer/OrganizerPaymentsPage';

import ProtectedRoute from './ProtectedRoute';
import ExploreEventsPage from '../pages/ExploreEventsPage';
import SessionExpiredModal from '../components/SessionExpiredModal';

function AppRouter() {
  return (
    <BrowserRouter>
      <SessionExpiredModal />

      <Routes>
        {/* Public routes */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<ExploreEventsPage />} />
          <Route path="/events" element={<ExploreEventsPage />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/forgot-password"
            element={<ForgotPasswordPage />}
          />

          <Route
            path="/reset-password"
            element={<ResetPasswordPage />}
          />
        </Route>

        {/* Customer routes */}
        <Route element={<ProtectedRoute allowedRole="customer" />}>
          <Route element={<CustomerLayout />}>
            <Route
              path="/customer/home"
              element={<ExploreEventsPage />}
            />

            <Route
              path="/customer/events"
              element={<Navigate to="/customer/home" replace />}
            />

            <Route
              path="/customer/my-events"
              element={<CustomerEventsPage />}
            />

            <Route
              path="/customer/dashboard"
              element={<CustomerDashboardPage />}
            />

            <Route
              path="/customer/themes"
              element={<CustomerThemesPage />}
            />

            <Route
              path="/customer/themes/:theme"
              element={<CustomerThemeGalleryPage />}
            />

            <Route
              path="/customer/package-review/:id"
              element={<CustomerPackageReviewPage />}
            />

            <Route
              path="/customer/services"
              element={<CustomerServicesPage />}
            />

            <Route
              path="/customer/enquiries"
              element={<CustomerEnquiriesPage />}
            />

            <Route
              path="/customer/quotations"
              element={<CustomerQuotationsPage />}
            />

            <Route
              path="/customer/bookings"
              element={<CustomerBookingsPage />}
            />
          </Route>
        </Route>

        {/* Organizer routes */}
        <Route element={<ProtectedRoute allowedRole="organizer" />}>
          <Route element={<OrganizerLayout />}>
            <Route
              path="/organizer/dashboard"
              element={<OrganizerDashboardPage />}
            />

            <Route
              path="/organizer/profile"
              element={<OrganizerProfilePage />}
            />

            <Route
              path="/organizer/services"
              element={<OrganizerServicesPage />}
            />

            <Route
              path="/organizer/available-events"
              element={<OrganizerAvailableEventsPage />}
            />

            <Route
              path="/organizer/gallery"
              element={<OrganizerGalleryPage />}
            />

            <Route
              path="/organizer/enquiries"
              element={<OrganizerEnquiriesPage />}
            />

            <Route
              path="/organizer/quotations"
              element={<OrganizerQuotationsPage />}
            />

            <Route
              path="/organizer/payments"
              element={<OrganizerPaymentsPage />}
            />

            <Route
              path="/organizer/bookings"
              element={<OrganizerBookingsPage />}
            />
          </Route>
        </Route>

        {/* 404 route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
