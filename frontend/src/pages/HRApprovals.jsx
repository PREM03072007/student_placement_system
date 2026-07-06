import React, { useState, useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { ShieldCheck, CheckSquare, Globe, Mail } from 'lucide-react';

const HRApprovals = () => {
  const { showToast } = useToast();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPendingHRs = async () => {
    setLoading(true);
    try {
      const data = await api.get('/admin/companies');
      if (data.success) {
        setCompanies(data.companies);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingHRs();
  }, []);

  const handleApproveHR = async (userId) => {
    try {
      const data = await api.patch(`/admin/hr/${userId}/approve`, { isApproved: true });
      if (data.success) {
        showToast('HR account approved successfully!', 'success');
        fetchPendingHRs();
      }
    } catch (error) {
      showToast(error.message || 'Approval failed', 'error');
    }
  };

  const pendingList = companies.filter((c) => !c.user?.isApproved);

  return (
    <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-6 text-left max-w-4xl mx-auto">
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-primary" />
            <span>Recruiter Account Approvals</span>
          </h2>
          <p className="text-xs text-muted-foreground">Manage and authorize recruiter logins to publish jobs.</p>
        </div>
        <span className="bg-amber-100 text-amber-800 dark:bg-amber-950/20 dark:text-amber-400 text-xs font-black px-2.5 py-1 rounded-full">
          {pendingList.length} Pending
        </span>
      </div>

      {loading ? (
        <div className="space-y-3 py-6">
          <div className="h-6 bg-muted animate-pulse rounded"></div>
          <div className="h-20 bg-muted animate-pulse rounded"></div>
        </div>
      ) : pendingList.length === 0 ? (
        <div className="py-12 text-center text-sm text-muted-foreground">
          No HR Recruiter accounts are currently pending authorization.
        </div>
      ) : (
        <div className="overflow-x-auto border rounded-xl">
          <table className="w-full text-xs text-left divide-y">
            <thead className="bg-muted/40 uppercase font-bold text-muted-foreground">
              <tr>
                <th className="p-4">Company Name</th>
                <th className="p-4">Recruiter Name</th>
                <th className="p-4">Recruiter Email</th>
                <th className="p-4">Website</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y font-semibold">
              {pendingList.map((company) => (
                <tr key={company._id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 font-bold">{company.companyName}</td>
                  <td className="p-4">{company.user?.name || 'N/A'}</td>
                  <td className="p-4 flex items-center gap-1.5 mt-2">
                    <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>{company.contactEmail}</span>
                  </td>
                  <td className="p-4">
                    {company.website ? (
                      <a href={company.website} target="_blank" rel="noreferrer" className="text-primary flex items-center gap-0.5 hover:underline">
                        <Globe className="w-3 h-3" />
                        <span>Link</span>
                      </a>
                    ) : (
                      <span>N/A</span>
                    )}
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => handleApproveHR(company.user?._id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/95 text-[10px] font-bold transition-all shadow shadow-primary/10"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Approve Access</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default HRApprovals;
