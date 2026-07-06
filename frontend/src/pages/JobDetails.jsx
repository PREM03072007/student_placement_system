import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import {
  Briefcase,
  MapPin,
  Building,
  Calendar,
  CheckCircle,
  XCircle,
  FileBadge,
  Bookmark,
  ShieldAlert,
  GraduationCap,
  ListTodo,
  ExternalLink,
  BookOpen,
} from 'lucide-react';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasApplied, setHasApplied] = useState(false);
  const [appDetails, setAppDetails] = useState(null);

  // AI gap state
  const [skillGap, setSkillGap] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const fetchJobDetails = async () => {
    setLoading(true);
    try {
      // 1. Fetch job description
      const data = await api.get(`/jobs/${id}`);
      if (data.success) {
        setJob(data.job);
      }

      // 2. If student, check if already applied
      if (user?.role === 'student') {
        const appData = await api.get('/students/applications');
        if (appData.success) {
          const applied = appData.applications.find((a) => a.job?._id === id);
          if (applied) {
            setHasApplied(true);
            setAppDetails(applied);
          }
        }
      }
    } catch (error) {
      console.error(error);
      showToast('Error loading job details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchSkillGapAnalysis = async () => {
    if (user?.role !== 'student') return;
    setIsAiLoading(true);
    try {
      const data = await api.post('/ai/skill-gap', { jobId: id });
      if (data.success) {
        setSkillGap(data.gapAnalysis);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsAiLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  useEffect(() => {
    if (job && user?.role === 'student') {
      fetchSkillGapAnalysis();
    }
  }, [job]);

  const handleApply = async () => {
    try {
      const data = await api.post(`/jobs/${id}/apply`);
      if (data.success) {
        showToast('Application submitted successfully!', 'success');
        fetchJobDetails();
      }
    } catch (err) {
      showToast(err.message || 'Smart Eligibility evaluation rejected your submission.', 'error');
    }
  };

  // SMART ELIGIBILITY CHECKS AUDITOR
  const runEligibilityAudit = () => {
    if (!profile || !job) return { eligible: false, audits: [] };

    const { minCGPA, allowedDepartments, maxBacklogs, graduationYear } = job.eligibility;
    const audits = [
      {
        label: `Minimum CGPA (Req: ${minCGPA})`,
        value: `Your CGPA: ${profile.cgpa}`,
        passed: profile.cgpa >= minCGPA,
      },
      {
        label: `Active Backlogs limit (Limit: ${maxBacklogs})`,
        value: `Your Backlogs: ${profile.backlogs}`,
        passed: profile.backlogs <= maxBacklogs,
      },
      {
        label: `Graduation Batch Year (Target: ${graduationYear})`,
        value: `Your Batch: ${profile.batch}`,
        passed: profile.batch === graduationYear,
      },
    ];

    if (allowedDepartments && allowedDepartments.length > 0) {
      audits.push({
        label: `Allowed Branches (${allowedDepartments.join(', ')})`,
        value: `Your Department: ${profile.department}`,
        passed: allowedDepartments.includes(profile.department),
      });
    }

    const eligible = audits.every((a) => a.passed);
    return { eligible, audits };
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
        <p className="text-muted-foreground text-sm font-medium">Fetching job specs...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="p-8 text-center border rounded-2xl glass">
        <h2 className="text-xl font-bold text-rose-500">Job Not Found</h2>
        <p className="text-sm text-muted-foreground mt-2">The placement drive details may have been removed.</p>
      </div>
    );
  }

  const { eligible, audits } = runEligibilityAudit();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
      
      {/* LEFT COLUMN: Main Job descriptions (2/3 width on desktop) */}
      <div className="lg:col-span-2 space-y-6">
        <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-6">
          
          {/* Header */}
          <div className="flex gap-4 items-start border-b pb-6">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black text-lg uppercase flex-shrink-0">
              {job.company?.companyName?.slice(0, 2)}
            </div>
            <div className="min-w-0 space-y-1">
              <h2 className="text-xl font-extrabold truncate">{job.title}</h2>
              <p className="text-sm text-muted-foreground">{job.company?.companyName}</p>
              
              {/* Badges */}
              <div className="flex flex-wrap gap-2 text-[10px] font-bold pt-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 border bg-muted text-foreground rounded-full">
                  <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>{job.location}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 border bg-muted text-foreground rounded-full">
                  <Briefcase className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>{job.jobType}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900 rounded-full">
                  <span>{job.salaryPackage} LPA Package</span>
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-base">Job Overview</h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {job.description}
            </p>
          </div>

          {/* Requirements list */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-base">Required Technologies</h3>
            <div className="flex flex-wrap gap-2">
              {job.requirements.map((req, i) => (
                <span key={i} className="px-3 py-1 bg-muted border font-bold text-xs rounded-lg">
                  {req}
                </span>
              ))}
            </div>
          </div>

          {/* Corporate info */}
          <div className="p-4 border rounded-xl bg-muted/10 space-y-2">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Building className="w-4 h-4" /> Recruiter Details
            </p>
            <p className="text-xs text-muted-foreground">
              {job.company?.description || 'No corporate description registered. Use website link for more details.'}
            </p>
            {job.company?.website && (
              <a
                href={job.company.website}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-primary inline-flex items-center gap-1 hover:underline pt-1"
              >
                <span>Visit Company website</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {/* AI Skill Gap Analyzer Panel (For Students only) */}
        {user?.role === 'student' && (
          <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <FileBadge className="w-5 h-5 text-indigo-500" />
                <span>AI Skill Gap Analyzer</span>
              </h3>
              {skillGap && (
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400">
                  Gap Level: {skillGap.gapPercentage}%
                </span>
              )}
            </div>

            {isAiLoading ? (
              <div className="flex flex-col items-center gap-2 py-6 text-center">
                <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                <span className="text-xs text-muted-foreground font-medium">Comparing profiles...</span>
              </div>
            ) : skillGap ? (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <p className="font-bold text-slate-500 uppercase tracking-wider">Matching Skills ({skillGap.matchingSkills.length})</p>
                    <div className="flex flex-wrap gap-1.5">
                      {skillGap.matchingSkills.length === 0 ? (
                        <span className="text-muted-foreground">None</span>
                      ) : (
                        skillGap.matchingSkills.map(s => (
                          <span key={s} className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900 rounded font-bold">
                            {s}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="font-bold text-slate-500 uppercase tracking-wider text-rose-500">Missing Skills ({skillGap.missingSkills.length})</p>
                    <div className="flex flex-wrap gap-1.5">
                      {skillGap.missingSkills.length === 0 ? (
                        <span className="text-emerald-600 font-bold">Matched all required skills!</span>
                      ) : (
                        skillGap.missingSkills.map(s => (
                          <span key={s} className="px-2 py-0.5 bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900 rounded font-bold">
                            {s}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {skillGap.learningResources.length > 0 && (
                  <div className="border-t pt-4 space-y-3">
                    <p className="font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-primary" /> Learning Paths to cover Gaps
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {skillGap.learningResources.map((res, i) => (
                        <div key={i} className="p-3 border rounded-lg bg-muted/20 space-y-1">
                          <p className="font-extrabold text-slate-800 dark:text-slate-200">{res.skill}</p>
                          <p className="text-[10px] text-muted-foreground leading-normal">{res.resource}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Upload a resume to perform skill comparisons.</p>
            )}
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: Eligibility Audit & Status apply buttons (1/3 width) */}
      <div className="space-y-6">
        
        {/* Placement metadata box */}
        <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4 text-xs font-semibold">
          <h3 className="font-extrabold text-base border-b pb-2">Placement Summary</h3>
          
          <div className="space-y-2.5">
            <div className="flex justify-between">
              <span className="text-muted-foreground font-bold">Annual Salary Offer:</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-black">{job.salaryPackage} LPA</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground font-bold">Job Type:</span>
              <span className="capitalize">{job.jobType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground font-bold">Location:</span>
              <span>{job.location}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground font-bold">Reg. Deadline:</span>
              <span className="text-slate-800 dark:text-slate-100 font-bold">{new Date(job.deadline).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Eligibility Check or Recruiter Overview panel */}
        {user?.role === 'student' ? (
          <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base flex items-center gap-1.5">
              <ListTodo className="w-5 h-5 text-primary" />
              <span>Smart Eligibility</span>
            </h3>

            {/* Checklist audits list */}
            <div className="space-y-3 text-xs">
              {audits.map((audit, i) => (
                <div key={i} className="flex gap-2 items-start justify-between p-2.5 border rounded-xl bg-muted/10">
                  <div className="space-y-0.5">
                    <p className="font-extrabold text-slate-800 dark:text-slate-200">{audit.label}</p>
                    <p className="text-[10px] text-muted-foreground">{audit.value}</p>
                  </div>
                  <div className="flex-shrink-0 mt-0.5">
                    {audit.passed ? (
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-500" />
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Check PDF Resume upload */}
            {!profile?.resumeUrl && (
              <div className="p-3 border border-amber-200 bg-amber-50/50 dark:bg-amber-950/20 dark:border-amber-900 rounded-xl flex items-start gap-2 text-left">
                <ShieldAlert className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] text-amber-700 dark:text-amber-400 font-medium">
                  Please upload a PDF resume in your dashboard profile before you can apply.
                </p>
              </div>
            )}

            {/* Application button triggers */}
            {hasApplied ? (
              <div className="p-4 border border-emerald-100 bg-emerald-50/50 dark:bg-emerald-950/20 dark:border-emerald-900 text-center rounded-xl space-y-1.5">
                <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                  Already Applied
                </span>
                <p className="text-xs font-extrabold">Workflow Stage: {appDetails?.status}</p>
                <p className="text-[10px] text-muted-foreground">Applied on {new Date(appDetails?.createdAt).toLocaleDateString()}</p>
              </div>
            ) : (
              <button
                onClick={handleApply}
                disabled={!eligible || !profile?.resumeUrl}
                className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/95 text-xs transition-all shadow-md shadow-primary/20 disabled:opacity-55 disabled:cursor-not-allowed"
              >
                {!profile?.resumeUrl
                  ? 'Resume PDF Required'
                  : eligible
                  ? 'Apply to Placement Drive'
                  : 'Criteria Unmet (Ineligible)'}
              </button>
            )}
          </div>
        ) : (
          <div className="border bg-card rounded-2xl p-6 shadow-sm text-center text-xs space-y-3">
            <h3 className="font-extrabold text-base text-left border-b pb-2">Recruitment Status</h3>
            <p className="text-muted-foreground text-left">
              You are viewing this listing in <strong className="capitalize text-foreground font-bold">{user?.role} Mode</strong>.
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full py-2 rounded-lg border bg-muted font-bold"
            >
              Back to Recruiter Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobDetails;
