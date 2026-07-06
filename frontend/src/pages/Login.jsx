import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Mail, Lock, ArrowRight } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please fill in all fields', 'warning');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      showToast('Logged in successfully!', 'success');
      navigate('/dashboard');
    } catch (error) {
      showToast(error.message || 'Invalid credentials. HR accounts require activation.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-black tracking-tight">Welcome Back</h2>
        <p className="text-sm text-muted-foreground">
          Enter your institutional credentials to log in.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Input */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@college.edu"
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/40 bg-background text-sm"
              required
              disabled={loading}
            />
          </div>
        </div>

        {/* Password Input */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/40 bg-background text-sm"
              required
              disabled={loading}
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/95 transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
          disabled={loading}
        >
          {loading ? (
            <div className="w-5 h-5 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin"></div>
          ) : (
            <>
              <span>Log In</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      <div className="relative flex py-2 items-center">
        <div className="flex-grow border-t"></div>
        <span className="flex-shrink mx-4 text-muted-foreground text-xs font-medium">Or</span>
        <div className="flex-grow border-t"></div>
      </div>

      <p className="text-center text-sm text-muted-foreground font-medium">
        Don't have an account?{' '}
        <Link to="/register" className="text-primary hover:underline font-bold">
          Register Here
        </Link>
      </p>

      {/* Seeding hint */}
      <div className="p-3 bg-muted rounded-lg text-[11px] text-muted-foreground/80 leading-relaxed font-medium">
        <span className="font-bold block text-foreground mb-0.5">💡 Demo Accounts:</span>
        • Placement Officer (Admin): <code className="bg-background px-1 py-0.5 rounded font-mono">admin@sps.com</code> / <code className="bg-background px-1 py-0.5 rounded font-mono">admin123</code>
      </div>
    </div>
  );
};

export default Login;
