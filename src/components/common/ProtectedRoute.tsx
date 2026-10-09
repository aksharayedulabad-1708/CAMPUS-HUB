import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  allowedRoles 
}) => {
  const { user, isAuthenticated, switchRole } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If specific roles are required and user doesn't have it
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center py-10 px-4 animate-in fade-in duration-200">
        <div className="max-w-md w-full bg-white rounded-3xl border border-rose-200 p-8 shadow-elevated text-center space-y-5">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-navy-900">Restricted Administrator Area</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              This portal is restricted to authorized department administrators and academic moderators. You are currently logged in as a <strong className="capitalize text-navy-900">{user.role}</strong> ({user.name}).
            </p>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-500 space-y-1 text-left">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">Account Role:</span>
              <span className="capitalize font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full text-[10px] border border-rose-200">
                {user.role}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">Required Role:</span>
              <span className="capitalize font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] border border-emerald-200">
                Administrator
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <button
              onClick={() => switchRole('admin')}
              className="w-full py-2.5 px-4 bg-navy-900 hover:bg-navy-950 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <UserCheck className="w-4 h-4 text-violet-400" />
              <span>Switch to Administrator View (Testing Preview)</span>
            </button>

            <Link
              to="/dashboard"
              className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Student Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
