import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookMarked, 
  Bot, 
  UploadCloud, 
  ShieldAlert, 
  UserCircle2, 
  FileText, 
  Sparkles,
  ChevronRight,
  CalendarCheck,
  CalendarClock,
  Trophy,
  Building2,
  DoorOpen,
  Compass
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useResources } from '../../context/ResourceContext';
import { useVenues } from '../../context/VenueContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenTimetable: () => void;
  onOpenSyllabus: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  onClose,
  onOpenTimetable,
  onOpenSyllabus
}) => {
  const { user } = useAuth();
  const { pendingResources, approvedResources } = useResources();
  const { pendingBookings } = useVenues();
  const navigate = useNavigate();

  const navLinks = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      to: '/library',
      label: 'Academic Library',
      icon: BookMarked,
      badge: `${approvedResources.length} Notes`,
    },
    {
      to: '/navigator',
      label: 'Campus Navigator',
      icon: Compass,
      badge: 'Map',
    },
    {
      to: '/venues',
      label: 'Venue Booking',
      icon: Building2,
      badge: 'Smart',
    },
    {
      to: '/ai-assistant',
      label: 'AI Study Assistant',
      icon: Bot,
      highlight: true,
      badge: 'Smart',
    },
    {
      to: '/study-planner',
      label: 'AI Study Planner',
      icon: CalendarCheck,
      badge: 'New',
    },
    {
      to: '/events',
      label: 'Clubs & Events',
      icon: Trophy,
      badge: 'Active',
    },
    {
      to: '/submit',
      label: 'Senior Contributor',
      icon: UploadCloud,
      badge: user.role === 'senior' ? 'Submit' : null,
    },
    {
      to: '/admin',
      label: 'Admin Moderation',
      icon: ShieldAlert,
      badge: pendingResources.length > 0 ? `${pendingResources.length} Pending` : null,
      adminOnly: true,
    },
    {
      to: '/admin/venues',
      label: 'Venue Portal',
      icon: DoorOpen,
      badge: pendingBookings.length > 0 ? `${pendingBookings.length} Pending` : null,
      adminOnly: true,
    },
    {
      to: '/profile',
      label: 'Academic Profile',
      icon: UserCircle2,
      badge: null,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-navy-950/40 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar container */}
      <aside 
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-white border-r border-slate-200/90 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between overflow-y-auto`}
      >
        <div className="p-4 space-y-6">
          
          {/* Main Navigation Links */}
          <div className="space-y-1">
            <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Navigation
            </p>
            {navLinks.map((item) => {
              // Hide admin link if user is not admin, or show it with an indicator so it's accessible for preview
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => onClose()}
                  className={({ isActive }) => `
                    flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all group
                    ${isActive 
                      ? 'bg-navy-900 text-white shadow-subtle ring-1 ring-navy-800' 
                      : 'text-slate-600 hover:text-navy-950 hover:bg-slate-100/90'}
                  `}
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-3">
                        <item.icon className={`w-4 h-4 transition-colors ${
                          isActive ? 'text-teal-400' : item.highlight ? 'text-teal-600' : 'text-slate-400 group-hover:text-navy-900'
                        }`} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          isActive 
                            ? 'bg-white/15 text-teal-300' 
                            : item.badge.includes('Pending')
                            ? 'bg-rose-50 text-rose-700 border border-rose-200/60'
                            : item.badge === 'Smart' || item.badge === 'Map'
                            ? 'bg-teal-50 text-teal-700 border border-teal-200/60'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>

          {/* Academic Quick Tools */}
          <div className="space-y-1 pt-2 border-t border-slate-100">
            <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Semester Documents
            </p>
            <button
              onClick={() => {
                onClose();
                onOpenTimetable();
              }}
              className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-slate-600 hover:text-navy-950 hover:bg-slate-100 rounded-xl transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <CalendarClock className="w-4 h-4 text-teal-600" />
                <span>Class Timetable</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>
            <button
              onClick={() => {
                onClose();
                onOpenSyllabus();
              }}
              className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-slate-600 hover:text-navy-950 hover:bg-slate-100 rounded-xl transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-navy-700" />
                <span>Branch Syllabus</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>
          </div>

          {/* AI Guidance Callout Card */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-navy-900 via-navy-950 to-navy-900 text-white shadow-elevated border border-navy-800/80 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-4 -mt-4 w-20 h-20 bg-teal-500/15 rounded-full blur-xl pointer-events-none"></div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="p-1 rounded-lg bg-teal-500/20 text-teal-300">
                <Sparkles className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs font-bold text-teal-300">AU Study Assistant</span>
            </div>
            <p className="text-xs text-slate-300 leading-snug mb-3">
              Ask DSA roadmaps, exam prep tips, or get subject clarifications tailored to {user.year} {user.branch}.
            </p>
            <button
              onClick={() => {
                onClose();
                navigate('/ai-assistant');
              }}
              className="w-full py-1.5 px-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all shadow-subtle flex items-center justify-center gap-1.5"
            >
              <span>Ask Assistant</span>
              <ChevronRight className="w-3.5 h-3.5 text-white/80" />
            </button>
          </div>

        </div>

        {/* User Card at bottom of sidebar */}
        <div className="p-3.5 border-t border-slate-200/80 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <img 
              src={user.avatarUrl} 
              alt={user.name} 
              className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200" 
            />
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-bold text-navy-900 truncate">{user.name}</p>
              <p className="text-[11px] text-slate-500 truncate">{user.branch} • {user.year}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
