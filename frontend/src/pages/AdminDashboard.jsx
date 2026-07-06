import React, { useState, useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Users,
  Building,
  Briefcase,
  CheckCircle2,
  CheckSquare,
  FileDown,
  TrendingUp,
  Award,
  AlertCircle,
  ShieldCheck,
  Globe,
} from 'lucide-react';

const AdminDashboard = () => {
  const { showToast } = useToast();

  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    placedStudents: 0,
    inProcessStudents: 0,
    unplacedStudents: 0,
    placementRate: 0,
    totalCompanies: 0,
    totalJobs: 0,
    pendingHRs: 0,
    highestPackage: 0,
    averagePackage: 0,
  });

  const [deptData, setDeptData] = useState([]);
  const [companyData, setCompanyData] = useState([]);
  const [pendingHRsList, setPendingHRsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch admin dashboard details
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const data = await api.get('/admin/dashboard');
      if (data.success) {
        setMetrics(data.metrics);
        setDeptData(data.deptPlacements);
        setCompanyData(data.companyDistribution);
      }

      // Fetch pending HRs
      const companiesData = await api.get('/admin/companies');
      if (companiesData.success) {
        const pending = companiesData.companies.filter(c => !c.user?.isApproved);
        setPendingHRsList(pending);
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
      showToast('Failed to load dashboard metrics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleApproveHR = async (userId) => {
    try {
      const data = await api.patch(`/admin/hr/${userId}/approve`, { isApproved: true });
      if (data.success) {
        showToast('HR Recruiter account approved successfully!', 'success');
        fetchDashboardData();
      }
    } catch (error) {
      showToast(error.message || 'Approval failed', 'error');
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await api.get('/admin/reports/export');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `placement_report_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      showToast('CSV database exported successfully!', 'success');
    } catch (error) {
      showToast('Export failed', 'error');
    }
  };

  // Pie chart colors
  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className="space-y-6">
      
      {/* 1. TOP METRICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Placement Rate */}
        <div className="border bg-card p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Placement Rate</p>
            <p className="text-2xl font-black">{metrics.placementRate}%</p>
          </div>
        </div>

        {/* Total Students */}
        <div className="border bg-card p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Total Batch Size</p>
            <p className="text-2xl font-black">{metrics.totalStudents}</p>
          </div>
        </div>

        {/* Average Package */}
        <div className="border bg-card p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Average Package</p>
            <p className="text-2xl font-black">{metrics.averagePackage} LPA</p>
          </div>
        </div>

        {/* Highest Package */}
        <div className="border bg-card p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Highest Package</p>
            <p className="text-2xl font-black">{metrics.highestPackage} LPA</p>
          </div>
        </div>
      </div>

      {/* Database Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 border rounded-2xl bg-muted/20">
        <div className="text-center sm:border-r border-muted last:border-0">
          <span className="text-xs text-muted-foreground">Companies Active</span>
          <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{metrics.totalCompanies}</p>
        </div>
        <div className="text-center sm:border-r border-muted last:border-0">
          <span className="text-xs text-muted-foreground">Placement Job Offers</span>
          <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{metrics.totalJobs}</p>
        </div>
        <div className="text-center">
          <span className="text-xs text-muted-foreground">Awaiting HR Approvals</span>
          <p className="text-lg font-bold text-amber-600 dark:text-amber-400">{metrics.pendingHRs}</p>
        </div>
      </div>

      {/* 2. ANALYTICS GRAPHS COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Department Placement Chart */}
        <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-extrabold text-base">Department Placements Performance</h3>
            <p className="text-xs text-muted-foreground">Shows total student strength vs placed students count.</p>
          </div>
          
          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
                <XAxis dataKey="department" stroke="#94a3b8" fontSize={11} fontWeight={600} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 600 }} />
                <Bar dataKey="total" name="Total Strength" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="placed" name="Placed Students" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Company Participation Distribution */}
        <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-extrabold text-base">Employer Job Share Distribution</h3>
            <p className="text-xs text-muted-foreground">Relative distribution of posted job opportunities by employer.</p>
          </div>

          <div className="h-72 w-full pt-2 flex flex-col sm:flex-row items-center justify-center">
            {companyData.length === 0 ? (
              <p className="text-xs text-muted-foreground">No participation metrics loaded yet.</p>
            ) : (
              <>
                <div className="h-full w-full sm:w-1/2">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={companyData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="jobs"
                      >
                        {companyData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Custom Legends list */}
                <div className="w-full sm:w-1/2 space-y-2 mt-4 sm:mt-0 pl-0 sm:pl-6 text-left">
                  {companyData.map((entry, idx) => (
                    <div key={entry.name} className="flex items-center gap-2 text-xs font-semibold">
                      <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                      <span className="truncate flex-grow">{entry.name}</span>
                      <span className="text-muted-foreground font-bold">{entry.jobs} Jobs</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 3. FOOTER GRID - Pending approvals vs Exports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Pending HR account approvals (2/3 width on desktop) */}
        <div className="lg:col-span-2 border bg-card rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b pb-3">
            <div>
              <h3 className="font-extrabold text-base">Pending HR Registrations</h3>
              <p className="text-xs text-muted-foreground">Recruiter accounts requesting access approval.</p>
            </div>
            <span className="bg-amber-100 text-amber-800 dark:bg-amber-950/20 dark:text-amber-400 text-xs font-bold px-2 py-0.5 rounded-full">
              {pendingHRsList.length} Pending
            </span>
          </div>

          {pendingHRsList.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground font-medium">
              No HR recruiter accounts are currently awaiting approval.
            </div>
          ) : (
            <div className="divide-y divide-dashed max-h-60 overflow-y-auto pr-1">
              {pendingHRsList.map((company) => (
                <div key={company._id} className="py-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="text-left space-y-0.5">
                    <p className="font-extrabold text-sm">{company.companyName}</p>
                    <p className="text-xs text-muted-foreground">HR: {company.user?.name} ({company.contactEmail})</p>
                    {company.website && (
                      <a href={company.website} target="_blank" rel="noreferrer" className="text-[10px] text-primary flex items-center gap-0.5 hover:underline">
                        <Globe className="w-3 h-3" />
                        <span>Website</span>
                      </a>
                    )}
                  </div>
                  <button
                    onClick={() => handleApproveHR(company.user?._id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/95 transition-all shadow shadow-primary/10"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Approve HR Access</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reports Download box */}
        <div className="border bg-card rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <h3 className="font-extrabold text-base">Export Placements Database</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Generate and download a comprehensive CSV database export containing all registered student profiles, academic CGPAs, departments, and active hiring states.
            </p>
          </div>
          
          <button
            onClick={handleExportCSV}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-50 dark:hover:bg-slate-100 dark:text-slate-900 font-bold text-sm transition-all shadow-lg flex items-center justify-center gap-2"
          >
            <FileDown className="w-5 h-5" />
            <span>Download CSV Database</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
