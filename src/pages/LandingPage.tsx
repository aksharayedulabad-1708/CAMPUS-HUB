import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  BookOpen, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2 
} from 'lucide-react';
import { useResources } from '../context/ResourceContext';

export const LandingPage: React.FC = () => {
  const { approvedResources } = useResources();

  return (
    <div className="space-y-16 py-4 animate-in fade-in duration-200">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-violet-950 text-white p-8 sm:p-14 border border-navy-800 shadow-elevated">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-72 h-72 bg-navy-600/20 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/20 text-violet-300 text-xs font-bold border border-violet-500/30">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span>CampusHub — One Campus. One Platform. Smarter Learning.</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Stop searching WhatsApp & Drive folders for your college notes.
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            A centralized, AI-powered academic resource and guidance platform. Access verified lecture notes, previous question papers, branch syllabi, and personalized AI study support in one place.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/dashboard"
              className="px-6 py-3.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold rounded-2xl shadow-lg shadow-violet-600/30 flex items-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>Go to Student Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/library"
              className="px-6 py-3.5 bg-white/10 hover:bg-white/15 text-white text-sm font-bold rounded-2xl border border-white/20 flex items-center gap-2 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-violet-300" />
              <span>Explore Library ({approvedResources.length}+ Approved)</span>
            </Link>

            <Link
              to="/ai-assistant"
              className="px-6 py-3.5 bg-white text-navy-950 text-sm font-bold rounded-2xl shadow-sm hover:bg-violet-50 flex items-center gap-2 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-violet-600" />
              <span>AI Study Assistant</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3 Pillars of CampusHub */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-subtle hover:shadow-elevated transition-all space-y-3">
          <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-navy-900">Centralized Digital Library</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            All notes, lab manuals, and previous year question papers cataloged by academic year, branch, and semester.
          </p>
          <ul className="text-xs text-slate-500 space-y-1.5 pt-2">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Real PDF previews and downloads
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Categorized by subject codes
            </li>
          </ul>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-subtle hover:shadow-elevated transition-all space-y-3">
          <div className="w-12 h-12 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-violet-600" />
          </div>
          <h3 className="text-lg font-bold text-navy-900">AI Academic Guidance</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Get instant study roadmaps, exam preparation strategies, and concept clarifications tailored to your branch.
          </p>
          <ul className="text-xs text-slate-500 space-y-1.5 pt-2">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Grounded in real campus materials
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Beginner-friendly freshers support
            </li>
          </ul>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-subtle hover:shadow-elevated transition-all space-y-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-navy-900">Verified & Moderated</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Senior contributions undergo rigorous review by academic administrators before publication to maintain quality.
          </p>
          <ul className="text-xs text-slate-500 space-y-1.5 pt-2">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Peer-to-peer knowledge sharing
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Official faculty syllabi & schedules
            </li>
          </ul>
        </div>
      </section>

      {/* Target Roles Feature Overview */}
      <section className="bg-slate-100/70 rounded-3xl p-8 border border-slate-200 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl font-bold text-navy-900">Built for the Entire Campus</h2>
          <p className="text-xs text-slate-500">
            From first-year freshers to senior contributors and faculty moderators.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
            <span className="text-xs font-bold text-violet-700 bg-violet-50 px-2.5 py-0.5 rounded-full">For Students</span>
            <h4 className="text-base font-bold text-navy-900">Instant Access & AI Support</h4>
            <p className="text-xs text-slate-600">Find exactly what you need for exams, labs, and assignments in seconds without asking multiple groups.</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">For Senior Contributors</span>
            <h4 className="text-base font-bold text-navy-900">Share Handwritten Notes</h4>
            <p className="text-xs text-slate-600">Upload your curated notes and guides to help juniors, track view counts, and build your campus reputation.</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
            <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full">For Administrators</span>
            <h4 className="text-base font-bold text-navy-900">Quality Moderation Portal</h4>
            <p className="text-xs text-slate-600">Approve or reject incoming materials with feedback reasons to ensure only high-quality resources reach the library.</p>
          </div>
        </div>
      </section>

    </div>
  );
};
