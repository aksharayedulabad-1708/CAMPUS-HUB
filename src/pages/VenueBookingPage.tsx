import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  Search, 
  Calendar, 
  Clock, 
  Users, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  X, 
  Plus, 
  Sparkles, 
  MapPin, 
  RotateCcw,
  CalendarCheck,
  Send,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useVenues } from '../context/VenueContext';
import type { Venue, VenueType, BookingRequestInput } from '../types';

export const VenueBookingPage: React.FC = () => {
  const { user } = useAuth();
  const { 
    venues, 
    bookings, 
    userBookings,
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
    cancelBooking,
    availableBuildings,
    availableFacilities,
  } = useVenues();

  // Active Tab: 'directory' or 'my-bookings'
  const [activeTab, setActiveTab] = useState<'directory' | 'my-bookings'>('directory');

  // Modals state
  const [bookingVenue, setBookingVenue] = useState<Venue | null>(null);
  const [detailsVenue, setDetailsVenue] = useState<Venue | null>(null);

  // Booking Form State
  const [formDate, setFormDate] = useState<string>(filterDate || '2026-10-14');
  const [formStartTime, setFormStartTime] = useState<string>(filterStartTime || '09:00');
  const [formEndTime, setFormEndTime] = useState<string>(filterEndTime || '11:00');
  const [formAttendees, setFormAttendees] = useState<number>(20);
  const [formPurpose, setFormPurpose] = useState<string>('');
  const [formNotes, setFormNotes] = useState<string>('');
  const [formSubmitting, setFormSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Open booking modal
  const handleOpenBooking = (venue: Venue) => {
    setBookingVenue(venue);
    setFormDate(filterDate);
    setFormStartTime(filterStartTime);
    setFormEndTime(filterEndTime);
    setFormAttendees(Math.min(25, venue.capacity));
    setFormPurpose('');
    setFormNotes('');
    setFormError(null);
    setFormSuccess(null);
  };

  // Submit booking handler
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingVenue) return;

    setFormSubmitting(true);
    setFormError(null);
    setFormSuccess(null);

    const input: BookingRequestInput = {
      venueId: bookingVenue.id,
      bookingDate: formDate,
      startTime: formStartTime,
      endTime: formEndTime,
      attendeeCount: Number(formAttendees),
      purpose: formPurpose,
      notes: formNotes,
    };

    const res = await submitBooking(input);
    setFormSubmitting(false);

    if (res.success) {
      setFormSuccess(
        `Booking request submitted successfully! Your request for ${bookingVenue.name} on ${formDate} (${formStartTime} - ${formEndTime}) is awaiting reviewer approval.`
      );
      setTimeout(() => {
        setBookingVenue(null);
        setFormSuccess(null);
        setActiveTab('my-bookings');
      }, 1600);
    } else {
      setFormError(res.error || 'Failed to submit booking request. Please check input parameters.');
    }
  };

  // Handle cancellation
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking reservation?')) {
      return;
    }
    setCancellingId(bookingId);
    const res = await cancelBooking(bookingId);
    setCancellingId(null);
    if (!res.success) {
      alert(res.error || 'Failed to cancel booking.');
    }
  };

  // Live availability check for form inputs
  const liveFormAvailability = useMemo(() => {
    if (!bookingVenue || !formDate || !formStartTime || !formEndTime) {
      return null;
    }
    return checkAvailability(bookingVenue.id, formDate, formStartTime, formEndTime);
  }, [bookingVenue, formDate, formStartTime, formEndTime, checkAvailability]);

  // Venue Types for filter pills
  const venueTypes: (VenueType | 'All')[] = [
    'All',
    'Classroom',
    'Seminar Hall',
    'Conference Room',
    'Meeting Room',
    'Laboratory',
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-navy-950 via-navy-900 to-slate-900 border border-navy-800/80 text-white p-6 sm:p-10 shadow-card">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 -mb-12 w-64 h-64 bg-teal-600/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Smart Campus Venue Booking</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Discover & Reserve Campus Spaces
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Real-time availability for lecture halls, high-tech labs, executive conference rooms, and collaborative spaces. Submit requests with instant mathematical interval overlap conflict prevention.
          </p>

          {/* Quick Tab Switcher */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => setActiveTab('directory')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === 'directory'
                  ? 'bg-teal-600 text-white shadow-subtle ring-1 ring-teal-400/40'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Venue Directory & Availability ({venues.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('my-bookings')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === 'my-bookings'
                  ? 'bg-teal-600 text-white shadow-subtle ring-1 ring-teal-400/40'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              <CalendarCheck className="w-4 h-4" />
              <span>My Booking Requests</span>
              {userBookings.length > 0 && (
                <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-bold">
                  {userBookings.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: VENUE DIRECTORY & SEARCH */}
      {/* ========================================================================= */}
      {activeTab === 'directory' && (
        <div className="space-y-6">
          
          {/* Filter & Search Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card space-y-5">
            
            {/* Top row: Search input + Date & Time Interval Check */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              
              {/* Search text */}
              <div className="md:col-span-4 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by venue name, room, building..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 font-medium"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Date Selector */}
              <div className="md:col-span-3 relative">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Booking Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    min="2026-10-09"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                    className="w-full pl-9 pr-2.5 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                  />
                </div>
              </div>

              {/* Start Time */}
              <div className="md:col-span-2 relative">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Start Time
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="time"
                    value={filterStartTime}
                    onChange={(e) => setFilterStartTime(e.target.value)}
                    className="w-full pl-9 pr-2 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                  />
                </div>
              </div>

              {/* End Time */}
              <div className="md:col-span-2 relative">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  End Time
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="time"
                    value={filterEndTime}
                    onChange={(e) => setFilterEndTime(e.target.value)}
                    className="w-full pl-9 pr-2 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                  />
                </div>
              </div>

              {/* Reset filter button */}
              <div className="md:col-span-1 flex items-end">
                <button
                  onClick={clearFilters}
                  title="Reset all filters"
                  className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>

            {/* Filter Pills: Venue Type */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Filter by Venue Type:</span>
                <span className="text-[11px] text-slate-400">
                  Showing {filteredVenues.length} of {venues.length} venues
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {venueTypes.map((t) => (
                  <button
                    key={t}
                    onClick={() => setSelectedType(t)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      selectedType === t
                        ? 'bg-navy-950 text-white shadow-subtle ring-1 ring-teal-500'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Additional Secondary Filters: Building, Min Capacity & Facilities */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              
              {/* Building selector */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Building Location:
                </label>
                <select
                  value={selectedBuilding}
                  onChange={(e) => setSelectedBuilding(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="All">All Campus Buildings</option>
                  {availableBuildings.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* Capacity selector */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Min Capacity ({minCapacity || 'Any'}):
                </label>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-400" />
                  <input
                    type="range"
                    min="0"
                    max="350"
                    step="10"
                    value={minCapacity}
                    onChange={(e) => setMinCapacity(Number(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-slate-700 w-10 text-right">
                    {minCapacity > 0 ? `${minCapacity}+` : 'All'}
                  </span>
                </div>
              </div>

              {/* Facilities pills toggle preview */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Required Facilities:
                </label>
                <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
                  {availableFacilities.slice(0, 6).map((fac) => {
                    const isChecked = selectedFacilities.includes(fac);
                    return (
                      <button
                        key={fac}
                        onClick={() => toggleFacility(fac)}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold transition-colors ${
                          isChecked
                            ? 'bg-teal-600 text-white'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                        }`}
                      >
                        {fac}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Interval conflict prompt if times are invalid */}
            {filterStartTime >= filterEndTime && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>Selected interval is invalid: Start time must precede end time to verify availability.</span>
              </div>
            )}
          </div>

          {/* Venues Grid */}
          {filteredVenues.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-subtle">
              <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
                <Building2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800">No matching campus venues found</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  We could not find any venue meeting your selected criteria. Try resetting filters or choosing a different building/capacity requirement.
                </p>
              </div>
              <button
                onClick={clearFilters}
                className="px-4 py-2 bg-navy-900 text-white rounded-xl text-xs font-bold hover:bg-navy-950 transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVenues.map((venue) => {
                // Compute real-time interval availability
                const availability = checkAvailability(
                  venue.id,
                  filterDate,
                  filterStartTime,
                  filterEndTime
                );

                const isSlotValid = filterStartTime < filterEndTime;

                return (
                  <div
                    key={venue.id}
                    className={`bg-white rounded-3xl border transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-card hover:shadow-card-hover ${
                      !venue.isActive
                        ? 'border-slate-200 opacity-80'
                        : isSlotValid && availability.available
                        ? 'border-emerald-200 hover:border-emerald-300'
                        : isSlotValid && !availability.available
                        ? 'border-rose-200 hover:border-rose-300'
                        : 'border-slate-200/80 hover:border-teal-500/50'
                    }`}
                  >
                    {/* Venue Card Header & Image */}
                    <div className="relative h-44 bg-slate-100 overflow-hidden group">
                      <img
                        src={venue.imageUrl || 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&q=80&w=600'}
                        alt={venue.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/30 to-transparent" />

                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-navy-950/80 backdrop-blur-md text-white text-[11px] font-bold border border-white/10">
                          {venue.roomNumber}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-teal-600/90 backdrop-blur-md text-white text-[10px] font-bold">
                          {venue.venueType}
                        </span>
                      </div>

                      {/* Status / Active Badge */}
                      <div className="absolute top-3 right-3">
                        {!venue.isActive ? (
                          <span className="px-2.5 py-1 rounded-full bg-rose-600/90 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Inactive</span>
                          </span>
                        ) : isSlotValid ? (
                          availability.available ? (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-600/90 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1 shadow-sm">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Available for Slot</span>
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-rose-600/90 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1 shadow-sm">
                              <XCircle className="w-3 h-3" />
                              <span>Slot Booked</span>
                            </span>
                          )
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-slate-700/80 backdrop-blur-md text-white text-[10px] font-bold">
                            Active
                          </span>
                        )}
                      </div>

                      {/* Bottom Info on image */}
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <h3 className="font-bold text-base line-clamp-1 group-hover:text-teal-200 transition-colors">
                          {venue.name}
                        </h3>
                        <div className="flex items-center gap-1.5 text-xs text-slate-300">
                          <MapPin className="w-3.5 h-3.5 text-teal-400" />
                          <span className="line-clamp-1">{venue.building}</span>
                        </div>
                      </div>
                    </div>

                    {/* Venue Body Details */}
                    <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-3">
                        {/* Capacity & Permitted Hours */}
                        <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <div className="flex items-center gap-1.5 font-semibold">
                            <Users className="w-4 h-4 text-teal-600" />
                            <span>Capacity: <strong className="text-navy-950">{venue.capacity}</strong></span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{venue.permittedStartTime || '08:00'} - {venue.permittedEndTime || '20:00'}</span>
                          </div>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {venue.description}
                        </p>

                        {/* Facilities tags */}
                        <div className="flex flex-wrap gap-1.5">
                          {venue.facilities.slice(0, 4).map((f) => (
                            <span
                              key={f}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium"
                            >
                              {f}
                            </span>
                          ))}
                          {venue.facilities.length > 4 && (
                            <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px] font-semibold">
                              +{venue.facilities.length - 4} more
                            </span>
                          )}
                        </div>

                        {/* Overlap alert details if booked */}
                        {isSlotValid && !availability.available && availability.conflicts.length > 0 && (
                          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200/80 text-[11px] text-rose-700 space-y-0.5">
                            <div className="font-bold flex items-center gap-1 text-rose-800">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>Overlaps with confirmed reservation:</span>
                            </div>
                            <p className="line-clamp-2 text-rose-600 pl-4">
                              {availability.conflicts[0].purpose} ({availability.conflicts[0].startTime} - {availability.conflicts[0].endTime})
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Card Action Buttons */}
                      <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                        <button
                          onClick={() => setDetailsVenue(venue)}
                          className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                        >
                          View Schedule
                        </button>

                        <button
                          disabled={!venue.isActive}
                          onClick={() => handleOpenBooking(venue)}
                          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-subtle ${
                            !venue.isActive
                              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                              : isSlotValid && !availability.available
                              ? 'bg-amber-600 hover:bg-amber-700 text-white'
                              : 'bg-navy-950 hover:bg-teal-700 text-white'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Book Space</span>
                        </button>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: MY BOOKINGS */}
      {/* ========================================================================= */}
      {activeTab === 'my-bookings' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-navy-900">
                My Booking Requests <span className="text-sm font-normal text-slate-500">({user.name})</span>
              </h2>
              <p className="text-xs text-slate-500">
                Track status, review admin feedback, and manage your campus venue reservations.
              </p>
            </div>

            <button
              onClick={() => setActiveTab('directory')}
              className="px-4 py-2 bg-navy-950 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-subtle"
            >
              <Plus className="w-4 h-4" />
              <span>Book New Venue</span>
            </button>
          </div>

          {userBookings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-4 shadow-card">
              <div className="w-14 h-14 bg-teal-50 text-teal-700 rounded-2xl flex items-center justify-center mx-auto border border-teal-100">
                <CalendarCheck className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800">No booking requests submitted yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  You haven't requested any campus rooms or halls yet. Browse available spaces and submit your first request.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('directory')}
                className="px-5 py-2.5 bg-navy-950 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all shadow-subtle"
              >
                Browse Venues
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {userBookings.map((b) => {
                const isPending = b.status === 'pending';
                const isApproved = b.status === 'approved';
                const isRejected = b.status === 'rejected';
                const isCancelled = b.status === 'cancelled';

                return (
                  <div
                    key={b.id}
                    className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-subtle hover:shadow-elevated transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    {/* Left: Venue & Timing Info */}
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-navy-900 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200">
                          {b.venueRoom}
                        </span>
                        <h4 className="font-bold text-navy-900 text-sm sm:text-base">
                          {b.venueName}
                        </h4>
                        <span className="text-xs text-slate-400">({b.venueBuilding})</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                        <div className="flex items-center gap-1 font-semibold text-slate-800">
                          <Calendar className="w-3.5 h-3.5 text-violet-600" />
                          <span>{b.bookingDate}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-violet-600" />
                          <span>{b.startTime} - {b.endTime}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          <span>{b.attendeeCount} Attendees</span>
                        </div>
                      </div>

                      {/* Purpose */}
                      <p className="text-xs text-slate-700 font-medium">
                        <strong className="text-slate-500 font-normal">Purpose: </strong>
                        {b.purpose}
                      </p>

                      {/* Rejection Reason notice if rejected */}
                      {isRejected && b.rejectionReason && (
                        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 space-y-1">
                          <div className="font-bold flex items-center gap-1 text-rose-900">
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />
                            <span>Reviewer Feedback & Reason for Rejection:</span>
                          </div>
                          <p className="text-rose-700 leading-relaxed pl-4">
                            "{b.rejectionReason}"
                          </p>
                        </div>
                      )}

                      {/* Notes if provided */}
                      {b.notes && (
                        <p className="text-[11px] text-slate-500 italic">
                          Notes: {b.notes}
                        </p>
                      )}
                    </div>

                    {/* Right: Status badge & Actions */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <div>
                        {isApproved && (
                          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1 border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Confirmed Reservation</span>
                          </span>
                        )}
                        {isPending && (
                          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold flex items-center gap-1 border border-amber-200">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span>Pending Review</span>
                          </span>
                        )}
                        {isRejected && (
                          <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold flex items-center gap-1 border border-rose-200">
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />
                            <span>Rejected Request</span>
                          </span>
                        )}
                        {isCancelled && (
                          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center gap-1 border border-slate-200">
                            <span>Cancelled</span>
                          </span>
                        )}
                      </div>

                      {/* Cancellation button for eligible requests */}
                      {(isPending || isApproved) && (
                        <button
                          disabled={cancellingId === b.id}
                          onClick={() => handleCancelBooking(b.id)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-slate-600 hover:text-rose-700 text-xs font-semibold transition-colors"
                        >
                          {cancellingId === b.id ? 'Cancelling...' : 'Cancel Booking'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: SUBMIT BOOKING REQUEST */}
      {/* ========================================================================= */}
      {bookingVenue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-elevated w-full max-w-xl overflow-hidden flex flex-col max-h-[92vh]">
            
            {/* Modal Header */}
            <div className="p-5 bg-gradient-to-r from-navy-900 to-navy-800 text-white flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-violet-600 text-[10px] font-bold">
                    {bookingVenue.roomNumber}
                  </span>
                  <span className="text-xs text-violet-300">{bookingVenue.venueType}</span>
                </div>
                <h3 className="font-bold text-base sm:text-lg">{bookingVenue.name}</h3>
              </div>
              <button
                onClick={() => setBookingVenue(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleBookingSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
              
              {/* Venue Summary strip */}
              <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-violet-600" />
                  <span>{bookingVenue.building}</span>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-navy-900">
                  <Users className="w-4 h-4 text-violet-600" />
                  <span>Max Capacity: {bookingVenue.capacity}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>{bookingVenue.permittedStartTime} - {bookingVenue.permittedEndTime}</span>
                </div>
              </div>

              {/* Date Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Booking Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  min="2026-10-09"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                />
              </div>

              {/* Start & End Times */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Start Time <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={formStartTime}
                    onChange={(e) => setFormStartTime(e.target.value)}
                    className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    End Time <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={formEndTime}
                    onChange={(e) => setFormEndTime(e.target.value)}
                    className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                  />
                </div>
              </div>

              {/* Attendee Count */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Expected Number of Attendees <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[11px] text-slate-500">
                    Max: {bookingVenue.capacity}
                  </span>
                </div>
                <input
                  type="number"
                  min="1"
                  max={bookingVenue.capacity}
                  required
                  value={formAttendees}
                  onChange={(e) => setFormAttendees(Number(e.target.value))}
                  className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                />
                {formAttendees > bookingVenue.capacity && (
                  <p className="text-rose-600 text-xs mt-1 font-semibold">
                    Attendee count cannot exceed venue capacity of {bookingVenue.capacity}.
                  </p>
                )}
              </div>

              {/* Purpose */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Booking Purpose <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. AI Study Group Workshop, ACM Competitive Coding Sprint, Guest Lecture"
                  value={formPurpose}
                  onChange={(e) => setFormPurpose(e.target.value)}
                  className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                />
              </div>

              {/* Additional Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Additional Equipment / Special Notes (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Need podium microphone, extra whiteboard markers, HDMI adaptor"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full py-2 px-3.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                />
              </div>

              {/* Real-time slot status indicator */}
              {liveFormAvailability && (
                <div
                  className={`p-3 rounded-2xl border text-xs flex items-start gap-2 ${
                    liveFormAvailability.available
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}
                >
                  {liveFormAvailability.available ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-bold">Slot is currently free!</strong>
                        <span>No confirmed reservations overlap with this interval.</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-bold">Interval Overlap Conflict:</strong>
                        <span>{liveFormAvailability.reason}</span>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Success & Error alerts */}
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{formError}</span>
                </div>
              )}
              {formSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{formSuccess}</span>
                </div>
              )}

              {/* Modal Actions */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setBookingVenue(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    formSubmitting ||
                    (liveFormAvailability ? !liveFormAvailability.available : false) ||
                    formAttendees > bookingVenue.capacity ||
                    formStartTime >= formEndTime
                  }
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-subtle disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" />
                  <span>{formSubmitting ? 'Validating...' : 'Submit Booking Request'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: VENUE SCHEDULE & TIMELINE VIEW */}
      {/* ========================================================================= */}
      {detailsVenue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-elevated w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="p-5 bg-navy-900 text-white flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-violet-300">
                  <span>{detailsVenue.roomNumber}</span>
                  <span>•</span>
                  <span>{detailsVenue.venueType}</span>
                </div>
                <h3 className="font-bold text-lg">{detailsVenue.name}</h3>
              </div>
              <button
                onClick={() => setDetailsVenue(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              {/* Venue details strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 rounded-2xl text-xs border border-slate-200/80">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Building</span>
                  <span className="font-semibold text-slate-800">{detailsVenue.building}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Capacity</span>
                  <span className="font-semibold text-slate-800">{detailsVenue.capacity} Persons</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Hours</span>
                  <span className="font-semibold text-slate-800">{detailsVenue.permittedStartTime} - {detailsVenue.permittedEndTime}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Status</span>
                  <span className={`font-bold ${detailsVenue.isActive ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {detailsVenue.isActive ? 'Active' : 'Maintenance'}
                  </span>
                </div>
              </div>

              {/* Facilities */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Installed Facilities & Amenities
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {detailsVenue.facilities.map((fac) => (
                    <span
                      key={fac}
                      className="px-2.5 py-1 rounded-lg bg-violet-50 text-violet-700 text-xs font-semibold border border-violet-100"
                    >
                      {fac}
                    </span>
                  ))}
                </div>
              </div>

              {/* Scheduled Bookings for this venue */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Confirmed Schedule & Active Reservations
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    Only confirmed reservations block slots
                  </span>
                </div>

                {bookings.filter((b) => b.venueId === detailsVenue.id && b.status === 'approved').length === 0 ? (
                  <div className="p-6 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                    No confirmed reservations currently recorded for this venue. All regular operating hours are open for booking requests!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {bookings
                      .filter((b) => b.venueId === detailsVenue.id && b.status === 'approved')
                      .map((b) => (
                        <div
                          key={b.id}
                          className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl flex items-center justify-between text-xs"
                        >
                          <div className="space-y-0.5">
                            <span className="font-bold text-emerald-950 block">{b.purpose}</span>
                            <div className="flex items-center gap-2 text-emerald-800 text-[11px]">
                              <span>{b.bookingDate}</span>
                              <span>•</span>
                              <span>{b.startTime} - {b.endTime}</span>
                              <span>•</span>
                              <span>Booked by: {b.bookerName}</span>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                            Confirmed
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>

            </div>

            <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
              <button
                onClick={() => setDetailsVenue(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold"
              >
                Close
              </button>
              {detailsVenue.isActive && (
                <button
                  onClick={() => {
                    const v = detailsVenue;
                    setDetailsVenue(null);
                    handleOpenBooking(v);
                  }}
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Book This Space</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
