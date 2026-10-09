-- ========================================================
-- CampusHub Supabase Database Schema & Policies
-- Execute this script in your Supabase Dashboard SQL Editor
-- ========================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Student Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'senior', 'admin')),
  year TEXT NOT NULL DEFAULT '1st Year' CHECK (year IN ('1st Year', '2nd Year', '3rd Year', '4th Year')),
  branch TEXT NOT NULL DEFAULT 'CSE' CHECK (branch IN ('CSE', 'ECE', 'EEE', 'Mechanical', 'Civil', 'IT')),
  semester INTEGER NOT NULL DEFAULT 1 CHECK (semester >= 1 AND semester <= 8),
  college_name TEXT DEFAULT 'National Institute of Engineering & Technology',
  student_id TEXT,
  avatar_url TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
  preferred_subjects TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Academic Resources Table
CREATE TABLE IF NOT EXISTS public.resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  subject TEXT NOT NULL,
  subject_code TEXT NOT NULL,
  year TEXT NOT NULL CHECK (year IN ('1st Year', '2nd Year', '3rd Year', '4th Year')),
  branch TEXT NOT NULL CHECK (branch IN ('CSE', 'ECE', 'EEE', 'Mechanical', 'Civil', 'IT')),
  semester INTEGER NOT NULL CHECK (semester >= 1 AND semester <= 8),
  category TEXT NOT NULL CHECK (category IN (
    'Lecture Notes', 
    'Subject PDF', 
    'Syllabus', 
    'Timetable', 
    'Previous Question Papers', 
    'Lab Manual', 
    'Exam Prep Guide'
  )),
  file_url TEXT,
  file_name TEXT NOT NULL,
  file_size TEXT NOT NULL DEFAULT '2.4 MB',
  file_type TEXT NOT NULL DEFAULT 'pdf',
  page_count INTEGER NOT NULL DEFAULT 12,
  uploader_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  uploader_name TEXT NOT NULL,
  uploader_role TEXT NOT NULL DEFAULT 'student',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('approved', 'pending', 'rejected')),
  rejection_reason TEXT,
  downloads_count INTEGER NOT NULL DEFAULT 0,
  views_count INTEGER NOT NULL DEFAULT 0,
  tags TEXT[] DEFAULT '{}',
  content_summary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Automatically Synchronize New Users into Profiles via Trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    name,
    email,
    role,
    year,
    branch,
    semester,
    college_name,
    student_id,
    avatar_url,
    preferred_subjects
  )
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', 'New Student'),
    new.email,
    COALESCE(new.raw_user_meta_data->>'role', 'student'),
    COALESCE(new.raw_user_meta_data->>'year', '1st Year'),
    COALESCE(new.raw_user_meta_data->>'branch', 'CSE'),
    COALESCE((new.raw_user_meta_data->>'semester')::integer, 1),
    COALESCE(new.raw_user_meta_data->>'college_name', 'National Institute of Engineering & Technology'),
    COALESCE(new.raw_user_meta_data->>'student_id', '2026-UNIV-001'),
    COALESCE(new.raw_user_meta_data->>'avatar_url', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250'),
    ARRAY[]::TEXT[]
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if already exists and recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. Row Level Security (RLS) Policies

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone" 
  ON public.profiles FOR SELECT 
  USING (true);

CREATE POLICY "Users can update own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id);

-- Resources Policies
-- 1. Anyone can view approved resources
CREATE POLICY "Approved resources are viewable by everyone" 
  ON public.resources FOR SELECT 
  USING (status = 'approved');

-- 2. Contributors can view their own submissions even if pending/rejected
CREATE POLICY "Uploaders can view their own resources" 
  ON public.resources FOR SELECT 
  USING (auth.uid() = uploader_id);

-- 3. Authenticated users can insert pending resources
CREATE POLICY "Authenticated users can submit resources" 
  ON public.resources FOR INSERT 
  WITH CHECK (auth.role() = 'authenticated');

-- 4. Admins can update any resource (approve/reject)
CREATE POLICY "Admins can update resources" 
  ON public.resources FOR UPDATE 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- 6. Storage Bucket setup for Academic Documents
INSERT INTO storage.buckets (id, name, public) 
VALUES ('academic-documents', 'academic-documents', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policy: Anyone can read files
CREATE POLICY "Public can view academic documents"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'academic-documents');

-- Storage Policy: Authenticated users can upload files
CREATE POLICY "Authenticated users can upload academic documents"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'academic-documents' 
    AND auth.role() = 'authenticated'
  );
