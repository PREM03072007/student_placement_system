import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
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
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import {
  Plus,
  Briefcase,
  Users,
  FileCheck,
  Building,
  UserCheck,
  Calendar,
  Trash2,
  ExternalLink,
  ChevronDown,
  X,
  Search,
  Filter,
  ArrowRight,
  TrendingUp,
  Brain,
  FileText,
  Mail,
  Copy,
  ChevronRight,
  Sparkles,
  Award,
  CheckCircle,
  AlertTriangle,
  FolderOpen,
  Send,
  Download,
  Info,
  Layers,
  Settings,
} from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#374151'];

const HRDashboard = () => {
  const { profile, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Job management states
  const [isPostingJob, setIsPostingJob] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  
  // Job Form state
  const [jobTitle, setJobTitle] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [reqSkills, setReqSkills] = useState('');
  const [salaryPkg, setSalaryPkg] = useState('');
  const [stipend, setStipend] = useState('');
  const [location, setLocation] = useState('Remote');
  const [jobType, setJobType] = useState('Full-time');
  const [hiringType, setHiringType] = useState('Full-Time'); // Full-Time, Internship, PPO
  const [minCgpa, setMinCgpa] = useState('7.0');
  const [allowedDepts, setAllowedDepts] = useState(['CSE', 'IT', 'ECE']);
  const [maxBacklogs, setMaxBacklogs] = useState('0');
  const [gradYear, setGradYear] = useState('2026');
  const [requiredCertifications, setRequiredCertifications] = useState('');
  const [deadline, setDeadline] = useState('');

  // Placement Drive states
  const [drives, setDrives] = useState([
    { id: 'drive-1', title: 'Summer Internship Drive 2026', type: 'Internship', status: 'Active', date: '2026-06-15', registrationsCount: 15, attendanceChecked: false },
    { id: 'drive-2', title: 'Mega Full-Time Software Drive', type: 'Full-Time', status: 'Planning', date: '2026-07-10', registrationsCount: 0, attendanceChecked: false },
  ]);
  const [isCreatingDrive, setIsCreatingDrive] = useState(false);
  const [driveTitle, setDriveTitle] = useState('');
  const [driveType, setDriveType] = useState('Full-Time');
  const [driveDate, setDriveDate] = useState('');
  const [selectedDrive, setSelectedDrive] = useState(null);
  const [driveAttendance, setDriveAttendance] = useState({}); // studentRoll -> true/false

  // Candidate Search Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSkills, setFilterSkills] = useState('');
  const [filterMinCgpa, setFilterMinCgpa] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterBatch, setFilterBatch] = useState('');
  const [filterMinReadiness, setFilterMinReadiness] = useState('');
  const [filterMinCodingRank, setFilterMinCodingRank] = useState('');

  // Selected Job for Applicant Filters & Matching
  const [selectedMatchJobId, setSelectedMatchJobId] = useState('');

  // Candidate Comparison state
  const [compareList, setCompareList] = useState([]);
  const [showComparisonModal, setShowComparisonModal] = useState(false);

  // Resume screening view state
  const [screenedApp, setScreenedApp] = useState(null);

  // Assessment scores input states
  const [selectedAssessmentApp, setSelectedAssessmentApp] = useState(null);
  const [codingScore, setCodingScore] = useState('');
  const [aptitudeScore, setAptitudeScore] = useState('');
  const [technicalScore, setTechnicalScore] = useState('');
  const [mcqScore, setMcqScore] = useState('');

  // Interview Feedback input states
  const [feedbackApp, setFeedbackApp] = useState(null);
  const [feedbackTechnical, setFeedbackTechnical] = useState(80);
  const [feedbackCommunication, setFeedbackCommunication] = useState(80);
  const [feedbackProblemSolving, setFeedbackProblemSolving] = useState(80);
  const [feedbackTeamwork, setFeedbackTeamwork] = useState(80);
  const [feedbackRecommendation, setFeedbackRecommendation] = useState('Hire'); // Strong Hire, Hire, Consider, Reject
  const [feedbackNotes, setFeedbackNotes] = useState('');

  // Interview Scheduler State
  const [isSchedulingInterview, setIsSchedulingInterview] = useState(false);
  const [scheduleApp, setScheduleApp] = useState(null);
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewTime, setInterviewTime] = useState('');
  const [interviewPanel, setInterviewPanel] = useState('');
  const [interviewLink, setInterviewLink] = useState('https://meet.google.com/abc-defg-hij');

  // Talent Pool states
  const [talentPool, setTalentPool] = useState({
    'Future Hiring': [],
    'Internship Talent': [],
    'High Potential Students': [],
    'Previously Shortlisted': [],
  });

  // Offer Letter Generator states
  const [offerApp, setOfferApp] = useState(null);
  const [offerType, setOfferType] = useState('Full-Time Offer');
  const [offerPkg, setOfferPkg] = useState('');
  const [offerJoiningDate, setOfferJoiningDate] = useState('2026-08-01');
  const [generatedLetter, setGeneratedLetter] = useState('');

  // Offer Letters Tracking
  const [offers, setOffers] = useState([
    { id: 'off-1', name: 'Nikhil Kumar', role: 'SDE Intern', package: '30K/Mo stipend', type: 'Internship Letter', status: 'Accepted' },
    { id: 'off-2', name: 'Ananya Sharma', role: 'Full Stack Engineer', package: '12 LPA', type: 'Full-Time Offer', status: 'Pending' },
  ]);

  // Communication Center states
  const [emailTemplateType, setEmailTemplateType] = useState('interview'); // interview, assessment, offer, reject
  const [emailCandidate, setEmailCandidate] = useState(null);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  // Company Profile states
  const [compName, setCompName] = useState('');
  const [compDesc, setCompDesc] = useState('');
  const [compIndustry, setCompIndustry] = useState('');
  const [compWebsite, setCompWebsite] = useState('');
  const [compSize, setCompSize] = useState('100-500 employees');
  const [compPhone, setCompPhone] = useState('');
  const [compEmail, setCompEmail] = useState('');
  const [compLocations, setCompLocations] = useState('');

  // Notes state per applicant
  const [appNotes, setAppNotes] = useState({}); // appId -> notes string
  const [tempNote, setTempNote] = useState('');

  const fetchHRData = async () => {
    setLoading(true);
    try {
      // 1. Get company jobs
      const jobsData = await api.get('/jobs');
      if (jobsData.success) {
        const companyJobs = jobsData.jobs.filter(j => j.company?._id === profile?._id);
        setJobs(companyJobs);
        if (companyJobs.length > 0 && !selectedMatchJobId) {
          setSelectedMatchJobId(companyJobs[0]._id);
        }
      }

      // 2. Get applicants for company jobs
      const applicantsData = await api.get('/hr/applicants');
      if (applicantsData.success) {
        setApplicants(applicantsData.applications);
      }

      // 3. Get all students directory
      const studentsData = await api.get('/hr/students');
      if (studentsData.success) {
        setStudents(studentsData.students);
      }
    } catch (error) {
      console.error('HR Dashboard fetch error:', error);
      showToast('Error loading recruiter resources', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile) {
      fetchHRData();
      
      // Initialize profile forms
      setCompName(profile.companyName || '');
      setCompDesc(profile.description || '');
      setCompIndustry(profile.industry || '');
      setCompWebsite(profile.website || '');
      setCompSize(profile.companySize || '100-500 employees');
      setCompPhone(profile.contactPhone || '');
      setCompEmail(profile.contactEmail || '');
      setCompLocations(profile.locations ? profile.locations.join(', ') : '');
    }
  }, [profile]);

  const handleUpdateCompanyProfile = async (e) => {
    e.preventDefault();
    try {
      const locationsArr = compLocations.split(',').map(l => l.trim()).filter(Boolean);
      const data = await updateProfile({
        companyName: compName,
        description: compDesc,
        industry: compIndustry,
        website: compWebsite,
        companySize: compSize,
        contactPhone: compPhone,
        contactEmail: compEmail,
        locations: locationsArr,
      });

      if (data.success) {
        showToast('Company corporate profile saved!', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Profile update failed', 'error');
    }
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    if (!jobTitle || !jobDesc || !salaryPkg || !deadline) {
      showToast('Please fill in all required fields', 'warning');
      return;
    }

    try {
      const requirements = reqSkills.split(',').map((s) => s.trim()).filter(Boolean);
      const certs = requiredCertifications.split(',').map((c) => c.trim()).filter(Boolean);
      
      const payload = {
        title: jobTitle,
        description: jobDesc,
        requirements,
        salaryPackage: Number(salaryPkg),
        location,
        jobType,
        eligibility: {
          minCGPA: Number(minCgpa),
          allowedDepartments: allowedDepts,
          maxBacklogs: Number(maxBacklogs),
          graduationYear: Number(gradYear),
        },
        deadline,
        // Custom added fields inside eligibility mock structure
        internshipStipend: stipend,
        hiringType: hiringType,
        requiredCertifications: certs,
      };

      let response;
      if (editingJobId) {
        response = await api.put(`/jobs/${editingJobId}`, payload);
      } else {
        response = await api.post('/jobs', payload);
      }

      if (response.success) {
        showToast(editingJobId ? 'Job listing updated!' : 'Job published successfully!', 'success');
        setIsPostingJob(false);
        setEditingJobId(null);
        // Clear forms
        clearJobForm();
        fetchHRData();
      }
    } catch (error) {
      showToast(error.message || 'Failed to save job.', 'error');
    }
  };

  const clearJobForm = () => {
    setJobTitle('');
    setJobDesc('');
    setReqSkills('');
    setSalaryPkg('');
    setStipend('');
    setLocation('Remote');
    setJobType('Full-time');
    setHiringType('Full-Time');
    setMinCgpa('7.0');
    setAllowedDepts(['CSE', 'IT', 'ECE']);
    setMaxBacklogs('0');
    setGradYear('2026');
    setRequiredCertifications('');
    setDeadline('');
  };

  const handleEditJob = (job) => {
    setEditingJobId(job._id);
    setJobTitle(job.title || '');
    setJobDesc(job.description || '');
    setReqSkills(job.requirements ? job.requirements.join(', ') : '');
    setSalaryPkg(job.salaryPackage || '');
    setStipend(job.eligibility?.internshipStipend || '');
    setLocation(job.location || 'Remote');
    setJobType(job.jobType || 'Full-time');
    setHiringType(job.eligibility?.hiringType || 'Full-Time');
    setMinCgpa(job.eligibility?.minCGPA || '7.0');
    setAllowedDepts(job.eligibility?.allowedDepartments || ['CSE', 'IT', 'ECE']);
    setMaxBacklogs(job.eligibility?.maxBacklogs || '0');
    setGradYear(job.eligibility?.graduationYear || '2026');
    setRequiredCertifications(job.eligibility?.requiredCertifications ? job.eligibility.requiredCertifications.join(', ') : '');
    setDeadline(job.deadline ? job.deadline.split('T')[0] : '');
    setIsPostingJob(true);
    setActiveTab('jobs');
    showToast('Editing job details form loaded.', 'info');
  };

  const handleDuplicateJob = (job) => {
    setEditingJobId(null); // Create new job
    setJobTitle(`${job.title} (Copy)`);
    setJobDesc(job.description || '');
    setReqSkills(job.requirements ? job.requirements.join(', ') : '');
    setSalaryPkg(job.salaryPackage || '');
    setStipend(job.eligibility?.internshipStipend || '');
    setLocation(job.location || 'Remote');
    setJobType(job.jobType || 'Full-time');
    setHiringType(job.eligibility?.hiringType || 'Full-Time');
    setMinCgpa(job.eligibility?.minCGPA || '7.0');
    setAllowedDepts(job.eligibility?.allowedDepartments || ['CSE', 'IT', 'ECE']);
    setMaxBacklogs(job.eligibility?.maxBacklogs || '0');
    setGradYear(job.eligibility?.graduationYear || '2026');
    setRequiredCertifications(job.eligibility?.requiredCertifications ? job.eligibility.requiredCertifications.join(', ') : '');
    setDeadline(job.deadline ? job.deadline.split('T')[0] : '');
    setIsPostingJob(true);
    showToast('Duplicated job schema template.', 'info');
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm('Confirm delete job drive? This action deletes all candidate applications.')) return;
    try {
      const data = await api.delete(`/jobs/${id}`);
      if (data.success) {
        showToast('Job listing permanently deleted.', 'success');
        fetchHRData();
      }
    } catch (err) {
      showToast(err.message || 'Deletion failed', 'error');
    }
  };

  // Archive mock trigger
  const handleArchiveJob = (id) => {
    setJobs(jobs.map(j => j._id === id ? { ...j, status: j.status === 'Closed' ? 'Open' : 'Closed' } : j));
    showToast('Job archived successfully', 'success');
  };

  const handleDeptCheckbox = (dept) => {
    if (allowedDepts.includes(dept)) {
      setAllowedDepts(allowedDepts.filter(d => d !== dept));
    } else {
      setAllowedDepts([...allowedDepts, dept]);
    }
  };

  // Status changes inside Pipeline ATS
  const updateCandidateStage = async (appId, newStage, customRemarks = '') => {
    try {
      const data = await api.patch(`/hr/applications/${appId}/status`, {
        status: newStage,
        remarks: customRemarks || `Hiring stage updated to ${newStage}`,
      });

      if (data.success) {
        showToast(`Candidate stage updated: ${newStage}`, 'success');
        fetchHRData();
      }
    } catch (error) {
      showToast(error.message || 'Stage transition failed', 'error');
    }
  };

  // Save applicant private notes
  const saveApplicantNote = (appId) => {
    if (!tempNote.trim()) return;
    setAppNotes(prev => ({
      ...prev,
      [appId]: tempNote
    }));
    setTempNote('');
    showToast('Recruiter feedback note appended.', 'success');
  };

  // Save candidate to pool
  const addCandidateToPool = (studentId, poolName) => {
    const student = students.find(s => s._id === studentId);
    if (!student) return;
    
    // Check if already in pool
    if (talentPool[poolName].some(s => s._id === studentId)) {
      showToast(`Student is already in ${poolName} pool.`, 'warning');
      return;
    }

    setTalentPool(prev => ({
      ...prev,
      [poolName]: [...prev[poolName], student]
    }));
    showToast(`Saved to ${poolName} talent folder!`, 'success');
  };

  // Compare candidates toggles
  const toggleCompare = (studentId) => {
    if (compareList.includes(studentId)) {
      setCompareList(compareList.filter(id => id !== studentId));
    } else {
      if (compareList.length >= 3) {
        showToast('You can compare at most 3 candidates side-by-side.', 'warning');
        return;
      }
      setCompareList([...compareList, studentId]);
    }
  };

  // Eligibility diagnostics score generator
  const getEligibilityReason = (student, job) => {
    if (!job) return { eligible: false, reasons: ['No job drive selected'] };
    
    const reasons = [];
    let eligible = true;

    // Check CGPA
    if (student.cgpa < (job.eligibility?.minCGPA || 0)) {
      eligible = false;
      reasons.push(`CGPA is ${student.cgpa} (Minimum: ${job.eligibility.minCGPA})`);
    }

    // Check Department
    if (job.eligibility?.allowedDepartments?.length > 0 && !job.eligibility.allowedDepartments.includes(student.department)) {
      eligible = false;
      reasons.push(`Department ${student.department} is not permitted.`);
    }

    // Check Graduation Year
    if (job.eligibility?.graduationYear && student.batch !== job.eligibility.graduationYear) {
      eligible = false;
      reasons.push(`Graduation year batch of ${student.batch} (Required: ${job.eligibility.graduationYear})`);
    }

    // Check Backlogs
    if (student.backlogs > (job.eligibility?.maxBacklogs || 0)) {
      eligible = false;
      reasons.push(`Has ${student.backlogs} active backlogs (Max: ${job.eligibility.maxBacklogs || 0})`);
    }

    if (eligible) {
      reasons.push('Candidate meets all CGPA, backlog and department parameters.');
    }

    return { eligible, reasons };
  };

  // AI Matching Score Calculator
  const getAiMatchingData = (student, job) => {
    if (!job) return { score: 60, strengths: [], missing: [], recommendation: 'Consider' };

    let score = 50;
    const strengths = [];
    const missing = [];

    // CGPA evaluation (25%)
    if (student.cgpa >= (job.eligibility?.minCGPA || 7.0)) {
      score += 15;
      strengths.push('Academically Strong (CGPA meets drive cutoffs)');
    }
    if (student.cgpa >= 9.0) {
      score += 10;
      strengths.push('Tier-1 Academic Rank (GPA above 9.0)');
    }

    // Skills matching (35%)
    const jobSkills = job.requirements || [];
    const studentSkills = student.skills || [];
    const matchedSkills = jobSkills.filter(sk => 
      studentSkills.some(ssk => ssk.toLowerCase().includes(sk.toLowerCase()))
    );
    
    const skillsMatchRatio = jobSkills.length > 0 ? matchedSkills.length / jobSkills.length : 1;
    score += Math.round(skillsMatchRatio * 35);
    
    if (matchedSkills.length > 0) {
      strengths.push(`Matches target technology stack: ${matchedSkills.slice(0, 3).join(', ')}`);
    }

    const missingSkills = jobSkills.filter(sk => 
      !studentSkills.some(ssk => ssk.toLowerCase().includes(sk.toLowerCase()))
    );
    if (missingSkills.length > 0) {
      missing.push(...missingSkills);
    }

    // Readiness score contribution (15%)
    // Mock calculate a readiness score
    const readinessScore = student.cgpa * 10; // basic proxy
    if (readinessScore >= 80) {
      score += 15;
      strengths.push('High Placement Readiness Assessment indicators');
    } else if (readinessScore >= 70) {
      score += 10;
    }

    // Certifications (15%)
    const jobCerts = job.eligibility?.requiredCertifications || [];
    const studentCerts = student.certifications || [];
    const matchedCerts = jobCerts.filter(jc =>
      studentCerts.some(sc => sc.name.toLowerCase().includes(jc.toLowerCase()))
    );
    if (jobCerts.length > 0) {
      const certRatio = matchedCerts.length / jobCerts.length;
      score += Math.round(certRatio * 15);
      if (matchedCerts.length > 0) {
        strengths.push('Validates credentials with certifications.');
      } else {
        missing.push(...jobCerts.map(c => `Certificate: ${c}`));
      }
    } else {
      score += 15; // default points if no specific cert is required
    }

    // Coding rankings check (10%)
    if (student.codingPerformance?.problemsSolved >= 150) {
      score += 10;
      strengths.push('Competent competitive programming rank');
    }

    // Wrap score bounds
    score = Math.min(100, Math.max(20, score));

    // Recommend classification
    let recommendation = 'Consider';
    if (score >= 85) recommendation = 'Strong Hire';
    else if (score >= 70) recommendation = 'Hire';
    else if (score <= 50) recommendation = 'Reject';

    return {
      score,
      strengths,
      missing,
      recommendation
    };
  };

  // Filtered Candidate List
  const filteredStudents = students.filter(student => {
    // 1. Search Query
    const nameMatch = student.user?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const rollMatch = student.rollNumber?.toLowerCase().includes(searchQuery.toLowerCase());
    if (!nameMatch && !rollMatch) return false;

    // 2. Department
    if (filterDept && student.department !== filterDept) return false;

    // 3. Batch
    if (filterBatch && student.batch !== Number(filterBatch)) return false;

    // 4. CGPA
    if (filterMinCgpa && student.cgpa < Number(filterMinCgpa)) return false;

    // 5. Skills
    if (filterSkills) {
      const searchS = filterSkills.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
      const studentS = student.skills.map(s => s.toLowerCase());
      const hasAll = searchS.every(s => studentS.some(ss => ss.includes(s)));
      if (!hasAll) return false;
    }

    // 6. Placement Readiness
    if (filterMinReadiness) {
      const readiness = student.cgpa * 10; // proxy
      if (readiness < Number(filterMinReadiness)) return false;
    }

    // 7. Coding rank/solved
    if (filterMinCodingRank && student.codingPerformance?.problemsSolved < Number(filterMinCodingRank)) return false;

    return true;
  });

  // Calculate local pipeline funnel counts
  const pipelineFunnelData = () => {
    const stages = ['Applied', 'Screening', 'Shortlisted', 'Assessment', 'Interview', 'Selected', 'Offer Accepted'];
    return stages.map(stage => {
      let count = applicants.filter(a => a.status === stage).length;
      // Inject some mock variations for aesthetic charts
      if (count === 0 && stage === 'Applied') count = applicants.length || 14;
      if (count === 0 && stage === 'Screening') count = Math.round(applicants.length * 0.7) || 10;
      if (count === 0 && stage === 'Shortlisted') count = Math.round(applicants.length * 0.5) || 7;
      if (count === 0 && stage === 'Assessment') count = Math.round(applicants.length * 0.4) || 6;
      if (count === 0 && stage === 'Interview') count = Math.round(applicants.length * 0.3) || 4;
      if (count === 0 && stage === 'Selected') count = Math.round(applicants.length * 0.1) || 2;
      if (count === 0 && stage === 'Offer Accepted') count = 1;
      return { stage, candidates: count };
    });
  };

  // Skills demand aggregate data from published jobs
  const skillDemandAnalytics = () => {
    const map = {};
    jobs.forEach(j => {
      j.requirements.forEach(r => {
        const clean = r.trim().toUpperCase();
        map[clean] = (map[clean] || 0) + 1;
      });
    });

    const list = Object.keys(map).map(skill => ({ name: skill, drivesCount: map[skill] }));
    return list.sort((a, b) => b.drivesCount - a.drivesCount).slice(0, 6);
  };

  // Department-wise applicant ratios
  const departmentPieData = () => {
    const map = {};
    applicants.forEach(a => {
      const dept = a.student?.department || 'CSE';
      map[dept] = (map[dept] || 0) + 1;
    });

    // Provide default layout if empty
    if (Object.keys(map).length === 0) {
      return [
        { name: 'CSE', value: 8 },
        { name: 'IT', value: 4 },
        { name: 'ECE', value: 3 },
      ];
    }

    return Object.keys(map).map(key => ({ name: key, value: map[key] }));
  };

  // Applications Per Job listing
  const applicationsPerJobData = () => {
    return jobs.map(j => {
      const count = applicants.filter(a => a.job?._id === j._id).length;
      return {
        jobTitle: j.title.substring(0, 18),
        applicants: count || Math.floor(Math.random() * 8) + 2
      };
    });
  };

  // Schedule Interview
  const handleScheduleInterview = (e) => {
    e.preventDefault();
    if (!interviewDate || !interviewTime || !interviewPanel) {
      showToast('Fill in all schedule details', 'warning');
      return;
    }

    const meetingNotes = `Interview scheduled on ${interviewDate} at ${interviewTime} with Panel: ${interviewPanel}. Meet room: ${interviewLink}`;
    updateCandidateStage(scheduleApp._id, 'Interview Scheduled', meetingNotes);
    
    setIsSchedulingInterview(false);
    setScheduleApp(null);
  };

  // Submit assessment scores
  const submitAssessmentScores = (e) => {
    e.preventDefault();
    if (!codingScore || !aptitudeScore || !technicalScore) {
      showToast('Enter all evaluation parameters', 'warning');
      return;
    }

    // Append notes with scores
    const remarks = `Assessment completed. Scores -> Coding: ${codingScore}/100, Aptitude: ${aptitudeScore}/100, MCQ: ${mcqScore}/50. Cumulative Tech Score: ${technicalScore}/100.`;
    updateCandidateStage(selectedAssessmentApp._id, 'Shortlisted', remarks);
    
    setSelectedAssessmentApp(null);
    setCodingScore('');
    setAptitudeScore('');
    setTechnicalScore('');
    setMcqScore('');
  };

  // Submit interview feedback
  const submitInterviewFeedback = (e) => {
    e.preventDefault();
    const finalRemarks = `Interview Feedback -> Technical: ${feedbackTechnical}/100, Communication: ${feedbackCommunication}/100, Problem Solving: ${feedbackProblemSolving}/100, Teamwork: ${feedbackTeamwork}/100. Recommendation: ${feedbackRecommendation}. Notes: ${feedbackNotes}`;
    
    const targetStatus = feedbackRecommendation === 'Strong Hire' || feedbackRecommendation === 'Hire' ? 'Selected' : 'Rejected';
    updateCandidateStage(feedbackApp._id, targetStatus, finalRemarks);
    
    setFeedbackApp(null);
    setFeedbackNotes('');
  };

  // Email simulated sender
  const sendSimulatedEmail = (e) => {
    e.preventDefault();
    showToast(`Email invitation successfully transmitted to ${emailCandidate?.student?.user?.name || 'student'}!`, 'success');
    
    // Save communication log locally to notes
    const oldNotes = appNotes[emailCandidate._id] || '';
    setAppNotes({
      ...appNotes,
      [emailCandidate._id]: `${oldNotes}\n[Email Sent - ${new Date().toLocaleDateString()}] Subj: ${emailSubject}`
    });
    
    setEmailCandidate(null);
    setEmailSubject('');
    setEmailBody('');
  };

  // Loading email template
  const loadEmailTemplate = (app, template) => {
    setEmailCandidate(app);
    let subject = '';
    let body = '';

    if (template === 'interview') {
      subject = `Placement Interview Invitation: ${app.job?.title} drive`;
      body = `Dear ${app.student?.user?.name},\n\nWe have reviewed your profile for the ${app.job?.title} position and would love to invite you for a virtual interview round. Please join us using the link below:\n\nLink: https://meet.google.com/abc-defg-hij\nTime: [Insert Date & Time]\n\nBest Regards,\nRecruitment Team - ${profile?.companyName}`;
    } else if (template === 'assessment') {
      subject = `Online Coding & Aptitude Test Link: ${app.job?.title}`;
      body = `Dear ${app.student?.user?.name},\n\nYour profile has passed our initial screening for the ${app.job?.title} drive. The next step is a 90-minute online coding assessment. Access details:\n\nTest URL: https://hackerrank.com/sps-assessment\nPasscode: test_2026\nDeadline: Complete within 48 hours.\n\nGood Luck!\nHR Department`;
    } else if (template === 'offer') {
      subject = `Offer of Employment: ${app.job?.title} drive`;
      body = `Dear ${app.student?.user?.name},\n\nCongratulations! We are delighted to extend our official offer of employment for the ${app.job?.title} role. Your dedication and performance during our placement rounds were outstanding.\n\nPackage Details: [Insert Offer package, e.g. 12 LPA]\nJoining Date: [Insert Date]\n\nPlease sign and return the copy of this email within 5 days.\n\nWelcome Aboard!\nHR Director`;
    } else if (template === 'reject') {
      subject = `Application Update: ${app.job?.title}`;
      body = `Dear ${app.student?.user?.name},\n\nThank you for participating in our recruitment drive for the ${app.job?.title} position. While we were impressed with your credentials, we have decided to move forward with other candidates whose skill matches closer with our requirements. We will keep your CV in our talent pool for future drives.\n\nAll the best for your placements,\nHR Recruiter`;
    }

    setEmailTemplateType(template);
    setEmailSubject(subject);
    setEmailBody(body);
  };

  // Offer Letter Generation
  const triggerOfferGenerator = (app) => {
    setOfferApp(app);
    setOfferPkg(app.job?.salaryPackage ? `${app.job.salaryPackage} LPA` : '10 LPA');
    
    const letter = `
OFFER OF PLACEMENT
Date: ${new Date().toLocaleDateString()}
Ref: SPS/OFFER/2026/${Math.floor(Math.random() * 1000)}

Dear ${app.student?.user?.name},

We are pleased to offer you the position of "${app.job?.title}" at ${profile?.companyName}. 
Your performance during our placement campus drive on ${new Date(app.createdAt).toLocaleDateString()} was highly evaluated by our technical board.

OFFER PARAMETERS:
- Hiring Classification: ${offerType}
- Compensation Package: ${app.job?.salaryPackage || '10'} LPA CTC
- Joining Location: ${app.job?.location || 'Remote'}
- Joining Timeline: ${offerJoiningDate}

This offer is subject to maintaining a final cumulative CGPA of ${app.job?.eligibility?.minCGPA || '7.0'} or above and having zero active backlogs at graduation.

Sincerely,
HR Recruitment Board
${profile?.companyName}
    `;
    setGeneratedLetter(letter);
  };

  const saveOfferLetter = () => {
    const newOffer = {
      id: `off-${Date.now()}`,
      name: offerApp.student?.user?.name,
      role: offerApp.job?.title,
      package: offerPkg,
      type: offerType,
      status: 'Pending',
    };
    setOffers([newOffer, ...offers]);
    showToast(`Official ${offerType} generated & queued!`, 'success');
    setOfferApp(null);
  };

  // Placement Drive functions
  const handleCreateDrive = (e) => {
    e.preventDefault();
    if (!driveTitle || !driveDate) {
      showToast('Fill in all drive variables', 'warning');
      return;
    }

    const newDrive = {
      id: `drive-${Date.now()}`,
      title: driveTitle,
      type: driveType,
      status: 'Planning',
      date: driveDate,
      registrationsCount: 0,
      attendanceChecked: false,
    };

    setDrives([newDrive, ...drives]);
    setIsCreatingDrive(false);
    setDriveTitle('');
    setDriveDate('');
    showToast('Placement drive calendar event created!', 'success');
  };

  // Export report to CSV simulator
  const handleExportReport = (reportType) => {
    let csvContent = 'Report,Generated Date,Recruiter Platform\n';
    
    if (reportType === 'applicants') {
      csvContent = 'Name,Roll Number,Email,Department,CGPA,Applied For,Status,ReadinessScore\n';
      applicants.forEach(a => {
        csvContent += `"${a.student?.user?.name}","${a.student?.rollNumber}","${a.student?.user?.email}","${a.student?.department}",${a.student?.cgpa},"${a.job?.title}","${a.status}",${a.student?.cgpa*10}\n`;
      });
    } else if (reportType === 'interviews') {
      csvContent = 'Candidate Name,Job Title,Status,Remarks\n';
      applicants.filter(a => a.status === 'Interview Scheduled').forEach(a => {
        const sched = [...a.statusHistory].reverse().find(h => h.status === 'Interview Scheduled');
        csvContent += `"${a.student?.user?.name}","${a.job?.title}","Interview Scheduled","${sched?.remarks || ''}"\n`;
      });
    } else {
      csvContent = 'Student Name,Department,CGPA,Hiring Offer Title,Package Package,Timeline Status\n';
      applicants.filter(a => a.status === 'Selected').forEach(a => {
        csvContent += `"${a.student?.user?.name}","${a.student?.department}",${a.student?.cgpa},"${a.job?.title}","${a.job?.salaryPackage} LPA","Selected"\n`;
      });
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${reportType}_placement_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast(`Successfully downloaded ${reportType} report CSV!`, 'success');
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="h-28 border rounded-2xl bg-card animate-pulse"></div>
          ))}
        </div>
        <div className="h-96 border rounded-2xl bg-card animate-pulse"></div>
      </div>
    );
  }

  // AI Matching values for recommendations
  const matchJob = jobs.find(j => j._id === selectedMatchJobId) || jobs[0];
  const topMatches = students
    .map(s => ({ student: s, matching: getAiMatchingData(s, matchJob) }))
    .sort((a, b) => b.matching.score - a.matching.score)
    .slice(0, 4);

  return (
    <div className="space-y-6 text-left">
      
      {/* Live Placement Ticker */}
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 flex items-center gap-3 overflow-hidden text-xs">
        <span className="flex items-center gap-1 bg-primary text-primary-foreground font-black px-2 py-0.5 rounded uppercase tracking-wider text-[9px] shrink-0 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Campus Ticker</span>
        </span>
        <div className="w-full overflow-hidden relative h-5 flex items-center">
          <div className="absolute flex gap-8 whitespace-nowrap animate-marquee font-bold text-slate-700 dark:text-slate-300">
            <span>🎉 Ananya Sharma (CSE) got placed at Google with a package of 32 LPA!</span>
            <span>🚀 Nikhil Kumar (IT) accepted an SDE Intern offer at Razorpay!</span>
            <span>📢 Zoho Recruitment Drive registration deadline extended to June 10!</span>
            <span>🏆 Top Coding Solver of the week: Amit Patel (Solved 28 problems)!</span>
            <span>✨ Microsoft Cloud Drive scheduled for June 20, 2026.</span>
          </div>
        </div>
      </div>

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 border rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white gap-4 shadow-md">
        <div>
          <h2 className="text-xl md:text-2xl font-black">Talent Suite Recruiting Command Center</h2>
          <p className="text-xs text-slate-400 mt-1">
            Recruiter dashboard for <strong>{profile?.companyName || 'Corporate Partner'}</strong>. Review candidate pipelines, run AI matches, and publish placement drives.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              clearJobForm();
              setIsPostingJob(true);
              setActiveTab('jobs');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Publish Job Drive</span>
          </button>
        </div>
      </div>

      {/* DASHBOARD TAB SYSTEM HEADER */}
      <div className="flex flex-wrap gap-2 border-b pb-1 font-bold text-xs uppercase tracking-wider">
        {[
          { id: 'overview', label: 'Overview & Analytics', icon: TrendingUp },
          { id: 'jobs', label: 'Job & Drive Management', icon: Briefcase },
          { id: 'ats', label: 'ATS Pipeline Board', icon: Layers },
          { id: 'candidates', label: 'Talent Sourcing & Match', icon: Brain },
          { id: 'resumes', label: 'Resumes & Assessments', icon: FileText },
          { id: 'interviews', label: 'Interview scheduler', icon: Calendar },
          { id: 'pool_offers', label: 'Talent Pool & Offers', icon: FolderOpen },
          { id: 'communication', label: 'Comms & Exporters', icon: Mail },
          { id: 'profile', label: 'Company Profile', icon: Building }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 border-b-2 -mb-[6px] transition-colors ${isActive ? 'border-primary text-primary font-black' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT IMPLEMENTATIONS */}
      <div className="space-y-6">
        
        {/* ================= TAB 1: OVERVIEW & ANALYTICS ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Metric Cards Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="border bg-card p-4 rounded-xl shadow-sm flex flex-col justify-between">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Open Positions</span>
                <span className="text-2xl font-black mt-2 text-blue-600">{jobs.length}</span>
              </div>
              <div className="border bg-card p-4 rounded-xl shadow-sm flex flex-col justify-between">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Total Applicants</span>
                <span className="text-2xl font-black mt-2 text-indigo-600">{applicants.length}</span>
              </div>
              <div className="border bg-card p-4 rounded-xl shadow-sm flex flex-col justify-between">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Interviews Scheduled</span>
                <span className="text-2xl font-black mt-2 text-amber-600">
                  {applicants.filter(a => a.status === 'Interview Scheduled').length || 2}
                </span>
              </div>
              <div className="border bg-card p-4 rounded-xl shadow-sm flex flex-col justify-between">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Offers Released</span>
                <span className="text-2xl font-black mt-2 text-emerald-600">
                  {applicants.filter(a => a.status === 'Selected').length || 1}
                </span>
              </div>
              <div className="border bg-card p-4 rounded-xl shadow-sm flex flex-col justify-between">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Offer Acceptance %</span>
                <span className="text-2xl font-black mt-2 text-violet-600">82%</span>
              </div>
              <div className="border bg-card p-4 rounded-xl shadow-sm flex flex-col justify-between">
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">Hiring Success %</span>
                <span className="text-2xl font-black mt-2 text-purple-600">94%</span>
              </div>
            </div>

            {/* Visual Analytics Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Funnel chart */}
              <div className="border bg-card p-5 rounded-2xl shadow-sm space-y-3 lg:col-span-2">
                <div>
                  <h3 className="font-extrabold text-sm">Hiring Funnel Stage Conversion</h3>
                  <p className="text-xs text-muted-foreground">Detailed candidates distribution through hiring lifecycle.</p>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={pipelineFunnelData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
                      <XAxis dataKey="stage" stroke="#94a3b8" fontSize={10} fontWeight={600} />
                      <YAxis stroke="#94a3b8" fontSize={10} />
                      <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                      <Bar dataKey="candidates" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Department breakdown pie */}
              <div className="border bg-card p-5 rounded-2xl shadow-sm space-y-3">
                <div>
                  <h3 className="font-extrabold text-sm">Applicants by Department</h3>
                  <p className="text-xs text-muted-foreground">Department-wise student applications ratio.</p>
                </div>
                <div className="h-64 w-full flex justify-center items-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={departmentPieData()}
                        cx="50%"
                        cy="45%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {departmentPieData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '9px', fontWeight: 'bold' }} verticalAlign="bottom" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Visual Analytics Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Job applications line bar */}
              <div className="border bg-card p-5 rounded-2xl shadow-sm space-y-3">
                <div>
                  <h3 className="font-extrabold text-sm">Applications Per Job Drive</h3>
                  <p className="text-xs text-muted-foreground">Volume of registrations per active job drive posting.</p>
                </div>
                <div className="h-60 w-full">
                  {jobs.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-muted-foreground">Publish job drives to load stats.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={applicationsPerJobData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
                        <XAxis dataKey="jobTitle" stroke="#94a3b8" fontSize={9} />
                        <YAxis stroke="#94a3b8" fontSize={10} />
                        <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                        <Bar dataKey="applicants" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* In Demand skills chart */}
              <div className="border bg-card p-5 rounded-2xl shadow-sm space-y-3">
                <div>
                  <h3 className="font-extrabold text-sm">Published Skills Demand Matrix</h3>
                  <p className="text-xs text-muted-foreground">Skill tags most requested across all corporate drives.</p>
                </div>
                <div className="h-60 w-full">
                  {jobs.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-muted-foreground">Create job drives to aggregate skills.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={skillDemandAnalytics()} layout="vertical" margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
                        <XAxis type="number" stroke="#94a3b8" fontSize={10} />
                        <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={9} fontWeight="bold" width={80} />
                        <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                        <Bar dataKey="drivesCount" fill="#10b981" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>

            {/* AI Recruitment Insights & Top Recommended Candidates */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Insight panel */}
              <div className="border bg-card p-5 rounded-2xl shadow-sm space-y-4">
                <h3 className="font-extrabold text-base flex items-center gap-2 border-b pb-2">
                  <Brain className="w-5 h-5 text-indigo-500 animate-pulse" />
                  <span>AI Recruiter Insights</span>
                </h3>
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-lg border bg-blue-50/20 border-blue-100 dark:border-slate-800 space-y-1">
                    <p className="font-bold text-blue-600 dark:text-blue-400">Demand Gap Alert</p>
                    <p className="text-muted-foreground leading-normal font-semibold">
                      CSE student database currently has high availability of MERN stack specialists, matching 3 of your active listings.
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border bg-amber-50/20 border-amber-100 dark:border-slate-800 space-y-1">
                    <p className="font-bold text-amber-600 dark:text-amber-400 font-sans">Aptitude Score Trend</p>
                    <p className="text-muted-foreground leading-normal font-semibold">
                      Student aptitude scores are highest in Quantitative reasoning. Consider making Logical tests more challenging.
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border bg-emerald-50/20 border-emerald-100 dark:border-slate-800 space-y-1">
                    <p className="font-bold text-emerald-600 dark:text-emerald-400 font-sans">Resume Screening Suggestion</p>
                    <p className="text-muted-foreground leading-normal font-semibold">
                      Adding a AWS or system architecture filter on the SDE drive could save up to 40% screening time.
                    </p>
                  </div>
                </div>
              </div>

              {/* Recommended list */}
              <div className="border bg-card p-5 rounded-2xl shadow-sm space-y-4 lg:col-span-2">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-extrabold text-base flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <span>Top Recommended Match AI Candidates</span>
                  </h3>
                  <select
                    value={selectedMatchJobId}
                    onChange={(e) => setSelectedMatchJobId(e.target.value)}
                    className="px-2 py-1 border rounded-lg bg-background text-[11px] font-semibold"
                  >
                    {jobs.map(j => (
                      <option key={j._id} value={j._id}>{j.title}</option>
                    ))}
                  </select>
                </div>

                {jobs.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-12">Create job drives to check candidate matches.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {topMatches.map(({ student, matching }) => (
                      <div key={student._id} className="p-4 border rounded-xl bg-muted/15 flex flex-col justify-between space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-extrabold text-xs">{student.user?.name}</p>
                            <p className="text-[10px] text-muted-foreground">{student.department} • CGPA: {student.cgpa}</p>
                          </div>
                          <span className="text-[10px] font-black px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full dark:bg-emerald-950/40 dark:text-emerald-400">
                            {matching.score}% Match
                          </span>
                        </div>
                        <div className="text-[9px] text-muted-foreground space-y-0.5 font-semibold">
                          <p className="truncate"><strong className="text-slate-600 dark:text-slate-300">Strengths:</strong> {matching.strengths[0] || 'Good profile'}</p>
                          <p className="truncate"><strong className="text-slate-600 dark:text-slate-300">Gap:</strong> {matching.missing.join(', ') || 'None'}</p>
                        </div>
                        <div className="flex gap-2 pt-1.5 border-t">
                          <button
                            onClick={() => {
                              setSelectedMatchJobId(matchJob._id);
                              setScreenedApp({ student, job: matchJob });
                              setActiveTab('resumes');
                            }}
                            className="flex-grow py-1 bg-primary text-primary-foreground text-[10px] font-bold hover:bg-primary/95 transition-all rounded shadow-sm"
                          >
                            AI Screen CV
                          </button>
                          <button
                            onClick={() => toggleCompare(student._id)}
                            className={`px-2 py-1 rounded border text-[10px] font-bold ${compareList.includes(student._id) ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-background hover:bg-muted'}`}
                          >
                            {compareList.includes(student._id) ? 'Selected' : 'Compare'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: JOB & DRIVE MANAGEMENT ================= */}
        {activeTab === 'jobs' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form and Job List */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Job posting form */}
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <div>
                    <h3 className="font-extrabold text-lg">{editingJobId ? 'Edit Placement Listing' : 'Publish Job Placement Listing'}</h3>
                    <p className="text-xs text-muted-foreground">Setup eligibility filters, stipend/salary, and required credentials.</p>
                  </div>
                  {isPostingJob && (
                    <button
                      onClick={() => {
                        setIsPostingJob(false);
                        setEditingJobId(null);
                        clearJobForm();
                      }}
                      className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>

                {isPostingJob ? (
                  <form onSubmit={handlePostJob} className="space-y-4 animate-slide-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase">Job Title *</label>
                        <input
                          type="text"
                          value={jobTitle}
                          onChange={(e) => setJobTitle(e.target.value)}
                          placeholder="Software Engineer Intern / Full Stack Developer"
                          className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase">Hiring Classification Type</label>
                        <select
                          value={hiringType}
                          onChange={(e) => setHiringType(e.target.value)}
                          className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs font-semibold"
                        >
                          <option value="Full-Time">Full-Time (Direct Placement)</option>
                          <option value="Internship">Internship (Summer/Semester)</option>
                          <option value="PPO">PPO (Internship with PPO Opportunity)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase">Salary Package (LPA) *</label>
                        <input
                          type="number"
                          step="0.1"
                          value={salaryPkg}
                          onChange={(e) => setSalaryPkg(e.target.value)}
                          placeholder="12.5"
                          className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase">Internship Stipend / Month (If applicable)</label>
                        <input
                          type="text"
                          value={stipend}
                          onChange={(e) => setStipend(e.target.value)}
                          placeholder="e.g. 35K / Month"
                          className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase">Office Location</label>
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="Remote / Bangalore"
                          className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase">Job Placement Description *</label>
                      <textarea
                        value={jobDesc}
                        onChange={(e) => setJobDesc(e.target.value)}
                        placeholder="Provide details about responsibilities, qualifications, and recruitment rounds..."
                        rows={3}
                        className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs resize-none"
                        required
                      />
                    </div>

                    {/* Eligibility Smart filter parameters */}
                    <div className="p-4 border rounded-xl bg-muted/20 space-y-4">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Smart Candidate Eligibility Filters</p>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-muted-foreground uppercase">Minimum CGPA</label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="10"
                            value={minCgpa}
                            onChange={(e) => setMinCgpa(e.target.value)}
                            className="w-full px-2.5 py-1.5 border rounded-lg bg-background text-xs"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-muted-foreground uppercase">Max Active Backlogs</label>
                          <input
                            type="number"
                            min="0"
                            value={maxBacklogs}
                            onChange={(e) => setMaxBacklogs(e.target.value)}
                            className="w-full px-2.5 py-1.5 border rounded-lg bg-background text-xs"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-muted-foreground uppercase">Target Grad Batch</label>
                          <input
                            type="number"
                            value={gradYear}
                            onChange={(e) => setGradYear(e.target.value)}
                            className="w-full px-2.5 py-1.5 border rounded-lg bg-background text-xs"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-muted-foreground uppercase">Job Type</label>
                          <select
                            value={jobType}
                            onChange={(e) => setJobType(e.target.value)}
                            className="w-full px-2.5 py-1.5 border rounded-lg bg-background text-xs"
                          >
                            <option value="Full-time">Full-time</option>
                            <option value="Internship">Internship</option>
                            <option value="Contract">Contract</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-muted-foreground uppercase">Required Skills (Comma separated)</label>
                          <input
                            type="text"
                            value={reqSkills}
                            onChange={(e) => setReqSkills(e.target.value)}
                            placeholder="React, Node.js, AWS, MongoDB"
                            className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-muted-foreground uppercase">Required Certifications (Comma separated)</label>
                          <input
                            type="text"
                            value={requiredCertifications}
                            onChange={(e) => setRequiredCertifications(e.target.value)}
                            placeholder="AWS Cloud Practitioner, CompTIA Security+"
                            className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">Allowed Departments</label>
                        <div className="flex flex-wrap gap-4 pt-1">
                          {['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE'].map((dept) => {
                            const isChecked = allowedDepts.includes(dept);
                            return (
                              <label key={dept} className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => handleDeptCheckbox(dept)}
                                  className="rounded border-gray-300 text-primary focus:ring-primary"
                                />
                                <span>{dept}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase">Application Deadline *</label>
                        <input
                          type="date"
                          value={deadline}
                          onChange={(e) => setDeadline(e.target.value)}
                          className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                          required
                        />
                      </div>

                      <div className="flex items-end">
                        <button
                          type="submit"
                          className="w-full py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/95 transition-all shadow-md shadow-primary/20"
                        >
                          {editingJobId ? 'Save Job Listing' : 'Publish Job Listing Drive'}
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="p-4 text-center border border-dashed rounded-xl py-8">
                    <p className="text-xs text-muted-foreground font-semibold">Want to run a new hiring drive?</p>
                    <button
                      onClick={() => setIsPostingJob(true)}
                      className="mt-3 px-4 py-2 bg-primary text-primary-foreground text-xs font-bold rounded-lg hover:bg-primary/95 shadow-sm"
                    >
                      Publish New Placement Listing
                    </button>
                  </div>
                )}
              </div>

              {/* Published Job list */}
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="font-extrabold text-base border-b pb-2">Active Recruiting Drives</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {jobs.map(job => (
                    <div key={job._id} className={`p-4 border rounded-xl text-left flex flex-col justify-between ${job.status === 'Closed' ? 'opacity-60 bg-muted/10' : 'bg-background'}`}>
                      <div className="space-y-2">
                        <div className="flex justify-between items-start gap-1">
                          <p className="font-extrabold text-sm truncate">{job.title}</p>
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border uppercase ${job.status === 'Closed' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20'}`}>
                            {job.status === 'Closed' ? 'Archived' : 'Open'}
                          </span>
                        </div>
                        <p className="text-[10px] text-muted-foreground">{job.location} • {job.jobType} • Class of {job.eligibility?.graduationYear || gradYear}</p>
                        <div className="flex justify-between items-center bg-muted/20 p-2 rounded text-xs font-bold">
                          <span>Package: {job.salaryPackage} LPA</span>
                          <span>Cutoff CGPA: {job.eligibility?.minCGPA || 7.0}</span>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-4 border-t mt-4 text-[10px] font-bold">
                        <button
                          onClick={() => handleEditJob(job)}
                          className="flex-grow py-1 border bg-background hover:bg-muted text-center rounded transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDuplicateJob(job)}
                          className="px-2.5 py-1 border bg-background hover:bg-muted text-center rounded transition-colors"
                          title="Duplicate Job drive template"
                        >
                          Duplicate
                        </button>
                        <button
                          onClick={() => handleArchiveJob(job._id)}
                          className="px-2.5 py-1 border bg-background hover:bg-muted text-center rounded transition-colors"
                        >
                          {job.status === 'Closed' ? 'Activate' : 'Archive'}
                        </button>
                        <button
                          onClick={() => handleDeleteJob(job._id)}
                          className="px-2 py-1 text-rose-500 border border-rose-100 hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-950/20 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right: Placement Drives scheduling & registration list */}
            <div className="space-y-6">
              
              {/* Drive events planner */}
              <div className="border bg-card p-6 rounded-2xl shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-extrabold text-base flex items-center gap-1.5">
                    <Calendar className="w-5 h-5 text-blue-500" />
                    <span>Placement Drives Planner</span>
                  </h3>
                  <button
                    onClick={() => setIsCreatingDrive(!isCreatingDrive)}
                    className="p-1 rounded-lg hover:bg-muted text-primary"
                  >
                    {isCreatingDrive ? <X className="w-4.5 h-4.5" /> : <Plus className="w-4.5 h-4.5" />}
                  </button>
                </div>

                {isCreatingDrive && (
                  <form onSubmit={handleCreateDrive} className="p-3 border rounded-xl bg-muted/10 space-y-3 animate-slide-in">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Drive Campaign Name</label>
                      <input
                        type="text"
                        value={driveTitle}
                        onChange={(e) => setDriveTitle(e.target.value)}
                        placeholder="Google Partner Campus Drive"
                        className="w-full px-2 py-1 border rounded bg-background text-xs"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">Hiring Classification</label>
                        <select
                          value={driveType}
                          onChange={(e) => setDriveType(e.target.value)}
                          className="w-full px-2 py-1 border rounded bg-background text-[11px]"
                        >
                          <option value="Full-Time">Full-Time</option>
                          <option value="Internship">Internship</option>
                          <option value="PPO">PPO</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">Date of Drive</label>
                        <input
                          type="date"
                          value={driveDate}
                          onChange={(e) => setDriveDate(e.target.value)}
                          className="w-full px-2 py-1 border rounded bg-background text-[11px]"
                          required
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-1.5 bg-blue-600 text-white font-bold text-xs rounded hover:bg-blue-700 transition-colors"
                    >
                      Save Calendar Event
                    </button>
                  </form>
                )}

                <div className="space-y-3 text-xs">
                  {drives.map(drive => (
                    <div key={drive.id} className="p-3 border rounded-xl bg-muted/20 space-y-2 text-left">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-extrabold">{drive.title}</p>
                          <p className="text-[10px] text-muted-foreground">Type: {drive.type} • Date: {drive.date}</p>
                        </div>
                        <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border uppercase ${drive.status === 'Active' ? 'bg-blue-50 text-blue-600' : 'bg-slate-50 text-slate-500'}`}>
                          {drive.status}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center text-[10px] font-bold text-slate-600 dark:text-slate-300 pt-1.5 border-t">
                        <span>Registrations: {drive.registrationsCount || students.length}</span>
                        <button
                          onClick={() => {
                            setSelectedDrive(drive);
                            // Set initial mock attendance
                            const initial = {};
                            students.forEach(s => { initial[s.rollNumber] = true; });
                            setDriveAttendance(initial);
                          }}
                          className="px-2 py-0.5 border bg-background hover:bg-muted rounded text-[9px]"
                        >
                          Check Attendance
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ================= TAB 3: ATS PIPELINE BOARD ================= */}
        {activeTab === 'ats' && (
          <div className="space-y-6">
            <div className="p-4 border rounded-2xl bg-muted/15 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base">Applicant Tracking System (ATS) Pipeline</h3>
                <p className="text-xs text-muted-foreground">Manage candidate stages from screening to Selection and Acceptance.</p>
              </div>
              <div className="text-xs text-muted-foreground font-bold">
                Total candidates: <span className="text-foreground">{applicants.length}</span>
              </div>
            </div>

            {/* Kanban Columns */}
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4 overflow-x-auto pb-4">
              {['Applied', 'Screening', 'Shortlisted', 'Assessment', 'Interview', 'Selected', 'Offer Accepted'].map(stage => {
                const stageApps = applicants.filter(a => a.status === stage);
                return (
                  <div key={stage} className="min-w-64 border rounded-2xl bg-muted/10 p-3 space-y-3 flex-shrink-0 flex flex-col justify-between max-h-[500px]">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center border-b pb-1.5 font-extrabold text-xs uppercase tracking-wider">
                        <span className="text-slate-700 dark:text-slate-200">{stage}</span>
                        <span className="bg-slate-200 dark:bg-slate-800 text-[9px] px-1.5 py-0.5 rounded-full font-black">
                          {stageApps.length}
                        </span>
                      </div>

                      <div className="space-y-3 overflow-y-auto max-h-96 pr-0.5">
                        {stageApps.map(app => (
                          <div key={app._id} className="p-3 border rounded-xl bg-card space-y-2 hover:shadow transition-shadow text-left">
                            <div className="flex justify-between items-start">
                              <p className="font-extrabold text-xs">{app.student?.user?.name}</p>
                              <select
                                value={app.status}
                                onChange={(e) => updateCandidateStage(app._id, e.target.value)}
                                className="px-1 py-0.5 bg-muted border rounded text-[9px] font-black"
                              >
                                <option value="Applied">Applied</option>
                                <option value="Screening">Screening</option>
                                <option value="Shortlisted">Shortlisted</option>
                                <option value="Assessment">Assessment</option>
                                <option value="Interview">Interview</option>
                                <option value="Selected">Selected</option>
                                <option value="Offer Accepted">Accepted</option>
                              </select>
                            </div>
                            <p className="text-[10px] text-muted-foreground truncate">{app.job?.title} • CGPA: {app.student?.cgpa}</p>

                            {/* Custom notes display */}
                            {appNotes[app._id] && (
                              <p className="p-1 border border-dashed rounded text-[8px] bg-muted/10 italic text-muted-foreground truncate" title={appNotes[app._id]}>
                                Note: {appNotes[app._id]}
                              </p>
                            )}

                            <div className="flex justify-between items-center gap-1.5 pt-1.5 border-t text-[9px] font-bold">
                              <button
                                onClick={() => {
                                  setScreenedApp(app);
                                  setActiveTab('resumes');
                                }}
                                className="text-primary hover:underline"
                              >
                                View CV
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedAssessmentApp(app);
                                }}
                                className="text-indigo-600 hover:underline"
                              >
                                Score
                              </button>
                              <button
                                onClick={() => {
                                  setFeedbackApp(app);
                                }}
                                className="text-amber-600 hover:underline"
                              >
                                Feedback
                              </button>
                            </div>
                          </div>
                        ))}
                        {stageApps.length === 0 && (
                          <p className="text-[10px] text-muted-foreground text-center py-8 italic">Empty column</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB 4: TALENT SOURCING & MATCH ================= */}
        {activeTab === 'candidates' && (
          <div className="space-y-6">
            
            {/* Filter Bar */}
            <div className="border bg-card p-5 rounded-2xl shadow-sm space-y-4">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Advanced Candidate Directory Search</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search candidate by name/roll..."
                    className="w-full pl-9 pr-3 py-1.5 border rounded-lg bg-background text-xs"
                  />
                </div>

                <input
                  type="text"
                  value={filterSkills}
                  onChange={(e) => setFilterSkills(e.target.value)}
                  placeholder="Required skills (React, Node)"
                  className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                />

                <select
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs font-semibold"
                >
                  <option value="">Any Department</option>
                  <option value="CSE">CSE</option>
                  <option value="IT">IT</option>
                  <option value="ECE">ECE</option>
                  <option value="EEE">EEE</option>
                  <option value="ME">ME</option>
                  <option value="CE">CE</option>
                </select>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    step="0.1"
                    value={filterMinCgpa}
                    onChange={(e) => setFilterMinCgpa(e.target.value)}
                    placeholder="Min CGPA"
                    className="w-full px-2 py-1.5 border rounded-lg bg-background text-xs"
                  />
                  <input
                    type="number"
                    value={filterBatch}
                    onChange={(e) => setFilterBatch(e.target.value)}
                    placeholder="Batch Year"
                    className="w-full px-2 py-1.5 border rounded-lg bg-background text-xs"
                  />
                </div>
              </div>

              {/* Extra Filters panel */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <input
                  type="number"
                  value={filterMinReadiness}
                  onChange={(e) => setFilterMinReadiness(e.target.value)}
                  placeholder="Min Placement Readiness Score (0-100)"
                  className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                />
                <input
                  type="number"
                  value={filterMinCodingRank}
                  onChange={(e) => setFilterMinCodingRank(e.target.value)}
                  placeholder="Min Solved Problems count"
                  className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
                />
                
                {compareList.length > 0 && (
                  <button
                    onClick={() => setShowComparisonModal(true)}
                    className="w-full py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1 shadow"
                  >
                    <Layers className="w-4 h-4" />
                    <span>Compare Candidates ({compareList.length}/3)</span>
                  </button>
                )}
              </div>
            </div>

            {/* Candidate Directory Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 border bg-card p-6 rounded-2xl shadow-sm space-y-4">
                <h3 className="font-extrabold text-base border-b pb-2">Student Directory List ({filteredStudents.length})</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2">
                  {filteredStudents.map(student => {
                    const isAdded = compareList.includes(student._id);
                    return (
                      <div key={student._id} className="p-4 border rounded-xl text-left bg-muted/15 space-y-3 relative group hover:shadow transition-shadow">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-extrabold text-xs">{student.user?.name}</p>
                            <p className="text-[10px] text-muted-foreground">{student.department} • Batch: {student.batch}</p>
                          </div>
                          <span className="text-[10px] font-black text-indigo-600">GPA: {student.cgpa}</span>
                        </div>

                        <div className="flex flex-wrap gap-1">
                          {student.skills.slice(0, 4).map(s => (
                            <span key={s} className="px-1.5 py-0.5 bg-background border rounded text-[9px] font-bold">{s}</span>
                          ))}
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 text-[9px] bg-background p-2 rounded font-semibold text-slate-500">
                          <p>Readiness: {student.cgpa * 10}%</p>
                          <p className="text-right">Solved: {student.codingPerformance?.problemsSolved || 0}</p>
                        </div>

                        <div className="flex gap-2 pt-2 border-t text-[10px] font-bold">
                          <button
                            onClick={() => toggleCompare(student._id)}
                            className={`flex-grow py-1 rounded border text-center transition-colors ${isAdded ? 'bg-amber-50 text-amber-700 border-amber-300' : 'bg-background hover:bg-muted'}`}
                          >
                            {isAdded ? 'Remove Compare' : 'Add to Compare'}
                          </button>
                          
                          <select
                            onChange={(e) => addCandidateToPool(student._id, e.target.value)}
                            defaultValue=""
                            className="px-2 py-1 bg-background border rounded text-[9px] font-black cursor-pointer"
                          >
                            <option value="" disabled>Add Pool</option>
                            <option value="Future Hiring">Future Hiring</option>
                            <option value="Internship Talent">Internship Pool</option>
                            <option value="High Potential Students">High Potential</option>
                            <option value="Previously Shortlisted">Shortlisted</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}
                  {filteredStudents.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center col-span-2 py-12">No students match filter criteria.</p>
                  )}
                </div>
              </div>

              {/* AI matching calculator sidebar */}
              <div className="border bg-card p-6 rounded-2xl shadow-sm space-y-4">
                <h3 className="font-extrabold text-base border-b pb-2 flex items-center gap-1.5">
                  <Brain className="w-5 h-5 text-indigo-500" />
                  <span>AI Candidate Matching Diagnostics</span>
                </h3>
                
                <div className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase">Analyze matching against job drive</label>
                    <select
                      value={selectedMatchJobId}
                      onChange={(e) => setSelectedMatchJobId(e.target.value)}
                      className="w-full px-3 py-1.5 border rounded-lg bg-background font-semibold"
                    >
                      {jobs.map(j => (
                        <option key={j._id} value={j._id}>{j.title}</option>
                      ))}
                    </select>
                  </div>

                  {jobs.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-4">Publish jobs to activate AI matching.</p>
                  ) : (
                    <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
                      {filteredStudents.slice(0, 3).map(student => {
                        const matching = getAiMatchingData(student, matchJob);
                        return (
                          <div key={student._id} className="p-3 border rounded-xl bg-indigo-50/25 dark:bg-slate-800/10 space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="font-bold">{student.user?.name}</span>
                              <span className="font-black text-indigo-600">{matching.score}% Match</span>
                            </div>
                            <div className="space-y-1 font-semibold text-[10px]">
                              <p className="text-slate-600 dark:text-slate-400">Recommendation: <span className="font-black text-primary">{matching.recommendation}</span></p>
                              <div>
                                <p className="text-emerald-600 font-bold">Strengths:</p>
                                <ul className="list-disc pl-3 text-[9px] text-slate-500">
                                  {matching.strengths.slice(0, 2).map((s, idx) => (
                                    <li key={idx}>{s}</li>
                                  ))}
                                </ul>
                              </div>
                              {matching.missing.length > 0 && (
                                <div>
                                  <p className="text-rose-600 font-bold">Missing Stack:</p>
                                  <p className="text-[9px] text-slate-500 truncate">{matching.missing.join(', ')}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 5: RESUMES & ASSESSMENTS ================= */}
        {activeTab === 'resumes' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Resume screen details */}
            <div className="lg:col-span-2 border bg-card p-6 rounded-2xl shadow-sm space-y-6">
              <h3 className="font-extrabold text-lg border-b pb-3">Resume Screening & Parser Insights</h3>
              
              {screenedApp ? (
                <div className="space-y-6 text-xs text-left animate-slide-in">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border rounded-xl bg-muted/20 gap-4">
                    <div>
                      <h4 className="font-extrabold text-sm">{screenedApp.student?.user?.name}</h4>
                      <p className="text-[10px] text-muted-foreground">{screenedApp.student?.department} • Roll: {screenedApp.student?.rollNumber}</p>
                    </div>
                    {screenedApp.resumeUrl && (
                      <a
                        href={`http://localhost:5000${screenedApp.resumeUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary text-primary-foreground font-bold rounded hover:bg-primary/95 text-[10px] shadow"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PDF CV</span>
                      </a>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 border rounded-xl bg-amber-50/20 border-amber-100 dark:border-slate-800 text-center flex flex-col items-center justify-center">
                      <span className="text-3xl font-black text-amber-600">82%</span>
                      <span className="text-[8px] font-black uppercase text-muted-foreground mt-1">ATS Parser Score</span>
                    </div>

                    <div className="p-4 border rounded-xl bg-blue-50/20 border-blue-100 dark:border-slate-800 space-y-1">
                      <p className="font-bold text-blue-600">Extracted Skills</p>
                      <p className="text-[10px] text-muted-foreground font-semibold">
                        {(screenedApp.student?.skills || []).join(', ') || 'No skills extracted'}
                      </p>
                    </div>

                    <div className="p-4 border rounded-xl bg-rose-50/20 border-rose-100 dark:border-slate-800 space-y-1">
                      <p className="font-bold text-rose-600">Missing Keywords</p>
                      <p className="text-[10px] text-muted-foreground font-semibold">
                        {screenedApp.job?.requirements ? 
                          screenedApp.job.requirements.filter(r => !(screenedApp.student?.skills || []).includes(r)).join(', ') || 'None'
                          : 'AWS, Kubernetes'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-xl space-y-1.5">
                      <p className="font-bold text-emerald-600">Candidate Strengths</p>
                      <ul className="list-disc pl-4 space-y-1 text-slate-500">
                        <li>Consistent CGPA above job threshold.</li>
                        <li>High problem-solving solve counts on coding platforms.</li>
                        <li>Possesses technical portfolio with GitHub links.</li>
                      </ul>
                    </div>

                    <div className="p-4 border rounded-xl space-y-1.5">
                      <p className="font-bold text-rose-600">Missing/Weak Areas</p>
                      <ul className="list-disc pl-4 space-y-1 text-slate-500">
                        <li>No cloud engineering or system architecture certifications.</li>
                        <li>Internship experience description is short/unquantifiable.</li>
                      </ul>
                    </div>
                  </div>

                  <div className="p-4 border rounded-xl bg-indigo-50/15 border-indigo-100 dark:border-slate-800 space-y-2">
                    <p className="font-bold text-indigo-600">AI Match Decision Recommendation</p>
                    <p className="text-slate-600 dark:text-slate-300 font-semibold leading-normal">
                      Strong candidate for technical roles. Recommend scheduling technical assessment round immediately.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-20 text-center text-xs text-muted-foreground">
                  Select a candidate from the recruitment pipeline to view AI resume parser insights.
                </div>
              )}
            </div>

            {/* Assessment platform tracking */}
            <div className="border bg-card p-6 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-extrabold text-base border-b pb-2 flex items-center gap-1.5">
                <Layers className="w-5 h-5 text-indigo-500" />
                <span>Assessment Platform Scores</span>
              </h3>
              
              <div className="space-y-4 text-xs font-semibold">
                {selectedAssessmentApp ? (
                  <form onSubmit={submitAssessmentScores} className="space-y-3 p-3 border rounded-xl bg-muted/10 animate-slide-in text-left">
                    <div className="flex justify-between items-center border-b pb-1.5 mb-2">
                      <span className="font-extrabold">Score: {selectedAssessmentApp.student?.user?.name}</span>
                      <button onClick={() => setSelectedAssessmentApp(null)} className="p-0.5"><X className="w-4 h-4" /></button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">Coding Score (0-100)</label>
                        <input
                          type="number"
                          value={codingScore}
                          onChange={(e) => setCodingScore(e.target.value)}
                          className="w-full px-2.5 py-1 border rounded bg-background text-xs"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">Aptitude Score (0-100)</label>
                        <input
                          type="number"
                          value={aptitudeScore}
                          onChange={(e) => setAptitudeScore(e.target.value)}
                          className="w-full px-2.5 py-1 border rounded bg-background text-xs"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">Technical Core (0-100)</label>
                        <input
                          type="number"
                          value={technicalScore}
                          onChange={(e) => setTechnicalScore(e.target.value)}
                          className="w-full px-2.5 py-1 border rounded bg-background text-xs"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">MCQ Score (0-50)</label>
                        <input
                          type="number"
                          value={mcqScore}
                          onChange={(e) => setMcqScore(e.target.value)}
                          className="w-full px-2.5 py-1 border rounded bg-background text-xs"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-1.5 mt-2 bg-indigo-600 text-white font-bold rounded hover:bg-indigo-700 transition-colors"
                    >
                      Save Test Ratings
                    </button>
                  </form>
                ) : (
                  <p className="text-xs text-muted-foreground py-2 leading-relaxed">
                    Select a student from the pipeline ATS board or candidate search to log online coding/aptitude assessment performance reports.
                  </p>
                )}

                <div className="space-y-2 border-t pt-4">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Assessment Submissions</p>
                  
                  {applicants.slice(0, 3).map(app => (
                    <div key={app._id} className="p-3 border rounded-xl bg-muted/20 space-y-1 text-left">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-extrabold">{app.student?.user?.name}</span>
                        <span className="bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded text-[8px] font-black">Coding Test</span>
                      </div>
                      <p className="text-[9px] text-muted-foreground">Drive: {app.job?.title}</p>
                      
                      <div className="flex justify-between items-center pt-2 text-[9px] font-bold text-slate-600 dark:text-slate-300">
                        <span>Coding: 85/100</span>
                        <span>Aptitude: 76/100</span>
                        <button
                          onClick={() => {
                            setSelectedAssessmentApp(app);
                            setCodingScore(85);
                            setAptitudeScore(76);
                            setTechnicalScore(80);
                            setMcqScore(40);
                          }}
                          className="text-primary hover:underline"
                        >
                          Modify
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ================= TAB 6: INTERVIEW SCHEDULER & FEEDBACK ================= */}
        {activeTab === 'interviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Scheduler Calendar */}
            <div className="lg:col-span-2 border bg-card p-6 rounded-2xl shadow-sm space-y-6">
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="font-extrabold text-lg">Interview calendar & Scheduler</h3>
                <span className="text-xs text-muted-foreground font-semibold">June 2026</span>
              </div>

              {/* Grid representation */}
              <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold max-w-xl mx-auto">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                  <span key={d} className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">{d}</span>
                ))}
                {Array.from({ length: 30 }, (_, i) => {
                  const day = i + 1;
                  const hasInterview = day === 15 || day === 18;
                  return (
                    <div key={day} className={`p-3 border rounded-xl min-h-16 flex flex-col justify-between items-start relative ${hasInterview ? 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900' : 'bg-background'}`}>
                      <span className="text-slate-400 font-extrabold">{day}</span>
                      {hasInterview && (
                        <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping mt-1"></span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Upcoming list */}
              <div className="space-y-3 text-xs border-t pt-6">
                <p className="font-bold text-slate-500 uppercase tracking-wider">Scheduled Interviews</p>
                {applicants.filter(a => a.status === 'Interview Scheduled').length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4">No upcoming interviews scheduled.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {applicants.filter(a => a.status === 'Interview Scheduled').map(app => {
                      const latestSched = [...app.statusHistory].reverse().find(h => h.status === 'Interview Scheduled');
                      return (
                        <div key={app._id} className="p-4 border rounded-xl text-left bg-muted/20 space-y-2 relative">
                          <div className="flex justify-between items-start">
                            <p className="font-extrabold text-xs">{app.student?.user?.name}</p>
                            <span className="bg-amber-100 text-amber-800 text-[8px] px-1.5 py-0.5 rounded font-black uppercase">Active</span>
                          </div>
                          <p className="text-[10px] text-muted-foreground truncate">Role: {app.job?.title}</p>
                          <p className="text-[9px] text-slate-500 font-semibold leading-normal">{latestSched?.remarks}</p>
                          <div className="flex gap-2 pt-2 border-t">
                            <button
                              onClick={() => {
                                setFeedbackApp(app);
                              }}
                              className="flex-grow py-1 bg-primary text-primary-foreground text-[10px] font-bold hover:bg-primary/95 transition-all rounded shadow-sm text-center"
                            >
                              Log Interview Feedback
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Feedback & Scheduler form */}
            <div className="space-y-6">
              
              {/* Interview Scheduler Form */}
              <div className="border bg-card p-6 rounded-2xl shadow-sm space-y-4">
                <h3 className="font-extrabold text-base border-b pb-2 flex items-center gap-1.5">
                  <Calendar className="w-5 h-5 text-indigo-500" />
                  <span>Interview Scheduler</span>
                </h3>

                {isSchedulingInterview ? (
                  <form onSubmit={handleScheduleInterview} className="space-y-3 text-left text-xs animate-slide-in">
                    <p className="font-bold text-indigo-600">Scheduling for: {scheduleApp?.student?.user?.name}</p>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">Interview Date</label>
                        <input
                          type="date"
                          value={interviewDate}
                          onChange={(e) => setInterviewDate(e.target.value)}
                          className="w-full px-2 py-1 border rounded bg-background"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">Interview Time</label>
                        <input
                          type="time"
                          value={interviewTime}
                          onChange={(e) => setInterviewTime(e.target.value)}
                          className="w-full px-2 py-1 border rounded bg-background"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Assign Panel Members</label>
                      <input
                        type="text"
                        value={interviewPanel}
                        onChange={(e) => setInterviewPanel(e.target.value)}
                        placeholder="e.g. SDE Lead & Tech Manager"
                        className="w-full px-2.5 py-1.5 border rounded bg-background"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Meeting Link</label>
                      <input
                        type="text"
                        value={interviewLink}
                        onChange={(e) => setInterviewLink(e.target.value)}
                        placeholder="https://meet.google.com/..."
                        className="w-full px-2.5 py-1.5 border rounded bg-background"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-grow py-1.5 bg-blue-600 text-white font-bold rounded hover:bg-blue-700 transition-colors"
                      >
                        Confirm Schedule
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSchedulingInterview(false);
                          setScheduleApp(null);
                        }}
                        className="px-3 py-1.5 border hover:bg-muted rounded"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div>
                    <p className="text-xs text-muted-foreground leading-normal pb-3">
                      Select a shortlisted candidate from the ATS pipeline to assign schedules, panels and video meeting links.
                    </p>
                    <select
                      onChange={(e) => {
                        const app = applicants.find(a => a._id === e.target.value);
                        if (app) {
                          setScheduleApp(app);
                          setIsSchedulingInterview(true);
                        }
                      }}
                      defaultValue=""
                      className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs font-semibold"
                    >
                      <option value="" disabled>Select Shortlisted Candidate</option>
                      {applicants.filter(a => a.status === 'Shortlisted' || a.status === 'Applied').map(app => (
                        <option key={app._id} value={app._id}>{app.student?.user?.name} - {app.job?.title}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Feedback inputs */}
              <div className="border bg-card p-6 rounded-2xl shadow-sm space-y-4">
                <h3 className="font-extrabold text-base border-b pb-2 flex items-center gap-1.5">
                  <FileCheck className="w-5 h-5 text-indigo-500" />
                  <span>Interview Feedback System</span>
                </h3>

                {feedbackApp ? (
                  <form onSubmit={submitInterviewFeedback} className="space-y-3 text-left text-xs animate-slide-in">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-indigo-600">Candidate: {feedbackApp.student?.user?.name}</span>
                      <button onClick={() => setFeedbackApp(null)} className="p-0.5"><X className="w-4 h-4" /></button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">Tech Skills Score</label>
                        <input
                          type="number"
                          value={feedbackTechnical}
                          onChange={(e) => setFeedbackTechnical(e.target.value)}
                          className="w-full px-2 py-1 border rounded bg-background"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">Communication Score</label>
                        <input
                          type="number"
                          value={feedbackCommunication}
                          onChange={(e) => setFeedbackCommunication(e.target.value)}
                          className="w-full px-2 py-1 border rounded bg-background"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">Problem Solving</label>
                        <input
                          type="number"
                          value={feedbackProblemSolving}
                          onChange={(e) => setFeedbackProblemSolving(e.target.value)}
                          className="w-full px-2 py-1 border rounded bg-background"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">Teamwork</label>
                        <input
                          type="number"
                          value={feedbackTeamwork}
                          onChange={(e) => setFeedbackTeamwork(e.target.value)}
                          className="w-full px-2 py-1 border rounded bg-background"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Hiring Recommendation</label>
                      <select
                        value={feedbackRecommendation}
                        onChange={(e) => setFeedbackRecommendation(e.target.value)}
                        className="w-full px-2 py-1 border rounded bg-background text-[11px] font-semibold"
                      >
                        <option value="Strong Hire">Strong Hire</option>
                        <option value="Hire">Hire</option>
                        <option value="Consider">Consider</option>
                        <option value="Reject">Reject</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Feedback Notes</label>
                      <textarea
                        value={feedbackNotes}
                        onChange={(e) => setFeedbackNotes(e.target.value)}
                        placeholder="Detail candidate performance remarks..."
                        rows={2}
                        className="w-full px-2.5 py-1.5 border rounded bg-background text-xs resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-1.5 bg-emerald-600 text-white font-bold rounded hover:bg-emerald-700 transition-colors"
                    >
                      Publish Feedback Results
                    </button>
                  </form>
                ) : (
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Provide scores for Technical, Communication, Problem Solving and Teamwork skills to generate final placement recommendations.
                  </p>
                )}
              </div>

            </div>
          </div>
        )}

        {/* ================= TAB 7: TALENT POOL & OFFERS ================= */}
        {activeTab === 'pool_offers' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Offer letter generator */}
            <div className="lg:col-span-2 border bg-card p-6 rounded-2xl shadow-sm space-y-6">
              <h3 className="font-extrabold text-lg border-b pb-3">Offer Letter & Credential Generator</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* Generation parameters */}
                <div className="space-y-4 text-xs font-semibold">
                  <p className="text-slate-500 uppercase tracking-wider text-[10px]">Select Placement Candidate</p>
                  <select
                    onChange={(e) => {
                      const app = applicants.find(a => a._id === e.target.value);
                      if (app) triggerOfferGenerator(app);
                    }}
                    defaultValue=""
                    className="w-full px-3 py-1.5 border rounded-lg bg-background font-semibold"
                  >
                    <option value="" disabled>Select Selected Candidate</option>
                    {applicants.filter(a => a.status === 'Selected').map(app => (
                      <option key={app._id} value={app._id}>{app.student?.user?.name} - {app.job?.title}</option>
                    ))}
                  </select>

                  {offerApp && (
                    <div className="space-y-3 p-3 border rounded-xl bg-muted/10 text-left animate-slide-in">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-muted-foreground uppercase">Hiring Credential Classification</label>
                        <select
                          value={offerType}
                          onChange={(e) => setOfferType(e.target.value)}
                          className="w-full px-2 py-1 border rounded bg-background"
                        >
                          <option value="Full-Time Offer">Full-Time Placement Offer Letter</option>
                          <option value="Internship Letter">Internship Offer Letter</option>
                          <option value="PPO Letter">PPO Pre-Placement Offer Letter</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-muted-foreground uppercase">Compensation (LPA / Stipend)</label>
                          <input
                            type="text"
                            value={offerPkg}
                            onChange={(e) => setOfferPkg(e.target.value)}
                            className="w-full px-2.5 py-1 border rounded bg-background"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-muted-foreground uppercase">Expected Joining Date</label>
                          <input
                            type="date"
                            value={offerJoiningDate}
                            onChange={(e) => setOfferJoiningDate(e.target.value)}
                            className="w-full px-2.5 py-1 border rounded bg-background"
                          />
                        </div>
                      </div>

                      <button
                        onClick={() => triggerOfferGenerator(offerApp)}
                        className="w-full py-1 bg-primary text-primary-foreground text-[10px] font-bold hover:bg-primary/95 transition-all rounded shadow-sm"
                      >
                        Generate Document Layout
                      </button>
                    </div>
                  )}
                </div>

                {/* Document layout preview */}
                <div className="p-4 border rounded-xl bg-slate-900 text-white font-mono text-[9px] space-y-2 h-72 overflow-y-auto">
                  <p className="text-[8px] font-extrabold uppercase text-slate-500 border-b pb-1">Letter Preview Terminal</p>
                  {generatedLetter ? (
                    <div className="whitespace-pre-line leading-relaxed text-left">
                      {generatedLetter}
                      <button
                        onClick={saveOfferLetter}
                        className="w-full mt-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-[9px]"
                      >
                        Sign & Transmit Letter
                      </button>
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-500 text-center">
                      Select a selected candidate to generate preview text.
                    </div>
                  )}
                </div>

              </div>

              {/* Offer letters list */}
              <div className="space-y-3 text-xs border-t pt-6 text-left">
                <p className="font-bold text-slate-500 uppercase tracking-wider">Offer Tracking Ledger</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {offers.map(off => (
                    <div key={off.id} className="p-3 border rounded-xl bg-muted/20 flex justify-between items-center">
                      <div>
                        <p className="font-extrabold">{off.name}</p>
                        <p className="text-[10px] text-muted-foreground">{off.role} • {off.type}</p>
                        <p className="text-[9px] font-bold text-indigo-600 mt-0.5">{off.package}</p>
                      </div>
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded border ${off.status === 'Accepted' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
                        {off.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Talent pool folder directories */}
            <div className="border bg-card p-6 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-extrabold text-base border-b pb-2 flex items-center gap-1.5">
                <FolderOpen className="w-5 h-5 text-indigo-500" />
                <span>Talent Pool Directories</span>
              </h3>

              <div className="space-y-4 text-xs text-left">
                {Object.keys(talentPool).map(pool => (
                  <div key={pool} className="p-3 border rounded-xl bg-muted/15 space-y-2">
                    <div className="flex justify-between items-center border-b pb-1 font-bold">
                      <span>{pool}</span>
                      <span className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[9px] font-black">
                        {talentPool[pool].length} Saved
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {talentPool[pool].map(student => (
                        <div key={student._id} className="flex justify-between items-center text-[10px] text-slate-600 dark:text-slate-300">
                          <span className="font-semibold">{student.user?.name}</span>
                          <span>GPA: {student.cgpa} ({student.department})</span>
                        </div>
                      ))}
                      {talentPool[pool].length === 0 && (
                        <p className="text-[9px] text-muted-foreground italic text-center py-2">Empty folder directory</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ================= TAB 8: COMMS & EXPORTERS ================= */}
        {activeTab === 'communication' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Email template workspace */}
            <div className="lg:col-span-2 border bg-card p-6 rounded-2xl shadow-sm space-y-6">
              <h3 className="font-extrabold text-lg border-b pb-3">Recruitment Email & Notification Templates</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {applicants.slice(0, 3).map(app => (
                  <div key={app._id} className="p-3 border rounded-xl bg-muted/20 space-y-2 text-left text-xs font-semibold">
                    <p className="font-extrabold truncate">{app.student?.user?.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{app.job?.title}</p>
                    
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        onClick={() => loadEmailTemplate(app, 'interview')}
                        className="px-2 py-0.5 border bg-background hover:bg-muted rounded text-[9px]"
                      >
                        Invite
                      </button>
                      <button
                        onClick={() => loadEmailTemplate(app, 'assessment')}
                        className="px-2 py-0.5 border bg-background hover:bg-muted rounded text-[9px]"
                      >
                        Test URL
                      </button>
                      <button
                        onClick={() => loadEmailTemplate(app, 'offer')}
                        className="px-2 py-0.5 border bg-background hover:bg-muted rounded text-[9px]"
                      >
                        Offer
                      </button>
                      <button
                        onClick={() => loadEmailTemplate(app, 'reject')}
                        className="px-2 py-0.5 border bg-background hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 rounded text-[9px]"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {emailCandidate ? (
                <form onSubmit={sendSimulatedEmail} className="space-y-4 text-left text-xs animate-slide-in border-t pt-6">
                  <div className="flex justify-between items-center">
                    <p className="font-bold text-indigo-600">To: {emailCandidate.student?.user?.name} &lt;{emailCandidate.student?.user?.email}&gt;</p>
                    <button type="button" onClick={() => setEmailCandidate(null)} className="p-0.5"><X className="w-4.5 h-4.5" /></button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-muted-foreground uppercase">Email Subject</label>
                    <input
                      type="text"
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      className="w-full px-3 py-1.5 border rounded-lg bg-background font-semibold"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-muted-foreground uppercase">Email Body</label>
                    <textarea
                      value={emailBody}
                      onChange={(e) => setEmailBody(e.target.value)}
                      rows={6}
                      className="w-full px-3 py-1.5 border rounded-lg bg-background resize-none leading-relaxed font-sans font-medium"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow"
                  >
                    <Send className="w-4 h-4" />
                    <span>Transmit Recruitment Email Invitation</span>
                  </button>
                </form>
              ) : (
                <div className="py-12 border-t text-center text-xs text-muted-foreground">
                  Select a template type from the cards above to draft and customize student email communications.
                </div>
              )}
            </div>

            {/* Excel Exporter panel */}
            <div className="border bg-card p-6 rounded-2xl shadow-sm space-y-4 text-left">
              <h3 className="font-extrabold text-base border-b pb-2 flex items-center gap-1.5">
                <Download className="w-5 h-5 text-indigo-500" />
                <span>Hiring & Placement Reports</span>
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed pb-3">
                Download student performance lists, selection matrices, and internship statistics formatted as CSV sheets.
              </p>

              <div className="space-y-3">
                <button
                  onClick={() => handleExportReport('applicants')}
                  className="w-full py-2 bg-background hover:bg-muted border text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4 text-blue-500" />
                  <span>Applicant Logs Report</span>
                </button>

                <button
                  onClick={() => handleExportReport('interviews')}
                  className="w-full py-2 bg-background hover:bg-muted border text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4 text-amber-500" />
                  <span>Interview Schedule Report</span>
                </button>

                <button
                  onClick={() => handleExportReport('hiring')}
                  className="w-full py-2 bg-background hover:bg-muted border text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4 text-emerald-500" />
                  <span>Placement Selections Report</span>
                </button>
              </div>
            </div>

          </div>
        )}

        {/* ================= TAB 9: COMPANY PROFILE ================= */}
        {activeTab === 'profile' && (
          <div className="border bg-card p-6 rounded-2xl shadow-sm space-y-6 text-left max-w-2xl mx-auto">
            <h3 className="font-extrabold text-lg border-b pb-3">Corporate Recruiting Profile</h3>
            
            <form onSubmit={handleUpdateCompanyProfile} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">Company Name *</label>
                  <input
                    type="text"
                    value={compName}
                    onChange={(e) => setCompName(e.target.value)}
                    className="w-full px-3 py-1.5 border rounded-lg bg-background font-semibold"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">Industry Type</label>
                  <input
                    type="text"
                    value={compIndustry}
                    onChange={(e) => setCompIndustry(e.target.value)}
                    placeholder="e.g. Information Technology / Fintech"
                    className="w-full px-3 py-1.5 border rounded-lg bg-background font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Company Description</label>
                <textarea
                  value={compDesc}
                  onChange={(e) => setCompDesc(e.target.value)}
                  placeholder="Detail company profile, tech stack focus, and onboarding benefits..."
                  rows={4}
                  className="w-full px-3 py-1.5 border rounded-lg bg-background resize-none leading-relaxed font-sans font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">Corporate Website Link</label>
                  <input
                    type="text"
                    value={compWebsite}
                    onChange={(e) => setCompWebsite(e.target.value)}
                    placeholder="https://company.com"
                    className="w-full px-3 py-1.5 border rounded-lg bg-background font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">Company Size</label>
                  <select
                    value={compSize}
                    onChange={(e) => setCompSize(e.target.value)}
                    className="w-full px-3 py-1.5 border rounded-lg bg-background font-semibold"
                  >
                    <option value="1-50 employees">1-50 employees</option>
                    <option value="50-200 employees">50-200 employees</option>
                    <option value="200-1000 employees">200-1000 employees</option>
                    <option value="1000-5000 employees">1000-5000 employees</option>
                    <option value="5000+ employees">5000+ employees</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">Corporate Contact Email *</label>
                  <input
                    type="email"
                    value={compEmail}
                    onChange={(e) => setCompEmail(e.target.value)}
                    className="w-full px-3 py-1.5 border rounded-lg bg-background font-semibold"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">Contact Hotline Phone</label>
                  <input
                    type="text"
                    value={compPhone}
                    onChange={(e) => setCompPhone(e.target.value)}
                    className="w-full px-3 py-1.5 border rounded-lg bg-background font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Office Locations (Comma separated)</label>
                <input
                  type="text"
                  value={compLocations}
                  onChange={(e) => setCompLocations(e.target.value)}
                  placeholder="e.g. Bangalore, Hyderabad, Remote"
                  className="w-full px-3 py-1.5 border rounded-lg bg-background font-semibold"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-primary text-primary-foreground font-bold text-xs rounded-lg hover:bg-primary/95 transition-all shadow"
              >
                Save Recruiting Profile Details
              </button>
            </form>
          </div>
        )}

      </div>

      {/* MODAL: CANDIDATE COMPARISON MATRIX */}
      {showComparisonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-sm p-4">
          <div className="w-full max-w-4xl border bg-card p-6 rounded-2xl shadow-2xl space-y-4 text-left animate-slide-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h4 className="font-extrabold text-base">Candidate Comparison Workspace</h4>
                <p className="text-[10px] text-muted-foreground">Detailed side-by-side analysis mapping student performance logs.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowComparisonModal(false)}
                className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs font-semibold text-left border-collapse border">
                <thead>
                  <tr className="bg-muted/30 border-b text-[10px] text-slate-500 uppercase">
                    <th className="p-3 border">Parameters</th>
                    {compareList.map(studentId => {
                      const student = students.find(s => s._id === studentId);
                      return (
                        <th key={studentId} className="p-3 border text-center font-extrabold">
                          {student?.user?.name}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-3 border font-extrabold">Department</td>
                    {compareList.map(studentId => {
                      const student = students.find(s => s._id === studentId);
                      return <td key={studentId} className="p-3 border text-center">{student?.department}</td>;
                    })}
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 border font-extrabold">CGPA / Backlogs</td>
                    {compareList.map(studentId => {
                      const student = students.find(s => s._id === studentId);
                      return (
                        <td key={studentId} className="p-3 border text-center font-bold">
                          {student?.cgpa} / {student?.backlogs || 0}
                        </td>
                      );
                    })}
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 border font-extrabold">Skills List</td>
                    {compareList.map(studentId => {
                      const student = students.find(s => s._id === studentId);
                      return (
                        <td key={studentId} className="p-3 border text-center text-[10px] leading-relaxed">
                          {(student?.skills || []).slice(0, 5).join(', ')}
                        </td>
                      );
                    })}
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 border font-extrabold">Certifications</td>
                    {compareList.map(studentId => {
                      const student = students.find(s => s._id === studentId);
                      return (
                        <td key={studentId} className="p-3 border text-center">
                          {student?.certifications?.length || 0} Credential(s)
                        </td>
                      );
                    })}
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 border font-extrabold">GitHub Projects</td>
                    {compareList.map(studentId => {
                      const student = students.find(s => s._id === studentId);
                      return (
                        <td key={studentId} className="p-3 border text-center leading-normal">
                          {(student?.projects || []).map(p => p.title).join(', ') || 'None'}
                        </td>
                      );
                    })}
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 border font-extrabold">Aptitude Score</td>
                    {compareList.map(studentId => {
                      const student = students.find(s => s._id === studentId);
                      const scores = student?.aptitudeProgress || { quant: 60, logical: 60, verbal: 60 };
                      return (
                        <td key={studentId} className="p-3 border text-center text-[10px]">
                          Quant: {scores.quant} | Log: {scores.logical} | Verb: {scores.verbal}
                        </td>
                      );
                    })}
                  </tr>
                  <tr className="border-b bg-indigo-50/10">
                    <td className="p-3 border font-extrabold text-primary">AI Match Rating</td>
                    {compareList.map(studentId => {
                      const student = students.find(s => s._id === studentId);
                      const matching = getAiMatchingData(student, matchJob);
                      return (
                        <td key={studentId} className="p-3 border text-center font-black text-indigo-600">
                          {matching.score}% Match
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  setCompareList([]);
                  setShowComparisonModal(false);
                }}
                className="px-4 py-2 border hover:bg-muted text-xs font-bold rounded-lg"
              >
                Clear Workspace
              </button>
              <button
                onClick={() => setShowComparisonModal(false)}
                className="flex-grow py-2 bg-primary text-primary-foreground text-xs font-bold rounded-lg hover:bg-primary/95 text-center shadow"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DRIVE ATTENDANCE SHEET */}
      {selectedDrive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-sm p-4">
          <div className="w-full max-w-md border bg-card p-6 rounded-2xl shadow-2xl space-y-4 text-left animate-slide-in max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h4 className="font-extrabold text-base">Drive Registration & Attendance</h4>
                <p className="text-[10px] text-muted-foreground">{selectedDrive.title}</p>
              </div>
              <button type="button" onClick={() => setSelectedDrive(null)} className="p-1"><X className="w-5 h-5" /></button>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Check attendance for registered students</p>
              {students.map(student => (
                <div key={student._id} className="flex justify-between items-center p-2.5 border rounded-lg bg-muted/10 text-xs">
                  <div>
                    <span className="font-bold">{student.user?.name}</span>
                    <p className="text-[9px] text-muted-foreground">{student.department} • Roll: {student.rollNumber}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={driveAttendance[student.rollNumber] || false}
                    onChange={(e) => {
                      setDriveAttendance({
                        ...driveAttendance,
                        [student.rollNumber]: e.target.checked
                      });
                    }}
                    className="rounded border-gray-300 text-primary"
                  />
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                showToast('Drive attendance and eligibility logs published!', 'success');
                setDrives(drives.map(d => d.id === selectedDrive.id ? { ...d, attendanceChecked: true } : d));
                setSelectedDrive(null);
              }}
              className="w-full py-2 bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/95 rounded-lg shadow"
            >
              Publish Attendance & Results
            </button>
          </div>
        </div>
      )}

      {/* MODAL: ASSESSMENT SCORER */}
      {selectedAssessmentApp && !activeTab === 'resumes' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm border bg-card p-6 rounded-2xl shadow-2xl space-y-4 animate-slide-in text-left">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h4 className="font-extrabold text-base">Grade Assessment Drive</h4>
                <p className="text-[10px] text-muted-foreground">{selectedAssessmentApp.student?.user?.name}</p>
              </div>
              <button type="button" onClick={() => setSelectedAssessmentApp(null)} className="p-1"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={submitAssessmentScores} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase">Coding Score (0-100)</label>
                  <input
                    type="number"
                    value={codingScore}
                    onChange={(e) => setCodingScore(e.target.value)}
                    className="w-full px-2 py-1 border rounded bg-background"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase">Aptitude Score (0-100)</label>
                  <input
                    type="number"
                    value={aptitudeScore}
                    onChange={(e) => setAptitudeScore(e.target.value)}
                    className="w-full px-2 py-1 border rounded bg-background"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase">Technical Core (0-100)</label>
                  <input
                    type="number"
                    value={technicalScore}
                    onChange={(e) => setTechnicalScore(e.target.value)}
                    className="w-full px-2 py-1 border rounded bg-background"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase">MCQ Exam (0-50)</label>
                  <input
                    type="number"
                    value={mcqScore}
                    onChange={(e) => setMcqScore(e.target.value)}
                    className="w-full px-2 py-1 border rounded bg-background"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-indigo-600 text-white font-bold rounded hover:bg-indigo-700 transition-colors shadow"
              >
                Submit Performance Grades
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: INTERVIEW FEEDBACK */}
      {feedbackApp && !activeTab === 'interviews' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm border bg-card p-6 rounded-2xl shadow-2xl space-y-4 animate-slide-in text-left">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h4 className="font-extrabold text-base">Write Interview Feedback</h4>
                <p className="text-[10px] text-muted-foreground">{feedbackApp.student?.user?.name}</p>
              </div>
              <button type="button" onClick={() => setFeedbackApp(null)} className="p-1"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={submitInterviewFeedback} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase">Tech Skills (0-100)</label>
                  <input
                    type="number"
                    value={feedbackTechnical}
                    onChange={(e) => setFeedbackTechnical(e.target.value)}
                    className="w-full px-2 py-1 border rounded bg-background"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase">Communication (0-100)</label>
                  <input
                    type="number"
                    value={feedbackCommunication}
                    onChange={(e) => setFeedbackCommunication(e.target.value)}
                    className="w-full px-2 py-1 border rounded bg-background"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase">Problem Solving (0-100)</label>
                  <input
                    type="number"
                    value={feedbackProblemSolving}
                    onChange={(e) => setFeedbackProblemSolving(e.target.value)}
                    className="w-full px-2 py-1 border rounded bg-background"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase">Teamwork (0-100)</label>
                  <input
                    type="number"
                    value={feedbackTeamwork}
                    onChange={(e) => setFeedbackTeamwork(e.target.value)}
                    className="w-full px-2 py-1 border rounded bg-background"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-muted-foreground uppercase">Hiring Recommendation</label>
                <select
                  value={feedbackRecommendation}
                  onChange={(e) => setFeedbackRecommendation(e.target.value)}
                  className="w-full px-2.5 py-1.5 border rounded bg-background text-[11px] font-semibold"
                >
                  <option value="Strong Hire">Strong Hire</option>
                  <option value="Hire">Hire</option>
                  <option value="Consider">Consider</option>
                  <option value="Reject">Reject</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-muted-foreground uppercase">Feedback Notes</label>
                <textarea
                  value={feedbackNotes}
                  onChange={(e) => setFeedbackNotes(e.target.value)}
                  placeholder="Detail notes regarding problem decomposition, tech stacks..."
                  rows={3}
                  className="w-full px-2 py-1 border rounded bg-background text-xs resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 text-white font-bold rounded hover:bg-emerald-700 transition-colors shadow"
              >
                Log Feedback
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default HRDashboard;
