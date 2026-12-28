import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  Sparkles, 
  CheckCircle2, 
  Circle, 
  BookOpen, 
  ArrowRight,
  RotateCcw,
  CalendarCheck,
  Target,
  Printer
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useResources } from '../context/ResourceContext';
import { Link } from 'react-router-dom';

interface StudyDay {
  day: string;
  subject: string;
  topic: string;
  hours: number;
  status: 'pending' | 'completed';
}

interface StudyWeek {
  weekNumber: number;
  theme: string;
  days: StudyDay[];
}

interface StudyPlan {
  id: string;
  title: string;
  targetExamDate: string;
  dailyHours: number;
  branch: string;
  weeks: StudyWeek[];
  recommendedResources: {
    id: string;
    title: string;
    subject: string;
    subjectCode: string;
  }[];
}

const STORAGE_STUDY_PLAN_KEY = 'campushub_student_study_plan';

export const StudyPlannerPage: React.FC = () => {
  const { user } = useAuth();
  const { approvedResources } = useResources();

  const [examDate, setExamDate] = useState('2026-11-15');
  const [dailyHours, setDailyHours] = useState<number>(3);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([
    'Data Structures & Algorithms',
    'Database Management Systems',
    'Computer Organization & Architecture'
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_STUDY_PLAN_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return null;
  });

  const availableSubjects = [
    'Data Structures & Algorithms',
    'Database Management Systems',
    'Computer Organization & Architecture',
    'Engineering Mathematics I',
    'Digital Logic & System Design',
    'Signals & Systems',
    'Discrete Mathematics',
    'Operating Systems',
  ];

  // Save study plan to localStorage
  useEffect(() => {
    if (studyPlan) {
      localStorage.setItem(STORAGE_STUDY_PLAN_KEY, JSON.stringify(studyPlan));
    }
  }, [studyPlan]);

  const handleToggleSubject = (sub: string) => {
    setSelectedSubjects(prev =>
      prev.includes(sub) ? prev.filter(s => s !== sub) : [...prev, sub]
    );
  };

  const handleGeneratePlan = async () => {
    if (selectedSubjects.length === 0) return;
    setIsGenerating(true);

    try {
      const res = await fetch('/api/ai/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentProfile: user,
          targetExamDate: examDate,
          dailyHours,
          focusSubjects: selectedSubjects,
          libraryResources: approvedResources,
        }),
      });

      const data = await res.json();
      if (data.success && data.plan) {
        setStudyPlan(data.plan);
      }
    } catch (e) {
      console.warn('Error generating plan, using fallback client generator', e);
      // Fallback generator
      const fallbackPlan: StudyPlan = {
        id: `plan-${Date.now()}`,
        title: `${user.branch} Semester Examination Mastery Plan`,
        targetExamDate: examDate,
        dailyHours,
        branch: user.branch,
        weeks: [
          {
            weekNumber: 1,
            theme: 'Foundations & High-Yield Syllabus Mapping',
            days: [
              { day: 'Monday', subject: selectedSubjects[0] || 'Core Theory', topic: 'Unit 1: Core Definitions & High-Yield Theorems', hours: dailyHours, status: 'pending' },
              { day: 'Tuesday', subject: selectedSubjects[1] || 'Mathematics', topic: 'Unit 1: Matrix Algebra & Derivations', hours: dailyHours, status: 'pending' },
              { day: 'Wednesday', subject: selectedSubjects[0] || 'Core Theory', topic: 'Unit 2: Linear Data Structures & Pointer Operations', hours: dailyHours, status: 'pending' },
              { day: 'Thursday', subject: selectedSubjects[2] || 'Hardware', topic: 'Unit 1: Logic Gates & Minimization', hours: dailyHours, status: 'pending' },
              { day: 'Friday', subject: selectedSubjects[1] || 'Mathematics', topic: 'Unit 2: Numerical Problem Practice', hours: dailyHours, status: 'pending' },
              { day: 'Saturday', subject: 'Lab & Coding Drill', topic: 'Solve 3 previous lab manual problems', hours: dailyHours, status: 'pending' },
              { day: 'Sunday', subject: 'Weekly Flashcard Quiz', topic: 'Self-testing and mind-map formula review', hours: Math.max(1, dailyHours - 1), status: 'pending' },
            ],
          },
          {
            weekNumber: 2,
            theme: 'Past Examination Papers & Timed Drills',
            days: [
              { day: 'Monday', subject: selectedSubjects[0] || 'Core Theory', topic: 'Unit 3: Binary Search Trees & Rotations', hours: dailyHours, status: 'pending' },
              { day: 'Tuesday', subject: selectedSubjects[1] || 'Mathematics', topic: 'Unit 3: Multiple Integrals & Calculus', hours: dailyHours, status: 'pending' },
              { day: 'Wednesday', subject: selectedSubjects[2] || 'Hardware', topic: 'Unit 2: Flip-Flops & Registers', hours: dailyHours, status: 'pending' },
              { day: 'Thursday', subject: selectedSubjects[0] || 'Core Theory', topic: 'Unit 4: Graph Traversals & Dijkstra', hours: dailyHours, status: 'pending' },
              { day: 'Friday', subject: 'Past Papers Drill', topic: 'Solve Midterm 2025 Section A & B', hours: dailyHours, status: 'pending' },
              { day: 'Saturday', subject: 'Mock Test Session', topic: 'Timed 90-minute examination simulation', hours: dailyHours, status: 'pending' },
              { day: 'Sunday', subject: 'Rest & Mental Prep', topic: 'Light formula review and adequate rest', hours: 1, status: 'pending' },
            ],
          },
        ],
        recommendedResources: approvedResources.slice(0, 3).map(r => ({
          id: r.id,
          title: r.title,
          subject: r.subject,
          subjectCode: r.subjectCode,
        })),
      };
      setStudyPlan(fallbackPlan);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleTaskStatus = (weekIdx: number, dayIdx: number) => {
    if (!studyPlan) return;
    const updated = { ...studyPlan };
    const current = updated.weeks[weekIdx].days[dayIdx].status;
    updated.weeks[weekIdx].days[dayIdx].status = current === 'completed' ? 'pending' : 'completed';
    setStudyPlan(updated);
  };

  const handlePrint = () => {
    window.print();
  };

  // Calculate overall progress
  const totalTasks = studyPlan ? studyPlan.weeks.flatMap(w => w.days).length : 0;
  const completedTasks = studyPlan ? studyPlan.weeks.flatMap(w => w.days).filter(d => d.status === 'completed').length : 0;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-elevated border border-navy-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-500/15 text-teal-300 rounded-full text-xs font-bold border border-teal-500/30">
            <Sparkles className="w-3.5 h-3.5 text-teal-400" />
            <span>AI Academic Goal Planner</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Personalized Study Plan Generator
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Generate an exam-aligned, week-by-week study timetable customized for your {user.branch} curriculum, target examination date, and daily study capacity.
          </p>
        </div>

        {studyPlan && (
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex items-center gap-4 shrink-0 shadow-subtle">
            <div className="text-center">
              <span className="text-2xl font-black text-teal-400">{progressPercent}%</span>
              <p className="text-[10px] text-slate-300 uppercase tracking-wider font-semibold">Progress</p>
            </div>
            <div className="h-10 w-px bg-white/20" />
            <div className="text-center">
              <span className="text-2xl font-black text-white">{completedTasks}/{totalTasks}</span>
              <p className="text-[10px] text-slate-300 uppercase tracking-wider font-semibold">Tasks Completed</p>
            </div>
          </div>
        )}
      </div>

      {/* 2. Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Plan Configurator */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card hover:shadow-card-hover transition-all space-y-5 lg:col-span-1">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Target className="w-5 h-5 text-teal-600" />
            <h2 className="text-base font-extrabold text-navy-900">Configure Examination Goals</h2>
          </div>

          <div className="space-y-4 text-xs">
            {/* Target Exam Date */}
            <div>
              <label className="font-bold text-navy-900 block mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-teal-600" />
                <span>Target Examination Date</span>
              </label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-navy-900 font-semibold focus:outline-none focus:border-teal-500 focus:bg-white focus:ring-1 focus:ring-teal-500"
              />
            </div>

            {/* Daily Hours Buttons */}
            <div>
              <label className="font-bold text-navy-900 block mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-600" />
                <span>Daily Study Commitment ({dailyHours} hrs/day)</span>
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[2, 3, 4, 6].map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setDailyHours(hrs)}
                    className={`py-2 rounded-xl font-bold text-xs border transition-all ${
                      dailyHours === hrs
                        ? 'bg-navy-950 text-white border-navy-950 shadow-subtle'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {hrs}h
                  </button>
                ))}
              </div>
            </div>

            {/* Subject Selection */}
            <div>
              <label className="font-bold text-navy-900 block mb-1.5 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-teal-600" />
                <span>Select Subjects to Cover ({selectedSubjects.length})</span>
              </label>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {availableSubjects.map((sub) => {
                  const isSelected = selectedSubjects.includes(sub);
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => handleToggleSubject(sub)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-[11px] font-semibold border flex items-center justify-between transition-colors ${
                        isSelected
                          ? 'bg-teal-50 text-teal-900 border-teal-200/80 shadow-2xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span className="truncate">{sub}</span>
                      {isSelected ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Generate Action */}
            <button
              onClick={handleGeneratePlan}
              disabled={isGenerating || selectedSubjects.length === 0}
              className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 text-white rounded-xl font-bold transition-all shadow-subtle flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isGenerating ? 'Synthesizing Schedule...' : 'Generate AI Study Plan'}</span>
            </button>
          </div>
        </div>

        {/* Right Column: Interactive Schedule & Tasks */}
        <div className="space-y-6 lg:col-span-2">
          {studyPlan ? (
            <div className="space-y-6">
              
              {/* Plan Actions Bar */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-card flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-navy-900">{studyPlan.title}</h3>
                  <p className="text-xs text-slate-500">Target Date: {studyPlan.targetExamDate} • {studyPlan.dailyHours} hrs daily</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrint}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors shadow-2xs"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Schedule</span>
                  </button>
                  <button
                    onClick={() => setStudyPlan(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-xl text-xs font-bold transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Weeks List */}
              {studyPlan.weeks.map((week, wIdx) => (
                <div key={wIdx} className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card hover:shadow-card-hover transition-all space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 border border-teal-200/60 px-2.5 py-0.5 rounded-full">
                        Week {week.weekNumber}
                      </span>
                      <h4 className="text-base font-extrabold text-navy-900 mt-1">{week.theme}</h4>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {week.days.map((day, dIdx) => (
                      <div
                        key={dIdx}
                        onClick={() => toggleTaskStatus(wIdx, dIdx)}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 shadow-2xs ${
                          day.status === 'completed'
                            ? 'bg-emerald-50/50 border-emerald-200 text-slate-500'
                            : 'bg-slate-50/80 border-slate-200 hover:border-teal-300 text-navy-900'
                        }`}
                      >
                        <button
                          type="button"
                          className="mt-0.5 shrink-0"
                          aria-label={`Toggle task for ${day.day}`}
                        >
                          {day.status === 'completed' ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-300" />
                          )}
                        </button>

                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-navy-900">{day.day}</span>
                            <span className="text-[10px] bg-white px-1.5 py-0.5 rounded text-slate-600 font-bold border border-slate-200">
                              {day.hours}h
                            </span>
                          </div>
                          <p className="text-[11px] font-bold text-teal-700">{day.subject}</p>
                          <p className={`text-xs leading-relaxed ${day.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-600'}`}>
                            {day.topic}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Linked Campus Library Materials */}
              {studyPlan.recommendedResources && studyPlan.recommendedResources.length > 0 && (
                <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card space-y-4">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-teal-600" />
                    <h4 className="text-base font-extrabold text-navy-900">Recommended Library Notes for this Plan</h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {studyPlan.recommendedResources.map((res) => (
                      <Link
                        key={res.id}
                        to={`/library/${res.id}`}
                        className="p-3.5 bg-teal-50/70 border border-teal-200/70 rounded-2xl hover:bg-teal-100/70 transition-colors flex flex-col justify-between shadow-2xs"
                      >
                        <div>
                          <span className="text-[10px] font-bold bg-white text-teal-800 px-2 py-0.5 rounded-md border border-teal-200">
                            {res.subjectCode}
                          </span>
                          <h5 className="text-xs font-bold text-navy-900 mt-1.5 line-clamp-2">{res.title}</h5>
                        </div>
                        <span className="text-[11px] font-bold text-teal-800 mt-2 flex items-center gap-1">
                          <span>View Note</span>
                          <ArrowRight className="w-3 h-3 text-teal-600" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-4 shadow-card flex flex-col items-center justify-center min-h-[420px]">
              <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center shadow-inner">
                <CalendarCheck className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-extrabold text-navy-900">No Active Study Plan Generated Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                Select your target examination date and subjects in the left panel, then click <strong>Generate AI Study Plan</strong> to create your customized academic roadmap.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
export default StudyPlannerPage;
