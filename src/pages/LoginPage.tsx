import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  GraduationCap, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle, 
  Database
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { signIn, loading, authError, clearError, isLiveSupabase } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localValidationMsg, setLocalValidationMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setLocalValidationMsg('');

    if (!email.trim() || !password) {
      setLocalValidationMsg('Please enter both your college email and password.');
      return;
    }

    if (!email.includes('@')) {
      setLocalValidationMsg('Please provide a valid college email address.');
      return;
    }

    const res = await signIn(email.trim(), password);
    if (res.success) {
      navigate('/dashboard');
    }
  };

  const handleQuickDemoLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    clearError();
    setLocalValidationMsg('');
    const res = await signIn(demoEmail, demoPass);
    if (res.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center py-6 px-4">
      <div className="max-w-md w-full space-y-6">
        
        {/* Supabase Status Banner */}
        <div className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between ${
          isLiveSupabase 
            ? 'bg-emerald-50 text-emerald-900 border-emerald-200' 
            : 'bg-violet-50 text-violet-900 border-violet-200'
        }`}>
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-violet-600 shrink-0" />
            <div>
              <p className="font-bold">
                {isLiveSupabase ? 'Connected to Live Supabase' : 'Supabase Auth Ready'}
              </p>
              <p className="text-[11px] opacity-80">
                {isLiveSupabase 
                  ? 'Authenticated directly with Supabase Cloud.' 
                  : 'Configured with persistent student auth store.'}
              </p>
            </div>
          </div>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            isLiveSupabase ? 'bg-emerald-600 text-white' : 'bg-violet-600 text-white'
          }`}>
            {isLiveSupabase ? 'Active' : 'Dev Mode'}
          </span>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-elevated space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-navy-800 to-violet-700 flex items-center justify-center text-white mx-auto shadow-md shadow-violet-500/20">
              <GraduationCap className="w-7 h-7 text-violet-200" />
            </div>
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">Sign in to CampusHub</h1>
            <p className="text-xs text-slate-500">
              Access your college library notes, timetables, and AI assistant
            </p>
          </div>

          {/* Error Message */}
          {(authError || localValidationMsg) && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{authError || localValidationMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">College Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (localValidationMsg) setLocalValidationMsg('');
                  }}
                  placeholder="e.g. aarav.sharma@campus.edu"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:border-violet-500 focus:ring-2 focus:ring-violet-100 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700">Password</label>
                <span className="text-[11px] text-violet-600 hover:underline cursor-pointer">Forgot password?</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (localValidationMsg) setLocalValidationMsg('');
                  }}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:border-violet-500 focus:ring-2 focus:ring-violet-100 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-md shadow-violet-600/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick 1-Click Demo Profiles */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-center">
              Quick Test Sign-In
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('aarav.sharma@campus.edu', 'campus123')}
                className="p-2 rounded-xl border border-slate-200 hover:border-violet-400 bg-slate-50/60 hover:bg-violet-50/40 text-center transition-all group"
              >
                <p className="text-[11px] font-bold text-navy-900 group-hover:text-violet-700">Student</p>
                <p className="text-[9px] text-slate-400">2nd Yr CSE</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('priya.senior@campus.edu', 'senior123')}
                className="p-2 rounded-xl border border-slate-200 hover:border-amber-400 bg-slate-50/60 hover:bg-amber-50/40 text-center transition-all group"
              >
                <p className="text-[11px] font-bold text-navy-900 group-hover:text-amber-700">Senior</p>
                <p className="text-[9px] text-slate-400">Contributor</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('admin@campus.edu', 'admin123')}
                className="p-2 rounded-xl border border-slate-200 hover:border-rose-400 bg-slate-50/60 hover:bg-rose-50/40 text-center transition-all group"
              >
                <p className="text-[11px] font-bold text-navy-900 group-hover:text-rose-700">Admin</p>
                <p className="text-[9px] text-slate-400">Moderator</p>
              </button>
            </div>
          </div>

          <div className="text-center pt-2">
            <p className="text-xs text-slate-500">
              New to CampusHub?{' '}
              <Link to="/register" className="font-bold text-violet-600 hover:underline">
                Create student profile →
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
