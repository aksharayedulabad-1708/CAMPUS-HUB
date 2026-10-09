import type { IncomingMessage, ServerResponse } from 'http';
import type { Venue, VenueBooking, BookingStatus, VenueType } from '../src/types/index.ts';

// Campus simulated reference date: 2026-10-09
const REFERENCE_DATE = '2026-10-09';

// Mutex / Concurrency Lock for atomic booking checks
class ConcurrencyLock {
  private locked = false;
  private queue: (() => void)[] = [];

  async acquire(): Promise<void> {
    if (!this.locked) {
      this.locked = true;
      return;
    }
    return new Promise<void>((resolve) => {
      this.queue.push(resolve);
    });
  }

  release(): void {
    if (this.queue.length > 0) {
      const next = this.queue.shift();
      if (next) next();
    } else {
      this.locked = false;
    }
  }
}

const bookingLock = new ConcurrencyLock();

// Initial in-memory data store for server-side state
const INITIAL_VENUES_SEED: Venue[] = [
  {
    id: 'ven-001',
    name: 'Aryabhata Central Auditorium',
    venueType: 'Seminar Hall',
    building: 'Main Academic Block',
    roomNumber: 'AUD-101',
    capacity: 350,
    facilities: ['Projector', 'Sound System', 'Stage Lighting', 'Air Conditioned', 'Podium Mic', 'Live Streaming'],
    description: 'Premier air-conditioned campus auditorium with tiered stadium seating, professional acoustics, dual laser projectors, and theatrical stage lighting.',
    isActive: true,
    permittedStartTime: '08:00',
    permittedEndTime: '21:00',
    imageUrl: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&q=80&w=600',
    createdAt: '2026-08-01',
  },
  {
    id: 'ven-002',
    name: 'Turing Computing & AI Laboratory',
    venueType: 'Laboratory',
    building: 'Science & Tech Block',
    roomNumber: 'LAB-302',
    capacity: 65,
    facilities: ['High-Performance PCs', 'Projector', 'Whiteboard', 'Air Conditioned', 'LAN / Gigabit Ethernet'],
    description: 'Advanced computing facility with 65 GPU-enabled workstations, dual ultra-short-throw projectors, and dedicated power backup.',
    isActive: true,
    permittedStartTime: '08:30',
    permittedEndTime: '20:00',
    imageUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=600',
    createdAt: '2026-08-05',
  },
  {
    id: 'ven-003',
    name: 'Ramanujan Executive Conference Hall',
    venueType: 'Conference Room',
    building: 'Main Academic Block',
    roomNumber: 'CR-204',
    capacity: 35,
    facilities: ['Video Conferencing', 'Display Screens', 'Executive Audio', 'Whiteboard', 'Air Conditioned'],
    description: 'Executive roundtable hall configured with Logitech Rally video conferencing, smart camera tracking, and ergonomic executive seating.',
    isActive: true,
    permittedStartTime: '09:00',
    permittedEndTime: '19:00',
    imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600',
    createdAt: '2026-08-10',
  },
  {
    id: 'ven-004',
    name: 'Visvesvaraya Smart Lecture Theatre',
    venueType: 'Classroom',
    building: 'Engineering Wing A',
    roomNumber: 'LT-102',
    capacity: 90,
    facilities: ['Interactive Smart Board', 'Projector', 'Mic System', 'Air Conditioned', 'Whiteboard'],
    description: 'Tiered lecture theatre with smart digital interactive display, lapel wireless microphones, and dual dry-erase whiteboards for guest classes and student presentations.',
    isActive: true,
    permittedStartTime: '08:00',
    permittedEndTime: '18:30',
    imageUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=600',
    createdAt: '2026-08-12',
  },
  {
    id: 'ven-005',
    name: 'Innovation Center Meeting Room B',
    venueType: 'Meeting Room',
    building: 'Innovation Center',
    roomNumber: 'MR-105',
    capacity: 20,
    facilities: ['Whiteboard', 'Video Conferencing', 'High-Speed WiFi', 'Air Conditioned'],
    description: 'Collaborative workshop room tailored for student club committee meetings, project demo reviews, and research planning scrums.',
    isActive: true,
    permittedStartTime: '09:00',
    permittedEndTime: '20:00',
    imageUrl: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&q=80&w=600',
    createdAt: '2026-08-15',
  },
  {
    id: 'ven-006',
    name: 'VLSI & Embedded Systems Laboratory',
    venueType: 'Laboratory',
    building: 'Science & Tech Block',
    roomNumber: 'LAB-201',
    capacity: 40,
    facilities: ['Workstations', 'Lab Equipment', 'Projector', 'Whiteboard', 'Air Conditioned'],
    description: 'Hardware electronics lab equipped with digital storage oscilloscopes, FPGA development kits, and solder testing stations for robotics and electronics workshops.',
    isActive: true,
    permittedStartTime: '09:00',
    permittedEndTime: '18:00',
    imageUrl: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&q=80&w=600',
    createdAt: '2026-08-20',
  },
  {
    id: 'ven-007',
    name: 'Old Annex Lecture Hall 4 (Renovations)',
    venueType: 'Classroom',
    building: 'Library Annex',
    roomNumber: 'LH-004',
    capacity: 50,
    facilities: ['Whiteboard'],
    description: 'Currently deactivated and closed for scheduled acoustic renovations and electrical maintenance work.',
    isActive: false,
    permittedStartTime: '09:00',
    permittedEndTime: '17:00',
    imageUrl: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&q=80&w=600',
    createdAt: '2026-08-25',
  },
];

