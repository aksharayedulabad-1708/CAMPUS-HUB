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
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-navy-900 via-violet-900 to-navy-900 rounded-3xl p-6 sm:p-8 text-white shadow-elevated flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-500/20 text-violet-200 rounded-full text-xs font-bold border border-violet-400/20">
            <Trophy className="w-3.5 h-3.5" />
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
        <div className="bg-white/10 p-1.5 rounded-2xl flex items-center gap-1 backdrop-blur-md shrink-0">
          <button
            onClick={() => setActiveTab('events')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'events'
                ? 'bg-white text-navy-900 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Campus Events ({events.length})
          </button>
          <button
            onClick={() => setActiveTab('clubs')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'clubs'
                ? 'bg-white text-navy-900 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Tech Clubs ({CAMPUS_CLUBS.length})
          </button>
        </div>
      </div>

      {/* Search & Category Filter Controls */}
      <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-subtle space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={activeTab === 'events' ? 'Search hackathons, workshops, exams...' : 'Search clubs, topics (e.g. ACM, AI, IoT)...'}
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-violet-500 focus:bg-white"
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
                      ? 'bg-violet-600 text-white shadow-2xs'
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

      {/* Events View */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredEvents.map((evt) => (
            <div
              key={evt.id}
              className="bg-white rounded-3xl border border-slate-200 hover:border-violet-300 p-6 shadow-subtle hover:shadow-elevated transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-800">
                    {evt.category}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {evt.clubName}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-navy-900 leading-snug">
                  {evt.title}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {evt.description}
                </p>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                    <span>{evt.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                    <span>{evt.time}</span>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2">
                    <MapPin className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                    <span className="truncate">{evt.location}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-xs text-slate-500 font-medium">
                  👥 <strong>{evt.attendeesCount}</strong> Students Attending
                </span>
                <button
                  onClick={() => handleRegisterEvent(evt.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    evt.isRegistered
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-violet-600 hover:bg-violet-700 text-white shadow-sm'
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

      {/* Clubs View */}
      {activeTab === 'clubs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredClubs.map((club) => {
            const isJoined = joinedClubs.includes(club.id);
            return (
              <div
                key={club.id}
                className="bg-white rounded-3xl border border-slate-200 hover:border-violet-300 p-6 shadow-subtle hover:shadow-elevated transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center shadow-xs">
                      {getClubIcon(club.iconName)}
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 uppercase tracking-wider">
                      {club.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-navy-900 leading-snug">
                      {club.name}
                    </h3>
                    <p className="text-[11px] font-semibold text-violet-700 mt-0.5">
                      {club.acronym} • {club.leadName}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {club.description}
                  </p>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {club.tags.map((tag, i) => (
                      <span key={i} className="text-[10px] bg-slate-50 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <p className="text-[11px] text-slate-400 font-medium pt-1">
                    🕒 {club.meetingDay}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-xs text-slate-500 font-medium">
                    {club.memberCount} members
                  </span>
                  <button
                    onClick={() => handleToggleJoinClub(club.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      isJoined
                        ? 'bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100'
                        : 'bg-navy-900 hover:bg-violet-700 text-white'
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
