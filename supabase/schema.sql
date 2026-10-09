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

-- ========================================================
-- 7. Smart Campus Venue Booking Schema & Policies
-- ========================================================

-- Enable btree_gist extension for PostgreSQL overlap constraints if available
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Update role check on public.profiles to include 'faculty'
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('student', 'senior', 'faculty', 'admin'));

-- Create public.venues table
CREATE TABLE IF NOT EXISTS public.venues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  venue_type TEXT NOT NULL CHECK (venue_type IN ('Classroom', 'Seminar Hall', 'Conference Room', 'Meeting Room', 'Laboratory')),
  building TEXT NOT NULL,
  room_number TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  facilities TEXT[] DEFAULT '{}',
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  permitted_start_time TEXT DEFAULT '08:00',
  permitted_end_time TEXT DEFAULT '20:00',
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create public.venue_bookings table
CREATE TABLE IF NOT EXISTS public.venue_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  booked_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booker_name TEXT NOT NULL,
  booker_email TEXT NOT NULL,
  booker_role TEXT NOT NULL DEFAULT 'student',
  purpose TEXT NOT NULL,
  attendee_count INTEGER NOT NULL CHECK (attendee_count > 0),
  booking_date DATE NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewer_name TEXT,
  rejection_reason TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT check_booking_time_order CHECK (end_time > start_time)
);

CREATE INDEX IF NOT EXISTS idx_venue_bookings_venue_status_times 
  ON public.venue_bookings(venue_id, status, start_time, end_time);

CREATE INDEX IF NOT EXISTS idx_venue_bookings_booked_by 
  ON public.venue_bookings(booked_by);

CREATE INDEX IF NOT EXISTS idx_venues_active_type 
  ON public.venues(is_active, venue_type);

-- Overlap Prevention EXCLUDE Constraint (PostgreSQL GIST)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'no_overlapping_confirmed_bookings'
  ) THEN
    ALTER TABLE public.venue_bookings 
    ADD CONSTRAINT no_overlapping_confirmed_bookings 
    EXCLUDE USING gist (
      venue_id WITH =,
      tstzrange(start_time, end_time) WITH &&
    ) WHERE (status = 'approved');
  END IF;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Could not create GiST constraint, using trigger fallback';
END $$;

-- Stored Procedure & Trigger to validate bookings and prevent conflicts
CREATE OR REPLACE FUNCTION public.check_booking_conflicts()
RETURNS TRIGGER AS $$
DECLARE
  v_capacity INTEGER;
  v_active BOOLEAN;
  v_conflict_count INTEGER;
BEGIN
  SELECT capacity, is_active INTO v_capacity, v_active 
  FROM public.venues 
  WHERE id = NEW.venue_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Venue does not exist';
  END IF;

  IF NOT v_active AND (TG_OP = 'INSERT' OR NEW.status = 'approved') THEN
    RAISE EXCEPTION 'Cannot book an inactive venue';
  END IF;

  IF NEW.attendee_count > v_capacity THEN
    RAISE EXCEPTION 'Attendee count (%) exceeds venue capacity (%)', NEW.attendee_count, v_capacity;
  END IF;

  IF NEW.end_time <= NEW.start_time THEN
    RAISE EXCEPTION 'End time must be after start time';
  END IF;

  IF NEW.status = 'approved' THEN
    SELECT COUNT(*) INTO v_conflict_count
    FROM public.venue_bookings
    WHERE venue_id = NEW.venue_id
      AND status = 'approved'
      AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
      AND start_time < NEW.end_time
      AND end_time > NEW.start_time;

    IF v_conflict_count > 0 THEN
      RAISE EXCEPTION 'Conflict detected: an overlapping approved booking already occupies this venue during requested interval';
    END IF;
  END IF;

  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_venue_booking ON public.venue_bookings;
CREATE TRIGGER trg_validate_venue_booking
  BEFORE INSERT OR UPDATE ON public.venue_bookings
  FOR EACH ROW EXECUTE FUNCTION public.check_booking_conflicts();

-- RPC Function: check_venue_availability
CREATE OR REPLACE FUNCTION public.check_venue_availability(
  p_venue_id UUID,
  p_start_time TIMESTAMPTZ,
  p_end_time TIMESTAMPTZ
)
RETURNS BOOLEAN AS $$
DECLARE
  v_conflict_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_conflict_count
  FROM public.venue_bookings
  WHERE venue_id = p_venue_id
    AND status = 'approved'
    AND start_time < p_end_time
    AND end_time > p_start_time;

  RETURN (v_conflict_count = 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RPC Function: approve_venue_booking (Atomic recheck and approve)
CREATE OR REPLACE FUNCTION public.approve_venue_booking(
  p_booking_id UUID,
  p_reviewer_id UUID,
  p_reviewer_name TEXT
)
RETURNS JSONB AS $$
DECLARE
  v_booking RECORD;
  v_available BOOLEAN;
BEGIN
  SELECT * INTO v_booking 
  FROM public.venue_bookings 
  WHERE id = p_booking_id FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Booking not found');
  END IF;

  v_available := public.check_venue_availability(v_booking.venue_id, v_booking.start_time, v_booking.end_time);

  IF NOT v_available THEN
    RETURN jsonb_build_object('success', false, 'error', 'Slot is no longer available due to an overlapping confirmed booking');
  END IF;

  UPDATE public.venue_bookings
  SET status = 'approved',
      reviewed_by = p_reviewer_id,
      reviewer_name = p_reviewer_name,
      rejection_reason = NULL,
      updated_at = NOW()
  WHERE id = p_booking_id;

  RETURN jsonb_build_object('success', true, 'message', 'Booking approved successfully');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Row Level Security Policies
ALTER TABLE public.venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.venue_bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view active venues" ON public.venues;
CREATE POLICY "Anyone can view active venues" 
  ON public.venues FOR SELECT 
  USING (true);

DROP POLICY IF EXISTS "Admins can manage venues" ON public.venues;
CREATE POLICY "Admins can manage venues" 
  ON public.venues FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'faculty')
    )
  );

DROP POLICY IF EXISTS "Users can view own bookings or reviewers view all" ON public.venue_bookings;
CREATE POLICY "Users can view own bookings or reviewers view all"
  ON public.venue_bookings FOR SELECT
  USING (
    auth.uid() = booked_by OR
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'faculty')
    )
  );

DROP POLICY IF EXISTS "Users can insert booking requests" ON public.venue_bookings;
CREATE POLICY "Users can insert booking requests"
  ON public.venue_bookings FOR INSERT
  WITH CHECK (
    auth.role() = 'authenticated' AND
    auth.uid() = booked_by
  );

DROP POLICY IF EXISTS "Users can cancel own bookings" ON public.venue_bookings;
CREATE POLICY "Users can cancel own bookings"
  ON public.venue_bookings FOR UPDATE
  USING (auth.uid() = booked_by)
  WITH CHECK (status = 'cancelled');

DROP POLICY IF EXISTS "Reviewers can approve or reject bookings" ON public.venue_bookings;
CREATE POLICY "Reviewers can approve or reject bookings"
  ON public.venue_bookings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'faculty')
    )
  );

