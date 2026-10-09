import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';
import { TimetableModal } from '../common/TimetableModal';
import { SyllabusModal } from '../common/SyllabusModal';

export const AppLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isTimetableOpen, setIsTimetableOpen] = useState(false);
  const [isSyllabusOpen, setIsSyllabusOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      {/* Top Navigation */}
      <Navbar 
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onOpenTimetable={() => setIsTimetableOpen(true)}
        onOpenSyllabus={() => setIsSyllabusOpen(true)}
      />

      {/* Main Content Area with Sidebar */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        <Sidebar 
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onOpenTimetable={() => setIsTimetableOpen(true)}
          onOpenSyllabus={() => setIsSyllabusOpen(true)}
        />

        {/* Dynamic Outlet */}
        <main className="flex-1 py-6 lg:pl-72 w-full transition-all">
          <Outlet />
        </main>
      </div>

      {/* App Footer */}
      <Footer />

      {/* Interactive Global Modals */}
      <TimetableModal 
        isOpen={isTimetableOpen} 
        onClose={() => setIsTimetableOpen(false)} 
      />
      <SyllabusModal 
        isOpen={isSyllabusOpen} 
        onClose={() => setIsSyllabusOpen(false)} 
      />
    </div>
  );
};
