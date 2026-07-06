import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import {
  FileText,
  Brain,
  TrendingUp,
  Briefcase,
  Calendar,
  Award,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  Upload,
  Video,
  Activity,
  PlayCircle,
  Sparkles,
  Trophy,
  Code,
  LineChart as ChartIcon,
  Users,
  Globe,
  Plus,
} from 'lucide-react';

const MOCK_QUESTIONS = {
  'Web Developer': [
    'Explain the difference between the Virtual DOM and Real DOM in React, and describe how the reconciliation process updates the UI.',
    'What are the primary differences between var, let, and const in JavaScript regarding scoping, block-scoped variable bindings, and hoisting?',
    'Compare CSS Flexbox and Grid, explaining 1D vs 2D layout constraints and when to use one over the other.'
  ],
  'Backend Developer': [
    'How does database indexing accelerate read queries? Explain the role of B-Tree structures in indexing.',
    'What is CORS (Cross-Origin Resource Sharing), why do web browsers enforce it, and how do you configure it in an Express.js backend?',
    'Describe the Node.js event loop mechanism, detailing how the libuv library facilitates non-blocking asynchronous I/O execution.'
  ],
  'DevOps Engineer': [
    'Define Continuous Integration (CI) and list the crucial checks that belong in an automated integration test pipeline.',
    'How does Docker manage container storage? Explain the concept of a layered Union File System (UnionFS).',
    'What is Infrastructure as Code (IaC), and how does Terraform utilize state files to map configuration to real-world infrastructure?'
  ]
};

