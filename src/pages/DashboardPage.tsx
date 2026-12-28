import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Search, 
  BookOpen, 
  Calendar, 
  FileText, 
  ArrowRight, 
  TrendingUp, 
  Bot, 
  Sliders, 
  ChevronRight, 
  CalendarCheck, 
  Trophy,
  Building2,
  Compass
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useResources } from '../context/ResourceContext';
import { ResourceCard } from '../components/common/ResourceCard';
import { SUBJECT_CATEGORIES, AI_STARTER_PROMPTS, BRANCHES, ACADEMIC_YEARS } from '../data/mockData';
import type { AcademicYear, Branch } from '../types';

interface DashboardPageProps {
  onOpenTimetable?: () => void;
  onOpenSyllabus?: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = () => {
  const { user, setAcademicDetails } = useAuth();
  const { 
    approvedResources, 
    getRecommendedResources, 
    getRecentApprovedResources 
  } = useResources();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string | null>(null);
  const [isEditingPreferences, setIsEditingPreferences] = useState(false);

  // Dynamic recommendations based on user's branch, year, and semester
  const recommendedResources = useMemo(() => {
    return getRecommendedResources(user.year, user.branch, user.semester);
  }, [user.year, user.branch, user.semester, getRecommendedResources]);

  const recentResources = useMemo(() => {
    return getRecentApprovedResources(4);
  }, [getRecentApprovedResources]);

  // Filtered resources when searching directly on dashboard
  const searchResults = useMemo(() => {
    if (!searchQuery.trim() && !selectedSubjectFilter) return null;

    return approvedResources.filter(r => {
      const matchesQuery = !searchQuery.trim() || 
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesSubject = !selectedSubjectFilter || 
        r.subject.toLowerCase().includes(selectedSubjectFilter.toLowerCase());

      return matchesQuery && matchesSubject;
    });
  }, [searchQuery, selectedSubjectFilter, approvedResources]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/library?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLaunchAiPrompt = (promptText: string) => {
    navigate(`/ai-assistant?prompt=${encodeURIComponent(promptText)}`);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* 1. Welcome & Student Profile Summary Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-navy-950 via-navy-900 to-slate-900 text-white p-6 sm:p-8 shadow-card border border-navy-800/80">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-1/3 w-64 h-64 bg-teal-700/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 text-teal-300 text-xs font-semibold border border-teal-500/30">
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
              <span>Anurag University • Academic Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-teal-100">{user.name}</span>!
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              Access verified lecture notes, previous question papers, campus navigation, and AI study assistance curated for your curriculum.
            </p>
          </div>

          {/* Student Profile Snapshot Card */}
          <div className="bg-navy-900/80 backdrop-blur-md rounded-2xl p-4 border border-navy-700/80 shadow-subtle flex flex-col gap-3 min-w-[280px]">
            <div className="flex items-center justify-between text-xs border-b border-navy-700/60 pb-2.5">
              <span className="text-slate-300 font-medium">Academic Standing</span>
              <button 
                onClick={() => setIsEditingPreferences(!isEditingPreferences)}
                className="text-teal-300 hover:text-white font-bold flex items-center gap-1 transition-colors"
              >
                <Sliders className="w-3 h-3" />
                <span>{isEditingPreferences ? 'Done' : 'Change Profile'}</span>
              </button>
            </div>

            {isEditingPreferences ? (
              <div className="space-y-2 pt-1 animate-in fade-in duration-150">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-300 font-bold block mb-1">Year</label>
                    <select
                      value={user.year}
                      onChange={(e) => setAcademicDetails(e.target.value as AcademicYear, user.branch, user.semester)}
                      className="w-full bg-navy-950 border border-teal-500/40 text-white rounded-lg px-2 py-1 text-xs focus:ring-1 focus:ring-teal-400"
                    >
                      {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-300 font-bold block mb-1">Branch</label>
                    <select
                      value={user.branch}
                      onChange={(e) => setAcademicDetails(user.year, e.target.value as Branch, user.semester)}
                      className="w-full bg-navy-950 border border-teal-500/40 text-white rounded-lg px-2 py-1 text-xs focus:ring-1 focus:ring-teal-400"
                    >
                      {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] text-slate-300 font-bold block mb-1">Semester ({user.semester})</label>
                  <input
                    type="range"
                    min="1"
                    max="8"
                    value={user.semester}
                    onChange={(e) => setAcademicDetails(user.year, user.branch, parseInt(e.target.value))}
                    className="w-full accent-teal-500 cursor-pointer"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-xl bg-navy-950/60 border border-navy-800">
                  <p className="text-[10px] text-slate-400 font-medium uppercase">Year</p>
                  <p className="text-xs font-bold text-white mt-0.5">{user.year}</p>
                </div>
                <div className="p-2 rounded-xl bg-navy-950/60 border border-navy-800">
                  <p className="text-[10px] text-slate-400 font-medium uppercase">Branch</p>
                  <p className="text-xs font-bold text-teal-300 mt-0.5">{user.branch}</p>
                </div>
                <div className="p-2 rounded-xl bg-navy-950/60 border border-navy-800">
                  <p className="text-[10px] text-slate-400 font-medium uppercase">Semester</p>
                  <p className="text-xs font-bold text-white mt-0.5">Sem {user.semester}</p>
                </div>
              </div>
            )}

            <div className="text-[11px] text-slate-300 flex items-center justify-between pt-1">
              <span className="truncate">{user.collegeName}</span>
              <span className="text-teal-300 font-mono font-bold shrink-0">{user.studentId}</span>
            </div>
          </div>
        </div>

        {/* Quick Resource Search inside banner */}
        <div className="mt-6 pt-6 border-t border-white/10">
          <form onSubmit={handleSearchSubmit} className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Instant search in your academic library (e.g. 'Trees', 'SQL Lab', 'Maths')..."
              className="w-full pl-12 pr-28 py-3.5 bg-white text-navy-950 placeholder-slate-400 rounded-2xl text-sm font-medium shadow-elevated focus:outline-none focus:ring-4 focus:ring-teal-500/25"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all shadow-subtle"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* 2. Quick Access Semester Document & Tools Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <Link
          to="/library?category=Syllabus"
          className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-500/50 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-50 text-teal-700 group-hover:scale-105 transition-transform">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-navy-950">{user.branch} Syllabus</h4>
              <p className="text-[11px] text-slate-500">Sem {user.semester} curriculum</p>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-600 transition-all" />
        </Link>

        <Link
          to="/library?category=Timetable"
          className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-500/50 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700 group-hover:scale-105 transition-transform">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-navy-950">Weekly Timetable</h4>
              <p className="text-[11px] text-slate-500">Lecture & lab slots</p>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-600 transition-all" />
        </Link>

        <Link
          to="/library?category=Previous+Question+Papers"
          className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-500/50 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 group-hover:scale-105 transition-transform">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-navy-950">Past Papers</h4>
              <p className="text-[11px] text-slate-500">Solved PYQs</p>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-600 transition-all" />
        </Link>

        <Link
          to="/study-planner"
          className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-500/50 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-700 group-hover:scale-105 transition-transform">
              <CalendarCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-navy-950">AI Study Plan</h4>
              <p className="text-[11px] text-slate-500">Weekly schedule</p>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-600 transition-all" />
        </Link>

        <Link
          to="/events"
          className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-500/50 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-700 group-hover:scale-105 transition-transform">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-navy-950">Clubs & Events</h4>
              <p className="text-[11px] text-slate-500">Hackathons & meets</p>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-600 transition-all" />
        </Link>

        <Link
          to="/venues"
          className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-500/50 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-50 text-teal-700 group-hover:scale-105 transition-transform">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-navy-950">Venue Booking</h4>
              <p className="text-[11px] text-slate-500">Halls, labs & spaces</p>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-600 transition-all" />
        </Link>

        <Link
          to="/navigator"
          className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-500/50 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-700 group-hover:scale-105 transition-transform">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-navy-950">Campus Navigator</h4>
              <p className="text-[11px] text-slate-500">3D & walking guide</p>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-600 transition-all" />
        </Link>
      </div>

      {/* 3. Search Results Overlay (If user is searching on dashboard) */}
      {searchResults && (
        <section className="space-y-4 p-6 bg-teal-50/50 rounded-3xl border border-teal-200/70 shadow-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-teal-700" />
              <h2 className="text-lg font-bold text-navy-950">
                Search Results for "{searchQuery || selectedSubjectFilter}"
              </h2>
              <span className="text-xs bg-teal-100 text-teal-800 px-2.5 py-0.5 rounded-full font-bold border border-teal-200">
                {searchResults.length} found
              </span>
            </div>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedSubjectFilter(null);
              }}
              className="text-xs font-bold text-slate-500 hover:text-navy-900 transition-colors"
            >
              Clear Search
            </button>
          </div>

          {searchResults.length === 0 ? (
            <div className="text-center py-8 bg-white rounded-2xl border border-slate-200">
              <p className="text-sm font-medium text-slate-600">No resources found matching your query.</p>
              <Link to="/library" className="mt-2 inline-block text-xs font-bold text-teal-700 hover:underline">
                Explore full academic library
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {searchResults.map(res => (
                <ResourceCard key={res.id} resource={res} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 4. Subject Categories Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-navy-950">Subject Categories</h2>
            <p className="text-xs text-slate-500">Filter materials by core university curriculum subjects</p>
          </div>
          <Link
            to="/library"
            className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 group"
          >
            <span>View All Subjects</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {SUBJECT_CATEGORIES.map((subj) => (
            <button
              key={subj.code}
              onClick={() => {
                if (selectedSubjectFilter === subj.name) {
                  setSelectedSubjectFilter(null);
                } else {
                  setSelectedSubjectFilter(subj.name);
                }
              }}
              className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                selectedSubjectFilter === subj.name
                  ? 'bg-navy-900 text-white border-navy-900 shadow-md ring-2 ring-teal-500 scale-[1.02]'
                  : 'bg-white text-navy-950 border-slate-200/80 hover:border-teal-500/50 hover:shadow-subtle'
              }`}
            >
              <div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  selectedSubjectFilter === subj.name ? 'bg-white/20 text-teal-200' : 'bg-slate-100 text-slate-600'
                }`}>
                  {subj.code}
                </span>
                <p className="text-xs font-bold mt-2 leading-tight line-clamp-2">
                  {subj.name}
                </p>
              </div>
              <p className={`text-[11px] mt-3 font-medium ${
                selectedSubjectFilter === subj.name ? 'text-slate-300' : 'text-slate-400'
              }`}>
                {subj.count} materials available
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Recommended Resources Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-navy-950">Recommended for You</h2>
              <span className="text-xs bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded-full font-bold">
                {user.branch} • Sem {user.semester}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Curated directly from your academic profile and active courses
            </p>
          </div>
          <Link
            to={`/library?branch=${user.branch}&year=${encodeURIComponent(user.year)}`}
            className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 group"
          >
            <span>See more for {user.branch}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {recommendedResources.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200/80 shadow-subtle">
            <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No approved resources yet for {user.branch} {user.year}</p>
            <p className="text-xs text-slate-500 mt-1">Seniors are regularly submitting new verified materials.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recommendedResources.map(res => (
              <ResourceCard key={res.id} resource={res} />
            ))}
          </div>
        )}
      </section>

      {/* 6. AI Assistant Quick Starter Cards */}
      <section className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-slate-900 text-white shadow-card border border-navy-800/80 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-teal-600 text-white shadow-subtle">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Ask CampusHub AI Study Assistant</h3>
                <p className="text-xs text-slate-300">
                  Instant guidance tailored to {user.name} ({user.branch} {user.year})
                </p>
              </div>
            </div>

            <Link
              to="/ai-assistant"
              className="self-start sm:self-auto px-4 py-2 bg-white text-navy-950 rounded-xl text-xs font-bold hover:bg-teal-50 hover:text-teal-900 transition-colors shadow-subtle flex items-center gap-1.5"
            >
              <span>Open Full Assistant</span>
              <ArrowRight className="w-3.5 h-3.5 text-teal-600" />
            </Link>
          </div>

          {/* Quick Clickable Prompt Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {AI_STARTER_PROMPTS.slice(0, 3).map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleLaunchAiPrompt(prompt.title)}
                className="p-4 rounded-2xl bg-navy-900/70 hover:bg-navy-800/80 border border-navy-700/60 transition-all text-left group hover:scale-[1.01]"
              >
                <div className="flex items-center justify-between text-[10px] text-teal-300 font-bold uppercase tracking-wider mb-1">
                  <span>{prompt.category}</span>
                  <Sparkles className="w-3 h-3 text-teal-300 group-hover:rotate-12 transition-transform" />
                </div>
                <h4 className="text-xs font-bold text-white group-hover:text-teal-200 transition-colors">
                  "{prompt.title}"
                </h4>
                <p className="text-[11px] text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                  {prompt.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Recently Added Approved Resources */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-navy-950">Recently Added to Campus Library</h2>
            <p className="text-xs text-slate-500">Newly approved lecture notes, manuals and cheat sheets</p>
          </div>
          <Link
            to="/library"
            className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 group"
          >
            <span>Explore All</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {recentResources.map(res => (
            <div 
              key={res.id}
              className="bg-white rounded-2xl border border-slate-200/80 hover:border-teal-500/50 p-4 shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-100 px-2 py-0.5 rounded-full">
                  {res.subjectCode}
                </span>
                <Link to={`/library/${res.id}`} className="block mt-2 font-bold text-xs text-navy-950 hover:text-teal-700 transition-colors line-clamp-2">
                  {res.title}
                </Link>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{res.subject}</p>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                <span>{res.uploadedAt}</span>
                <Link to={`/library/${res.id}`} className="font-bold text-teal-700 hover:underline">
                  View →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
