import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { User, Mail, Lock, Building, GraduationCap, ArrowRight } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Student specific states
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [batch, setBatch] = useState('2026');
  const [cgpa, setCgpa] = useState('');
  const [backlogs, setBacklogs] = useState('0');

  // HR specific states
  const [companyName, setCompanyName] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      showToast('Please fill in all fields', 'warning');
      return;
    }

    setLoading(true);

    let profileDetails = {};
    if (role === 'student') {
      if (!rollNumber || !cgpa) {
        showToast('Please provide Roll Number and CGPA', 'warning');
        setLoading(false);
        return;
      }
      profileDetails = {
        rollNumber,
        department,
        batch: Number(batch),
        cgpa: Number(cgpa),
        backlogs: Number(backlogs),
      };
    } else if (role === 'hr') {
      if (!companyName || !contactEmail) {
        showToast('Please provide Company Name and Recruiter Contact Email', 'warning');
        setLoading(false);
        return;
      }
      profileDetails = {
        companyName,
        website,
        industry,
        contactEmail,
        contactPhone,
        description,
      };
    }

    try {
      await register(name, email, password, role, profileDetails);
      if (role === 'hr') {
        showToast('HR Account requested. Awaiting Placement Officer approval.', 'info');
        navigate('/login');
      } else {
        showToast('Registration successful! Profile initialized.', 'success');
        navigate('/dashboard');
      }
    } catch (error) {
      showToast(error.message || 'Registration failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-black tracking-tight">Create Account</h2>
        <p className="text-sm text-muted-foreground">
          Register to view job boards or set up recruiting.
        </p>
      </div>

      {/* Role Picker Buttons */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-muted rounded-xl">
        <button
          type="button"
          onClick={() => setRole('student')}
          className={`flex items-center justify-center gap-2 py-1.5 rounded-lg text-xs font-bold transition-all ${role === 'student' ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Student</span>
        </button>
        <button
          type="button"
          onClick={() => setRole('hr')}
          className={`flex items-center justify-center gap-2 py-1.5 rounded-lg text-xs font-bold transition-all ${role === 'hr' ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          <Building className="w-4 h-4" />
          <span>Company HR</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
        {/* Basic Fields */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Full Name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/40 bg-background text-sm"
              required
              disabled={loading}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email Address</label>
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

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Password</label>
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
        </div>

        {/* STUDENT CONDITIONAL FIELDS */}
        {role === 'student' && (
          <div className="space-y-3 p-3 bg-muted/40 rounded-xl border border-dashed">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Student Academic Profile</p>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Roll Number</label>
                <input
                  type="text"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  placeholder="22CSE105"
                  className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                >
                  <option value="CSE">CSE</option>
                  <option value="ECE">ECE</option>
                  <option value="EEE">EEE</option>
                  <option value="ME">ME</option>
                  <option value="CE">CE</option>
                  <option value="IT">IT</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Graduation Year</label>
                <input
                  type="number"
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  placeholder="2026"
                  className="w-full px-2 py-1.5 border rounded-lg bg-background text-xs"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Current CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  placeholder="8.50"
                  className="w-full px-2 py-1.5 border rounded-lg bg-background text-xs"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Active Backlogs</label>
                <input
                  type="number"
                  min="0"
                  value={backlogs}
                  onChange={(e) => setBacklogs(e.target.value)}
                  placeholder="0"
                  className="w-full px-2 py-1.5 border rounded-lg bg-background text-xs"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* HR RECRUITER CONDITIONAL FIELDS */}
        {role === 'hr' && (
          <div className="space-y-3 p-3 bg-muted/40 rounded-xl border border-dashed">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">HR Company Branding</p>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Company Name</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Google LLC"
                  className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Industry Sector</label>
                <input
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="Technology / SaaS"
                  className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">HR Email Address</label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="recruiting@google.com"
                  className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">HR Phone Number</label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+1-555-0199"
                  className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase">Corporate Website</label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://careers.google.com"
                className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase">Company Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary of the company culture and focus..."
                rows={2}
                className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs resize-none"
              />
            </div>
          </div>
        )}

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
              <span>Register Now</span>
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
        Already have an account?{' '}
        <Link to="/login" className="text-primary hover:underline font-bold">
          Log In
        </Link>
      </p>
    </div>
  );
};

export default Register;