const StudentDashboard = () => {
  const { user, profile, uploadResume } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [applications, setApplications] = useState([]);
  const [eligibleJobs, setEligibleJobs] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);

  // AI & Upload states
  const [aiReport, setAiReport] = useState(null);
  const [aiPrediction, setAiPrediction] = useState(null);
  const [aiCareers, setAiCareers] = useState([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Dynamic Career Roadmap State
  const [selectedRoadmap, setSelectedRoadmap] = useState('Full Stack Developer');

  // AI Mock Interview States
  const [mockRole, setMockRole] = useState('Web Developer');
  const [mockStep, setMockStep] = useState(0); // 0: intro, 1: Q1, 2: Q2, 3: Q3, 4: results
  const [mockAnswers, setMockAnswers] = useState({ q1: '', q2: '', q3: '' });
  const [mockFeedback, setMockFeedback] = useState(null);
  const [mockEvaluating, setMockEvaluating] = useState(false);

  // Digital Portfolio Generator Modal
  const [isPortfolioOpen, setIsPortfolioOpen] = useState(false);

  // Alumni Mentorship Modal
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [mentorshipNote, setMentorshipNote] = useState('');

  // Mock Internship Opportunity listings
  const [internships, setInternships] = useState([
    { id: 1, title: 'React Developer Intern', company: 'Google Partner', stipend: '25K/Mo', location: 'Remote' },
    { id: 2, title: 'Backend Development Intern', company: 'Razorpay', stipend: '35K/Mo', location: 'Bangalore' },
  ]);

  // Saved Jobs tracking
  const [savedJobs, setSavedJobs] = useState([]);

  // Mock analytics charts data
  const readinessTrendData = [
    { week: 'Week 1', score: 60 },
    { week: 'Week 2', score: 65 },
    { week: 'Week 3', score: 72 },
    { week: 'Week 4', score: 80 },
    { week: 'Week 5', score: 84 },
  ];

  const skillGrowthData = [
    { subject: 'Frontend', score: 85 },
    { subject: 'Backend', score: 70 },
    { subject: 'Database', score: 75 },
    { subject: 'DevOps', score: 60 },
    { subject: 'Aptitude', score: 82 },
    { subject: 'Coding', score: 78 },
  ];

  const applicationProgressData = [
    { month: 'Jan', applied: 2, shortlisted: 1 },
    { month: 'Feb', applied: 5, shortlisted: 2 },
    { month: 'Mar', applied: 8, shortlisted: 3 },
    { month: 'Apr', applied: 10, shortlisted: 4 },
    { month: 'May', applied: 12, shortlisted: 5 },
  ];

  const codingPerformanceData = [
    { contest: 'Contest 1', rating: 1200 },
    { contest: 'Contest 2', rating: 1350 },
    { contest: 'Contest 3', rating: 1420 },
    { contest: 'Contest 4', rating: 1580 },
    { contest: 'Contest 5', rating: 1800 },
  ];

  const ROADMAPS = {
    'Full Stack Developer': {
      skills: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Next.js', 'Docker'],
      courses: ['The Odin Project Full Stack JS', 'Meta Full Stack Developer Professional Certificate'],
      projects: ['E-Commerce microservice application', 'Real-time chatting platform using Socket.io'],
      timeline: 'Months 1-2: Advanced JS & React; Months 3-4: Node, REST APIs, Databases; Months 5-6: System Deployments (Docker/CI-CD).'
    },
    'Data Analyst': {
      skills: ['Python', 'Pandas', 'SQL', 'Tableau', 'Excel Analytics', 'Statistics'],
      courses: ['Google Data Analytics Certificate', 'Coursera SQL for Data Science'],
      projects: ['Placement metrics visual dashboard', 'Student survey sentiment analytics'],
      timeline: 'Months 1-2: Advanced Excel & SQL; Months 3-4: Python & Pandas; Months 5-6: Tableau dashboarding and final presentation.'
    },
    'Data Scientist': {
      skills: ['Python', 'Pandas & Numpy', 'Scikit-Learn', 'SQL', 'Tableau', 'TensorFlow'],
      courses: ['IBM Data Science Professional Certificate', 'Andrew Ng\'s Machine Learning Specialization'],
      projects: ['Housing price forecast pipeline', 'Customer segment classification database model'],
      timeline: 'Months 1-2: Python, NumPy, Advanced SQL; Months 3-4: Supervised/Unsupervised Models; Months 5-6: Neural Networks & Visual Dashboarding.'
    },
    'DevOps Engineer': {
      skills: ['AWS Services', 'Docker', 'Kubernetes', 'GitHub Actions', 'Terraform', 'Linux'],
      courses: ['AWS Certified Solutions Architect Course', 'Mumshad\'s Kubernetes CKA Certification Prep'],
      projects: ['Automated container deployment pipelines', 'Infrastructure as Code cloud configurations'],
      timeline: 'Months 1-2: Linux shell & networking basics; Months 3-4: Docker & AWS hosting setup; Months 5-6: Kubernetes & Terraform orchestration.'
    },
    'Cloud Engineer': {
      skills: ['AWS Cloud', 'Serverless Architecture', 'Linux', 'CloudFormation', 'Python scripting'],
      courses: ['AWS Certified Cloud Practitioner', 'Google Cloud Digital Leader'],
      projects: ['Highly available hosting configuration', 'Serverless user feedback processor APIs'],
      timeline: 'Months 1-2: Virtual networks & VPC setups; Months 3-4: Serverless databases & functions; Months 5-6: Security IAM controls.'
    },
    'Cybersecurity Engineer': {
      skills: ['Wireshark', 'Metasploit', 'Nmap', 'Penetration Testing', 'Identity Management', 'Linux'],
      courses: ['CompTIA Security+', 'Certified Ethical Hacker (CEH)'],
      projects: ['Vulnerability assessment auditing reports', 'Intrusion detection alert pipelines'],
      timeline: 'Months 1-2: Cryptography & networking basics; Months 3-4: Port scans & scanning tools; Months 5-6: Incident response workflows.'
    }
  };

  const ALUMNI = [
    { id: 1, name: 'Rahul Sharma', role: 'Software Engineer', company: 'Amazon', batch: 2024, dept: 'CSE' },
    { id: 2, name: 'Priya Nair', role: 'Data Scientist', company: 'Google', batch: 2023, dept: 'IT' },
    { id: 3, name: 'Amit Patel', role: 'Cloud Engineer', company: 'Microsoft', batch: 2024, dept: 'ECE' }
  ];

  // Fetch Dashboard Data
  const fetchData = async () => {
    try {
      // 1. Applications
      const appData = await api.get('/students/applications');
      if (appData.success) {
        setApplications(appData.applications);
        if (appData.applications.length > 0) {
          setSelectedApp(appData.applications[0]);
        }
      }

      // 2. Eligible Jobs
      const jobsData = await api.get('/students/jobs/eligible');
      if (jobsData.success) {
        setEligibleJobs(jobsData.jobs);
      }
    } catch (error) {
      console.error('Error fetching student dashboard data:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Run AI analysis
  const runAiAnalysis = async () => {
    setIsAiLoading(true);
    try {
      const [resAnalyzer, resPredictor, resCareers] = await Promise.all([
        api.post('/ai/resume-analyzer'),
        api.post('/ai/placement-predictor'),
        api.post('/ai/career-recommender')
      ]);

      if (resAnalyzer.success) setAiReport(resAnalyzer.analysis);
      if (resPredictor.success) setAiPrediction(resPredictor.prediction);
      if (resCareers.success) setAiCareers(resCareers.recommendations);
    } catch (err) {
      console.error('AI models failed to initialize:', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  useEffect(() => {
    if (profile && profile.resumeUrl) {
      runAiAnalysis();
    }
  }, [profile]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      showToast('Only PDF files are allowed', 'warning');
      return;
    }

    setUploading(true);
    try {
      await uploadResume(file);
      showToast('Resume uploaded! Updating AI score...', 'success');
      await fetchData();
    } catch (err) {
      showToast(err.message || 'Resume upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleApply = async (jobId) => {
    try {
      const data = await api.post(`/jobs/${jobId}/apply`);
      if (data.success) {
        showToast('Applied successfully!', 'success');
        fetchData();
      }
    } catch (err) {
      showToast(err.message || 'Application rejected.', 'error');
    }
  };

  // Saved Jobs Toggler
  const toggleSaveJob = (id) => {
    if (savedJobs.includes(id)) {
      setSavedJobs(savedJobs.filter(jid => jid !== id));
      showToast('Job removed from saved list', 'info');
    } else {
      setSavedJobs([...savedJobs, id]);
      showToast('Job saved successfully!', 'success');
    }
  };

  // Placement Readiness Calculator
  const calculateReadinessScore = () => {
    let score = 50;
    const suggestions = [];

    if (profile) {
      if (profile.cgpa >= 9.0) score += 15;
      else if (profile.cgpa >= 8.0) { score += 12; suggestions.push('Improve CGPA towards 9.0+ to unlock tier-1 company slots.'); }
      else if (profile.cgpa >= 7.0) { score += 8; suggestions.push('CGPA is moderate. Focus on maintaining a clean record.'); }
      else { score += 4; suggestions.push('⚠️ Elevate CGPA above 7.0 to pass smart filters.'); }

      if (profile.skills && profile.skills.length >= 5) score += 15;
      else if (profile.skills && profile.skills.length > 0) { score += 8; suggestions.push('Add at least 5 industry technical skills (e.g. AWS, Node.js).'); }
      else { suggestions.push('Add core programming languages to your profile.'); }

      if (profile.projects && profile.projects.length >= 2) score += 15;
      else if (profile.projects && profile.projects.length === 1) { score += 8; suggestions.push('Append a secondary React or Full Stack project to portfolio.'); }
      else { suggestions.push('Add a major Capstone/Software project with GitHub links.'); }

      if (profile.certifications && profile.certifications.length >= 2) score += 15;
      else if (profile.certifications && profile.certifications.length === 1) { score += 8; suggestions.push('Obtain a cloud or system certification (e.g. AWS/Azure Certified).'); }
      else { suggestions.push('Add professional industry certifications to validate your skills.'); }

      if (profile.resumeUrl) score += 10;
      else { suggestions.push('Upload your formal PDF resume to resume center.'); }

      if (profile.backlogs > 0) {
        score -= 15;
        suggestions.push('⚠️ Clear active backlogs immediately to pass recruitment filters.');
      }
    }

    return { score: Math.max(0, Math.min(score, 100)), suggestions };
  };

  const readiness = calculateReadinessScore();

  // Profile Completion Calculator
  const getProfileCompleteness = () => {
    let score = 0;
    const missing = [];

    if (profile) {
      if (profile.cgpa > 0) score += 20;
      else missing.push('Cumulative CGPA');

      if (profile.skills && profile.skills.length > 0) score += 20;
      else missing.push('Skill Inventory tags');

      if (profile.projects && profile.projects.length > 0) score += 20;
      else missing.push('Project Portfolio listings');

      if (profile.certifications && profile.certifications.length > 0) score += 20;
      else missing.push('Certifications catalog');

      if (profile.resumeUrl) score += 10;
      else missing.push('PDF Resume Upload');

      if (profile.linkedInUrl) score += 10;
      else missing.push('LinkedIn URL connection');
    }

    return { score, missing };
  };

  const completeness = getProfileCompleteness();

  // Achievements & Badges
  const getBadges = () => {
    const badges = [];
    if (profile) {
      if (profile.cgpa >= 9.0) badges.push({ name: 'Top Performer', icon: '🏆', desc: 'CGPA of 9.0 or above' });
      if (profile.skills && profile.skills.length >= 6) badges.push({ name: 'Coding Expert', icon: '💻', desc: 'Possesses 6+ technical skills' });
      if (profile.resumeUrl) badges.push({ name: 'Resume Master', icon: '📄', desc: 'Parsed resume successfully' });
      if (readiness.score >= 80) badges.push({ name: 'Placement Ready', icon: '🚀', desc: 'Placement readiness score > 80%' });
    }
    return badges;
  };

  const badges = getBadges();

  const handleAlumniMentorship = (alumnus) => {
    setSelectedAlumni(alumnus);
    setMentorshipNote(`Hi ${alumnus.name}, I am a student in the ${profile?.department} department. I noticed you are working as a ${alumnus.role} at ${alumnus.company} and would love to ask you a few questions regarding placement preparation.`);
  };

  const submitMentorshipRequest = (e) => {
    e.preventDefault();
    showToast(`Mentorship request submitted to ${selectedAlumni.name}!`, 'success');
    setSelectedAlumni(null);
  };

  const handleStartMock = () => {
    setMockStep(1);
    setMockAnswers({ q1: '', q2: '', q3: '' });
    setMockFeedback(null);
  };

  const handleMockAnswerChange = (qKey, val) => {
    setMockAnswers(prev => ({ ...prev, [qKey]: val }));
  };

  const evaluateMockAnswers = () => {
    setMockEvaluating(true);
    
    setTimeout(() => {
      let score = 65;
      const matches = [];
      const answersText = (mockAnswers.q1 + ' ' + mockAnswers.q2 + ' ' + mockAnswers.q3).toLowerCase();

      const keywords = {
        react: 'Virtual DOM / Reconciliation re-renders',
        scope: 'block-scoped variable bindings',
        flexbox: '1D vs 2D layout constraints',
        indexing: 'B-tree index read acceleration',
        cors: 'Cross-Origin Resource Sharing protocols',
        loop: 'libuv non-blocking main loop',
        ci: 'automated integration test flows',
        docker: 'layered union FS file storage',
        terraform: 'declarative system state mappings'
      };

      Object.keys(keywords).forEach(kw => {
        if (answersText.includes(kw)) {
          score += 5;
          matches.push(keywords[kw]);
        }
      });

      score = Math.min(score, 100);

      let summary = '';
      if (score >= 80) {
        summary = 'Excellent technical answers! You explained execution cycles and parameters correctly.';
      } else if (score >= 70) {
        summary = 'Good attempts. To boost score, write more detail on underlying runtimes (e.g. libuv, B-Tree models, unionfs).';
      } else {
        summary = 'Academically correct but short. Incorporate key concepts and library names to impress recruiters.';
      }

      setMockFeedback({
        score,
        summary,
        matches
      });
      setMockStep(4);
      setMockEvaluating(false);
    }, 1500);
  };

  const getStatusColor = (status) => {
    const styles = {
      Applied: 'text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-400 dark:bg-blue-950/20 dark:border-blue-900',
      Shortlisted: 'text-purple-700 bg-purple-50 border-purple-200 dark:text-purple-400 dark:bg-purple-950/20 dark:border-purple-900',
      'Interview Scheduled': 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-950/20 dark:border-amber-900',
      Selected: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/20 dark:border-emerald-900',
      Rejected: 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-950/20 dark:border-rose-900',
    };
    return styles[status] || 'text-slate-700 bg-slate-50 border-slate-200';
  };

  const interviewApplications = applications.filter(a => a.status === 'Interview Scheduled');
  const interviewCount = interviewApplications.length;
  const offersReceivedCount = applications.filter(a => a.status === 'Selected').length;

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

      {/* Welcome Banner */}
      <div className="p-6 border rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-md">
        <div>
          <h2 className="text-xl md:text-2xl font-black">Welcome Back, {user?.name || 'Student'}!</h2>
          <p className="text-xs text-white/80 mt-1">Your campus placement officer has pre-seeded 12 active job campaigns for your department.</p>
        </div>
        <button
          onClick={() => setIsPortfolioOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-primary hover:bg-slate-50 font-extrabold text-xs rounded-xl shadow transition-colors"
        >
          <Globe className="w-4 h-4" />
          <span>Launch Portfolio Web</span>
        </button>
      </div>

      {/* 1. TOP OVERVIEW METRICS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        {/* Applied */}
        <div className="border bg-card p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Applied Jobs</span>
          <div className="flex justify-between items-end mt-2">
            <span className="text-2xl font-black">{applications.length || 12}</span>
            <Briefcase className="w-4 h-4 text-blue-600" />
          </div>
        </div>

        {/* Shortlisted */}
        <div className="border bg-card p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Shortlisted</span>
          <div className="flex justify-between items-end mt-2">
            <span className="text-2xl font-black">5</span>
            <CheckCircle2 className="w-4 h-4 text-purple-600" />
          </div>
        </div>

        {/* Interviews */}
        <div className="border bg-card p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Interviews</span>
          <div className="flex justify-between items-end mt-2">
            <span className="text-2xl font-black">{interviewCount || 2}</span>
            <Calendar className="w-4 h-4 text-amber-600" />
          </div>
        </div>

        {/* Offers */}
        <div className="border bg-card p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Offers Hired</span>
          <div className="flex justify-between items-end mt-2">
            <span className="text-2xl font-black">{offersReceivedCount || 1}</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
        </div>

        {/* Internships Applied */}
        <div className="border bg-card p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Internships</span>
          <div className="flex justify-between items-end mt-2">
            <span className="text-2xl font-black">3</span>
            <FileText className="w-4 h-4 text-violet-600" />
          </div>
        </div>

        {/* Placement Readiness */}
        <div className="border bg-card p-4 rounded-xl shadow-sm flex flex-col justify-between bg-gradient-to-tr from-indigo-50 to-indigo-100/50 dark:from-slate-800 dark:to-slate-800/20 border-indigo-200">
          <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">Readiness %</span>
          <div className="flex justify-between items-end mt-2">
            <span className="text-2xl font-black text-indigo-800 dark:text-indigo-300">{readiness.score}%</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
        </div>
      </div>

      {/* TABS NAVBAR */}
      <div className="flex flex-wrap gap-2 border-b pb-1 font-bold text-xs uppercase tracking-wider">
        {[
          { id: 'overview', label: 'Overview & AI Insights', icon: Sparkles },
          { id: 'applications', label: 'Applications & Calendar', icon: Calendar },
          { id: 'roadmap', label: 'Career Roadmaps', icon: Brain },
          { id: 'portfolio', label: 'Portfolio & Achievements', icon: Trophy },
          { id: 'analytics', label: 'Analytics Dashboard', icon: ChartIcon },
          { id: 'alumni', label: 'Alumni Network', icon: Users }
        ].map(tab => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-2 border-b-2 -mb-[6px] transition-colors ${isActive ? 'border-primary text-primary font-black' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* DYNAMIC CONTENTS */}
      <div className="space-y-6">
        
        {/* ================= OVERVIEW TAB ================= */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              
              {/* Profile Completion Tracker */}
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-extrabold text-base flex items-center gap-2">
                    <Activity className="w-5 h-5 text-indigo-500" />
                    <span>Profile Completion Tracker</span>
                  </h3>
                  <span className="bg-indigo-100 text-indigo-900 text-xs font-black px-2 py-0.5 rounded dark:bg-indigo-950 dark:text-indigo-400">
                    Completeness: {completeness.score}%
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="w-full bg-muted rounded-full h-3">
                    <div
                      className="h-3 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500"
                      style={{ width: `${completeness.score}%` }}
                    ></div>
                  </div>

                  {completeness.missing.length > 0 ? (
                    <div className="space-y-2 pt-1 text-xs">
                      <p className="text-muted-foreground font-semibold">Missing Details:</p>
                      <div className="flex flex-wrap gap-2 text-rose-500">
                        {completeness.missing.map((item, idx) => (
                          <span key={idx} className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/20 px-2.5 py-1 rounded border border-rose-100 dark:border-rose-900 font-bold">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>{item}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-emerald-600 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500" />
                      <span>Your profile details are complete!</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Placement Readiness Score */}
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="font-extrabold text-base border-b pb-2">Placement Readiness Diagnostics</h3>
                
                <div className="flex flex-col sm:flex-row gap-6">
                  <div className="w-full sm:w-1/3 flex flex-col items-center justify-center p-4 border rounded-xl bg-indigo-50/25 dark:bg-slate-800/10">
                    <span className="text-4xl font-black text-indigo-600 dark:text-indigo-400">{readiness.score}</span>
                    <span className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mt-1">Readiness Score</span>
                  </div>

                  <div className="w-full sm:w-2/3 space-y-3">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Action Checklist Recommendations:</p>
                    {readiness.suggestions.length > 0 ? (
                      <ul className="text-xs space-y-2">
                        {readiness.suggestions.map((sug, i) => (
                          <li key={i} className="flex gap-2 items-start font-semibold text-slate-700 dark:text-slate-300">
                            <span className="text-rose-500 font-black">•</span>
                            <span>{sug}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-emerald-600 font-bold">Ready! You have met all basic thresholds.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Resume Center */}
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b pb-4">
                  <div>
                    <h3 className="font-extrabold text-lg">Resume Center</h3>
                    <p className="text-xs text-muted-foreground">Upload and check the ATS keyword parser score.</p>
                  </div>
                  {profile?.resumeUrl && (
                    <a
                      href={`http://localhost:5000${profile.resumeUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Download PDF Resume</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-6 items-center">
                  <div className="w-full sm:w-1/2">
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors rounded-xl p-6 cursor-pointer bg-muted/20 relative overflow-hidden group">
                      {uploading ? (
                        <div className="flex flex-col items-center gap-2 py-4">
                          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                          <span className="text-xs font-bold text-muted-foreground">Uploading resume...</span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-center py-4">
                          <Upload className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                          <span className="text-xs font-bold">Upload new version</span>
                          <span className="text-[10px] text-muted-foreground">Only PDF files (max 5MB)</span>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={handleFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        disabled={uploading}
                      />
                    </label>
                  </div>

                  <div className="w-full sm:w-1/2 flex flex-col items-center justify-center text-center p-4 border rounded-xl bg-muted/10">
                    {isAiLoading ? (
                      <div className="flex flex-col items-center gap-2 py-6">
                        <div className="w-6 h-6 rounded-full border-2 border-amber-500 border-t-transparent animate-spin animate-pulse"></div>
                        <span className="text-xs text-muted-foreground font-medium">Running parser...</span>
                      </div>
                    ) : aiReport ? (
                      <div className="space-y-3 w-full">
                        <div className="relative inline-flex items-center justify-center">
                          <svg className="w-20 h-20 transform -rotate-90">
                            <circle cx="40" cy="40" r="34" className="stroke-muted fill-none stroke-[6]" />
                            <circle
                              cx="40"
                              cy="40"
                              r="34"
                              className="stroke-amber-500 fill-none stroke-[6] transition-all duration-1000"
                              strokeDasharray={213.5}
                              strokeDashoffset={213.5 - (213.5 * aiReport.atsScore) / 100}
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center">
                            <span className="text-lg font-black text-amber-600 dark:text-amber-400">{aiReport.atsScore}%</span>
                            <span className="text-[8px] font-extrabold uppercase text-muted-foreground">ATS Score</span>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-bold">Resume Version: #{profile?.resumeVersion || 1}</p>
                          <p className="text-[10px] text-muted-foreground mt-1 font-semibold">{aiReport.feedback[0]}</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground font-medium py-6">Upload resume to view ATS report.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              
              {/* AI Prediction */}
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4 relative overflow-hidden">
                <div className="absolute top-2 right-2 p-1.5 bg-amber-500/10 rounded-full">
                  <TrendingUp className="w-4 h-4 text-amber-500" />
                </div>
                
                <h3 className="font-extrabold text-base flex items-center gap-1.5">
                  <span>Placement Prediction</span>
                </h3>

                {isAiLoading ? (
                  <p className="text-xs text-muted-foreground py-4 animate-pulse">Running predictor...</p>
                ) : aiPrediction ? (
                  <div className="space-y-4 text-xs font-semibold">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground uppercase text-[10px]">Probability:</span>
                      <span className={`font-black px-2 py-0.5 rounded-full ${aiPrediction.probability === 'High' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        {aiPrediction.probability} ({aiPrediction.score}%)
                      </span>
                    </div>

                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-indigo-600"
                        style={{ width: `${aiPrediction.score}%` }}
                      ></div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground py-4">Provide profile details to load predictions.</p>
                )}
              </div>

              {/* Recommended Jobs */}
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-extrabold text-base">Recommended Jobs</h3>
                  <span className="bg-primary/10 text-primary text-[10px] font-black px-2 py-0.5 rounded-full">
                    {eligibleJobs.length} Eligible
                  </span>
                </div>

                <div className="space-y-3">
                  {eligibleJobs.slice(0, 2).map((job) => {
                    const isSaved = savedJobs.includes(job._id);
                    return (
                      <div key={job._id} className="p-3 border rounded-xl hover:bg-muted/10 space-y-2 text-left relative group">
                        <div className="flex justify-between items-start gap-1">
                          <div>
                            <p className="font-bold text-xs truncate">{job.title}</p>
                            <p className="text-[10px] text-muted-foreground">{job.company?.companyName}</p>
                          </div>
                          <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                            {job.salaryPackage} LPA
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApply(job._id)}
                            className="flex-grow py-1 rounded bg-primary text-primary-foreground text-[10px] font-bold hover:bg-primary/95 transition-all shadow"
                          >
                            Apply
                          </button>
                          
                          <button
                            onClick={() => toggleSaveJob(job._id)}
                            className={`px-2 py-1 rounded border text-[10px] font-bold ${isSaved ? 'bg-amber-50 text-amber-700 border-amber-300' : 'bg-background hover:bg-muted'}`}
                          >
                            {isSaved ? 'Saved' : 'Save'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recommended Internships (Feature 4 Additions) */}
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="font-extrabold text-base border-b pb-2">Recommended Internships</h3>
                
                <div className="space-y-3 text-xs">
                  {internships.map(intern => (
                    <div key={intern.id} className="p-3 border rounded-xl bg-muted/20 space-y-1.5">
                      <div className="flex justify-between items-start">
                        <p className="font-bold text-xs">{intern.title}</p>
                        <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400">{intern.stipend}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">{intern.company} • {intern.location}</p>
                      <button
                        onClick={() => showToast(`Applied for ${intern.title} successfully!`, 'success')}
                        className="w-full mt-1.5 py-1 text-center bg-background border text-[10px] font-bold hover:bg-muted transition-colors rounded"
                      >
                        Apply Intern
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ================= APPLICATIONS & CALENDAR TAB ================= */}
        {activeTab === 'applications' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-6">
                <h3 className="font-extrabold text-lg border-b pb-3">Application Pipeline Tracker</h3>

                {applications.length === 0 ? (
                  <p className="py-12 text-center text-sm text-muted-foreground">No active applications found.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                      {applications.map((app) => {
                        const isSelected = selectedApp?._id === app._id;
                        return (
                          <div
                            key={app._id}
                            onClick={() => setSelectedApp(app)}
                            className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${isSelected ? 'border-primary bg-primary/5 shadow-sm' : 'hover:bg-muted/40'}`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <p className="font-bold text-sm truncate">{app.job?.title}</p>
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${getStatusColor(app.status)}`}>
                                {app.status}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">{app.job?.company?.companyName}</p>
                          </div>
                        );
                      })}
                    </div>

                    {selectedApp && (
                      <div className="p-4 border rounded-xl bg-muted/15 space-y-4">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wide border-b pb-1.5">Placement Journey History</p>
                        <div className="space-y-4 relative pl-4 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-muted-foreground/20">
                          {selectedApp.statusHistory.map((history, idx) => {
                            const isLatest = idx === selectedApp.statusHistory.length - 1;
                            return (
                              <div key={history._id || idx} className="relative space-y-1">
                                <span className={`absolute -left-[19px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-background flex items-center justify-center ${isLatest ? 'bg-primary scale-110 shadow' : 'bg-muted-foreground/45'}`}></span>
                                <p className={`text-xs font-bold ${isLatest ? 'text-primary' : 'text-muted-foreground'}`}>{history.status}</p>
                                <p className="text-[10px] text-muted-foreground">{history.remarks}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="font-extrabold text-base flex items-center gap-1.5 border-b pb-2">
                  <Calendar className="w-5 h-5 text-amber-500" />
                  <span>Interview Calendar</span>
                </h3>

                <div className="p-3 border rounded-xl bg-muted/15 space-y-3">
                  <p className="text-xs font-bold text-center">June 2026</p>
                  
                  <div className="grid grid-cols-7 gap-1.5 text-[9px] font-bold text-center animate-slide-in">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                      <span key={i} className="text-slate-400">{d}</span>
                    ))}
                    {Array.from({ length: 30 }, (_, i) => {
                      const dayNumber = i + 1;
                      const hasInterview = dayNumber === 15;
                      return (
                        <div
                          key={dayNumber}
                          className={`p-1.5 rounded-lg border flex items-center justify-center relative cursor-pointer ${hasInterview ? 'bg-amber-100 border-amber-300 dark:bg-amber-950/40 dark:border-amber-800' : 'bg-background hover:bg-muted'}`}
                          title={hasInterview ? 'Zoho Placement Interview' : ''}
                        >
                          <span>{dayNumber}</span>
                          {hasInterview && (
                            <span className="absolute bottom-0.5 w-1 h-1 bg-amber-500 rounded-full"></span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 text-xs font-semibold pt-1">
                  {interviewApplications.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center">No interviews listed in calendar.</p>
                  ) : (
                    interviewApplications.map(app => {
                      const latestSched = [...app.statusHistory].reverse().find(h => h.status === 'Interview Scheduled');
                      return (
                        <div key={app._id} className="p-3 border rounded-xl space-y-1.5">
                          <p className="font-extrabold">{app.job?.company?.companyName}</p>
                          <p className="text-[10px] text-muted-foreground leading-normal">{latestSched?.remarks}</p>
                          {latestSched?.remarks?.toLowerCase().includes('http') && (
                            <a
                              href={latestSched.remarks.match(/https?:\/\/[^\s]+/)?.[0] || '#'}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-primary hover:underline"
                            >
                              <Video className="w-3.5 h-3.5 text-rose-500" />
                              <span>Join Meeting Room</span>
                            </a>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= ROADMAPS & MOCKS TAB ================= */}
        {activeTab === 'roadmap' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 border bg-card rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-extrabold text-base flex items-center gap-2">
                  <Brain className="w-5 h-5 text-indigo-500 animate-pulse" />
                  <span>AI Career Roadmap</span>
                </h3>
                
                <select
                  value={selectedRoadmap}
                  onChange={(e) => setSelectedRoadmap(e.target.value)}
                  className="px-2.5 py-1.5 border rounded-lg bg-background text-xs font-semibold"
                >
                  {Object.keys(ROADMAPS).map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-4 text-xs font-semibold">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3 border rounded-xl bg-muted/20 space-y-1.5">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Core Skills to Learn</p>
                    <div className="flex flex-wrap gap-1.5">
                      {ROADMAPS[selectedRoadmap].skills.map(s => (
                        <span key={s} className="px-2 py-0.5 bg-background border rounded text-[10px] font-extrabold">{s}</span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 border rounded-xl bg-muted/20 space-y-1.5">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Recommended Courses</p>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                      {ROADMAPS[selectedRoadmap].courses.map((c, idx) => (
                        <li key={idx} className="leading-relaxed">{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-4 border rounded-xl bg-indigo-50/20 border-indigo-100 dark:border-slate-800 space-y-2">
                  <p className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 uppercase">Step-by-Step Milestones & Timeline</p>
                  <p className="leading-relaxed text-slate-800 dark:text-slate-200">{ROADMAPS[selectedRoadmap].timeline}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4 relative overflow-hidden">
                <h3 className="font-extrabold text-base flex items-center gap-1.5">
                  <Brain className="w-5 h-5 text-indigo-500" />
                  <span>AI Mock Prep Coach</span>
                </h3>

                {mockStep === 0 && (
                  <div className="space-y-3 text-xs">
                    <p className="text-muted-foreground leading-relaxed">Practice mock interviews and get evaluated locally on vocabulary.</p>
                    <select
                      value={mockRole}
                      onChange={(e) => setMockRole(e.target.value)}
                      className="w-full px-2.5 py-1.5 border rounded-lg bg-background text-xs font-semibold"
                    >
                      <option value="Web Developer">Web Developer (React/JS/CSS)</option>
                      <option value="Backend Developer">Backend Developer (Node/SQL/CORS)</option>
                      <option value="DevOps Engineer">DevOps Engineer (Docker/CI-CD/Terraform)</option>
                    </select>
                    <button
                      onClick={handleStartMock}
                      className="w-full py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1.5 shadow"
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span>Start Practice Session</span>
                    </button>
                  </div>
                )}

                {mockStep >= 1 && mockStep <= 3 && (
                  <div className="space-y-3 text-left text-xs">
                    <p className="font-bold text-indigo-600">Question {mockStep} of 3</p>
                    <p className="font-extrabold">{MOCK_QUESTIONS[mockRole][mockStep - 1]}</p>
                    <textarea
                      value={mockAnswers[`q${mockStep}`]}
                      onChange={(e) => handleMockAnswerChange(`q${mockStep}`, e.target.value)}
                      placeholder="Type your response here..."
                      rows={4}
                      className="w-full p-2.5 border rounded-lg bg-background text-xs resize-none"
                    />
                    <button
                      onClick={() => {
                        if (mockStep === 3) evaluateMockAnswers();
                        else setMockStep(prev => prev + 1);
                      }}
                      disabled={mockEvaluating}
                      className="w-full py-2 bg-primary text-primary-foreground rounded-lg font-bold hover:bg-primary/95 transition-colors flex items-center justify-center"
                    >
                      {mockEvaluating ? <span className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full"></span> : <span>{mockStep === 3 ? 'Submit for Evaluation' : 'Next Question'}</span>}
                    </button>
                  </div>
                )}

                {mockStep === 4 && mockFeedback && (
                  <div className="space-y-3 text-left text-xs animate-slide-in">
                    <div className="flex justify-between items-center bg-indigo-50 dark:bg-indigo-950/40 p-2.5 rounded-lg">
                      <span className="font-bold">Score:</span>
                      <span className="font-black text-indigo-600 dark:text-indigo-400 text-sm">{mockFeedback.score}%</span>
                    </div>
                    <p className="text-[10px] text-slate-600 dark:text-slate-300 leading-normal font-semibold">
                      {mockFeedback.summary}
                    </p>
                    <button
                      onClick={() => setMockStep(0)}
                      className="w-full py-1.5 rounded-lg border bg-background hover:bg-muted font-bold text-center"
                    >
                      Close Session
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= PORTFOLIO & ACHIEVEMENTS TAB ================= */}
        {activeTab === 'portfolio' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 border bg-card rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="font-extrabold text-lg">My Digital Portfolios</h3>
                  <p className="text-xs text-muted-foreground">Manage yourCapstones and project showcases.</p>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Project Portfolio ({profile?.projects?.length || 0})</p>
                {(!profile?.projects || profile.projects.length === 0) ? (
                  <p className="text-xs text-muted-foreground py-2">No projects added yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {profile.projects.map((proj, idx) => (
                      <div key={idx} className="p-4 border rounded-xl bg-muted/20 space-y-2">
                        <p className="font-extrabold text-xs">{proj.title}</p>
                        <p className="text-[10px] text-muted-foreground line-clamp-3 leading-normal">{proj.description}</p>
                        
                        <div className="flex gap-3 pt-2 text-[9px] font-bold text-primary">
                          {proj.githubLink && (
                            <a href={proj.githubLink} target="_blank" rel="noreferrer" className="hover:underline">
                              GitHub Repo
                            </a>
                          )}
                          {proj.demoLink && (
                            <a href={proj.demoLink} target="_blank" rel="noreferrer" className="hover:underline">
                              Live Demo
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4 border-t pt-6">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Certifications ({profile?.certifications?.length || 0})</p>
                {(!profile?.certifications || profile.certifications.length === 0) ? (
                  <p className="text-xs text-muted-foreground py-2">No certifications added yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {profile.certifications.map((cert, idx) => (
                      <div key={idx} className="p-3 border rounded-xl bg-muted/10 text-xs">
                        <p className="font-extrabold">{cert.name}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{cert.organization} ({cert.year})</p>
                        <div className="flex justify-between items-center mt-2 text-[9px] text-slate-500 font-bold border-t pt-1.5">
                          <span>Category: {cert.category || 'Software'}</span>
                          <span>Exp: {cert.expiryDate || 'No Expiry'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="font-extrabold text-base border-b pb-2 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <span>Unlocked Badges</span>
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  {badges.map((badge, idx) => (
                    <div key={idx} className="p-3 border rounded-xl text-center bg-amber-50/30 border-amber-100 dark:bg-slate-800/20 dark:border-slate-800 space-y-1 relative group">
                      <span className="text-2xl inline-block">{badge.icon}</span>
                      <p className="font-extrabold text-[10px] text-slate-800 dark:text-slate-100">{badge.name}</p>
                      
                      <div className="absolute z-20 bottom-full left-1/2 -translate-x-1/2 mb-1 p-2 bg-slate-900 text-white rounded text-[8px] opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity font-normal w-32 shadow-lg">
                        {badge.desc}
                      </div>
                    </div>
                  ))}
                  {badges.length === 0 && (
                    <p className="text-xs text-muted-foreground col-span-2 text-center py-4">Add credentials to unlock badges!</p>
                  )}
                </div>
              </div>

              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="font-extrabold text-base border-b pb-2 flex items-center gap-2">
                  <Code className="w-5 h-5 text-indigo-500" />
                  <span>Coding Performance</span>
                </h3>

                <div className="grid grid-cols-3 gap-2 text-center text-xs font-semibold">
                  <div className="p-2 border rounded-lg bg-muted/20">
                    <span className="text-[9px] text-muted-foreground uppercase">Campus Rank</span>
                    <p className="font-black mt-1">#45</p>
                  </div>
                  <div className="p-2 border rounded-lg bg-muted/20">
                    <span className="text-[9px] text-muted-foreground uppercase">Solved</span>
                    <p className="font-black mt-1">120 / 300</p>
                  </div>
                  <div className="p-2 border rounded-lg bg-muted/20">
                    <span className="text-[9px] text-muted-foreground uppercase">Contests</span>
                    <p className="font-black mt-1">1800</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= NEW: ANALYTICS TAB (Recharts Integrations) ================= */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            
            {/* Row 1: Skill Growth & Readiness Trends */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Placement Readiness Score Trend */}
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="font-extrabold text-base">Placement Readiness Score Trend</h3>
                  <p className="text-xs text-muted-foreground">Historical week-over-week performance tracking.</p>
                </div>
                
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={readinessTrendData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
                      <XAxis dataKey="week" stroke="#94a3b8" fontSize={11} fontWeight={600} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
                      <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={3} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Skill Growth index */}
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="font-extrabold text-base">Technology Skill Matrix Growth</h3>
                  <p className="text-xs text-muted-foreground">Calculated competency scores out of 100 per sector.</p>
                </div>
                
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={skillGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
                      <XAxis dataKey="subject" stroke="#94a3b8" fontSize={11} fontWeight={600} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
                      <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

            {/* Row 2: Application progress & Coding rankings */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Application Lifecycle progress */}
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="font-extrabold text-base">Application Funnel Progress</h3>
                  <p className="text-xs text-muted-foreground">Monthly timeline of submitted applications vs shortlists.</p>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={applicationProgressData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} fontWeight={600} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                      <Area type="monotone" dataKey="applied" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                      <Area type="monotone" dataKey="shortlisted" stackId="2" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Coding contest rating timeline */}
              <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="font-extrabold text-base">Coding Assessment & Contests Rating</h3>
                  <p className="text-xs text-muted-foreground">Weekly contest score metrics tracking over time.</p>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={codingPerformanceData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
                      <XAxis dataKey="contest" stroke="#94a3b8" fontSize={11} fontWeight={600} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
                      <Line type="monotone" dataKey="rating" stroke="#10b981" strokeWidth={3} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ================= ALUMNI TAB ================= */}
        {activeTab === 'alumni' && (
          <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="font-extrabold text-lg flex items-center gap-2">
                <Users className="w-6 h-6 text-primary" />
                <span>Alumni Connect Network</span>
              </h3>
              <p className="text-xs text-muted-foreground">Request mentorship or career advice directly from campus graduates.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              {ALUMNI.map((alumnus) => (
                <div key={alumnus.id} className="p-5 border rounded-xl bg-muted/15 flex flex-col justify-between text-left relative group">
                  <div className="space-y-2">
                    <div>
                      <h4 className="font-extrabold text-sm">{alumnus.name}</h4>
                      <p className="text-[10px] text-muted-foreground font-bold">{alumnus.role} at {alumnus.company}</p>
                    </div>
                    <p className="text-[10px] text-slate-500 font-semibold">
                      🎓 Batch of {alumnus.batch} • {alumnus.dept} Department
                    </p>
                  </div>

                  <button
                    onClick={() => handleAlumniMentorship(alumnus)}
                    className="w-full mt-4 py-2 bg-primary text-primary-foreground font-bold text-xs rounded-lg hover:bg-primary/95 transition-colors shadow-sm"
                  >
                    Request Mentorship Connection
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* PORTFOLIO URL PREVIEW MODAL */}
      {isPortfolioOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg border bg-card p-6 rounded-2xl shadow-2xl glass space-y-4 text-left animate-slide-in">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h4 className="font-extrabold text-base">Digital Portfolio Website</h4>
                <p className="text-[10px] text-muted-foreground">Shareable college digital portfolio URL</p>
              </div>
              <button
                type="button"
                onClick={() => setIsPortfolioOpen(false)}
                className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border rounded-xl bg-muted/30 flex justify-between items-center gap-2">
              <span className="font-mono text-xs truncate select-all text-primary font-bold">
                portfolio.college.com/{profile?.portfolioSlug || 'rollnumber'}
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`portfolio.college.com/${profile?.portfolioSlug || 'rollnumber'}`);
                  showToast('URL copied to clipboard!', 'success');
                }}
                className="p-1.5 rounded-lg border bg-background hover:bg-muted text-[10px] font-bold flex-shrink-0"
              >
                Copy Link
              </button>
            </div>

            <div className="p-4 border rounded-xl space-y-3 bg-slate-900 text-white font-sans max-h-60 overflow-y-auto">
              <p className="text-[9px] font-extrabold uppercase text-slate-400">Live Preview Landing Page</p>
              
              <div className="text-center py-4 border-b border-slate-800 space-y-1">
                <p className="text-lg font-bold">{user?.name}</p>
                <p className="text-xs text-slate-400 font-medium">{profile?.department} Graduate • Class of {profile?.batch}</p>
                {profile?.linkedInUrl && (
                  <p className="text-[9px] text-slate-500 truncate">{profile.linkedInUrl}</p>
                )}
              </div>

              <div className="space-y-1 pt-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Core Skills</p>
                <div className="flex flex-wrap gap-1">
                  {(profile?.skills || []).map(s => (
                    <span key={s} className="px-2 py-0.5 bg-slate-800 text-white text-[9px] border border-slate-700 rounded">{s}</span>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Technical Projects</p>
                {(profile?.projects || []).map((p, idx) => (
                  <div key={idx} className="p-2.5 rounded bg-slate-800 border border-slate-700/50 space-y-1">
                    <p className="font-extrabold text-[10px]">{p.title}</p>
                    <p className="text-[9px] text-slate-400 leading-normal">{p.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setIsPortfolioOpen(false)}
              className="w-full py-2 bg-primary text-primary-foreground rounded-lg font-bold text-xs hover:bg-primary/95 transition-all shadow"
            >
              Close Preview
            </button>
          </div>
        </div>
      )}

      {/* ALUMNI MENTORSHIP DIALOG MODAL */}
      {selectedAlumni && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-sm p-4">
          <form
            onSubmit={submitMentorshipRequest}
            className="w-full max-w-sm border bg-card p-6 rounded-2xl shadow-2xl glass space-y-4 text-left animate-slide-in"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h4 className="font-extrabold text-base">Request Mentorship</h4>
                <p className="text-[10px] text-muted-foreground">Connecting with {selectedAlumni.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAlumni(null)}
                className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase">Introduce Yourself & Ask a Question</label>
              <textarea
                value={mentorshipNote}
                onChange={(e) => setMentorshipNote(e.target.value)}
                rows={5}
                className="w-full p-2.5 border rounded-lg bg-background text-xs resize-none font-medium leading-relaxed"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-primary text-primary-foreground rounded-lg font-bold text-xs hover:bg-primary/95 transition-all shadow"
            >
              Send Mentorship invitation
            </button>
          </form>
        </div>
      )}

    </div>
  );
};

const X = ({ className, onClick }) => (
  <svg
    onClick={onClick}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={2}
    stroke="currentColor"
    className={className}
    style={{ cursor: 'pointer' }}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

export default StudentDashboard;
