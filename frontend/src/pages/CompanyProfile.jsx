import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Building, Save, Globe, Phone, Mail } from 'lucide-react';

const CompanyProfile = () => {
  const { profile, updateProfile, fetchProfile } = useAuth();
  const { showToast } = useToast();

  const [companyName, setCompanyName] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('');
  const [description, setDescription] = useState('');
  const [logo, setLogo] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setCompanyName(profile.companyName || '');
      setWebsite(profile.website || '');
      setIndustry(profile.industry || '');
      setDescription(profile.description || '');
      setLogo(profile.logo || '');
      setContactEmail(profile.contactEmail || '');
      setContactPhone(profile.contactPhone || '');
    }
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!companyName || !contactEmail) {
      showToast('Please fill in Company Name and contact email', 'warning');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        companyName,
        website,
        industry,
        description,
        logo,
        contactEmail,
        contactPhone,
      };

      await updateProfile(payload);
      showToast('Company profile details saved!', 'success');
      fetchProfile();
    } catch (err) {
      showToast(err.message || 'Failed to save company profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-left max-w-2xl mx-auto bg-card border p-8 rounded-2xl shadow-sm">
      
      {/* Header and save */}
      <div className="flex justify-between items-center border-b pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-xl text-primary">
            <Building className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-extrabold text-lg">Company Profile</h2>
            <p className="text-xs text-muted-foreground">Manage corporate branding and recruitment contacts.</p>
          </div>
        </div>
        
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/95 text-xs font-bold rounded-lg shadow-sm"
          disabled={saving}
        >
          {saving ? (
            <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent animate-spin rounded-full"></div>
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>Save Changes</span>
        </button>
      </div>

      <div className="space-y-4 text-xs font-semibold">
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">Company Name *</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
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
              placeholder="e.g. Technology / Fintech"
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-muted-foreground" /> Contact Email *
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-muted-foreground" /> Contact Phone
            </label>
            <input
              type="text"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-muted-foreground" /> Company Website
            </label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://company.com"
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">Logo URL (Optional)</label>
            <input
              type="text"
              value={logo}
              onChange={(e) => setLogo(e.target.value)}
              placeholder="https://company.com/logo.png"
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold text-muted-foreground uppercase">Company Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief profile summary of the company culture, focus areas, and history..."
            rows={4}
            className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs resize-none"
          />
        </div>
      </div>
    </form>
  );
};

export default CompanyProfile;
