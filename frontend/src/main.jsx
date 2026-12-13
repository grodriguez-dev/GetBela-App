// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { FEATURES } from './config/features';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Guide from './pages/Guide';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import BusinessTypeRoute from './components/BusinessTypeRoute';
import { AuthProvider } from './context/AuthContext';
import { SearchProvider } from './context/SearchContext';
import SettingsHub from './pages/Configuracion/SettingsHub';
import BusinessSettings from './pages/Configuracion/BusinessSettings';
import BusinessHours from './pages/Configuracion/BusinessHours';
import StylistSettings from './pages/Configuracion/StylistSettings';
import EmployeeList from './pages/employees/EmployeeList';
import ServiceList from './pages/services/ServiceList';
import ProductList from './pages/products/ProductList';
import HomeCatalog from "./pages/public/HomeCatalog";
import ServiceDetail from "./pages/public/ServiceDetail";
import AppointmentsList from "./pages/appointments/AppointmentsList";
import BusinessProfileView from "./pages/public/BusinessProfileView";
import PostView from "./pages/sales/PostView";
import SettlementsPage from "./pages/settlements/SettlementsPage";
import CategoriesList from './pages/admin/CategoriesList';
import BannersList from './pages/admin/BannersList';
import ContactList from './pages/admin/ContactList';
import AdminDashboard from './pages/admin/AdminDashboard';
import ContactPage from './pages/public/ContactPage';
import ConsultPage from './pages/public/ConsultPage';
import Terms from './pages/public/Terms';
import Privacy from './pages/public/Privacy';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <SearchProvider>
        <BrowserRouter>
          <Routes>
            {/* Rutas públicas */}
            <Route>
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route path="forgot-password" element={<ForgotPassword />} />
              <Route path="reset-password/:token" element={<ResetPassword />} />
              <Route path="/" element={<HomeCatalog />} />
              <Route path="contacto" element={<ContactPage />} />
              <Route path="consultar" element={<ConsultPage />} />
              <Route path="terminos" element={<Terms />} />
              <Route path="politicas" element={<Privacy />} />
              <Route path="servicio/:id" element={<ServiceDetail />} />
              <Route path="business/:id" element={<BusinessProfileView />} />
            </Route>

            {/* Rutas protegidas dentro del Layout */}
            <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="/guia" element={<Guide />} />
              <Route
                path="employees"
                element={
                  <BusinessTypeRoute allowedTypes={['salon']}>
                    <EmployeeList />
                  </BusinessTypeRoute>
                }
              />
              <Route path="/services" element={<ServiceList />} />
              <Route path="/products" element={<ProductList />} />
              <Route path="/appointments" element={<AppointmentsList />} />
              <Route
                path="/postview"
                element={
                  FEATURES.vitrina ? (
                    <PostView />
                  ) : (
                    <Navigate to="/dashboard" replace />
                  )
                }
              />
              <Route
                path="/liquidaciones"
                element={
                  <BusinessTypeRoute allowedTypes={['salon']}>
                    <SettlementsPage />
                  </BusinessTypeRoute>
                }
              />
              
              {/* Rutas del Panel Super Admin */}
              <Route path="admin" element={<AdminDashboard />} />
              <Route path="admin/categories" element={<CategoriesList />} />
              <Route path="admin/banners" element={<BannersList />} />
              <Route path="admin/contacts" element={<ContactList />} />
              
              <Route path="configuracion">
              <Route index element={<SettingsHub />} />
                <Route path="business" element={<BusinessSettings />} />
                <Route path="business-hours" element={<BusinessHours />} />
                <Route
                  path="stylist"
                  element={
                    <BusinessTypeRoute
                      allowedTypes={['independent']}
                      redirectTo="/configuracion"
                    >
                      <StylistSettings />
                    </BusinessTypeRoute>
                  }
                />
              </Route>
            </Route>

          </Routes>
        </BrowserRouter>
      </SearchProvider>
    </AuthProvider>
  </React.StrictMode>
);