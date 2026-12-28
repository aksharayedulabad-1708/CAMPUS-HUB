import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  GraduationCap, 
  User, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle,
  Database
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ACADEMIC_YEARS, BRANCHES } from '../data/mockData';
import type { AcademicYear, Branch, UserRole } from '../types';

export const RegisterPage: React.FC = () => {
  const { signUp, loading, authError, clearError, isLiveSupabase } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [year, setYear] = useState<AcademicYear>('1st Year');
  const [branch, setBranch] = useState<Branch>('CSE');
  const [semester, setSemester] = useState<number>(1);
  const [role, setRole] = useState<UserRole>('student');
  const [studentId, setStudentId] = useState('');
  const [collegeName, setCollegeName] = useState('Anurag University, Hyderabad');
  
  // Validation state
  const [validationError, setValidationError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setValidationError('');

    if (!name.trim()) {
      setValidationError('Please enter your full student name.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setValidationError('Please enter a valid college email address.');
      return;
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setValidationError('Passwords do not match. Please verify both fields.');
      return;
    }

    const res = await signUp({
      name: name.trim(),
      email: email.trim(),
      password,
      year,
      branch,
      semester,
      role,
      studentId: studentId.trim() || `2026-${branch}-${Math.floor(100 + Math.random() * 900)}`,
      collegeName: collegeName.trim(),
    });

    if (res.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center py-8 px-4 animate-in fade-in duration-200">
      <div className="max-w-2xl w-full space-y-6">
        
        {/* Supabase Status Banner */}
        <div className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between ${
          isLiveSupabase 
            ? 'bg-emerald-50 text-emerald-900 border-emerald-200' 
            : 'bg-teal-50 text-teal-900 border-teal-200/70'
        }`}>
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-teal-600 shrink-0" />
            <div>
              <p className="font-bold">
                {isLiveSupabase ? 'Connected to Live Supabase' : 'Supabase Auth Ready'}
              </p>
              <p className="text-[11px] opacity-80">
                {isLiveSupabase 
                  ? 'Account will be registered into Supabase auth.users & public.profiles.' 
                  : 'Account will be persisted with local student session.'}
              </p>
            </div>
          </div>
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
            isLiveSupabase ? 'bg-emerald-600 text-white' : 'bg-teal-600 text-white'
          }`}>
            {isLiveSupabase ? 'Active' : 'Dev Mode'}
          </span>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-card hover:shadow-card-hover transition-all space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-navy-950 flex items-center justify-center text-white mx-auto shadow-subtle border border-navy-900">
              <GraduationCap className="w-7 h-7 text-teal-300" />
            </div>
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">Create Student Account</h1>
            <p className="text-xs text-slate-500">
              Join CampusHub to personalize study recommendations, syllabus access, and notes
            </p>
          </div>

          {/* Validation or Auth Error */}
          {(authError || validationError) && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{authError || validationError}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-6">
            
            {/* 1. Account Credentials */}
            <div className="space-y-3">
              <p className="text-xs font-extrabold text-navy-900 uppercase tracking-wider">
                1. Account Credentials
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">College Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. aarav.sharma@campus.edu"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">Password (Min 6 chars)</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-teal-600" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">Confirm Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Academic Profile Details */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <p className="text-xs font-extrabold text-navy-900 uppercase tracking-wider">
                2. Academic Program & Branch
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">Academic Year</label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value as AcademicYear)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                  >
                    {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">Branch / Major</label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value as Branch)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                  >
                    {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">Current Semester</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(parseInt(e.target.value))}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">Roll / Registration Number</label>
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. 2026-CSE-104"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">Account Role</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('student')}
                      className={`p-2.5 rounded-xl text-xs font-bold border text-center transition-all ${
                        role === 'student'
                          ? 'bg-teal-50 text-teal-800 border-teal-300 shadow-2xs font-extrabold'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('senior')}
                      className={`p-2.5 rounded-xl text-xs font-bold border text-center transition-all ${
                        role === 'senior'
                          ? 'bg-amber-50 text-amber-800 border-amber-300 shadow-2xs font-extrabold'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Senior Contributor
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-navy-900 block mb-1">College / University Name</label>
                <input
                  type="text"
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-subtle flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
              >
                {loading ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    <span>Creating Student Profile...</span>
                  </>
                ) : (
                  <>
                    <span>Complete Registration & Open Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

          </form>

          <div className="text-center pt-2 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-teal-700 hover:underline">
                Sign in here →
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
export default RegisterPage;
