export type UserRole = 'student' | 'senior' | 'faculty' | 'admin';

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

// ==========================================
// Venue Booking Types & Interfaces
// ==========================================

export type VenueType = 
  | 'Classroom'
  | 'Seminar Hall'
  | 'Conference Room'
  | 'Meeting Room'
  | 'Laboratory';

export type BookingStatus = 
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'cancelled';

export interface Venue {
  id: string;
  name: string;
  venueType: VenueType;
  building: string;
  roomNumber: string;
  capacity: number;
  facilities: string[];
  description: string;
  isActive: boolean;
  permittedStartTime: string; // e.g. "08:00"
  permittedEndTime: string;   // e.g. "20:00"
  imageUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface VenueBooking {
  id: string;
  venueId: string;
  venueName: string;
  venueRoom: string;
  venueBuilding: string;
  bookedBy: string; // user id
  bookerName: string;
  bookerEmail: string;
  bookerRole: UserRole;
  purpose: string;
  attendeeCount: number;
  bookingDate: string; // YYYY-MM-DD
  startTime: string;   // HH:MM (e.g. "10:00")
  endTime: string;     // HH:MM (e.g. "12:00")
  status: BookingStatus;
  reviewedBy?: string;
  reviewerName?: string;
  rejectionReason?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface BookingRequestInput {
  venueId: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  attendeeCount: number;
  purpose: string;
  notes?: string;
}

// ==========================================
// Campus Navigator Types & Interfaces
// ==========================================

export type CampusLocationType = 
  | 'building' 
  | 'sports' 
  | 'transit' 
  | 'auditorium' 
  | 'facility' 
  | 'parking' 
  | 'gate';

export interface CampusEntrance {
  id: string;
  name: string;
  junctionId: string;
  isAccessible?: boolean;
  isPrimary?: boolean;
  description?: string;
}

export interface CampusLocation {
  id: string;
  name: string;
  fullName: string;
  type: CampusLocationType;
  departments: string[];
  libraryInfo?: string;
  majorFacilities?: string[];
  coordinates: { x: number; y: number };
  entrances: CampusEntrance[];
  colorTheme?: string;
  blockCode?: string;
  shape?: {
    x: number;
    y: number;
    width: number;
    height: number;
    rx?: number;
    rotation?: number;
  };
}

export interface PathJunction {
  id: string;
  name: string;
  coordinates: { x: number; y: number };
  landmark?: string;
}

export interface WalkingPathEdge {
  id: string;
  fromNode: string;
  toNode: string;
  distanceMeters: number;
  description: string;
  isAccessible: boolean;
  isVerified: boolean;
}

export interface RouteStep {
  stepNumber: number;
  instruction: string;
  distanceMeters: number;
  fromJunctionId: string;
  toJunctionId: string;
  actionType: 'start' | 'straight' | 'turn_left' | 'turn_right' | 'arrive';
  landmark?: string;
}

export interface CampusRouteResult {
  success: boolean;
  startLocationId: string;
  destinationLocationId: string;
  startEntranceId: string;
  destinationEntranceId: string;
  totalDistanceMeters: number;
  estimatedMinutes: number;
  pathNodeIds: string[];
  pathCoordinates: Array<{ x: number; y: number }>;
  steps: RouteStep[];
  isDemonstrationData: boolean;
  errorMessage?: string;
}

