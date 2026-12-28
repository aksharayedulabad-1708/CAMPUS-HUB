import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-200/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-navy-950 border border-navy-800 flex items-center justify-center text-white shadow-subtle">
              <GraduationCap className="w-4 h-4 text-teal-400" />
            </div>
            <div>
              <span className="font-black text-sm tracking-tight text-navy-950">CampusHub</span>
              <span className="text-xs text-slate-500 ml-2 hidden sm:inline">Anurag University Academic Portal</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 font-medium">
            <Link to="/library" className="hover:text-teal-700 transition-colors">Resource Library</Link>
            <Link to="/navigator" className="hover:text-teal-700 transition-colors">Campus Navigator</Link>
            <Link to="/venues" className="hover:text-teal-700 transition-colors">Venue Booking</Link>
            <Link to="/ai-assistant" className="hover:text-teal-700 transition-colors">AI Guidance</Link>
            <Link to="/submit" className="hover:text-teal-700 transition-colors">Contributions</Link>
          </div>

          <p className="text-xs text-slate-400">
            © {CURRENT_YEAR} Anurag University • CampusHub Platform.
          </p>
        </div>
      </div>
    </footer>
  );
};
