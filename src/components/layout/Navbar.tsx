import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  GraduationCap, 
  Search, 
  Bell, 
  Menu, 
  X, 
  ChevronDown, 
  ShieldCheck, 
  User, 
  LogOut, 
  Calendar,
  BookOpen,
  Database
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useResources } from '../../context/ResourceContext';
import { SupabaseModal } from '../common/SupabaseModal';
import type { UserRole } from '../../types';

interface NavbarProps {
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
  onOpenTimetable?: () => void;
  onOpenSyllabus?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  onToggleSidebar, 
  isSidebarOpen,
  onOpenTimetable,
  onOpenSyllabus
}) => {
  const { user, switchRole, signOut, isAuthenticated, isLiveSupabase } = useAuth();
  const { 
    pendingResources, 
    notifications, 
    unreadNotificationsCount, 
    markNotificationAsRead, 
    markAllNotificationsAsRead 
  } = useResources();
  const [searchQuery, setSearchQuery] = useState('');
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/library?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleRoleSelect = (role: UserRole) => {
    switchRole(role);
    setShowRoleMenu(false);
  };

  const handleSignOut = async () => {
    setShowUserMenu(false);
    await signOut();
    navigate('/login');
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200/80 shadow-subtle backdrop-blur-md bg-white/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            
            {/* Left: Mobile hamburger & Logo */}
            <div className="flex items-center gap-3">
              <button
                onClick={onToggleSidebar}
                className="p-2 rounded-lg text-slate-600 hover:text-navy-900 hover:bg-slate-100 lg:hidden focus:outline-none focus:ring-2 focus:ring-violet-500"
                aria-label="Toggle navigation menu"
              >
                {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <Link to="/dashboard" className="flex items-center gap-2.5 group">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-navy-800 via-navy-900 to-violet-700 flex items-center justify-center text-white shadow-md shadow-violet-500/20 group-hover:scale-105 transition-transform">
                  <GraduationCap className="w-6 h-6 text-violet-200" />
                </div>
                <div className="hidden sm:block">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-lg text-navy-900 tracking-tight">Campus<span className="text-violet-600">Hub</span></span>
                    <span className="bg-violet-100 text-violet-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-violet-200 uppercase tracking-wider">AI Platform</span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium leading-none">One Campus. Smarter Learning.</p>
                </div>
              </Link>
            </div>

            {/* Middle: Universal Search Bar */}
            <div className="flex-1 max-w-md hidden md:block">
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes, past papers, syllabus (e.g., 'Data Structures')..."
                  className="w-full pl-10 pr-10 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100 transition-all shadow-inner"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </form>
            </div>

            {/* Right: Actions, Academic Badge, Supabase Indicator, Role Switcher, Profile */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              
              {/* Supabase Connection Status Pill */}
              <button
                onClick={() => setIsSupabaseModalOpen(true)}
                className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  isLiveSupabase 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' 
                    : 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100'
                }`}
                title="View Supabase backend connection status & schema"
              >
                <Database className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">{isLiveSupabase ? 'Supabase Live' : 'Supabase Dev'}</span>
                <span className={`w-1.5 h-1.5 rounded-full ${isLiveSupabase ? 'bg-emerald-500' : 'bg-violet-500'}`} />
              </button>

              {/* Quick Profile Tag (Desk only) */}
              {isAuthenticated && (
                <div className="hidden xl:flex items-center gap-2 px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>{user.branch} • {user.year} (Sem {user.semester})</span>
                </div>
              )}

              {/* Role Switcher Pill */}
              {isAuthenticated && (
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowRoleMenu(!showRoleMenu);
                      setShowNotifications(false);
                      setShowUserMenu(false);
                    }}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                      user.role === 'admin'
                        ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                        : user.role === 'senior'
                        ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                        : 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100'
                    }`}
                    title="Switch role to preview Student, Senior Contributor, or Admin portal views"
                  >
                    <span className="capitalize">{user.role}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                  </button>

                  {showRoleMenu && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-elevated border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                      <div className="px-3 py-1.5 border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Role-Based Access Preview
                      </div>
                      <button
                        onClick={() => handleRoleSelect('student')}
                        className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between hover:bg-slate-50 ${
                          user.role === 'student' ? 'text-violet-600 bg-violet-50/50 font-bold' : 'text-slate-700'
                        }`}
                      >
                        <span>Student View</span>
                        {user.role === 'student' && <span className="text-[10px] bg-violet-600 text-white px-1.5 py-0.5 rounded">Active</span>}
                      </button>
                      <button
                        onClick={() => handleRoleSelect('senior')}
                        className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between hover:bg-slate-50 ${
                          user.role === 'senior' ? 'text-amber-700 bg-amber-50/50 font-bold' : 'text-slate-700'
                        }`}
                      >
                        <span>Senior Contributor</span>
                        {user.role === 'senior' && <span className="text-[10px] bg-amber-600 text-white px-1.5 py-0.5 rounded">Active</span>}
                      </button>
                      <button
                        onClick={() => handleRoleSelect('faculty')}
                        className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between hover:bg-slate-50 ${
                          user.role === 'faculty' ? 'text-indigo-700 bg-indigo-50/50 font-bold' : 'text-slate-700'
                        }`}
                      >
                        <span>Faculty Reviewer</span>
                        {user.role === 'faculty' && <span className="text-[10px] bg-indigo-600 text-white px-1.5 py-0.5 rounded">Active</span>}
                      </button>
                      <button
                        onClick={() => handleRoleSelect('admin')}
                        className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between hover:bg-slate-50 ${
                          user.role === 'admin' ? 'text-rose-700 bg-rose-50/50 font-bold' : 'text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Administrator</span>
                          {pendingResources.length > 0 && (
                            <span className="bg-rose-100 text-rose-700 text-[10px] px-1 rounded-full font-bold">
                              {pendingResources.length}
                            </span>
                          )}
                        </div>
                        {user.role === 'admin' && <span className="text-[10px] bg-rose-600 text-white px-1.5 py-0.5 rounded">Active</span>}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Notifications Button */}
              {isAuthenticated && (
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowNotifications(!showNotifications);
                      setShowRoleMenu(false);
                      setShowUserMenu(false);
                    }}
                    className="p-2 rounded-lg text-slate-600 hover:text-navy-900 hover:bg-slate-100 relative focus:outline-none"
                    aria-label="View notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadNotificationsCount > 0 && (
                      <span className="absolute top-1 right-1 min-w-[16px] h-4 bg-violet-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center px-1 ring-2 ring-white animate-pulse">
                        {unreadNotificationsCount}
                      </span>
                    )}
                  </button>

                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-elevated border border-slate-200 p-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100">
                        <span className="font-bold text-xs text-navy-900">Campus Alerts ({notifications.length})</span>
                        {unreadNotificationsCount > 0 && (
                          <button
                            onClick={markAllNotificationsAsRead}
                            className="text-[10px] text-violet-600 hover:text-violet-800 font-semibold"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="py-1 max-h-72 overflow-y-auto space-y-1">
                        {notifications.length === 0 ? (
                          <p className="text-center py-4 text-xs text-slate-400">No notifications</p>
                        ) : (
                          notifications.map((notif) => (
                            <div
                              key={notif.id}
                              onClick={() => {
                                markNotificationAsRead(notif.id);
                                if (notif.linkUrl) {
                                  setShowNotifications(false);
                                  navigate(notif.linkUrl);
                                }
                              }}
                              className={`p-2.5 rounded-lg text-xs transition-colors cursor-pointer ${
                                !notif.read 
                                  ? 'bg-violet-50/70 hover:bg-violet-100/60 border border-violet-100' 
                                  : 'hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <p className={`font-semibold text-slate-800 ${!notif.read ? 'text-violet-900' : ''}`}>
                                  {notif.title}
                                </p>
                                {!notif.read && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-violet-600 shrink-0" />
                                )}
                              </div>
                              <p className="text-slate-600 text-[11px] mt-0.5 leading-snug">
                                {notif.message}
                              </p>
                              <span className="text-[10px] text-slate-400 mt-1 block">
                                {notif.timestamp}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Profile Avatar / Menu or Login Links */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowUserMenu(!showUserMenu);
                      setShowRoleMenu(false);
                      setShowNotifications(false);
                    }}
                    className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none"
                  >
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-8 h-8 rounded-lg object-cover ring-2 ring-violet-500/20"
                    />
                    <div className="hidden lg:block text-left">
                      <p className="text-xs font-bold text-navy-900 leading-tight truncate max-w-[100px]">{user.name.split(' ')[0]}</p>
                      <p className="text-[10px] text-slate-500 leading-tight capitalize">{user.role}</p>
                    </div>
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-elevated border border-slate-200 py-1.5 z-50">
                      <div className="px-3.5 py-2 border-b border-slate-100">
                        <p className="text-xs font-bold text-navy-900">{user.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-medium">{user.studentId}</span>
                          <span className="text-[10px] bg-violet-100 text-violet-700 px-1.5 py-0.5 rounded font-bold capitalize">{user.role}</span>
                        </div>
                      </div>
                      <div className="py-1">
                        <Link
                          to="/profile"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span>Academic Profile</span>
                        </Link>
                        {onOpenTimetable && (
                          <button
                            onClick={() => {
                              setShowUserMenu(false);
                              onOpenTimetable();
                            }}
                            className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 text-left"
                          >
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>My Weekly Timetable</span>
                          </button>
                        )}
                        {onOpenSyllabus && (
                          <button
                            onClick={() => {
                              setShowUserMenu(false);
                              onOpenSyllabus();
                            }}
                            className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 text-left"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                            <span>Official Syllabus</span>
                          </button>
                        )}
                        {user.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setShowUserMenu(false)}
                            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-rose-500" />
                            <span>Admin Moderation</span>
                          </Link>
                        )}
                      </div>
                      <div className="border-t border-slate-100 pt-1">
                        <button
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 text-left"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="px-3.5 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                  >
                    Register
                  </Link>
                </div>
              )}

            </div>

          </div>
        </div>
      </header>

      {/* Supabase Connection Details Modal */}
      <SupabaseModal 
        isOpen={isSupabaseModalOpen} 
        onClose={() => setIsSupabaseModalOpen(false)} 
      />
    </>
  );
};
