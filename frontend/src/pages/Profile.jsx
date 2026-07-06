import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  Award,
  Trash,
  Plus,
  Save,
  Link,
} from 'lucide-react';

const Profile = () => {
  const { profile, updateProfile, fetchProfile } = useAuth();
  const { showToast } = useToast();

  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [batch, setBatch] = useState(2026);
  const [cgpa, setCgpa] = useState('');
  const [backlogs, setBacklogs] = useState(0);
  const [linkedInUrl, setLinkedInUrl] = useState('');

  // Skill Tags
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');

  // Certifications
  const [certifications, setCertifications] = useState([]);
  const [certName, setCertName] = useState('');
  const [certOrg, setCertOrg] = useState('');
  const [certYear, setCertYear] = useState('2025');
  const [certExpiry, setCertExpiry] = useState('No Expiry');
  const [certCategory, setCertCategory] = useState('Software');

  // Projects
  const [projects, setProjects] = useState([]);
  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projTech, setProjTech] = useState('');
  const [projGithub, setProjGithub] = useState('');
  const [projDemo, setProjDemo] = useState('');

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setRollNumber(profile.rollNumber || '');
      setDepartment(profile.department || 'CSE');
      setBatch(profile.batch || 2026);
      setCgpa(profile.cgpa || '');
      setBacklogs(profile.backlogs || 0);
      setLinkedInUrl(profile.linkedInUrl || '');
      setSkills(profile.skills || []);
      setCertifications(profile.certifications || []);
      setProjects(profile.projects || []);
    }
  }, [profile]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!rollNumber || cgpa === '') {
      showToast('Please fill in Roll Number and CGPA', 'warning');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        rollNumber,
        department,
        batch: Number(batch),
        cgpa: Number(cgpa),
        backlogs: Number(backlogs),
        linkedInUrl,
        skills,
        certifications,
        projects,
      };

      await updateProfile(payload);
      showToast('Profile updated successfully!', 'success');
      fetchProfile();
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Skill Add/Remove
  const addSkill = (e) => {
    e.preventDefault();
    const tag = skillInput.trim();
    if (tag && !skills.includes(tag)) {
      setSkills([...skills, tag]);
      setSkillInput('');
    }
  };

  const removeSkill = (tag) => {
    setSkills(skills.filter(s => s !== tag));
  };

  // Certification Add/Remove
  const addCert = (e) => {
    e.preventDefault();
    if (!certName || !certOrg) {
      showToast('Please provide Certification Name and Authority', 'warning');
      return;
    }
    const newCert = {
      name: certName,
      organization: certOrg,
      year: Number(certYear),
      expiryDate: certExpiry,
      category: certCategory,
    };
    setCertifications([...certifications, newCert]);
    setCertName('');
    setCertOrg('');
    setCertExpiry('No Expiry');
  };

  const removeCert = (idx) => {
    setCertifications(certifications.filter((_, i) => i !== idx));
  };

  // Project Add/Remove
  const addProj = (e) => {
    e.preventDefault();
    if (!projTitle || !projDesc) {
      showToast('Please fill in Project Title and Description', 'warning');
      return;
    }
    const technologies = projTech.split(',').map(s => s.trim()).filter(Boolean);
    const newProj = {
      title: projTitle,
      description: projDesc,
      technologies,
      githubLink: projGithub,
      demoLink: projDemo,
    };
    setProjects([...projects, newProj]);
    setProjTitle('');
    setProjDesc('');
    setProjTech('');
    setProjGithub('');
    setProjDemo('');
  };

  const removeProj = (idx) => {
    setProjects(projects.filter((_, i) => i !== idx));
  };

  return (
    <form onSubmit={handleProfileSave} className="space-y-6 text-left max-w-4xl mx-auto">
      
      {/* Save Trigger Floating/Sticky */}
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h2 className="text-xl font-extrabold">My Academic Profile</h2>
          <p className="text-xs text-muted-foreground">Keep academic parameters updated to ensure accurate smart filters.</p>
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: Academic Details */}
        <div className="border bg-card p-6 rounded-2xl shadow-sm space-y-4 h-fit">
          <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wide border-b pb-2 flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-primary" />
            <span>Academic Performance</span>
          </p>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">Roll Number</label>
            <input
              type="text"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs font-semibold"
            >
              <option value="CSE">CSE</option>
              <option value="IT">IT</option>
              <option value="ECE">ECE</option>
              <option value="EEE">EEE</option>
              <option value="ME">ME</option>
              <option value="CE">CE</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">Graduation Batch Year</label>
            <input
              type="number"
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">Cumulative CGPA</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="10"
              value={cgpa}
              onChange={(e) => setCgpa(e.target.value)}
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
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
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
              required
            />
          </div>

          <div className="space-y-1 pt-2 border-t border-dashed">
            <label className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-blue-600 fill-current" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
              </svg>
              <span>LinkedIn profile Url</span>
            </label>
            <input
              type="url"
              value={linkedInUrl}
              onChange={(e) => setLinkedInUrl(e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
            />
          </div>
        </div>

        {/* RIGHT COLUMN: Skills & Portfolios (2/3 width) */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Skill Tag editor */}
          <div className="border bg-card p-6 rounded-2xl shadow-sm space-y-4">
            <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wide border-b pb-2 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
              <span>Skill Inventory</span>
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Add skill (e.g. JavaScript, Docker)"
                className="flex-grow px-3 py-1.5 border rounded-lg bg-background text-xs"
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-3 py-1.5 bg-muted border font-bold text-xs rounded-lg flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {skills.length === 0 ? (
                <p className="text-xs text-muted-foreground">No skills registered yet.</p>
              ) : (
                skills.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-full text-xs font-bold"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => removeSkill(tag)}
                      className="text-primary hover:text-rose-600 transition-colors"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Projects Editor */}
          <div className="border bg-card p-6 rounded-2xl shadow-sm space-y-4">
            <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wide border-b pb-2 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              <span>Technical Projects Portfolio</span>
            </p>

            {/* List of projects */}
            <div className="space-y-3">
              {projects.length === 0 ? (
                <p className="text-xs text-muted-foreground">No projects registered.</p>
              ) : (
                projects.map((proj, idx) => (
                  <div key={idx} className="p-4 border rounded-xl bg-muted/20 relative group text-left">
                    <button
                      type="button"
                      onClick={() => removeProj(idx)}
                      className="absolute top-2 right-2 p-1.5 rounded-lg border text-rose-500 hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                    <p className="font-extrabold text-xs">{proj.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 leading-normal">{proj.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {(proj.technologies || []).map((t) => (
                        <span key={t} className="px-1.5 py-0.5 border text-[9px] bg-background font-bold rounded">
                          {t}
                        </span>
                      ))}
                    </div>
                    {(proj.githubLink || proj.demoLink) && (
                      <div className="flex gap-3 pt-2 text-[10px] text-primary">
                        {proj.githubLink && (
                          <a href={proj.githubLink} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-0.5 font-bold">
                            GitHub Repository
                          </a>
                        )}
                        {proj.demoLink && (
                          <a href={proj.demoLink} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-0.5 font-bold">
                            Live Demo Link
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Project inputs */}
            <div className="border-t pt-4 space-y-3">
              <p className="text-xs font-bold text-slate-400">Append New Project</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  placeholder="Project Title *"
                  className="px-3 py-1.5 border rounded-lg bg-background text-xs"
                />
                <input
                  type="text"
                  value={projTech}
                  onChange={(e) => setProjTech(e.target.value)}
                  placeholder="Tech Stack (comma separated)"
                  className="px-3 py-1.5 border rounded-lg bg-background text-xs"
                />
              </div>

              <textarea
                value={projDesc}
                onChange={(e) => setProjDesc(e.target.value)}
                placeholder="Short project overview description... *"
                rows={2}
                className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs resize-none"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="url"
                  value={projGithub}
                  onChange={(e) => setProjGithub(e.target.value)}
                  placeholder="GitHub Repository URL"
                  className="px-3 py-1.5 border rounded-lg bg-background text-xs"
                />
                <input
                  type="url"
                  value={projDemo}
                  onChange={(e) => setProjDemo(e.target.value)}
                  placeholder="Live Deployment URL"
                  className="px-3 py-1.5 border rounded-lg bg-background text-xs"
                />
              </div>

              <button
                type="button"
                onClick={addProj}
                className="w-full py-1.5 bg-primary text-primary-foreground font-bold text-xs rounded-lg shadow-sm"
              >
                Append Project
              </button>
            </div>
          </div>

          {/* Certifications Editor */}
          <div className="border bg-card p-6 rounded-2xl shadow-sm space-y-4">
            <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wide border-b pb-2 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-violet-500" />
              <span>Certifications</span>
            </p>

            <div className="space-y-2">
              {certifications.length === 0 ? (
                <p className="text-xs text-muted-foreground">No certifications registered.</p>
              ) : (
                certifications.map((cert, idx) => (
                  <div key={idx} className="p-3 border rounded-xl bg-muted/20 flex justify-between items-center">
                    <div className="text-left">
                      <p className="font-bold text-xs">{cert.name}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {cert.organization} ({cert.year}) • Category: {cert.category || 'Software'} • Exp: {cert.expiryDate || 'No Expiry'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCert(idx)}
                      className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="border-t pt-4 space-y-3">
              <p className="text-xs font-bold text-slate-400">Append New Certification</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={certName}
                  onChange={(e) => setCertName(e.target.value)}
                  placeholder="Certification Name *"
                  className="px-3 py-1.5 border rounded-lg bg-background text-xs"
                />
                <input
                  type="text"
                  value={certOrg}
                  onChange={(e) => setCertOrg(e.target.value)}
                  placeholder="Issuing Authority (e.g. AWS, Udemy) *"
                  className="px-3 py-1.5 border rounded-lg bg-background text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase text-muted-foreground">Issue Year</label>
                  <input
                    type="number"
                    value={certYear}
                    onChange={(e) => setCertYear(e.target.value)}
                    className="w-full px-2.5 py-1.5 border rounded-lg bg-background text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase text-muted-foreground">Expiry Date / Status</label>
                  <input
                    type="text"
                    value={certExpiry}
                    onChange={(e) => setCertExpiry(e.target.value)}
                    placeholder="e.g. 2028-12 / No Expiry"
                    className="w-full px-2.5 py-1.5 border rounded-lg bg-background text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase text-muted-foreground">Skill Category</label>
                  <select
                    value={certCategory}
                    onChange={(e) => setCertCategory(e.target.value)}
                    className="w-full px-2.5 py-1.5 border rounded-lg bg-background text-xs font-semibold"
                  >
                    <option value="Software">Software Engineering</option>
                    <option value="Cloud">Cloud / DevOps</option>
                    <option value="Data">Data Analytics / ML</option>
                    <option value="Cyber">Cybersecurity</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={addCert}
                className="w-full py-1.5 bg-primary text-primary-foreground font-bold text-xs rounded-lg"
              >
                Append Certification
              </button>
            </div>
          </div>

        </div>
      </div>
    </form>
  );
};

export default Profile;
