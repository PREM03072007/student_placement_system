import React from 'react';
import { useAuth } from '../context/AuthContext';
import StudentDashboard from './StudentDashboard';
import HRDashboard from './HRDashboard';
import AdminDashboard from './AdminDashboard';

const Dashboard = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
        <p className="text-muted-foreground text-sm font-medium">Resolving credentials...</p>
      </div>
    );
  }

  // Load sub-dashboard based on role
  if (user.role === 'student') return <StudentDashboard />;
  if (user.role === 'hr') return <HRDashboard />;
  if (user.role === 'admin') return <AdminDashboard />;

  return (
    <div className="p-8 text-center border rounded-2xl glass">
      <h2 className="text-xl font-bold text-rose-500">Authentication State Error</h2>
      <p className="text-sm text-muted-foreground mt-2">
        We could not identify your user role configuration. Please contact the Placement Officer.
      </p>
    </div>
  );
};

export default Dashboard;
