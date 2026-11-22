
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import HomePage from '../pages/HomePage';
import NotFoundPage from '../pages/NotFoundPage';
import MainLayout from '../layouts/MainLayout';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import CustomerLayout from '../layouts/CustomerLayout';
import CustomerDashboardPage from '../pages/customer/CustomerDashboardPage';
import ProtectedRoute from './ProtectedRoute';
import CustomerEventsPage from '../pages/customer/CustomerEventsPage';
import CustomerThemesPage from '../pages/customer/CustomerThemesPage';
import CustomerEnquiriesPage from '../pages/customer/CustomerEnquiriesPage';

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<CustomerLayout />}>
            <Route path="/customer/dashboard" element={<CustomerDashboardPage />} />
            <Route path="/customer/events" element={<CustomerEventsPage />} />
            <Route path="/customer/themes" element={<CustomerThemesPage />} />
            <Route path="/customer/enquiries" element={<CustomerEnquiriesPage />}
            />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
