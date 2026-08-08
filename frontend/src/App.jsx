import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

// Import Views
import Login from './pages/Login';
import Register from './pages/Register';
import MenuBuilder from './pages/MenuBuilder';
import LogoUpload from './pages/LogoUpload';
import QRCodeGenerator from './pages/QRCodeGenerator';
import PublicMenu from './pages/PublicMenu';
import Landing from './pages/Landing';
import Subscription from './pages/Subscription';
import AdminDashboard from './pages/AdminDashboard';



function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Marketing landing */}
          <Route path="/" element={<Landing />} />

          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Customer Facing Menu (No Authentication Required) */}
          <Route path="/menu/:slug" element={<PublicMenu />} />

          {/* Protected Merchant Panel Dashboard Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MenuBuilder />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/logo" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <LogoUpload />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/qrcode" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <QRCodeGenerator />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/subscription" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Subscription />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/admin" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <AdminDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
