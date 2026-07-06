import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Briefcase,
  Search,
  SlidersHorizontal,
  MapPin,
  Clock,
  ArrowRight,
  GraduationCap,
  Calendar,
} from 'lucide-react';

const JobsList = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('');
  const [minPackage, setMinPackage] = useState('');
  const [jobType, setJobType] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (dept) params.append('department', dept);
      if (minPackage) params.append('minPackage', minPackage);
      if (jobType) params.append('jobType', jobType);

      const data = await api.get(`/jobs?${params.toString()}`);
      if (data.success) {
        setJobs(data.jobs);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [dept, minPackage, jobType]); // Auto-trigger search on change

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  return (
    <div className="space-y-6">
      
      {/* Search and Filters Header */}
      <div className="border bg-card p-4 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex-grow flex items-center gap-2 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs by title or description..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/40 bg-background text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-primary text-primary-foreground font-bold text-sm rounded-lg hover:bg-primary/95 transition-all shadow shadow-primary/20"
          >
            Search
          </button>
        </form>

        <button
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className="flex items-center justify-center gap-2 px-4 py-2 border rounded-lg hover:bg-muted text-sm font-semibold transition-colors"
        >
          <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
          <span>Filters</span>
        </button>
      </div>

      {/* Expanded Filters Drawer */}
      {isFilterOpen && (
        <div className="border bg-card p-5 rounded-2xl shadow-md animate-slide-in grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Branch Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">Eligible Department</label>
            <select
              value={dept}
              onChange={(e) => setDept(e.target.value)}
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
            >
              <option value="">All Branches</option>
              <option value="CSE">CSE</option>
              <option value="IT">IT</option>
              <option value="ECE">ECE</option>
              <option value="EEE">EEE</option>
              <option value="ME">ME</option>
              <option value="CE">CE</option>
            </select>
          </div>

          {/* Package Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">Minimum Package (LPA)</label>
            <select
              value={minPackage}
              onChange={(e) => setMinPackage(e.target.value)}
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
            >
              <option value="">Any Package</option>
              <option value="5">5 LPA +</option>
              <option value="8">8 LPA +</option>
              <option value="12">12 LPA +</option>
              <option value="15">15 LPA +</option>
            </select>
          </div>

          {/* Job Type Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">Job Type</label>
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="w-full px-3 py-1.5 border rounded-lg bg-background text-xs"
            >
              <option value="">All Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
            </select>
          </div>
        </div>
      )}

      {/* Jobs Board list */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="border p-6 rounded-2xl space-y-4 bg-card animate-pulse">
              <div className="flex gap-4 items-center">
                <div className="w-12 h-12 bg-muted rounded-xl"></div>
                <div className="flex-grow space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
              <div className="h-16 bg-muted rounded"></div>
              <div className="h-8 bg-muted rounded"></div>
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="p-12 border rounded-2xl text-center text-sm text-muted-foreground bg-card">
          No placement drives or jobs match the selected filter query.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="border p-6 rounded-2xl bg-card hover:shadow-lg hover:border-primary/45 transition-all flex flex-col justify-between text-left group"
            >
              <div className="space-y-4">
                {/* Header card info */}
                <div className="flex gap-4 items-start">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-sm uppercase flex-shrink-0">
                    {job.company?.companyName?.slice(0, 2) || 'JO'}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-sm truncate group-hover:text-primary transition-colors">{job.title}</h3>
                    <p className="text-xs text-muted-foreground truncate">{job.company?.companyName}</p>
                  </div>
                </div>

                {/* Badges tags */}
                <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 border bg-muted text-foreground rounded-full">
                    <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>{job.location}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 border bg-muted text-foreground rounded-full">
                    <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>{job.jobType}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900 rounded-full">
                    <span>{job.salaryPackage} LPA</span>
                  </span>
                </div>

                {/* Description details snippet */}
                <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                  {job.description}
                </p>

                {/* Eligibility summary */}
                <div className="border-t pt-3 space-y-1.5 text-[10px] text-muted-foreground">
                  <p className="flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Min CGPA: <strong className="text-foreground">{job.eligibility?.minCGPA}</strong></span>
                  </p>
                  <p className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Apply By: <strong className="text-foreground">{new Date(job.deadline).toLocaleDateString()}</strong></span>
                  </p>
                </div>
              </div>

              {/* View details action */}
              <button
                onClick={() => navigate(`/jobs/${job._id}`)}
                className="w-full mt-5 py-2.5 rounded-xl border bg-muted/40 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all text-xs font-bold flex items-center justify-center gap-1 shadow-sm"
              >
                <span>View Details & Eligibility</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobsList;
