import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  BookOpen, 
  ArrowRight, 
  CheckCircle2, 
  Compass, 
  CalendarCheck2 
} from 'lucide-react';
import { useResources } from '../context/ResourceContext';

export const LandingPage: React.FC = () => {
  const { approvedResources } = useResources();

  return (
    <div className="space-y-16 py-4 animate-in fade-in duration-200">
      
      {/* 1. Hero Section: Deep Navy & Campus Teal */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-slate-900 text-white p-8 sm:p-14 border border-navy-800 shadow-elevated">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-72 h-72 bg-navy-600/20 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/15 text-teal-300 text-xs font-bold border border-teal-500/30">
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span>CampusHub — Anurag University Official Student & Academic Portal</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            One Smart University Platform. Smarter Learning & Campus Life.
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            A unified digital ecosystem for Anurag University. Access verified academic notes, navigate across campus blocks in 3D, book seminar halls with instant conflict detection, and prepare for exams with personalized AI guidance.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/dashboard"
              className="px-6 py-3.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-2xl shadow-lg shadow-teal-900/30 flex items-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>Go to Student Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/navigator"
              className="px-6 py-3.5 bg-white/10 hover:bg-white/15 text-white text-sm font-bold rounded-2xl border border-white/20 flex items-center gap-2 transition-colors"
            >
              <Compass className="w-4 h-4 text-teal-300" />
              <span>3D Campus Navigator</span>
            </Link>

            <Link
              to="/venues"
              className="px-6 py-3.5 bg-white/10 hover:bg-white/15 text-white text-sm font-bold rounded-2xl border border-white/20 flex items-center gap-2 transition-colors"
            >
              <CalendarCheck2 className="w-4 h-4 text-teal-300" />
              <span>Venue Booking</span>
            </Link>

            <Link
              to="/library"
              className="px-6 py-3.5 bg-white text-navy-950 text-sm font-bold rounded-2xl shadow-sm hover:bg-slate-100 flex items-center gap-2 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-teal-600" />
              <span>Explore Library ({approvedResources.length}+ Notes)</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Key Campus Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Pillar 1: Digital Library */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-navy-900">Academic Library</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Verified lecture notes, laboratory manuals, and previous exam question papers cataloged by branch and semester.
            </p>
          </div>
          <ul className="text-xs text-slate-500 space-y-1.5 pt-3 border-t border-slate-100">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Real PDF inline reader & downloads
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Branch & semester code filters
            </li>
          </ul>
        </div>

        {/* Pillar 2: 3D Campus Navigator */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-navy-50 text-navy-900 flex items-center justify-center border border-navy-100">
              <Compass className="w-6 h-6 text-teal-600" />
            </div>
            <h3 className="text-lg font-extrabold text-navy-900">3D Campus Navigator</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Explore Anurag University blocks, sports grounds, and APJ Auditorium in interactive 3D with turn-by-turn walking paths.
            </p>
          </div>
          <ul className="text-xs text-slate-500 space-y-1.5 pt-3 border-t border-slate-100">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" /> 15 mapped blocks & landmarks
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Dijkstra pedestrian routing
            </li>
          </ul>
        </div>

        {/* Pillar 3: Smart Venue Booking */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100">
              <CalendarCheck2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-navy-900">Smart Venue Booking</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Discover seminar halls, conference rooms, and labs. Real-time availability checks with conflict detection and faculty approvals.
            </p>
          </div>
          <ul className="text-xs text-slate-500 space-y-1.5 pt-3 border-t border-slate-100">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Conflict-free scheduling engine
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Dedicated admin approval queue
            </li>
          </ul>
        </div>

        {/* Pillar 4: AI Academic Assistant */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-navy-50 text-navy-900 flex items-center justify-center border border-navy-100">
              <Sparkles className="w-6 h-6 text-teal-600" />
            </div>
            <h3 className="text-lg font-extrabold text-navy-900">AI Study Assistant</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Ask curriculum questions, clarify difficult concepts, and generate personalized study schedules grounded in campus notes.
            </p>
          </div>
          <ul className="text-xs text-slate-500 space-y-1.5 pt-3 border-t border-slate-100">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Powered by Gemini AI
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Branch & fresher tailored guidance
            </li>
          </ul>
        </div>
      </section>

      {/* 3. Target Roles Feature Overview */}
      <section className="bg-slate-50/80 rounded-3xl p-8 sm:p-10 border border-slate-200/80 space-y-8 shadow-card">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl font-extrabold text-navy-900">Built for the Entire Anurag Campus</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Designed specifically for students, senior contributors, faculty coordinators, and administrative officers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-subtle hover:shadow-card transition-all space-y-3">
            <span className="text-xs font-bold text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200/60 inline-block">
              For Students & Freshers
            </span>
            <h4 className="text-base font-extrabold text-navy-900">Instant Access & Navigation</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Find notes for upcoming exams, navigate to your lecture block in 3D, and chat with AI when you get stuck on complex syllabus topics.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-subtle hover:shadow-card transition-all space-y-3">
            <span className="text-xs font-bold text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200/60 inline-block">
              For Club Leads & Organizers
            </span>
            <h4 className="text-base font-extrabold text-navy-900">Book Venues & Publish Events</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Reserve APJ Auditorium, seminar halls, or labs for hackathons and club meetings with real-time equipment checks.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-subtle hover:shadow-card transition-all space-y-3">
            <span className="text-xs font-bold text-navy-900 bg-slate-100 px-3 py-1 rounded-full border border-slate-200 inline-block">
              For Faculty & Administrators
            </span>
            <h4 className="text-base font-extrabold text-navy-900">Governance & Moderation</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Review and approve student note uploads, track venue reservations, resolve conflicts, and maintain high academic standards.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
};
