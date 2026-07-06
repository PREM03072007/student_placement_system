import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Providers
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';

// Layouts & Protected Routes
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import JobsList from './pages/JobsList';
import JobDetails from './pages/JobDetails';
import Profile from './pages/Profile';
import CompanyProfile from './pages/CompanyProfile';
import ManageStudents from './pages/ManageStudents';
import ManageCompanies from './pages/ManageCompanies';
import HRApprovals from './pages/HRApprovals';

// Shared redirection dashboards (AI sidebar links can load StudentDashboard directly)
import StudentDashboard from './pages/StudentDashboard';
import HRDashboard from './pages/HRDashboard';

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Root redirect */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              {/* Guest Authentication Routes */}
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
              </Route>

              {/* Secure Role-Based Dashboards Layout */}
              <Route element={<DashboardLayout />}>
                {/* Unified Dashboard Router */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['student', 'hr', 'admin']}>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Job Boards (Shared View Access) */}
                <Route
                  path="/jobs"
                  element={
                    <ProtectedRoute allowedRoles={['student', 'hr', 'admin']}>
                      <JobsList />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/jobs/:id"
                  element={
                    <ProtectedRoute allowedRoles={['student', 'hr', 'admin']}>
                      <JobDetails />
                    </ProtectedRoute>
                  }
                />

                {/* Student Dedicated Views */}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/ai-analyzer"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/placement-predictor"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Recruiter HR Dedicated Views */}
                <Route
                  path="/applicants"
                  element={
                    <ProtectedRoute allowedRoles={['hr']}>
                      <HRDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/company-profile"
                  element={
                    <ProtectedRoute allowedRoles={['hr']}>
                      <CompanyProfile />
                    </ProtectedRoute>
                  }
                />

                {/* Placement Officer Admin Dedicated Views */}
                <Route
                  path="/manage-students"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <ManageStudents />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manage-companies"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <ManageCompanies />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/hr-approvals"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <HRApprovals />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Catch-all fallback */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