const INITIAL_BOOKINGS_SEED: VenueBooking[] = [
  {
    id: 'bk-001',
    venueId: 'ven-001',
    venueName: 'Aryabhata Central Auditorium',
    venueRoom: 'AUD-101',
    venueBuilding: 'Main Academic Block',
    bookedBy: 'usr_senior_01',
    bookerName: 'Ritika Sen',
    bookerEmail: 'ritika.sen@campus.edu',
    bookerRole: 'senior',
    purpose: 'ACM Inaugural National Tech Symposium & Alum Keynote',
    attendeeCount: 220,
    bookingDate: '2026-10-12',
    startTime: '10:00',
    endTime: '13:00',
    status: 'approved',
    reviewedBy: 'usr_admin_01',
    reviewerName: 'Prof. Academic Admin',
    notes: 'Requires dual podium microphones and stage lighting preset.',
    createdAt: '2026-10-02',
  },
  {
    id: 'bk-002',
    venueId: 'ven-002',
    venueName: 'Turing Computing & AI Laboratory',
    venueRoom: 'LAB-302',
    venueBuilding: 'Science & Tech Block',
    bookedBy: 'usr_senior_02',
    bookerName: 'Kunal Verma',
    bookerEmail: 'kunal.verma@campus.edu',
    bookerRole: 'senior',
    purpose: 'DSA Blitz: High-Speed Coding Contest on Campus Server',
    attendeeCount: 50,
    bookingDate: '2026-10-14',
    startTime: '14:00',
    endTime: '17:00',
    status: 'approved',
    reviewedBy: 'usr_admin_01',
    reviewerName: 'Prof. Academic Admin',
    notes: 'Local private server ports 8080 and 3000 must be unblocked.',
    createdAt: '2026-10-04',
  },
  {
    id: 'bk-003',
    venueId: 'ven-003',
    venueName: 'Ramanujan Executive Conference Hall',
    venueRoom: 'CR-204',
    venueBuilding: 'Main Academic Block',
    bookedBy: 'usr_001',
    bookerName: 'Aarav Sharma',
    bookerEmail: 'aarav.sharma@campus.edu',
    bookerRole: 'student',
    purpose: 'AI Study Group: Collaborative Paper Review & Project Ideation',
    attendeeCount: 25,
    bookingDate: '2026-10-15',
    startTime: '11:00',
    endTime: '13:00',
    status: 'pending',
    notes: 'Will use projector and video conferencing display for remote speaker.',
    createdAt: '2026-10-07',
  },
  {
    id: 'bk-004',
    venueId: 'ven-005',
    venueName: 'Innovation Center Meeting Room B',
    venueRoom: 'MR-105',
    venueBuilding: 'Innovation Center',
    bookedBy: 'usr_001',
    bookerName: 'Aarav Sharma',
    bookerEmail: 'aarav.sharma@campus.edu',
    bookerRole: 'student',
    purpose: 'CampusHack 2026 Core Organizing Committee Weekly Sprint',
    attendeeCount: 14,
    bookingDate: '2026-10-16',
    startTime: '15:00',
    endTime: '17:00',
    status: 'approved',
    reviewedBy: 'usr_admin_01',
    reviewerName: 'Prof. Academic Admin',
    notes: 'Marker pens and whiteboard erasers requested.',
    createdAt: '2026-10-06',
  },
  {
    id: 'bk-005',
    venueId: 'ven-001',
    venueName: 'Aryabhata Central Auditorium',
    venueRoom: 'AUD-101',
    venueBuilding: 'Main Academic Block',
    bookedBy: 'usr_001',
    bookerName: 'Aarav Sharma',
    bookerEmail: 'aarav.sharma@campus.edu',
    bookerRole: 'student',
    purpose: 'Freshers Acoustic Music & Talent Showcase',
    attendeeCount: 180,
    bookingDate: '2026-10-08',
    startTime: '16:00',
    endTime: '19:00',
    status: 'rejected',
    reviewedBy: 'usr_admin_01',
    reviewerName: 'Prof. Academic Admin',
    rejectionReason: 'Overlaps with Dean Academic Assembly and faculty development orientation.',
    notes: '',
    createdAt: '2026-10-03',
  },
];

