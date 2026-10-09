import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { Venue, VenueBooking, VenueType, BookingRequestInput } from '../types';
import { INITIAL_VENUES, INITIAL_VENUE_BOOKINGS } from '../data/mockData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from './AuthContext';

export interface AvailabilityResult {
  available: boolean;
  conflicts: VenueBooking[];
  reason?: string;
}

interface VenueContextType {
  venues: Venue[];
  bookings: VenueBooking[];
  activeVenues: Venue[];
  userBookings: VenueBooking[];
  pendingBookings: VenueBooking[];
  approvedBookings: VenueBooking[];
  selectedVenue: Venue | null;
  setSelectedVenue: (v: Venue | null) => void;

  // Search & Filter state
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedType: VenueType | 'All';
  setSelectedType: (t: VenueType | 'All') => void;
  selectedBuilding: string | 'All';
  setSelectedBuilding: (b: string | 'All') => void;
  minCapacity: number;
  setMinCapacity: (c: number) => void;
  selectedFacilities: string[];
  toggleFacility: (facility: string) => void;
  filterDate: string;
  setFilterDate: (d: string) => void;
  filterStartTime: string;
  setFilterStartTime: (t: string) => void;
  filterEndTime: string;
  setFilterEndTime: (t: string) => void;
  clearFilters: () => void;
  filteredVenues: Venue[];

