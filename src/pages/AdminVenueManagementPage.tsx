import React, { useState } from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Building2, 
  Calendar, 
  Users, 
  AlertTriangle, 
  Check, 
  X, 
  Plus, 
  Edit3, 
  Power, 
  Search, 
  UserCheck, 
  CalendarCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useVenues } from '../context/VenueContext';
import type { Venue, VenueBooking, VenueType } from '../types';

export const AdminVenueManagementPage: React.FC = () => {
  const { user } = useAuth();
  const { 
    venues, 
    pendingBookings, 
    approvedBookings, 
    approveBooking, 
    rejectBooking, 
    cancelBooking,
    createVenue, 
    updateVenue, 
    toggleVenueActive 
  } = useVenues();

  // Active Tab: 'pending' | 'confirmed' | 'venues'
  const [activeTab, setActiveTab] = useState<'pending' | 'confirmed' | 'venues'>('pending');

  // Modal & action state
  const [rejectingBooking, setRejectingBooking] = useState<VenueBooking | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Venue Add / Edit Modal state
  const [isVenueModalOpen, setIsVenueModalOpen] = useState<boolean>(false);
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null);

  // Venue form fields
  const [venueName, setVenueName] = useState<string>('');
  const [venueType, setVenueType] = useState<VenueType>('Seminar Hall');
  const [venueBuilding, setVenueBuilding] = useState<string>('');
  const [venueRoom, setVenueRoom] = useState<string>('');
  const [venueCapacity, setVenueCapacity] = useState<number>(60);
  const [venueStartTime, setVenueStartTime] = useState<string>('08:00');
  const [venueEndTime, setVenueEndTime] = useState<string>('20:00');
  const [venueFacilities, setVenueFacilities] = useState<string>('Projector, Whiteboard, Air Conditioned');
  const [venueDescription, setVenueDescription] = useState<string>('');
  const [venueIsActive, setVenueIsActive] = useState<boolean>(true);

  // Search filter for confirmed bookings or venues
  const [searchTerm, setSearchTerm] = useState<string>('');

  const showNotification = (successMsg: string) => {
    setActionSuccess(successMsg);
    setActionError(null);
    setTimeout(() => setActionSuccess(null), 4000);
  };

  const showErrorNotification = (errMsg: string) => {
    setActionError(errMsg);
    setActionSuccess(null);
    setTimeout(() => setActionError(null), 5000);
  };

  // 1. APPROVE BOOKING (with atomic re-check!)
  const handleApprove = async (booking: VenueBooking) => {
    setActionError(null);
    setActionSuccess(null);

    const res = await approveBooking(booking.id);
    if (res.success) {
      showNotification(`Booking "${booking.purpose}" (${booking.venueRoom}) successfully approved!`);
    } else {
      showErrorNotification(res.error || 'Failed to approve booking due to scheduling conflict.');
    }
  };

  // 2. REJECT BOOKING
  const handleOpenReject = (booking: VenueBooking) => {
    setRejectingBooking(booking);
    setRejectionReason('');
    setActionError(null);
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingBooking) return;

    if (!rejectionReason.trim()) {
      showErrorNotification('Please enter a rejection reason to inform the requester.');
      return;
    }

    const res = await rejectBooking(rejectingBooking.id, rejectionReason.trim());
    if (res.success) {
      showNotification(`Booking request for "${rejectingBooking.venueName}" was rejected.`);
      setRejectingBooking(null);
    } else {
      showErrorNotification(res.error || 'Failed to reject booking.');
    }
  };

  // 3. CANCEL CONFIRMED BOOKING
  const handleCancelConfirmed = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this confirmed reservation?')) return;
    const res = await cancelBooking(bookingId);
    if (res.success) {
      showNotification('Reservation was successfully cancelled.');
    } else {
      showErrorNotification(res.error || 'Failed to cancel reservation.');
    }
  };

  // 4. VENUE CREATE / EDIT MODAL OPEN
  const handleOpenCreateVenue = () => {
    setEditingVenue(null);
    setVenueName('');
    setVenueType('Classroom');
    setVenueBuilding('Main Academic Block');
    setVenueRoom('');
    setVenueCapacity(50);
    setVenueStartTime('08:00');
    setVenueEndTime('19:00');
    setVenueFacilities('Projector, Whiteboard, Air Conditioned');
    setVenueDescription('');
    setVenueIsActive(true);
    setIsVenueModalOpen(true);
  };

  const handleOpenEditVenue = (venue: Venue) => {
    setEditingVenue(venue);
    setVenueName(venue.name);
    setVenueType(venue.venueType);
    setVenueBuilding(venue.building);
    setVenueRoom(venue.roomNumber);
    setVenueCapacity(venue.capacity);
    setVenueStartTime(venue.permittedStartTime || '08:00');
    setVenueEndTime(venue.permittedEndTime || '20:00');
    setVenueFacilities(venue.facilities.join(', '));
    setVenueDescription(venue.description);
    setVenueIsActive(venue.isActive);
    setIsVenueModalOpen(true);
  };

  const handleSaveVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    const facilitiesArray = venueFacilities
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);

    if (editingVenue) {
      const res = await updateVenue(editingVenue.id, {
        name: venueName,
        venueType,
        building: venueBuilding,
        roomNumber: venueRoom,
        capacity: Number(venueCapacity),
        permittedStartTime: venueStartTime,
        permittedEndTime: venueEndTime,
        facilities: facilitiesArray,
        description: venueDescription,
        isActive: venueIsActive,
      });

      if (res.success) {
        showNotification(`Venue "${venueName}" updated successfully.`);
        setIsVenueModalOpen(false);
      } else {
        showErrorNotification(res.error || 'Failed to update venue.');
      }
    } else {
      const res = await createVenue({
        name: venueName,
        venueType,
        building: venueBuilding,
        roomNumber: venueRoom,
        capacity: Number(venueCapacity),
        permittedStartTime: venueStartTime,
        permittedEndTime: venueEndTime,
        facilities: facilitiesArray,
        description: venueDescription,
        isActive: venueIsActive,
      });

      if (res.success) {
        showNotification(`New venue "${venueName}" created successfully.`);
        setIsVenueModalOpen(false);
      } else {
        showErrorNotification(res.error || 'Failed to create venue.');
      }
    }
  };

  const handleToggleActive = async (venue: Venue) => {
    const res = await toggleVenueActive(venue.id);
    if (res.success) {
      showNotification(`Venue "${venue.name}" is now ${!venue.isActive ? 'Active' : 'Inactive'}.`);
    } else {
      showErrorNotification(res.error || 'Failed to update status.');
    }
  };

  const venueTypeOptions: VenueType[] = [
    'Classroom',
    'Seminar Hall',
    'Conference Room',
    'Meeting Room',
    'Laboratory',
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Banner & Stats */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-slate-900 border border-navy-800 text-white p-6 sm:p-8 shadow-elevated">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
              <span>Role-Protected Venue Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Faculty & Admin Venue Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              Review student and department space reservations, re-validate slot overlaps, manage facility opening hours, and configure active campus spaces.
            </p>
            <div className="text-xs text-teal-300 font-medium">
              Active Reviewer Session: <strong className="text-white">{user.name}</strong> ({user.role})
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 bg-white/10 rounded-2xl border border-white/10 shadow-subtle">
              <span className="block text-xl sm:text-2xl font-black text-amber-400">
                {pendingBookings.length}
              </span>
              <span className="text-[11px] font-semibold text-slate-300">Pending</span>
            </div>
            <div className="p-3 bg-white/10 rounded-2xl border border-white/10 shadow-subtle">
              <span className="block text-xl sm:text-2xl font-black text-emerald-400">
                {approvedBookings.length}
              </span>
              <span className="text-[11px] font-semibold text-slate-300">Confirmed</span>
            </div>
            <div className="p-3 bg-white/10 rounded-2xl border border-white/10 shadow-subtle">
              <span className="block text-xl sm:text-2xl font-black text-teal-400">
                {venues.filter((v) => v.isActive).length}/{venues.length}
              </span>
              <span className="text-[11px] font-semibold text-slate-300">Active Venues</span>
            </div>
          </div>
        </div>
      </div>

      {/* Global Alerts */}
      {actionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs sm:text-sm text-emerald-800 flex items-center gap-2 font-medium animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}
      {actionError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs sm:text-sm text-rose-800 flex items-center gap-2 font-medium animate-in fade-in">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-3">
        <button
          onClick={() => setActiveTab('pending')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'pending'
              ? 'border-teal-600 text-teal-750'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Pending Approvals ({pendingBookings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('confirmed')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'confirmed'
              ? 'border-teal-600 text-teal-750'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          <span>Confirmed Reservations ({approvedBookings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('venues')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'venues'
              ? 'border-teal-600 text-teal-750'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Venue Inventory & Hours ({venues.length})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: PENDING APPROVAL QUEUE */}
      {/* ========================================================================= */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy-900">
              Pending Space Reservation Requests
            </h2>
            <span className="text-xs text-slate-500">
              Re-evaluates time slot conflicts dynamically upon approval
            </span>
          </div>

          {pendingBookings.length === 0 ? (
            <div className="p-12 bg-white rounded-3xl border border-slate-200 text-center space-y-3 shadow-subtle">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-base">All clear! No pending requests</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                All submitted booking requests have been reviewed. New submissions from students and clubs will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingBookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl border border-amber-200 p-5 shadow-subtle hover:shadow-elevated transition-all flex flex-col md:flex-row md:items-center justify-between gap-5"
                >
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-mono font-bold border border-amber-200">
                        {b.venueRoom}
                      </span>
                      <h3 className="font-bold text-navy-900 text-base">
                        {b.venueName}
                      </h3>
                      <span className="text-xs text-slate-400">({b.venueBuilding})</span>
                    </div>

                    <p className="text-sm font-semibold text-slate-800">
                      "{b.purpose}"
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                      <div className="flex items-center gap-1 font-bold text-navy-900">
                        <Calendar className="w-3.5 h-3.5 text-teal-600" />
                        <span>{b.bookingDate}</span>
                      </div>
                      <div className="flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-teal-600" />
                        <span>{b.startTime} - {b.endTime}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span>{b.attendeeCount} Attendees</span>
                      </div>
                    </div>

                    {/* Booker Details */}
                    <div className="pt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 border-t border-slate-100">
                      <div className="flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                        <span>Requested by: <strong className="text-slate-800">{b.bookerName}</strong> ({b.bookerRole})</span>
                      </div>
                      <span>•</span>
                      <span>{b.bookerEmail}</span>
                      {b.notes && (
                        <>
                          <span>•</span>
                          <span className="italic text-slate-600">"{b.notes}"</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions: Approve / Reject */}
                  <div className="flex items-center gap-2.5 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                    <button
                      onClick={() => handleOpenReject(b)}
                      className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 border border-rose-200"
                    >
                      <X className="w-4 h-4" />
                      <span>Reject</span>
                    </button>

                    <button
                      onClick={() => handleApprove(b)}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-emerald-900/20"
                    >
                      <Check className="w-4 h-4" />
                      <span>Approve Request</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: CONFIRMED RESERVATIONS */}
      {/* ========================================================================= */}
      {activeTab === 'confirmed' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-navy-900">Confirmed Venue Reservations</h2>
              <p className="text-xs text-slate-500">
                Active bookings that block availability for scheduled time intervals.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search confirmed..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          {approvedBookings.length === 0 ? (
            <div className="p-12 bg-white rounded-3xl border border-slate-200 text-center text-xs text-slate-500 shadow-subtle">
              No confirmed bookings currently in the system.
            </div>
          ) : (
            <div className="space-y-3">
              {approvedBookings
                .filter(
                  (b) =>
                    !searchTerm.trim() ||
                    b.purpose.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    b.venueName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    b.bookerName.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((b) => (
                  <div
                    key={b.id}
                    className="p-4 bg-white rounded-2xl border border-emerald-200 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-mono font-bold">
                          {b.venueRoom}
                        </span>
                        <h4 className="font-bold text-navy-900 text-sm">{b.venueName}</h4>
                        <span className="text-xs text-slate-400">({b.venueBuilding})</span>
                      </div>

                      <p className="text-xs font-semibold text-slate-700">
                        {b.purpose}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="font-bold text-emerald-800">{b.bookingDate}</span>
                        <span>•</span>
                        <span>{b.startTime} - {b.endTime}</span>
                        <span>•</span>
                        <span>{b.attendeeCount} Attendees</span>
                        <span>•</span>
                        <span>Organizer: {b.bookerName}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
                        Confirmed
                      </span>

                      <button
                        onClick={() => handleCancelConfirmed(b.id)}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-semibold transition-colors border border-rose-200"
                      >
                        Cancel Reservation
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: VENUE INVENTORY MANAGEMENT */}
      {/* ========================================================================= */}
      {activeTab === 'venues' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-navy-900">Campus Venue Inventory</h2>
              <p className="text-xs text-slate-500">
                Configure room specifications, seating capacity, facilities, and operating windows.
              </p>
            </div>

            <button
              onClick={handleOpenCreateVenue}
              className="px-4 py-2 bg-navy-950 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-subtle transition-colors"
            >
              <Plus className="w-4 h-4 text-teal-300" />
              <span>Add New Venue</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {venues.map((venue) => (
              <div
                key={venue.id}
                className={`bg-white rounded-3xl border p-5 shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between gap-4 ${
                  venue.isActive ? 'border-slate-200/80' : 'border-rose-200 bg-rose-50/20'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-xs font-bold">
                          {venue.roomNumber}
                        </span>
                        <span className="text-xs text-teal-700 font-bold">{venue.venueType}</span>
                      </div>
                      <h4 className="font-bold text-navy-900 text-base mt-1">{venue.name}</h4>
                      <p className="text-xs text-slate-500">{venue.building}</p>
                    </div>

                    <button
                      onClick={() => handleToggleActive(venue)}
                      title={venue.isActive ? 'Deactivate Venue' : 'Activate Venue'}
                      className={`p-1.5 rounded-xl transition-colors ${
                        venue.isActive
                          ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                          : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                      }`}
                    >
                      <Power className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-xl text-xs text-slate-600 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Max Capacity:</span>
                      <strong className="text-navy-900">{venue.capacity} persons</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Permitted Hours:</span>
                      <span className="font-semibold text-slate-700">
                        {venue.permittedStartTime || '08:00'} - {venue.permittedEndTime || '20:00'}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2">
                    {venue.description}
                  </p>

                  <div className="flex flex-wrap gap-1">
                    {venue.facilities.map((fac) => (
                      <span
                        key={fac}
                        className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px]"
                      >
                        {fac}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      venue.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {venue.isActive ? 'Active' : 'Deactivated'}
                  </span>

                  <button
                    onClick={() => handleOpenEditVenue(venue)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Venue</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: REJECT BOOKING REQUEST */}
      {/* ========================================================================= */}
      {rejectingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-elevated w-full max-w-md overflow-hidden">
            <div className="p-5 bg-rose-600 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">Reject Booking Request</h3>
              <button
                onClick={() => setRejectingBooking(null)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReject} className="p-6 space-y-4">
              <div className="text-xs text-slate-600 space-y-1">
                <p>
                  Rejecting booking for: <strong className="text-slate-900">{rejectingBooking.venueName}</strong>
                </p>
                <p>
                  Requested by: <strong>{rejectingBooking.bookerName}</strong> on {rejectingBooking.bookingDate} ({rejectingBooking.startTime} - {rejectingBooking.endTime})
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reason for Rejection <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Venue is reserved for Dean Academic Assembly, exceeds room capacity, or missing faculty endorsement."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectingBooking(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-rose-900/20"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Confirm Rejection</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD / EDIT VENUE */}
      {/* ========================================================================= */}
      {isVenueModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-elevated w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-5 bg-gradient-to-r from-navy-950 to-slate-900 text-white flex items-center justify-between border-b border-navy-800">
              <h3 className="font-extrabold text-base">
                {editingVenue ? 'Edit Venue Specifications' : 'Add New Campus Venue'}
              </h3>
              <button
                onClick={() => setIsVenueModalOpen(false)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveVenue} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-bold text-navy-900 mb-1">
                  Venue Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alan Turing Computing & AI Laboratory"
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Venue Type <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={venueType}
                    onChange={(e) => setVenueType(e.target.value as VenueType)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  >
                    {venueTypeOptions.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Room Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. AUD-101 or LAB-302"
                    value={venueRoom}
                    onChange={(e) => setVenueRoom(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Building Location <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Main Academic Block"
                    value={venueBuilding}
                    onChange={(e) => setVenueBuilding(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Seating Capacity <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    required
                    value={venueCapacity}
                    onChange={(e) => setVenueCapacity(Number(e.target.value))}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Permitted Hours */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Permitted Start Time
                  </label>
                  <input
                    type="time"
                    value={venueStartTime}
                    onChange={(e) => setVenueStartTime(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Permitted End Time
                  </label>
                  <input
                    type="time"
                    value={venueEndTime}
                    onChange={(e) => setVenueEndTime(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Facilities */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Facilities (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Projector, Whiteboard, Sound System, Air Conditioned"
                  value={venueFacilities}
                  onChange={(e) => setVenueFacilities(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Venue Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Brief description of acoustics, seating layout, and accessibility features."
                  value={venueDescription}
                  onChange={(e) => setVenueDescription(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isActiveCheck"
                  checked={venueIsActive}
                  onChange={(e) => setVenueIsActive(e.target.checked)}
                  className="w-4 h-4 accent-teal-600 rounded"
                />
                <label htmlFor="isActiveCheck" className="text-xs font-bold text-slate-700 cursor-pointer">
                  Venue is Active and open for student booking requests
                </label>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsVenueModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-subtle"
                >
                  {editingVenue ? 'Save Changes' : 'Create Venue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
