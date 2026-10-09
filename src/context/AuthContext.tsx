import React, { createContext, useContext, useState, useEffect } from 'react';
import type { StudentProfile, UserRole, AcademicYear, Branch } from '../types';
import { INITIAL_STUDENT_PROFILE } from '../data/mockData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface SignUpData {
  email: string;
  password: string;
  name: string;
  year: AcademicYear;
  branch: Branch;
  semester: number;
  role?: UserRole;
  collegeName?: string;
  studentId?: string;
}

interface AuthContextType {
  user: StudentProfile;
  isAuthenticated: boolean;
  loading: boolean;
  isLiveSupabase: boolean;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (data: SignUpData) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updated: Partial<StudentProfile>) => Promise<{ success: boolean; error?: string }>;
  switchRole: (role: UserRole) => void;
  setAcademicDetails: (year: AcademicYear, branch: Branch, semester: number) => void;
  clearError: () => void;
}

const STORAGE_PROFILE_KEY = 'campushub_user_profile';
const STORAGE_ACCOUNTS_KEY = 'campushub_registered_accounts';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<StudentProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback
    }
    return INITIAL_STUDENT_PROFILE;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Sync profile locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to sync profile to localStorage', e);
    }
  }, [user]);

  // Supabase Auth listener
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    // Check active Supabase session
    const initSupabaseSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.warn('Supabase getSession error:', error.message);
          return;
        }

        if (session?.user) {
          setIsAuthenticated(true);
          // Fetch profile from supabase 'profiles' table
          const { data: profileData, error: profileErr } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (!profileErr && profileData) {
            setUser({
              id: profileData.id,
              name: profileData.name || session.user.user_metadata?.name || 'Student',
              email: profileData.email || session.user.email || '',
              role: profileData.role || 'student',
              year: profileData.year || '1st Year',
              branch: profileData.branch || 'CSE',
              semester: profileData.semester || 1,
              collegeName: profileData.college_name || 'National Institute of Engineering & Technology',
              studentId: profileData.student_id || '2026-UNIV-001',
              avatarUrl: profileData.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
              preferredSubjects: profileData.preferred_subjects || [],
            });
          }
        }
      } catch (err) {
        console.error('Error initializing Supabase session:', err);
      }
    };

    initSupabaseSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        setIsAuthenticated(true);
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profileData) {
          setUser({
            id: profileData.id,
            name: profileData.name || session.user.user_metadata?.name || 'Student',
            email: profileData.email || session.user.email || '',
            role: profileData.role || 'student',
            year: profileData.year || '1st Year',
            branch: profileData.branch || 'CSE',
            semester: profileData.semester || 1,
            collegeName: profileData.college_name || 'National Institute of Engineering & Technology',
            studentId: profileData.student_id || '2026-UNIV-001',
            avatarUrl: profileData.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
            preferredSubjects: profileData.preferred_subjects || [],
          });
        }
      } else if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Sign in logic
  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    setAuthError(null);

    // 1. If live Supabase is configured, use official Supabase Auth
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          setAuthError(error.message);
          setLoading(false);
          return { success: false, error: error.message };
        }

        if (data.user) {
          // Fetch student profile record from Postgres
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profileData) {
            setUser({
              id: profileData.id,
              name: profileData.name,
              email: profileData.email,
              role: profileData.role,
              year: profileData.year,
              branch: profileData.branch,
              semester: profileData.semester,
              collegeName: profileData.college_name,
              studentId: profileData.student_id,
              avatarUrl: profileData.avatar_url,
              preferredSubjects: profileData.preferred_subjects || [],
            });
          }
          setIsAuthenticated(true);
          setLoading(false);
          return { success: true };
        }
      } catch (err: any) {
        const errMsg = err?.message || 'Authentication failed. Please verify your credentials.';
        setAuthError(errMsg);
        setLoading(false);
        return { success: false, error: errMsg };
      }
    }

    // 2. Localized / Development fallback with persistence
    await new Promise(res => setTimeout(res, 500)); // realistic API delay

    try {
      const storedAccountsStr = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
      const accounts = storedAccountsStr ? JSON.parse(storedAccountsStr) : [];
      
      const matched = accounts.find((a: any) => a.email.toLowerCase() === email.toLowerCase());

      if (matched) {
        if (matched.password === password) {
          setUser(matched.profile);
          setIsAuthenticated(true);
          setLoading(false);
          return { success: true };
        } else {
          const msg = 'Invalid password for this college account.';
          setAuthError(msg);
          setLoading(false);
          return { success: false, error: msg };
        }
      }

      // Check standard demo accounts
      if (email.toLowerCase() === 'aarav.sharma@campus.edu' || email.toLowerCase() === 'student@campus.edu') {
        setUser(INITIAL_STUDENT_PROFILE);
        setIsAuthenticated(true);
        setLoading(false);
        return { success: true };
      }

      if (email.toLowerCase() === 'priya.senior@campus.edu' || email.toLowerCase() === 'senior@campus.edu') {
        const seniorProfile: StudentProfile = {
          ...INITIAL_STUDENT_PROFILE,
          id: 'usr_senior_01',
          name: 'Priya Deshmukh',
          email: 'priya.senior@campus.edu',
          role: 'senior',
          year: '4th Year',
          branch: 'CSE',
          semester: 7,
          studentId: '2023-CSE-009',
        };
        setUser(seniorProfile);
        setIsAuthenticated(true);
        setLoading(false);
        return { success: true };
      }

      if (email.toLowerCase() === 'faculty@campus.edu') {
        const facultyProfile: StudentProfile = {
          ...INITIAL_STUDENT_PROFILE,
          id: 'usr_fac_01',
          name: 'Dr. Radhakrishnan (Faculty Reviewer)',
          email: 'faculty@campus.edu',
          role: 'faculty',
          year: '4th Year',
          branch: 'CSE',
          semester: 8,
          studentId: 'FAC-CSE-02',
        };
        setUser(facultyProfile);
        setIsAuthenticated(true);
        setLoading(false);
        return { success: true };
      }

      if (email.toLowerCase() === 'admin@campus.edu' || email.toLowerCase() === 'moderator@campus.edu') {
        const adminProfile: StudentProfile = {
          ...INITIAL_STUDENT_PROFILE,
          id: 'usr_admin_01',
          name: 'Prof. Academic Admin',
          email: 'admin@campus.edu',
          role: 'admin',
          year: '4th Year',
          branch: 'CSE',
          semester: 8,
          studentId: 'ADMIN-FAC-01',
        };
        setUser(adminProfile);
        setIsAuthenticated(true);
        setLoading(false);
        return { success: true };
      }

      // If new email in dev mode, create and sign in
      const defaultStudent: StudentProfile = {
        id: `usr_${Date.now()}`,
        name: email.split('@')[0].replace('.', ' '),
        email,
        role: 'student',
        year: '2nd Year',
        branch: 'CSE',
        semester: 3,
        collegeName: 'National Institute of Engineering & Technology',
        studentId: `2026-CSE-${Math.floor(100 + Math.random() * 900)}`,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
        preferredSubjects: ['Data Structures & Algorithms'],
      };

      setUser(defaultStudent);
      setIsAuthenticated(true);
      setLoading(false);
      return { success: true };
    } catch {
      setLoading(false);
      return { success: true };
    }
  };

  // Sign up logic
  const signUp = async (data: SignUpData): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    setAuthError(null);

    const profileData: StudentProfile = {
      id: `usr_${Date.now()}`,
      name: data.name,
      email: data.email,
      role: data.role || 'student',
      year: data.year,
      branch: data.branch,
      semester: data.semester,
      collegeName: data.collegeName || 'National Institute of Engineering & Technology',
      studentId: data.studentId || `2026-${data.branch}-${Math.floor(100 + Math.random() * 900)}`,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
      preferredSubjects: [],
    };

    // 1. If live Supabase is configured
    if (isSupabaseConfigured) {
      try {
        const { data: authResult, error: authError } = await supabase.auth.signUp({
          email: data.email,
          password: data.password,
          options: {
            data: {
              name: data.name,
              role: data.role || 'student',
              year: data.year,
              branch: data.branch,
              semester: data.semester,
              college_name: profileData.collegeName,
              student_id: profileData.studentId,
            },
          },
        });

        if (authError) {
          setAuthError(authError.message);
          setLoading(false);
          return { success: false, error: authError.message };
        }

        if (authResult.user) {
          // Upsert to profiles table
          const { error: profileInsertError } = await supabase
            .from('profiles')
            .upsert({
              id: authResult.user.id,
              name: data.name,
              email: data.email,
              role: data.role || 'student',
              year: data.year,
              branch: data.branch,
              semester: data.semester,
              college_name: profileData.collegeName,
              student_id: profileData.studentId,
              avatar_url: profileData.avatarUrl,
              preferred_subjects: [],
            });

          if (profileInsertError) {
            console.warn('Profile table insert warning:', profileInsertError.message);
          }

          profileData.id = authResult.user.id;
          setUser(profileData);
          setIsAuthenticated(true);
          setLoading(false);
          return { success: true };
        }
      } catch (err: any) {
        const errMsg = err?.message || 'Failed to complete registration on Supabase.';
        setAuthError(errMsg);
        setLoading(false);
        return { success: false, error: errMsg };
      }
    }

    // 2. Development fallback
    await new Promise(res => setTimeout(res, 600));

    try {
      const storedAccountsStr = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
      const accounts = storedAccountsStr ? JSON.parse(storedAccountsStr) : [];

      // Check if email already registered
      if (accounts.some((a: any) => a.email.toLowerCase() === data.email.toLowerCase())) {
        const msg = 'An account with this email already exists. Please login instead.';
        setAuthError(msg);
        setLoading(false);
        return { success: false, error: msg };
      }

      accounts.push({
        email: data.email,
        password: data.password,
        profile: profileData,
      });

      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
      setUser(profileData);
      setIsAuthenticated(true);
      setLoading(false);
      return { success: true };
    } catch (e: any) {
      setAuthError('Registration error. Please try again.');
      setLoading(false);
      return { success: false, error: e?.message };
    }
  };

  // Sign out logic
  const signOut = async () => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.error('Supabase sign out error', e);
      }
    }
    setIsAuthenticated(false);
  };

  // Profile update
  const updateProfile = async (updated: Partial<StudentProfile>): Promise<{ success: boolean; error?: string }> => {
    setUser(prev => ({ ...prev, ...updated }));

    if (isSupabaseConfigured && user.id) {
      try {
        const { error } = await supabase
          .from('profiles')
          .update({
            name: updated.name,
            year: updated.year,
            branch: updated.branch,
            semester: updated.semester,
            college_name: updated.collegeName,
            student_id: updated.studentId,
            avatar_url: updated.avatarUrl,
            preferred_subjects: updated.preferredSubjects,
            updated_at: new Date().toISOString(),
          })
          .eq('id', user.id);

        if (error) {
          console.error('Failed to update profile in Supabase:', error.message);
          return { success: false, error: error.message };
        }
      } catch (err: any) {
        return { success: false, error: err?.message };
      }
    }

    return { success: true };
  };

  const switchRole = (role: UserRole) => {
    setUser(prev => {
      let updatedName = prev.name;
      if (role === 'admin') updatedName = 'Prof. Academic Admin';
      else if (role === 'faculty') updatedName = 'Dr. Radhakrishnan (Faculty Reviewer)';
      else if (role === 'senior') updatedName = 'Priya Deshmukh (Senior)';
      else updatedName = 'Aarav Sharma';

      return {
        ...prev,
        role,
        name: updatedName,
      };
    });
  };

  const setAcademicDetails = (year: AcademicYear, branch: Branch, semester: number) => {
    updateProfile({ year, branch, semester });
  };

  const clearError = () => {
    setAuthError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        isLiveSupabase: isSupabaseConfigured,
        authError,
        signIn,
        signUp,
        signOut,
        updateProfile,
        switchRole,
        setAcademicDetails,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
