import React, { useState } from 'react';
import { X, Database, Check, Copy, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({ isOpen, onClose }) => {
  const { isLiveSupabase } = useAuth();
  const [copiedEnv, setCopiedEnv] = useState(false);

  if (!isOpen) return null;

  const envSnippet = `# Add these to your .env file in the campushub project root:
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-actual-anon-key`;

  const handleCopyEnv = () => {
    navigator.clipboard.writeText(envSnippet);
    setCopiedEnv(true);
    setTimeout(() => setCopiedEnv(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-navy-950 via-navy-900 to-slate-900 text-white flex items-center justify-between border-b border-navy-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-500/20 border border-teal-500/30 text-teal-300">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">Supabase Backend & Authentication</h3>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  isLiveSupabase 
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                    : 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                }`}>
                  {isLiveSupabase ? 'Connected (Live)' : 'Dev Mode (Local Store)'}
                </span>
              </div>
              <p className="text-xs text-slate-300">PostgreSQL database, Row Level Security, and student sessions</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto text-xs">
          
          {/* Status Box */}
          <div className={`p-4 rounded-2xl border flex items-start gap-3 ${
            isLiveSupabase 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
              : 'bg-teal-50/70 border border-teal-200/70 text-teal-900'
          }`}>
            {isLiveSupabase ? (
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-bold text-sm">
                {isLiveSupabase 
                  ? 'Connected to Live Supabase Cloud Project' 
                  : 'Operating in Local Development Mode with Full Persistence'}
              </p>
              <p className="mt-1 leading-relaxed opacity-90">
                {isLiveSupabase
                  ? 'All user registrations, student profile updates, and authentication sessions are securely written to and retrieved from your Supabase PostgreSQL database.'
                  : 'Student logins, registration, academic profiles, and session changes are automatically persisted to the local storage engine. To connect your cloud database, follow the steps below.'}
              </p>
            </div>
          </div>

          {/* Quick Steps to Connect */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-navy-900">How to Connect Your Supabase Project:</h4>
            
            <div className="space-y-2.5">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                <p className="font-bold text-navy-900">1. Run SQL Schema in Supabase Dashboard</p>
                <p className="text-slate-600 leading-relaxed">
                  Open your Supabase project's <strong>SQL Editor</strong> and execute the script located in{' '}
                  <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px] font-mono">supabase/schema.sql</code>.
                  This creates the <code className="font-mono">profiles</code> table, automatic signup triggers, and RLS policies.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-navy-900">2. Configure Environment Variables</p>
                  <button
                    onClick={handleCopyEnv}
                    className="flex items-center gap-1 text-[11px] font-bold text-teal-700 hover:text-teal-800"
                  >
                    {copiedEnv ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5 text-teal-600" />}
                    <span>{copiedEnv ? 'Copied!' : 'Copy Template'}</span>
                  </button>
                </div>
                <pre className="p-2.5 bg-slate-900 text-teal-300 rounded-xl text-[11px] font-mono overflow-x-auto">
                  {envSnippet}
                </pre>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                <p className="font-bold text-navy-900">3. Restart Vite Development Server</p>
                <p className="text-slate-600 leading-relaxed">
                  Vite will load the new environment variables and CampusHub will switch directly to live cloud authentication.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-navy-950 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-colors shadow-subtle"
          >
            Close Guide
          </button>
        </div>

      </div>
    </div>
  );
};