// Active in-memory state stores initialized from pristine seeds
let venuesStore: Venue[] = JSON.parse(JSON.stringify(INITIAL_VENUES_SEED));
let bookingsStore: VenueBooking[] = JSON.parse(JSON.stringify(INITIAL_BOOKINGS_SEED));

// Helper: HTTP JSON responder
export const sendJson = (res: ServerResponse, statusCode: number, data: unknown): void => {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-user-role, x-user-id');
  res.end(JSON.stringify(data));
};

// Helper: Parse JSON body
export const parseJsonBody = (req: IncomingMessage): Promise<any> => {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        if (!body.trim()) {
          resolve({});
        } else {
          resolve(JSON.parse(body));
        }
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', (err) => reject(err));
  });
};

/**
 * Fundamental Interval Overlap Check Rule:
 * Two bookings overlap if and only if:
 * existing_start < requested_end AND existing_end > requested_start
 */
export function checkTimeIntervalOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  return start1 < end2 && end1 > start2;
}

/**
 * Validates if the requested date is in the past.
 * Rejects any date strictly prior to reference campus date (2026-10-09).
 */
export function isPastDate(bookingDate: string): boolean {
  return bookingDate < REFERENCE_DATE;
}

/**
 * Validates booking inputs against venue rules & capacity.
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  venue?: Venue;
  conflictingBookings?: VenueBooking[];
}

export function validateBookingRequestData(
  venueId: string,
  bookingDate: string,
  startTime: string,
  endTime: string,
  attendeeCount: number,
  purpose: string,
  excludeBookingId?: string
): ValidationResult {
  const errors: string[] = [];

  // 1. Venue existence and active status
  const venue = venuesStore.find((v) => v.id === venueId);
  if (!venue) {
    errors.push('The specified venue was not found.');
    return { valid: false, errors };
  }

  if (!venue.isActive) {
    errors.push(`Venue "${venue.name}" is currently inactive and cannot accept bookings.`);
  }

  // 2. Date validation (past dates rejected)
  if (!bookingDate || !/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)) {
    errors.push('A valid booking date in YYYY-MM-DD format is required.');
  } else if (isPastDate(bookingDate)) {
    errors.push(`Cannot book dates in the past. Campus booking policy requires dates on or after ${REFERENCE_DATE}.`);
  }

  // 3. Time validation
  if (!startTime || !endTime) {
    errors.push('Both start time and end time are required.');
  } else {
    if (startTime >= endTime) {
      errors.push(`Start time (${startTime}) must strictly precede end time (${endTime}).`);
    }

    if (venue.permittedStartTime && startTime < venue.permittedStartTime) {
      errors.push(`Start time cannot precede permitted venue opening hours (${venue.permittedStartTime}).`);
    }

    if (venue.permittedEndTime && endTime > venue.permittedEndTime) {
      errors.push(`End time cannot exceed permitted venue closing hours (${venue.permittedEndTime}).`);
    }
  }

  // 4. Attendee capacity validation
  if (!attendeeCount || attendeeCount <= 0) {
    errors.push('Attendee count must be a positive integer greater than zero.');
  } else if (attendeeCount > venue.capacity) {
    errors.push(
      `Requested attendee count (${attendeeCount}) exceeds venue maximum capacity of ${venue.capacity} persons.`
    );
  }

  // 5. Purpose validation
  if (!purpose || purpose.trim().length < 5) {
    errors.push('Booking purpose must be specified (at least 5 characters).');
  }

  // 6. Conflict detection against CONFIRMED ('approved') bookings
  const conflictingBookings = bookingsStore.filter((b) => {
    if (b.venueId !== venueId) return false;
    if (b.bookingDate !== bookingDate) return false;
    if (b.status !== 'approved') return false; // Only confirmed bookings block availability
    if (excludeBookingId && b.id === excludeBookingId) return false;
    return checkTimeIntervalOverlap(b.startTime, b.endTime, startTime, endTime);
  });

  if (conflictingBookings.length > 0) {
    const conflictDesc = conflictingBookings
      .map((c) => `"${c.purpose}" (${c.startTime} - ${c.endTime}, Booked by ${c.bookerName})`)
      .join(', ');
    errors.push(`Time slot conflict: Overlaps with confirmed reservation(s): ${conflictDesc}.`);
  }

  return {
    valid: errors.length === 0,
    errors,
    venue,
    conflictingBookings,
  };
}

/**
 * Handle incoming /api/venues requests
 */
