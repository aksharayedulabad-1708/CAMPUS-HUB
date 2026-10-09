export type UserRole = 'student' | 'senior' | 'admin';

export type AcademicYear = '1st Year' | '2nd Year' | '3rd Year' | '4th Year';

export type Branch = 'CSE' | 'ECE' | 'EEE' | 'Mechanical' | 'Civil' | 'IT';

export type ResourceCategory = 
  | 'Lecture Notes'
  | 'Subject PDF'
  | 'Syllabus'
  | 'Timetable'
  | 'Previous Question Papers'
  | 'Lab Manual'
  | 'Exam Prep Guide';

export type ResourceStatus = 'approved' | 'pending' | 'rejected';

export interface AcademicResource {
  id: string;
  title: string;
  description: string;
  subject: string;
  subjectCode: string;
  year: AcademicYear;
  branch: Branch;
  semester: number;
  category: ResourceCategory;
  fileName: string;
  fileSize: string;
  fileType: 'pdf' | 'doc';
  pageCount: number;
  uploaderName: string;
  uploaderRole: UserRole;
  uploaderId?: string;
  uploadedAt: string;
  status: ResourceStatus;
  rejectionReason?: string;
  downloadsCount: number;
  viewsCount: number;
  tags: string[];
  contentSummary?: string;
  fileUrl?: string;
  rating?: number;
  ratingsCount?: number;
  upvotesCount?: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  year: AcademicYear;
  branch: Branch;
  semester: number;
  collegeName: string;
  studentId: string;
  avatarUrl: string;
  preferredSubjects: string[];
}

export interface TimetableEntry {
  day: string;
  slots: {
    time: string;
    subject: string;
    room: string;
    instructor: string;
  }[];
}

export interface SyllabusTopic {
  unit: string;
  title: string;
  hours: number;
  topics: string[];
}

export interface CampusClub {
  id: string;
  name: string;
  acronym: string;
  category: 'Technical' | 'Robotics' | 'Cultural' | 'Academic' | 'Open Source';
  leadName: string;
  memberCount: number;
  description: string;
  iconName: string;
  tags: string[];
  meetingDay: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  clubName: string;
  date: string;
  time: string;
  location: string;
  category: 'Hackathon' | 'Workshop' | 'Exam' | 'Seminar' | 'Coding Sprint';
  description: string;
  attendeesCount: number;
  isRegistered?: boolean;
}

export interface InAppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'approval' | 'rejection' | 'new_resource' | 'announcement';
  linkUrl?: string;
}
