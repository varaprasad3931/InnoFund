import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import FounderDashboard from '../pages/FounderDashboard';
import StartupProfile from '../pages/StartupProfile';
import VCInterview from '../pages/VCInterview';
import Report from '../pages/Report';
import InvestorDashboard from '../pages/InvestorDashboard';
import AdminDashboard from '../pages/AdminDashboard';
import NotFound from '../pages/NotFound';

// Protected Route Guard
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-dark)' }}>
        <div className="animate-pulse-glow" style={{ color: 'var(--text-muted)' }}>Synchronizing workspace security...</div>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If founder tries to access investor page, redirect to founder dashboard, and vice versa
    return <Navigate to={user.role === 'founder' ? '/dashboard' : user.role === 'investor' ? '/investor' : '/admin'} replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Founder Only Routes */}
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute allowedRoles={['founder']}>
            <FounderDashboard />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/startup-profile" 
        element={
          <ProtectedRoute allowedRoles={['founder']}>
            <StartupProfile />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/interview" 
        element={
          <ProtectedRoute allowedRoles={['founder']}>
            <VCInterview />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/report" 
        element={
          <ProtectedRoute allowedRoles={['founder']}>
            <Report />
          </ProtectedRoute>
        } 
      />

      {/* Investor Only Routes */}
      <Route 
        path="/investor" 
        element={
          <ProtectedRoute allowedRoles={['investor']}>
            <InvestorDashboard />
          </ProtectedRoute>
        } 
      />

      {/* Admin Only Routes */}
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } 
      />

      {/* 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;