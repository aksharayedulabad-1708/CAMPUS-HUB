import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  Search, 
  Sparkles,
  Trophy,
  Code2,
  Cpu,
  Globe,
  GitBranch
} from 'lucide-react';
import { CAMPUS_CLUBS, CAMPUS_EVENTS } from '../data/mockData';
import type { CampusEvent } from '../types';

export const ClubsEventsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'events' | 'clubs'>('events');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [events, setEvents] = useState<CampusEvent[]>(CAMPUS_EVENTS);
  const [joinedClubs, setJoinedClubs] = useState<string[]>(['club-001']);

  const handleRegisterEvent = (eventId: string) => {
    setEvents(prev =>
      prev.map(evt => {
        if (evt.id !== eventId) return evt;
        const willBeRegistered = !evt.isRegistered;
        return {
          ...evt,
          isRegistered: willBeRegistered,
          attendeesCount: willBeRegistered ? evt.attendeesCount + 1 : evt.attendeesCount - 1,
        };
      })
    );
  };

  const handleToggleJoinClub = (clubId: string) => {
    setJoinedClubs(prev =>
      prev.includes(clubId) ? prev.filter(c => c !== clubId) : [...prev, clubId]
    );
  };

  const filteredEvents = events.filter(evt => {
    if (selectedCategory !== 'All' && evt.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        evt.title.toLowerCase().includes(q) ||
        evt.clubName.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredClubs = CAMPUS_CLUBS.filter(club => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        club.name.toLowerCase().includes(q) ||
        club.acronym.toLowerCase().includes(q) ||
        club.description.toLowerCase().includes(q) ||
        club.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const getClubIcon = (iconName: string) => {
    switch (iconName) {
      case 'Code2': return <Code2 className="w-5 h-5" />;
      case 'Cpu': return <Cpu className="w-5 h-5" />;
      case 'Globe': return <Globe className="w-5 h-5" />;
      case 'GitBranch': return <GitBranch className="w-5 h-5" />;
      default: return <Sparkles className="w-5 h-5" />;
    }
  };

  const eventCategories = ['All', 'Hackathon', 'Coding Sprint', 'Workshop', 'Exam'];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-elevated border border-navy-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-500/15 text-teal-300 rounded-full text-xs font-bold border border-teal-500/30">
            <Trophy className="w-3.5 h-3.5 text-teal-400" />
            <span>Campus Co-Curricular Hub</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            College Clubs & Academic Events
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Connect with collegiate technical chapters, register for annual hackathons, attend workshops, and track university exam milestones.
          </p>
        </div>

        {/* Tab switch pills */}
        <div className="bg-white/10 p-1.5 rounded-2xl flex items-center gap-1 backdrop-blur-md shrink-0 border border-white/10">
          <button
            onClick={() => setActiveTab('events')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'events'
                ? 'bg-white text-navy-950 shadow-subtle'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Campus Events ({events.length})
          </button>
          <button
            onClick={() => setActiveTab('clubs')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'clubs'
                ? 'bg-white text-navy-950 shadow-subtle'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Tech Clubs ({CAMPUS_CLUBS.length})
          </button>
        </div>
      </div>

      {/* 2. Search & Category Filter Controls */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={activeTab === 'events' ? 'Search hackathons, workshops, exams...' : 'Search clubs, topics (e.g. ACM, AI, IoT)...'}
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 focus:bg-white focus:ring-1 focus:ring-teal-500 font-medium text-navy-900"
            />
          </div>

          {activeTab === 'events' && (
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {eventCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-navy-950 text-white shadow-subtle'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3. Events View */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredEvents.map((evt) => (
            <div
              key={evt.id}
              className="bg-white rounded-3xl border border-slate-200/80 hover:border-teal-300 p-6 shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200/60 text-teal-800">
                    {evt.category}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {evt.clubName}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-extrabold text-navy-900 leading-snug">
                  {evt.title}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {evt.description}
                </p>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>{evt.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>{evt.time}</span>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span className="truncate">{evt.location}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-xs text-slate-500 font-semibold">
                  👥 <strong>{evt.attendeesCount}</strong> Students Attending
                </span>
                <button
                  onClick={() => handleRegisterEvent(evt.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    evt.isRegistered
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-teal-600 hover:bg-teal-700 text-white shadow-subtle'
                  }`}
                >
                  {evt.isRegistered && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>{evt.isRegistered ? 'Registered' : 'RSVP / Register'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Clubs View */}
      {activeTab === 'clubs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredClubs.map((club) => {
            const isJoined = joinedClubs.includes(club.id);
            return (
              <div
                key={club.id}
                className="bg-white rounded-3xl border border-slate-200/80 hover:border-teal-300 p-6 shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 border border-teal-100 flex items-center justify-center shadow-xs">
                      {getClubIcon(club.iconName)}
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 uppercase tracking-wider">
                      {club.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-navy-900 leading-snug">
                      {club.name}
                    </h3>
                    <p className="text-[11px] font-bold text-teal-700 mt-0.5">
                      {club.acronym} • {club.leadName}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {club.description}
                  </p>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {club.tags.map((tag, i) => (
                      <span key={i} className="text-[10px] bg-slate-50 text-slate-600 px-2 py-0.5 rounded border border-slate-200 font-medium">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <p className="text-[11px] text-slate-400 font-medium pt-1">
                    🕒 {club.meetingDay}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-xs text-slate-500 font-semibold">
                    {club.memberCount} members
                  </span>
                  <button
                    onClick={() => handleToggleJoinClub(club.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-subtle ${
                      isJoined
                        ? 'bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100'
                        : 'bg-navy-950 hover:bg-teal-700 text-white'
                    }`}
                  >
                    {isJoined ? 'Member ✓' : 'Join Chapter'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
export default ClubsEventsPage;
