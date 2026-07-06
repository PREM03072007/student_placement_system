import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Building, Globe, Phone, ShieldCheck, ShieldAlert } from 'lucide-react';

const ManageCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCompanies = async () => {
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
    fetchCompanies();
  }, []);

  return (
    <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-6 text-left">
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <Building className="w-6 h-6 text-primary" />
            <span>Company Recruiting Partners</span>
          </h2>
          <p className="text-xs text-muted-foreground">List of all companies collaborating on placements.</p>
        </div>
        <span className="bg-primary/10 text-primary text-xs font-black px-2.5 py-1 rounded-full">
          Total: {companies.length} Companies
        </span>
      </div>

      {loading ? (
        <div className="space-y-3 py-6">
          <div className="h-6 bg-muted animate-pulse rounded"></div>
          <div className="h-20 bg-muted animate-pulse rounded"></div>
        </div>
      ) : companies.length === 0 ? (
        <div className="py-12 text-center text-sm text-muted-foreground">
          No corporate companies are registered yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {companies.map((company) => (
            <div key={company._id} className="p-5 border rounded-xl bg-muted/15 flex flex-col justify-between text-left relative group">
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">{company.companyName}</h3>
                    <p className="text-[10px] text-muted-foreground font-bold">{company.industry}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full border ${company.user?.isApproved ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
                    {company.user?.isApproved ? <ShieldCheck className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
                    <span>{company.user?.isApproved ? 'Approved' : 'Pending Approval'}</span>
                  </span>
                </div>

                <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed mt-1">
                  {company.description || 'No company description registered.'}
                </p>
              </div>

              {/* Contacts */}
              <div className="border-t pt-3 mt-4 text-[10px] text-muted-foreground space-y-1 font-semibold">
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>HR Phone: {company.contactPhone || 'N/A'}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                  {company.website ? (
                    <a href={company.website} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                      {company.website}
                    </a>
                  ) : (
                    <span>N/A</span>
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageCompanies;