export async function handleVenueRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  const fullUrl = req.url || '';
  const [pathname, search] = fullUrl.split('?');
  const query = new URLSearchParams(search || '');
  const method = req.method || 'GET';

  // Handle preflight
  if (method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-user-role, x-user-id');
    res.end();
    return true;
  }

  // -------------------------------------------------------------
  // 0. POST /api/venues/reset - Reset venues and bookings store (testing / demo)
  // -------------------------------------------------------------
  if (pathname === '/api/venues/reset' && method === 'POST') {
    venuesStore = JSON.parse(JSON.stringify(INITIAL_VENUES_SEED));
    bookingsStore = JSON.parse(JSON.stringify(INITIAL_BOOKINGS_SEED));
    sendJson(res, 200, {
      success: true,
      message: 'Venue database and reservations reset to pristine initial state.',
      venuesCount: venuesStore.length,
      bookingsCount: bookingsStore.length,
    });
    return true;
  }

  // -------------------------------------------------------------
  // 1. GET /api/venues - List all venues with optional filters
  // -------------------------------------------------------------
  if (pathname === '/api/venues' && method === 'GET') {
    const venueType = query.get('type') as VenueType | null;
    const minCapacity = query.get('minCapacity') ? parseInt(query.get('minCapacity')!, 10) : null;
    const building = query.get('building');
    const facilities = query.get('facilities') ? query.get('facilities')!.split(',') : [];
    const includeInactive = query.get('includeInactive') === 'true';

    let result = venuesStore.filter((v) => (includeInactive ? true : v.isActive));

    if (venueType) {
      result = result.filter((v) => v.venueType.toLowerCase() === venueType.toLowerCase());
    }
    if (minCapacity !== null && !isNaN(minCapacity)) {
      result = result.filter((v) => v.capacity >= minCapacity);
    }
    if (building) {
      result = result.filter((v) => v.building.toLowerCase() === building.toLowerCase());
    }
    if (facilities.length > 0) {
      result = result.filter((v) =>
        facilities.every((reqFac) =>
          v.facilities.some((f: string) => f.toLowerCase().includes(reqFac.trim().toLowerCase()))
        )
      );
    }

    sendJson(res, 200, { success: true, count: result.length, venues: result });
    return true;
  }

  // -------------------------------------------------------------
  // 2. GET /api/venues/check-availability - Check venue availability for slot
  // -------------------------------------------------------------
  if (pathname === '/api/venues/check-availability' && method === 'GET') {
    const venueId = query.get('venueId');
    const date = query.get('date');
    const startTime = query.get('startTime');
    const endTime = query.get('endTime');

    if (!venueId || !date || !startTime || !endTime) {
      sendJson(res, 400, {
        success: false,
        error: 'Missing required parameters: venueId, date, startTime, endTime are required.',
      });
      return true;
    }

    const venue = venuesStore.find((v) => v.id === venueId);
    if (!venue) {
      sendJson(res, 404, { success: false, error: 'Venue not found.' });
      return true;
    }

    if (!venue.isActive) {
      sendJson(res, 200, {
        success: true,
        available: false,
        reason: 'Venue is currently inactive/under maintenance.',
        conflictingBookings: [],
      });
      return true;
    }

    if (startTime >= endTime) {
      sendJson(res, 400, {
        success: false,
        error: 'Start time must precede end time.',
      });
      return true;
    }

    // Only confirmed ('approved') bookings block availability
    const conflictingBookings = bookingsStore.filter(
      (b) =>
        b.venueId === venueId &&
        b.bookingDate === date &&
        b.status === 'approved' &&
        checkTimeIntervalOverlap(b.startTime, b.endTime, startTime, endTime)
    );

    sendJson(res, 200, {
      success: true,
      venueId,
      date,
      startTime,
      endTime,
      available: conflictingBookings.length === 0,
      conflictingBookings,
    });
    return true;
  }

  // -------------------------------------------------------------
  // 3. GET /api/venues/bookings - List bookings (filtered by user or all)
  // -------------------------------------------------------------
  if (pathname === '/api/venues/bookings' && method === 'GET') {
    const userId = query.get('userId');
    const status = query.get('status') as BookingStatus | null;
    const venueId = query.get('venueId');
    const date = query.get('date');

    let result = [...bookingsStore];

    if (userId) {
      result = result.filter((b) => b.bookedBy === userId);
    }
    if (status) {
      result = result.filter((b) => b.status === status);
    }
    if (venueId) {
      result = result.filter((b) => b.venueId === venueId);
    }
    if (date) {
      result = result.filter((b) => b.bookingDate === date);
    }

    // Sort newest first
    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    sendJson(res, 200, { success: true, count: result.length, bookings: result });
    return true;
  }

  // -------------------------------------------------------------
  // 4. POST /api/venues/bookings - Submit new booking request
  // -------------------------------------------------------------
  if (pathname === '/api/venues/bookings' && method === 'POST') {
    await bookingLock.acquire();
    try {
      const body = await parseJsonBody(req);
      const {
        venueId,
        bookingDate,
        startTime,
        endTime,
        attendeeCount,
        purpose,
        notes,
        bookedBy = 'usr_001',
        bookerName = 'Student User',
        bookerEmail = 'student@campus.edu',
        bookerRole = 'student',
      } = body;

      const validation = validateBookingRequestData(
        venueId,
        bookingDate,
        startTime,
        endTime,
        Number(attendeeCount),
        purpose
      );

      if (!validation.valid) {
        sendJson(res, 400, {
          success: false,
          error: validation.errors.join(' '),
          errors: validation.errors,
          conflictingBookings: validation.conflictingBookings || [],
        });
        return true;
      }

      const venue = validation.venue!;

      // Determine initial status: faculty/admin can create instant approved booking or pending request
      // By default students submit 'pending' requests
      const newBooking: VenueBooking = {
        id: `bk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        venueId,
        venueName: venue.name,
        venueRoom: venue.roomNumber,
        venueBuilding: venue.building,
        bookedBy,
        bookerName,
        bookerEmail,
        bookerRole,
        purpose: purpose.trim(),
        attendeeCount: Number(attendeeCount),
        bookingDate,
        startTime,
        endTime,
        status: 'pending',
        notes: notes ? notes.trim() : undefined,
        createdAt: REFERENCE_DATE,
      };

      bookingsStore.push(newBooking);

      sendJson(res, 201, {
        success: true,
        message: 'Booking request submitted successfully and queued for reviewer approval.',
        booking: newBooking,
      });
      return true;
    } finally {
      bookingLock.release();
    }
  }

  // -------------------------------------------------------------
  // 5. POST /api/venues/bookings/:id/approve - Approve a pending booking
  // -------------------------------------------------------------
  const approveMatch = pathname.match(/^\/api\/venues\/bookings\/([^/]+)\/approve$/);
  if (approveMatch && method === 'POST') {
    await bookingLock.acquire();
    try {
      const bookingId = approveMatch[1];
      const body = await parseJsonBody(req);
      const {
        reviewerId = 'usr_admin_01',
        reviewerName = 'Prof. Academic Reviewer',
        reviewerRole = 'faculty',
      } = body;

      // Role check: Only authorized reviewers (faculty or admin) can approve
      if (reviewerRole !== 'admin' && reviewerRole !== 'faculty') {
        sendJson(res, 403, {
          success: false,
          error: 'Access denied. Only authorized faculty and administrators can approve venue bookings.',
        });
        return true;
      }

      const bookingIndex = bookingsStore.findIndex((b) => b.id === bookingId);
      if (bookingIndex === -1) {
        sendJson(res, 404, { success: false, error: 'Booking not found.' });
        return true;
      }

      const booking = bookingsStore[bookingIndex];

      if (booking.status === 'approved') {
        sendJson(res, 400, { success: false, error: 'Booking is already approved.' });
        return true;
      }

      // CRITICAL ACCEPTANCE REQUIREMENT:
      // Recheck availability when approving a pending request!
      // If the slot is no longer available (e.g. another booking confirmed), reject approval and explain conflict.
      const venue = venuesStore.find((v) => v.id === booking.venueId);
      if (!venue || !venue.isActive) {
        sendJson(res, 400, {
          success: false,
          error: 'Approval failed: The venue is no longer active or available.',
        });
        return true;
      }

      const conflicts = bookingsStore.filter(
        (b) =>
          b.id !== booking.id &&
          b.venueId === booking.venueId &&
          b.bookingDate === booking.bookingDate &&
          b.status === 'approved' &&
          checkTimeIntervalOverlap(b.startTime, b.endTime, booking.startTime, booking.endTime)
      );

      if (conflicts.length > 0) {
        const conflictDetails = conflicts
          .map((c) => `"${c.purpose}" (${c.startTime} - ${c.endTime}, ${c.bookerName})`)
          .join('; ');
        sendJson(res, 409, {
          success: false,
          error: `Cannot approve booking: Slot conflicts with existing confirmed booking(s): ${conflictDetails}.`,
          conflictingBookings: conflicts,
        });
        return true;
      }

      // Mark approved
      booking.status = 'approved';
      booking.reviewedBy = reviewerId;
      booking.reviewerName = reviewerName;
      booking.updatedAt = REFERENCE_DATE;
      bookingsStore[bookingIndex] = booking;

      sendJson(res, 200, {
        success: true,
        message: 'Booking request successfully approved and slot confirmed.',
        booking,
      });
      return true;
    } finally {
      bookingLock.release();
    }
  }

  // -------------------------------------------------------------
  // 6. POST /api/venues/bookings/:id/reject - Reject a booking request
  // -------------------------------------------------------------
  const rejectMatch = pathname.match(/^\/api\/venues\/bookings\/([^/]+)\/reject$/);
  if (rejectMatch && method === 'POST') {
    const bookingId = rejectMatch[1];
    const body = await parseJsonBody(req);
    const {
      reason,
      reviewerId = 'usr_admin_01',
      reviewerName = 'Prof. Academic Reviewer',
      reviewerRole = 'faculty',
    } = body;

    // Role check: Only faculty or admin can reject
    if (reviewerRole !== 'admin' && reviewerRole !== 'faculty') {
      sendJson(res, 403, {
        success: false,
        error: 'Access denied. Only authorized faculty and administrators can reject venue bookings.',
      });
      return true;
    }

    if (!reason || reason.trim().length === 0) {
      sendJson(res, 400, {
        success: false,
        error: 'A rejection reason must be provided to inform the student.',
      });
      return true;
    }

    const bookingIndex = bookingsStore.findIndex((b) => b.id === bookingId);
    if (bookingIndex === -1) {
      sendJson(res, 404, { success: false, error: 'Booking not found.' });
      return true;
    }

    const booking = bookingsStore[bookingIndex];
    booking.status = 'rejected';
    booking.reviewedBy = reviewerId;
    booking.reviewerName = reviewerName;
    booking.rejectionReason = reason.trim();
    booking.updatedAt = REFERENCE_DATE;
    bookingsStore[bookingIndex] = booking;

    sendJson(res, 200, {
      success: true,
      message: 'Booking rejected and rejection reason recorded.',
      booking,
    });
    return true;
  }

  // -------------------------------------------------------------
  // 7. POST /api/venues/bookings/:id/cancel - Cancel a booking
  // -------------------------------------------------------------
  const cancelMatch = pathname.match(/^\/api\/venues\/bookings\/([^/]+)\/cancel$/);
  if (cancelMatch && method === 'POST') {
    const bookingId = cancelMatch[1];
    const body = await parseJsonBody(req);
    const { userId = 'usr_001', role = 'student' } = body;

    const bookingIndex = bookingsStore.findIndex((b) => b.id === bookingId);
    if (bookingIndex === -1) {
      sendJson(res, 404, { success: false, error: 'Booking not found.' });
      return true;
    }

    const booking = bookingsStore[bookingIndex];

    // Authorization check: Booked user or admin/faculty can cancel
    if (role !== 'admin' && role !== 'faculty' && booking.bookedBy !== userId) {
      sendJson(res, 403, {
        success: false,
        error: 'You are not authorized to cancel this booking.',
      });
      return true;
    }

    if (booking.status === 'cancelled') {
      sendJson(res, 400, { success: false, error: 'Booking is already cancelled.' });
      return true;
    }

    // Mark cancelled
    booking.status = 'cancelled';
    booking.updatedAt = REFERENCE_DATE;
    bookingsStore[bookingIndex] = booking;

    sendJson(res, 200, {
      success: true,
      message: 'Booking has been successfully cancelled.',
      booking,
    });
    return true;
  }

  // -------------------------------------------------------------
  // 8. POST /api/venues/manage - Add, edit, or toggle venue status
  // -------------------------------------------------------------
  if (pathname === '/api/venues/manage' && method === 'POST') {
    const body = await parseJsonBody(req);
    const { action, venueData, userRole = 'admin' } = body;

    if (userRole !== 'admin' && userRole !== 'faculty') {
      sendJson(res, 403, {
        success: false,
        error: 'Access denied. Only administrators and authorized faculty can manage venue records.',
      });
      return true;
    }

    if (action === 'create') {
      if (!venueData.name || !venueData.venueType || !venueData.capacity || !venueData.building) {
        sendJson(res, 400, { success: false, error: 'Missing required venue fields.' });
        return true;
      }

      const newVenue: Venue = {
        id: `ven-${Date.now()}`,
        name: venueData.name,
        venueType: venueData.venueType,
        building: venueData.building,
        roomNumber: venueData.roomNumber || 'TBD',
        capacity: Number(venueData.capacity),
        facilities: Array.isArray(venueData.facilities) ? venueData.facilities : ['Projector', 'Whiteboard'],
        description: venueData.description || '',
        isActive: venueData.isActive !== false,
        permittedStartTime: venueData.permittedStartTime || '08:00',
        permittedEndTime: venueData.permittedEndTime || '20:00',
        imageUrl: venueData.imageUrl || 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600',
        createdAt: REFERENCE_DATE,
      };

      venuesStore.push(newVenue);
      sendJson(res, 201, { success: true, message: 'Venue created successfully.', venue: newVenue });
      return true;
    }

    if (action === 'update') {
      const { id, ...updates } = venueData;
      const index = venuesStore.findIndex((v) => v.id === id);
      if (index === -1) {
        sendJson(res, 404, { success: false, error: 'Venue not found.' });
        return true;
      }

      venuesStore[index] = { ...venuesStore[index], ...updates, updatedAt: REFERENCE_DATE };
      sendJson(res, 200, { success: true, message: 'Venue updated successfully.', venue: venuesStore[index] });
      return true;
    }

    if (action === 'toggle-status') {
      const { id } = venueData;
      const venue = venuesStore.find((v) => v.id === id);
      if (!venue) {
        sendJson(res, 404, { success: false, error: 'Venue not found.' });
        return true;
      }

      venue.isActive = !venue.isActive;
      venue.updatedAt = REFERENCE_DATE;
      sendJson(res, 200, {
        success: true,
        message: `Venue ${venue.isActive ? 'activated' : 'deactivated'} successfully.`,
        venue,
      });
      return true;
    }

    sendJson(res, 400, { success: false, error: 'Invalid venue management action.' });
    return true;
  }

  // Not handled by venue service
  return false;
}