  // Core Operations
  checkAvailability: (venueId: string, date: string, startTime: string, endTime: string) => AvailabilityResult;
  submitBooking: (input: BookingRequestInput) => Promise<{ success: boolean; booking?: VenueBooking; error?: string }>;
  approveBooking: (bookingId: string) => Promise<{ success: boolean; error?: string }>;
  rejectBooking: (bookingId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  cancelBooking: (bookingId: string) => Promise<{ success: boolean; error?: string }>;

  // Admin & Faculty Venue Management
  createVenue: (data: Omit<Venue, 'id' | 'createdAt' | 'updatedAt'>) => Promise<{ success: boolean; venue?: Venue; error?: string }>;
  updateVenue: (venueId: string, updates: Partial<Venue>) => Promise<{ success: boolean; error?: string }>;
  toggleVenueActive: (venueId: string) => Promise<{ success: boolean; error?: string }>;

  // Buildings and Facilities lists for dropdowns
  availableBuildings: string[];
  availableFacilities: string[];
}

const STORAGE_VENUES_KEY = 'campushub_venues_data';
const STORAGE_BOOKINGS_KEY = 'campushub_venue_bookings_data';
const REFERENCE_DATE = '2026-10-09';

const VenueContext = createContext<VenueContextType | undefined>(undefined);

export const VenueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  // State initialization with localStorage fallback
  const [venues, setVenues] = useState<Venue[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_VENUES_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_VENUES;
  });

  const [bookings, setBookings] = useState<VenueBooking[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BOOKINGS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_VENUE_BOOKINGS;
  });

  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedType, setSelectedType] = useState<VenueType | 'All'>('All');
  const [selectedBuilding, setSelectedBuilding] = useState<string | 'All'>('All');
  const [minCapacity, setMinCapacity] = useState<number>(0);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [filterDate, setFilterDate] = useState<string>('2026-10-14');
  const [filterStartTime, setFilterStartTime] = useState<string>('09:00');
  const [filterEndTime, setFilterEndTime] = useState<string>('11:00');

  // Persist state to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_VENUES_KEY, JSON.stringify(venues));
    } catch (e) {
      console.error('Failed to sync venues to localStorage', e);
    }
  }, [venues]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(bookings));
    } catch (e) {
      console.error('Failed to sync bookings to localStorage', e);
    }
  }, [bookings]);

  // Sync with Supabase if configured
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const fetchSupabaseVenues = async () => {
      try {
        const { data: venueData, error: venueErr } = await supabase.from('venues').select('*');
        if (!venueErr && venueData && venueData.length > 0) {
          const mapped: Venue[] = venueData.map((v: any) => ({
            id: v.id,
            name: v.name,
            venueType: v.venue_type as VenueType,
            building: v.building,
            roomNumber: v.room_number,
            capacity: v.capacity,
            facilities: v.facilities || [],
            description: v.description,
            isActive: v.is_active,
            permittedStartTime: v.permitted_start_time || '08:00',
            permittedEndTime: v.permitted_end_time || '20:00',
            imageUrl: v.image_url,
            createdAt: v.created_at,
          }));
          setVenues(mapped);
        }

        const { data: bookingData, error: bookingErr } = await supabase
          .from('venue_bookings')
          .select('*, venues(name, room_number, building)');
        if (!bookingErr && bookingData && bookingData.length > 0) {
          const mappedBookings: VenueBooking[] = bookingData.map((b: any) => ({
            id: b.id,
            venueId: b.venue_id,
            venueName: b.venues?.name || 'Campus Venue',
            venueRoom: b.venues?.room_number || '',
            venueBuilding: b.venues?.building || '',
            bookedBy: b.booked_by,
            bookerName: b.booker_name || 'Student User',
            bookerEmail: b.booker_email || 'student@campus.edu',
            bookerRole: b.booker_role || 'student',
            purpose: b.purpose,
            attendeeCount: b.attendee_count,
            bookingDate: b.start_time ? b.start_time.split('T')[0] : REFERENCE_DATE,
            startTime: b.start_time ? b.start_time.split('T')[1].substring(0, 5) : '10:00',
            endTime: b.end_time ? b.end_time.split('T')[1].substring(0, 5) : '12:00',
            status: b.status,
            reviewedBy: b.reviewed_by,
            rejectionReason: b.rejection_reason,
            notes: b.notes,
            createdAt: b.created_at ? b.created_at.split('T')[0] : REFERENCE_DATE,
          }));
          setBookings(mappedBookings);
        }
      } catch (err) {
        console.warn('Supabase venue synchronization notice: using client data store', err);
      }
    };

    fetchSupabaseVenues();
  }, []);

  // Unique buildings and facilities lists
  const availableBuildings = useMemo(() => {
    const set = new Set<string>();
    venues.forEach((v) => {
      if (v.building) set.add(v.building);
    });
    return Array.from(set).sort();
  }, [venues]);

  const availableFacilities = useMemo(() => {
    const set = new Set<string>();
    venues.forEach((v) => {
      v.facilities.forEach((f) => set.add(f));
    });
    return Array.from(set).sort();
  }, [venues]);

  const toggleFacility = useCallback((facility: string) => {
    setSelectedFacilities((prev) =>
      prev.includes(facility) ? prev.filter((f) => f !== facility) : [...prev, facility]
    );
  }, []);

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedType('All');
    setSelectedBuilding('All');
    setMinCapacity(0);
    setSelectedFacilities([]);
    setFilterDate('2026-10-14');
    setFilterStartTime('09:00');
    setFilterEndTime('11:00');
  }, []);

  // Interval overlap check: existing_start < requested_end AND existing_end > requested_start
  const checkTimeOverlap = (s1: string, e1: string, s2: string, e2: string): boolean => {
    return s1 < e2 && e1 > s2;
  };

  /**
   * Check availability of a venue for a specified date and interval.
   * Only approved (confirmed) bookings create conflicts.
   */
  const checkAvailability = useCallback(
    (venueId: string, date: string, startTime: string, endTime: string): AvailabilityResult => {
      const targetVenue = venues.find((v) => v.id === venueId);
      if (!targetVenue) {
        return { available: false, conflicts: [], reason: 'Venue does not exist.' };
      }

      if (!targetVenue.isActive) {
        return { available: false, conflicts: [], reason: 'Venue is currently inactive/under renovation.' };
      }

      if (startTime >= endTime) {
        return { available: false, conflicts: [], reason: 'Start time must strictly precede end time.' };
      }

      if (targetVenue.permittedStartTime && startTime < targetVenue.permittedStartTime) {
        return {
          available: false,
          conflicts: [],
          reason: `Start time is before venue opening hours (${targetVenue.permittedStartTime}).`,
        };
      }

      if (targetVenue.permittedEndTime && endTime > targetVenue.permittedEndTime) {
        return {
          available: false,
          conflicts: [],
          reason: `End time exceeds venue closing hours (${targetVenue.permittedEndTime}).`,
        };
      }

      const conflicts = bookings.filter(
        (b) =>
          b.venueId === venueId &&
          b.bookingDate === date &&
          b.status === 'approved' &&
          checkTimeOverlap(b.startTime, b.endTime, startTime, endTime)
      );

      return {
        available: conflicts.length === 0,
        conflicts,
        reason:
          conflicts.length > 0
            ? `Conflicts with confirmed reservation: "${conflicts[0].purpose}" (${conflicts[0].startTime} - ${conflicts[0].endTime})`
            : undefined,
      };
    },
    [venues, bookings]
  );

  // Filtered venues calculation
  const filteredVenues = useMemo(() => {
    return venues.filter((venue) => {
      // Filter by type
      if (selectedType !== 'All' && venue.venueType !== selectedType) {
        return false;
      }

      // Filter by building
      if (selectedBuilding !== 'All' && venue.building !== selectedBuilding) {
        return false;
      }

      // Filter by capacity
      if (minCapacity > 0 && venue.capacity < minCapacity) {
        return false;
      }

      // Filter by facilities
      if (selectedFacilities.length > 0) {
        const hasAllFacilities = selectedFacilities.every((fac) =>
          venue.facilities.some((f) => f.toLowerCase().includes(fac.toLowerCase()))
        );
        if (!hasAllFacilities) return false;
      }

      // Filter by search query (name, room, building, description)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = venue.name.toLowerCase().includes(q);
        const matchesRoom = venue.roomNumber.toLowerCase().includes(q);
        const matchesBuilding = venue.building.toLowerCase().includes(q);
        const matchesDesc = venue.description.toLowerCase().includes(q);
        if (!matchesName && !matchesRoom && !matchesBuilding && !matchesDesc) {
          return false;
        }
      }

      return true;
    });
  }, [venues, selectedType, selectedBuilding, minCapacity, selectedFacilities, searchQuery]);

  const activeVenues = useMemo(() => venues.filter((v) => v.isActive), [venues]);

  const userBookings = useMemo(() => {
    return bookings
      .filter((b) => b.bookedBy === user.id || (user.email && b.bookerEmail === user.email))
      .sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime());
  }, [bookings, user.id, user.email]);

  const pendingBookings = useMemo(() => {
    return bookings
      .filter((b) => b.status === 'pending')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [bookings]);

  const approvedBookings = useMemo(() => {
    return bookings
      .filter((b) => b.status === 'approved')
      .sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime());
  }, [bookings]);

  /**
   * Submit a new booking request.
   * Performs complete client-side validation and synchronizes with server API / Supabase.
   */
  const submitBooking = async (
    input: BookingRequestInput
  ): Promise<{ success: boolean; booking?: VenueBooking; error?: string }> => {
    const targetVenue = venues.find((v) => v.id === input.venueId);
    if (!targetVenue) {
      return { success: false, error: 'Selected venue could not be found.' };
    }

    if (!targetVenue.isActive) {
      return {
        success: false,
        error: `Venue "${targetVenue.name}" is currently inactive/under maintenance and cannot receive bookings.`,
      };
    }

    // Date validation
    if (input.bookingDate < REFERENCE_DATE) {
      return {
        success: false,
        error: `Past dates are prohibited. Booking date must be on or after campus date ${REFERENCE_DATE}.`,
      };
    }

    // Time validation
    if (input.startTime >= input.endTime) {
      return {
        success: false,
        error: `Start time (${input.startTime}) must precede end time (${input.endTime}).`,
      };
    }

    // Operating hours validation
    if (targetVenue.permittedStartTime && input.startTime < targetVenue.permittedStartTime) {
      return {
        success: false,
        error: `Start time cannot be earlier than opening time (${targetVenue.permittedStartTime}).`,
      };
    }
    if (targetVenue.permittedEndTime && input.endTime > targetVenue.permittedEndTime) {
      return {
        success: false,
        error: `End time cannot exceed venue closing time (${targetVenue.permittedEndTime}).`,
      };
    }

    // Capacity validation
    if (!input.attendeeCount || input.attendeeCount <= 0) {
      return {
        success: false,
        error: 'Attendee count must be at least 1 person.',
      };
    }
    if (input.attendeeCount > targetVenue.capacity) {
      return {
        success: false,
        error: `Requested attendees (${input.attendeeCount}) exceed maximum venue capacity of ${targetVenue.capacity} persons.`,
      };
    }

    // Purpose validation
    if (!input.purpose || input.purpose.trim().length < 5) {
      return {
        success: false,
        error: 'Please describe the booking purpose (minimum 5 characters).',
      };
    }

    // Overlap conflict validation against confirmed bookings
    const availability = checkAvailability(input.venueId, input.bookingDate, input.startTime, input.endTime);
    if (!availability.available) {
      return {
        success: false,
        error: `Time interval conflict: ${availability.reason}`,
      };
    }

    // Try posting to server API first
    let serverBooking: VenueBooking | undefined;
    try {
      const res = await fetch('/api/venues/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...input,
          bookedBy: user.id,
          bookerName: user.name,
          bookerEmail: user.email,
          bookerRole: user.role,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.booking) {
          serverBooking = data.booking;
        }
      } else {
        const errData = await res.json().catch(() => null);
        if (errData?.error) {
          return { success: false, error: errData.error };
        }
      }
    } catch {
      // Local fallback continues
    }

    const newBooking: VenueBooking = serverBooking || {
      id: `bk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      venueId: targetVenue.id,
      venueName: targetVenue.name,
      venueRoom: targetVenue.roomNumber,
      venueBuilding: targetVenue.building,
      bookedBy: user.id,
      bookerName: user.name,
      bookerEmail: user.email,
      bookerRole: user.role,
      purpose: input.purpose.trim(),
      attendeeCount: Number(input.attendeeCount),
      bookingDate: input.bookingDate,
      startTime: input.startTime,
      endTime: input.endTime,
      status: 'pending',
      notes: input.notes?.trim() || undefined,
      createdAt: REFERENCE_DATE,
    };

    setBookings((prev) => [newBooking, ...prev]);

    // Async sync to Supabase if configured
    if (isSupabaseConfigured) {
      try {
        await supabase.from('venue_bookings').insert([
          {
            venue_id: newBooking.venueId,
            booked_by: newBooking.bookedBy,
            purpose: newBooking.purpose,
            attendee_count: newBooking.attendeeCount,
            start_time: `${newBooking.bookingDate}T${newBooking.startTime}:00Z`,
            end_time: `${newBooking.bookingDate}T${newBooking.endTime}:00Z`,
            status: 'pending',
            notes: newBooking.notes,
          },
        ]);
      } catch (err) {
        console.warn('Supabase insert notice', err);
      }
    }

    return { success: true, booking: newBooking };
  };

  /**
   * Approve a booking request.
   * STRICT ACCESS CHECK: Only authorized faculty or administrators!
   * STRICT RECHECK: Revalidates that the time slot has not been taken!
   */
  const approveBooking = async (bookingId: string): Promise<{ success: boolean; error?: string }> => {
    // 1. Role verification
    if (user.role !== 'admin' && user.role !== 'faculty') {
      return {
        success: false,
        error: 'Unauthorized: Only faculty members and administrators can approve venue requests.',
      };
    }

    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) {
      return { success: false, error: 'Booking request not found.' };
    }

    if (booking.status === 'approved') {
      return { success: false, error: 'Booking is already confirmed/approved.' };
    }

    // 2. Recheck venue active state
    const venue = venues.find((v) => v.id === booking.venueId);
    if (!venue || !venue.isActive) {
      return {
        success: false,
        error: 'Cannot approve booking: Venue is deactivated or under maintenance.',
      };
    }

    // 3. RECHECK AVAILABILITY AT APPROVAL TIME (Acceptance criterion #11)
    const conflictingApproved = bookings.filter(
      (b) =>
        b.id !== booking.id &&
        b.venueId === booking.venueId &&
        b.bookingDate === booking.bookingDate &&
        b.status === 'approved' &&
        checkTimeOverlap(b.startTime, b.endTime, booking.startTime, booking.endTime)
    );

    if (conflictingApproved.length > 0) {
      const conflictMsg = conflictingApproved
        .map((c) => `"${c.purpose}" (${c.startTime} - ${c.endTime})`)
        .join(', ');
      return {
        success: false,
        error: `Cannot approve: Slot conflicts with existing confirmed booking(s): ${conflictMsg}.`,
      };
    }

    // Server API call
    try {
      const res = await fetch(`/api/venues/bookings/${bookingId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewerId: user.id,
          reviewerName: user.name,
          reviewerRole: user.role,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        if (errData?.error) {
          return { success: false, error: errData.error };
        }
      }
    } catch {
      // fallback
    }

    // Update state
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'approved',
              reviewedBy: user.id,
              reviewerName: user.name,
              updatedAt: REFERENCE_DATE,
            }
          : b
      )
    );

    // Sync to Supabase
    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('venue_bookings')
          .update({
            status: 'approved',
            reviewed_by: user.id,
            updated_at: new Date().toISOString(),
          })
          .eq('id', bookingId);
      } catch (err) {
        console.warn('Supabase update notice', err);
      }
    }

    return { success: true };
  };

  /**
   * Reject a booking request with mandatory reason.
   */
  const rejectBooking = async (
    bookingId: string,
    reason: string
  ): Promise<{ success: boolean; error?: string }> => {
    // 1. Role verification
    if (user.role !== 'admin' && user.role !== 'faculty') {
      return {
        success: false,
        error: 'Unauthorized: Only faculty members and administrators can reject venue requests.',
      };
    }

    if (!reason || reason.trim().length === 0) {
      return {
        success: false,
        error: 'A rejection reason is required to notify the student.',
      };
    }

    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) {
      return { success: false, error: 'Booking request not found.' };
    }

    // Server call
    try {
      const res = await fetch(`/api/venues/bookings/${bookingId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: reason.trim(),
          reviewerId: user.id,
          reviewerName: user.name,
          reviewerRole: user.role,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        if (errData?.error) {
          return { success: false, error: errData.error };
        }
      }
    } catch {
      // fallback
    }

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'rejected',
              rejectionReason: reason.trim(),
              reviewedBy: user.id,
              reviewerName: user.name,
              updatedAt: REFERENCE_DATE,
            }
          : b
      )
    );

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('venue_bookings')
          .update({
            status: 'rejected',
            rejection_reason: reason.trim(),
            reviewed_by: user.id,
            updated_at: new Date().toISOString(),
          })
          .eq('id', bookingId);
      } catch (err) {
        console.warn('Supabase update notice', err);
      }
    }

    return { success: true };
  };

  /**
   * Cancel a booking.
   * Only the creator of the booking or an administrator/faculty member can cancel.
   */
  const cancelBooking = async (bookingId: string): Promise<{ success: boolean; error?: string }> => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) {
      return { success: false, error: 'Booking not found.' };
    }

    const isOwner = booking.bookedBy === user.id || booking.bookerEmail === user.email;
    const isStaff = user.role === 'admin' || user.role === 'faculty';

    if (!isOwner && !isStaff) {
      return {
        success: false,
        error: 'Unauthorized: You may only cancel bookings you created.',
      };
    }

    if (booking.status === 'cancelled') {
      return { success: false, error: 'Booking is already cancelled.' };
    }

    // Server API call
    try {
      await fetch(`/api/venues/bookings/${bookingId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, role: user.role }),
      });
    } catch {
      // ignore
    }

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'cancelled',
              updatedAt: REFERENCE_DATE,
            }
          : b
      )
    );

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('venue_bookings')
          .update({
            status: 'cancelled',
            updated_at: new Date().toISOString(),
          })
          .eq('id', bookingId);
      } catch (err) {
        console.warn('Supabase update notice', err);
      }
    }

    return { success: true };
  };

  /**
   * Admin / Faculty: Create a new venue
   */
  const createVenue = async (
    data: Omit<Venue, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<{ success: boolean; venue?: Venue; error?: string }> => {
    if (user.role !== 'admin' && user.role !== 'faculty') {
      return { success: false, error: 'Unauthorized: Only faculty and admins can add venues.' };
    }

    const newVenue: Venue = {
      ...data,
      id: `ven-${Date.now()}`,
      createdAt: REFERENCE_DATE,
    };

    try {
      await fetch('/api/venues/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', venueData: newVenue, userRole: user.role }),
      });
    } catch {
      // ignore
    }

    setVenues((prev) => [newVenue, ...prev]);

    if (isSupabaseConfigured) {
      try {
        await supabase.from('venues').insert([
          {
            name: newVenue.name,
            venue_type: newVenue.venueType,
            building: newVenue.building,
            room_number: newVenue.roomNumber,
            capacity: newVenue.capacity,
            facilities: newVenue.facilities,
            description: newVenue.description,
            is_active: newVenue.isActive,
            permitted_start_time: newVenue.permittedStartTime,
            permitted_end_time: newVenue.permittedEndTime,
            image_url: newVenue.imageUrl,
          },
        ]);
      } catch (err) {
        console.warn('Supabase insert notice', err);
      }
    }

    return { success: true, venue: newVenue };
  };

  /**
   * Admin / Faculty: Update venue details
   */
  const updateVenue = async (
    venueId: string,
    updates: Partial<Venue>
  ): Promise<{ success: boolean; error?: string }> => {
    if (user.role !== 'admin' && user.role !== 'faculty') {
      return { success: false, error: 'Unauthorized: Only faculty and admins can modify venues.' };
    }

    try {
      await fetch('/api/venues/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update', venueData: { id: venueId, ...updates }, userRole: user.role }),
      });
    } catch {
      // ignore
    }

    setVenues((prev) =>
      prev.map((v) => (v.id === venueId ? { ...v, ...updates, updatedAt: REFERENCE_DATE } : v))
    );

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('venues')
          .update({
            name: updates.name,
            venue_type: updates.venueType,
            building: updates.building,
            room_number: updates.roomNumber,
            capacity: updates.capacity,
            facilities: updates.facilities,
            description: updates.description,
            is_active: updates.isActive,
            permitted_start_time: updates.permittedStartTime,
            permitted_end_time: updates.permittedEndTime,
            updated_at: new Date().toISOString(),
          })
          .eq('id', venueId);
      } catch (err) {
        console.warn('Supabase update notice', err);
      }
    }

    return { success: true };
  };

  /**
   * Admin / Faculty: Toggle active / inactive status of venue
   */
  const toggleVenueActive = async (venueId: string): Promise<{ success: boolean; error?: string }> => {
    if (user.role !== 'admin' && user.role !== 'faculty') {
      return { success: false, error: 'Unauthorized: Only faculty and admins can change venue status.' };
    }

    const venue = venues.find((v) => v.id === venueId);
    if (!venue) {
      return { success: false, error: 'Venue not found.' };
    }

    const nextState = !venue.isActive;

    try {
      await fetch('/api/venues/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'toggle-status', venueData: { id: venueId }, userRole: user.role }),
      });
    } catch {
      // ignore
    }

    setVenues((prev) =>
      prev.map((v) => (v.id === venueId ? { ...v, isActive: nextState, updatedAt: REFERENCE_DATE } : v))
    );

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('venues')
          .update({ is_active: nextState, updated_at: new Date().toISOString() })
          .eq('id', venueId);
      } catch (err) {
        console.warn('Supabase update notice', err);
      }
    }

    return { success: true };
  };

  return (
    <VenueContext.Provider
      value={{
        venues,
        bookings,
        activeVenues,
        userBookings,
        pendingBookings,
        approvedBookings,
        selectedVenue,
        setSelectedVenue,
        searchQuery,
        setSearchQuery,
        selectedType,
        setSelectedType,
        selectedBuilding,
        setSelectedBuilding,
        minCapacity,
        setMinCapacity,
        selectedFacilities,
        toggleFacility,
        filterDate,
        setFilterDate,
        filterStartTime,
        setFilterStartTime,
        filterEndTime,
        setFilterEndTime,
        clearFilters,
        filteredVenues,
        checkAvailability,
        submitBooking,
        approveBooking,
        rejectBooking,
        cancelBooking,
        createVenue,
        updateVenue,
        toggleVenueActive,
        availableBuildings,
        availableFacilities,
      }}
    >
      {children}
    </VenueContext.Provider>
  );
};

export const useVenues = () => {
  const context = useContext(VenueContext);
  if (!context) {
    throw new Error('useVenues must be used within a VenueProvider');
  }
  return context;
};
