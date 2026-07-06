import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap } from 'lucide-react';

const AuthLayout = () => {
  const { user } = useAuth();

  // If user is already authenticated, redirect them to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 text-foreground transition-colors duration-300">
      {/* Left side banner */}
      <div className="md:w-1/2 bg-gradient-to-tr from-blue-700 via-indigo-600 to-violet-500 text-white p-8 md:p-16 flex flex-col justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md border border-white/20">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight">SPS Portal</span>
        </div>
        
        <div className="my-12 md:my-0 space-y-6">
          <h1 className="text-4xl md:text-5xl font-black leading-tight">
            Unlock Your <br />
            <span className="text-blue-100">Career Potential</span> <br />
            with AI Analytics.
          </h1>
          <p className="text-white/80 text-lg max-w-md font-light leading-relaxed">
            A comprehensive, data-driven student placement platform with automated ATS checking, career mapping, smart eligibility matching, and recruiters pipeline.
          </p>
        </div>

        <div className="text-sm text-white/60">
          © {new Date().getFullYear()} SPS Admin. All rights reserved.
        </div>
      </div>

      {/* Right side form view */}
      <div className="md:w-1/2 flex items-center justify-center p-6 md:p-12 relative overflow-hidden">
        {/* Glow decorative objects */}
        <div className="absolute top-1/4 right-1/4 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-1/4 left-1/4 w-72 h-72 bg-purple-400/20 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="w-full max-w-md border bg-card p-8 rounded-2xl shadow-xl glass relative z-10">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
