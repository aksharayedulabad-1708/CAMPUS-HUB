import React, { useState } from 'react';
import { X, BookOpen, CheckSquare, Download, Sparkles } from 'lucide-react';
import { MOCK_SYLLABUS_MODULES } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';

interface SyllabusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SyllabusModal: React.FC<SyllabusModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [selectedUnit, setSelectedUnit] = useState<number>(0);

  if (!isOpen) return null;

  const currentModule = MOCK_SYLLABUS_MODULES[selectedUnit] || MOCK_SYLLABUS_MODULES[0];

  const handleDownload = () => {
    let content = `CAMPUSHUB - OFFICIAL SUBJECT SYLLABUS DOCUMENT\n`;
    content += `College: ${user.collegeName}\n`;
    content += `Branch: ${user.branch} | Year: ${user.year} | Semester: ${user.semester}\n`;
    content += `Subject: Data Structures & Algorithms (Core Course Code: CS201)\n`;
    content += `Regulation: Autonomous 2026-2027\n\n`;
    content += `====================================================\n\n`;

    MOCK_SYLLABUS_MODULES.forEach(mod => {
      content += `${mod.unit.toUpperCase()}: ${mod.title} (${mod.hours} Teaching Hours)\n`;
      content += `----------------------------------------------------\n`;
      mod.topics.forEach((t, i) => {
        content += `  ${i + 1}. ${t}\n`;
      });
      content += `\n`;
    });

    content += `\nRECOMMENDED TEXTBOOKS & REFERENCES:\n`;
    content += `1. Introduction to Algorithms (CLRS), 4th Edition\n`;
    content += `2. Data Structures and Algorithm Analysis in C++ by Mark Allen Weiss\n`;
    content += `3. Fundamentals of Data Structures in C by Ellis Horowitz & Sartaj Sahni\n`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${user.branch}_Sem${user.semester}_DSA_Syllabus.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-navy-900 to-emerald-900 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="w-5 h-5 text-emerald-300" />
              <h3 className="text-lg font-bold text-white">Academic Curriculum & Syllabus</h3>
            </div>
            <p className="text-xs text-slate-200">
              {user.branch} • Semester {user.semester} • Core & Department Electives (2026-27 Regulation)
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body with side tabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 max-h-[60vh] overflow-y-auto">
          
          {/* Module List */}
          <div className="p-4 bg-slate-50 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
              Course Modules
            </span>
            {MOCK_SYLLABUS_MODULES.map((mod, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedUnit(idx)}
                className={`w-full text-left p-3 rounded-xl text-xs transition-all ${
                  selectedUnit === idx
                    ? 'bg-white font-bold text-navy-900 shadow-sm border border-slate-200 ring-1 ring-emerald-500/30'
                    : 'text-slate-600 hover:bg-slate-200/60 font-medium'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-emerald-700 font-semibold">{mod.unit.split(':')[0]}</span>
                  <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-normal">{mod.hours} hrs</span>
                </div>
                <p className="mt-1 font-medium text-slate-800 truncate">{mod.title}</p>
              </button>
            ))}
          </div>

          {/* Module details */}
          <div className="p-6 md:col-span-2 space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg">
                  {currentModule.unit}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  Allocated Lecture Hours: {currentModule.hours}h
                </span>
              </div>
              <h4 className="text-base font-bold text-navy-900 mt-2">{currentModule.title}</h4>
            </div>

            <div className="space-y-2.5 pt-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Detailed Learning Outcomes & Topics
              </span>
              {currentModule.topics.map((topic, i) => (
                <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <span className="text-xs text-slate-700 font-medium leading-relaxed">{topic}</span>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-violet-50 border border-violet-100 flex items-start gap-3 mt-4">
              <Sparkles className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
              <div className="text-xs text-violet-900">
                <p className="font-semibold">AI Recommendation for this unit</p>
                <p className="text-[11px] text-violet-700 mt-0.5">
                  Check out the verified handwritten notes for this unit in the CampusHub Library for solved asymptotic proofs and diagrams.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Footer actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <p className="text-xs text-slate-500 hidden sm:block">
            Includes examination weightage guidelines
          </p>
          <div className="flex items-center gap-3 ml-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Close
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download Syllabus Text</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
