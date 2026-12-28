import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  CheckCircle2, 
  Save, 
  Bookmark, 
  Download,
  Database
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useResources } from '../context/ResourceContext';
import { ACADEMIC_YEARS, BRANCHES } from '../data/mockData';
import { SupabaseModal } from '../components/common/SupabaseModal';
import type { AcademicYear, Branch } from '../types';
import { Link } from 'react-router-dom';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, isLiveSupabase } = useAuth();
  const { bookmarkedIds, approvedResources, downloadResourceFile } = useResources();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [year, setYear] = useState<AcademicYear>(user.year);
  const [branch, setBranch] = useState<Branch>(user.branch);
  const [semester, setSemester] = useState<number>(user.semester);
  const [collegeName, setCollegeName] = useState(user.collegeName);
  const [studentId, setStudentId] = useState(user.studentId);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);

  const savedResources = approvedResources.filter(r => bookmarkedIds.includes(r.id));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const res = await updateProfile({
      name,
      email,
      year,
      branch,
      semester,
      collegeName,
      studentId,
    });
    setIsSaving(false);

    if (res.success) {
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-200">
      
      {/* 1. Toast Notification */}
      {showSuccessToast && (
        <div className="fixed top-20 right-6 z-50 bg-teal-600 text-white px-4 py-3 rounded-2xl shadow-elevated flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-teal-200" />
          <span>Academic Profile successfully updated in {isLiveSupabase ? 'Supabase Postgres' : 'database'}!</span>
        </div>
      )}

      {/* 2. Header Profile Summary Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-card hover:shadow-card-hover transition-all flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <img
          src={user.avatarUrl}
          alt={user.name}
          className="w-24 h-24 rounded-2xl object-cover ring-4 ring-teal-500/20 shadow-md shrink-0"
        />

        <div className="text-center sm:text-left space-y-1.5 flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900">{user.name}</h1>
            <span className="bg-teal-50 border border-teal-200/60 text-teal-800 font-bold text-xs px-2.5 py-0.5 rounded-full capitalize">
              {user.role}
            </span>
          </div>

          <p className="text-xs text-slate-500 font-medium">
            {user.collegeName} • {user.studentId}
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
            <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-xl font-bold">
              {user.branch} Department
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-xl font-bold">
              {user.year}
            </span>
            <span className="text-xs bg-teal-50 text-teal-800 border border-teal-200/60 px-3 py-1 rounded-xl font-bold">
              Semester {user.semester}
            </span>
          </div>
        </div>

        {/* Supabase status badge card */}
        <div className="sm:self-start bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex flex-col gap-2 min-w-[200px]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Database Sync</span>
            <span className={`w-2 h-2 rounded-full ${isLiveSupabase ? 'bg-emerald-500' : 'bg-teal-500'}`} />
          </div>
          <p className="text-xs font-bold text-navy-900">
            {isLiveSupabase ? 'Supabase Postgres (Live)' : 'Supabase Client (Dev Engine)'}
          </p>
          <button
            type="button"
            onClick={() => setIsSupabaseModalOpen(true)}
            className="text-[11px] font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 mt-0.5 text-left"
          >
            <Database className="w-3 h-3 text-teal-600" />
            <span>Connection Guide →</span>
          </button>
        </div>
      </div>

      {/* 3. Edit Profile Form */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-card space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-lg font-extrabold text-navy-900">Academic Credentials & Personal Information</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Updating your academic year and branch immediately customizes your dashboard recommendations.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-navy-900 block mb-1">Full Student Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-navy-900 block mb-1">College Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-navy-900 block mb-1">Academic Year</label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value as AcademicYear)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
              >
                {ACADEMIC_YEARS.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-navy-900 block mb-1">Branch / Major</label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value as Branch)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
              >
                {BRANCHES.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-navy-900 block mb-1">Current Semester ({semester})</label>
              <select
                value={semester}
                onChange={(e) => setSemester(parseInt(e.target.value))}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-navy-900 block mb-1">Student Roll / Registration ID</label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-navy-900 block mb-1">Institution Name</label>
            <input
              type="text"
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-subtle transition-colors"
            >
              {isSaving ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  <span>Saving to Database...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Academic Profile</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* 4. Bookmarked / Saved Resources Section */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-extrabold text-navy-900">Saved Learning Materials</h2>
          </div>
          <span className="text-xs font-bold text-slate-500">
            {savedResources.length} items bookmarked
          </span>
        </div>

        {savedResources.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">
            You haven't bookmarked any notes yet. Click the bookmark icon on any resource card to save it for quick revision.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {savedResources.map(res => (
              <div key={res.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <Link to={`/library/${res.id}`} className="font-extrabold text-xs text-navy-900 hover:text-teal-700">
                    {res.title}
                  </Link>
                  <p className="text-[11px] text-slate-500">{res.subject} • {res.branch} (Sem {res.semester})</p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/library/${res.id}`}
                    className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
                  >
                    View
                  </Link>
                  <button
                    onClick={() => downloadResourceFile(res)}
                    className="p-1.5 bg-teal-50 text-teal-800 hover:bg-teal-100 rounded-lg transition-colors"
                    title="Download file"
                  >
                    <Download className="w-4 h-4 text-teal-600" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Supabase modal */}
      <SupabaseModal 
        isOpen={isSupabaseModalOpen} 
        onClose={() => setIsSupabaseModalOpen(false)} 
      />

    </div>
  );
};
export default ProfilePage;
