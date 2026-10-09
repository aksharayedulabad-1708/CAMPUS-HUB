import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, User, Download, CheckCircle2 } from 'lucide-react';
import { MOCK_TIMETABLE } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';

interface TimetableModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TimetableModal: React.FC<TimetableModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [activeDay, setActiveDay] = useState('Monday');

  if (!isOpen) return null;

  const currentDaySchedule = MOCK_TIMETABLE.find(d => d.day === activeDay) || MOCK_TIMETABLE[0];

  const handleDownload = () => {
    let content = `CAMPUSHUB - OFFICIAL ACADEMIC TIMETABLE\n`;
    content += `College: ${user.collegeName}\n`;
    content += `Branch: ${user.branch} | Year: ${user.year} | Semester: ${user.semester}\n`;
    content += `Generated on: ${new Date().toLocaleDateString()}\n\n`;
    content += `====================================================\n\n`;

    MOCK_TIMETABLE.forEach(daySchedule => {
      content += `DAY: ${daySchedule.day.toUpperCase()}\n`;
      content += `----------------------------------------------------\n`;
      daySchedule.slots.forEach(slot => {
        content += `${slot.time} | ${slot.subject} | Hall: ${slot.room} | Faculty: ${slot.instructor}\n`;
      });
      content += `\n`;
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${user.branch}_Sem${user.semester}_Weekly_Timetable.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-navy-900 to-violet-900 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="w-5 h-5 text-violet-300" />
              <h3 className="text-lg font-bold text-white">Official Weekly Timetable</h3>
            </div>
            <p className="text-xs text-slate-200">
              {user.branch} • {user.year} • Semester {user.semester} | Autumn Academic Session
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

        {/* Day selection tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-3 gap-2 overflow-x-auto">
          {MOCK_TIMETABLE.map((day) => (
            <button
              key={day.day}
              onClick={() => setActiveDay(day.day)}
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
                activeDay === day.day
                  ? 'border-violet-600 text-violet-700 bg-white shadow-sm'
                  : 'border-transparent text-slate-500 hover:text-navy-900 hover:bg-slate-100'
              }`}
            >
              {day.day}
            </button>
          ))}
        </div>

        {/* Schedule slots */}
        <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {activeDay} Schedule ({currentDaySchedule.slots.length} Sessions)
            </span>
            <span className="text-xs text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full font-semibold border border-emerald-200 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Department Verified
            </span>
          </div>

          {currentDaySchedule.slots.map((slot, index) => (
            <div 
              key={index}
              className="p-4 rounded-xl border border-slate-200 hover:border-violet-300 bg-slate-50/50 hover:bg-violet-50/20 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-violet-100 text-violet-700 mt-0.5">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-navy-900">{slot.subject}</h4>
                  <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {slot.room}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {slot.instructor}
                    </span>
                  </div>
                </div>
              </div>

              <div className="self-end sm:self-center">
                <span className="px-3 py-1 bg-white border border-slate-200 text-navy-900 text-xs font-bold rounded-lg shadow-sm">
                  {slot.time}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <p className="text-xs text-slate-500 hidden sm:block">
            Synced with Dean of Academics official roster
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
              className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl shadow-md transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download Schedule</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
