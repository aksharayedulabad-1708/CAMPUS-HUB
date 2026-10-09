import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-navy-900 flex items-center justify-center text-white">
              <GraduationCap className="w-4 h-4 text-violet-400" />
            </div>
            <span className="font-bold text-sm text-navy-900">CampusHub</span>
            <span className="text-xs text-slate-400">| One Campus. One Platform. Smarter Learning.</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-500 font-medium">
            <Link to="/library" className="hover:text-navy-900 transition-colors">Resource Library</Link>
            <Link to="/ai-assistant" className="hover:text-navy-900 transition-colors">AI Guidance</Link>
            <Link to="/submit" className="hover:text-navy-900 transition-colors">Senior Contributions</Link>
            <Link to="/profile" className="hover:text-navy-900 transition-colors">Academic Profile</Link>
          </div>

          <p className="text-xs text-slate-400">
            © {CURRENT_YEAR} CampusHub Academic Platform. All verified materials copyrighted by respective college contributors.
          </p>
        </div>
      </div>
    </footer>
  );
};
