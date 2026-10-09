/**
 * Automated Verification Test Suite for Smart Campus Venue Booking Module
 * Tests all 15 Acceptance Scenarios defined in requirements:
 * 
 * 1. A student can browse active venues.
 * 2. A student can filter venues and check a date and time.
 * 3. A student can submit a valid booking request.
 * 4. Invalid dates and time ranges are rejected.
 * 5. A request exceeding venue capacity is rejected.
 * 6. A pending request does not appear as a confirmed reservation.
 * 7. An authorized reviewer can approve or reject a request.
 * 8. An unauthorized student cannot approve bookings.
 * 9. Overlapping confirmed reservations for the same venue are prevented.
 * 10. Concurrent booking requests cannot create conflicting confirmations.
 * 11. A booking is revalidated when approval is attempted.
 * 12. Students can view their own booking history.
 * 13. Eligible bookings can be cancelled.
 * 14. Inactive venues cannot receive new bookings.
 * 15. Existing CampusHub features continue to work.
 */

const BASE_URL = 'http://127.0.0.1:5173';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`  [PASS] ${message}`);
    passedTests++;
  } else {
    console.error(`  [FAIL] ${message}`);
    failedTests++;
  }
}

async function runTests() {
  console.log('================================================================');
  console.log('   CAMPUSHUB: SMART CAMPUS VENUE BOOKING ACCEPTANCE SUITE       ');
  console.log('================================================================\n');

  try {
    // Reset test database to initial clean seed state
    await fetch(`${BASE_URL}/api/venues/reset`, { method: 'POST' }).catch(() => {});

    // -------------------------------------------------------------
    // Scenario 1: A student can browse active venues
    // -------------------------------------------------------------
    console.log('--- Scenario 1: A student can browse active venues ---');
    const res1 = await fetch(`${BASE_URL}/api/venues`);
    const data1 = await res1.json();
    assert(res1.ok && data1.success, 'GET /api/venues returns HTTP 200 and success: true');
    assert(Array.isArray(data1.venues) && data1.venues.length >= 6, `Returned ${data1.venues.length} active venues`);
    assert(data1.venues.every(v => v.isActive === true), 'All venues returned by default have isActive: true');
    const auditorium = data1.venues.find(v => v.id === 'ven-001');
    assert(
      auditorium && auditorium.roomNumber === 'AUD-101' && auditorium.capacity === 350,
      'Aryabhata Central Auditorium correctly listed with AUD-101 and 350 capacity'
    );

    // -------------------------------------------------------------
    // Scenario 2: A student can filter venues and check date and time
    // -------------------------------------------------------------
    console.log('\n--- Scenario 2: Filter venues and check date and time ---');
    // Filter by type
    const resType = await fetch(`${BASE_URL}/api/venues?type=Laboratory`);
    const dataType = await resType.json();
    assert(dataType.venues.every(v => v.venueType === 'Laboratory'), 'Filter by venueType: Laboratory correctly isolates laboratories');

    // Filter by minCapacity
    const resCap = await fetch(`${BASE_URL}/api/venues?minCapacity=100`);
    const dataCap = await resCap.json();
    assert(dataCap.venues.every(v => v.capacity >= 100), 'Filter by minCapacity >= 100 returns only high-capacity halls');

    // Check availability for a free slot
    const resFree = await fetch(
      `${BASE_URL}/api/venues/check-availability?venueId=ven-001&date=2026-10-20&startTime=14:00&endTime=16:00`
    );
    const dataFree = await resFree.json();
    assert(dataFree.available === true, 'Aryabhata Auditorium is free on 2026-10-20 (14:00 - 16:00)');

    // Check availability for a confirmed conflicting slot (bk-001 is on 2026-10-12 from 10:00 to 13:00)
    const resConflict = await fetch(
      `${BASE_URL}/api/venues/check-availability?venueId=ven-001&date=2026-10-12&startTime=11:00&endTime=12:30`
    );
    const dataConflict = await resConflict.json();
    assert(
      dataConflict.available === false && dataConflict.conflictingBookings.length > 0,
      'Aryabhata Auditorium correctly flags slot conflict on 2026-10-12 (11:00 - 12:30)'
    );

    // -------------------------------------------------------------
    // Scenario 3: A student can submit a valid booking request
    // -------------------------------------------------------------
    console.log('\n--- Scenario 3: Submit valid booking request ---');
    const validBookingPayload = {
      venueId: 'ven-002', // Turing Lab (cap 65)
      bookingDate: '2026-10-18',
      startTime: '10:00',
      endTime: '12:00',
      attendeeCount: 30,
      purpose: 'Open Source Flutter Hack Session by Mobile Dev Club',
      notes: 'Need 30 LAN cables and projector audio connected',
      bookedBy: 'usr_001',
      bookerName: 'Aarav Sharma',
      bookerEmail: 'aarav.sharma@campus.edu',
      bookerRole: 'student'
    };
    const resSubmit = await fetch(`${BASE_URL}/api/venues/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validBookingPayload)
    });
    const dataSubmit = await resSubmit.json();
    assert(resSubmit.status === 201 && dataSubmit.success, 'Valid booking submitted with HTTP 201 Created');
    assert(dataSubmit.booking.status === 'pending', 'Submitted booking request is queued in pending state');
    const createdBookingId = dataSubmit.booking.id;

    // -------------------------------------------------------------
    // Scenario 4: Invalid dates and time ranges are rejected
    // -------------------------------------------------------------
    console.log('\n--- Scenario 4: Invalid dates and time ranges are rejected ---');
    // Past date (before 2026-10-09)
    const pastDateRes = await fetch(`${BASE_URL}/api/venues/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validBookingPayload,
        bookingDate: '2026-09-01' // past date
      })
    });
    const pastDateData = await pastDateRes.json();
    assert(pastDateRes.status === 400 && !pastDateData.success, 'Past booking date (2026-09-01) rejected with HTTP 400');

    // Inverted time range (startTime >= endTime)
    const invertedTimeRes = await fetch(`${BASE_URL}/api/venues/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validBookingPayload,
        bookingDate: '2026-10-18',
        startTime: '15:00',
        endTime: '14:00' // end precedes start
      })
    });
    const invertedTimeData = await invertedTimeRes.json();
    assert(invertedTimeRes.status === 400 && !invertedTimeData.success, 'Inverted time range (15:00 >= 14:00) rejected with HTTP 400');

    // -------------------------------------------------------------
    // Scenario 5: A request exceeding venue capacity is rejected
    // -------------------------------------------------------------
    console.log('\n--- Scenario 5: Request exceeding venue capacity is rejected ---');
    const overCapacityRes = await fetch(`${BASE_URL}/api/venues/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validBookingPayload,
        venueId: 'ven-005', // Innovation Center Meeting Room B (capacity 20)
        attendeeCount: 75 // exceeds 20
      })
    });
    const overCapacityData = await overCapacityRes.json();
    assert(
      overCapacityRes.status === 400 && !overCapacityData.success,
      'Attendee count (75) exceeding room capacity (20) rejected with HTTP 400'
    );

    // -------------------------------------------------------------
    // Scenario 6: A pending request does not appear as a confirmed reservation
    // -------------------------------------------------------------
    console.log('\n--- Scenario 6: Pending request does not block confirmed availability ---');
    // Check availability for the exact slot of our pending booking (2026-10-18, 10:00 - 12:00)
    // Because it is pending and NOT approved, the slot remains open for others until confirmed!
    const resCheckPendingSlot = await fetch(
      `${BASE_URL}/api/venues/check-availability?venueId=ven-002&date=2026-10-18&startTime=10:00&endTime=12:00`
    );
    const dataCheckPendingSlot = await resCheckPendingSlot.json();
    assert(
      dataCheckPendingSlot.available === true,
      'Unconfirmed/pending request does not block availability until officially approved'
    );

    // -------------------------------------------------------------
    // Scenario 7: An authorized reviewer can approve or reject a request
    // -------------------------------------------------------------
    console.log('\n--- Scenario 7: Authorized reviewer can approve or reject request ---');
    // Approve our created booking with faculty credentials
    const approveRes = await fetch(`${BASE_URL}/api/venues/bookings/${createdBookingId}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reviewerId: 'usr_faculty_01',
        reviewerName: 'Dr. Ramesh Kumar',
        reviewerRole: 'faculty'
      })
    });
    const approveData = await approveRes.json();
    assert(approveRes.ok && approveData.success, 'Authorized faculty successfully approved booking request');
    assert(approveData.booking.status === 'approved', 'Booking status updated to approved');

    // Create another request to test rejection with reason
    const submitRejectable = await fetch(`${BASE_URL}/api/venues/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validBookingPayload,
        bookingDate: '2026-10-21',
        purpose: 'Non-academic Gaming Tournament Request'
      })
    });
    const dataRejectable = await submitRejectable.json();
    const rejectableId = dataRejectable.booking.id;

    const rejectRes = await fetch(`${BASE_URL}/api/venues/bookings/${rejectableId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reason: 'Gaming events require endorsement from the Dean of Student Welfare.',
        reviewerId: 'usr_admin_01',
        reviewerName: 'Prof. Academic Admin',
        reviewerRole: 'admin'
      })
    });
    const rejectData = await rejectRes.json();
    assert(rejectRes.ok && rejectData.success, 'Authorized administrator successfully rejected booking request');
    assert(
      rejectData.booking.status === 'rejected' && rejectData.booking.rejectionReason.length > 0,
      'Rejection reason recorded and status set to rejected'
    );

    // -------------------------------------------------------------
    // Scenario 8: An unauthorized student cannot approve bookings
    // -------------------------------------------------------------
    console.log('\n--- Scenario 8: Unauthorized student cannot approve bookings ---');
    // Create a pending request
    const submitForUnauthorized = await fetch(`${BASE_URL}/api/venues/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validBookingPayload,
        bookingDate: '2026-10-22',
        purpose: 'Robotics Team Calibration'
      })
    });
    const unauthorizedBookingId = (await submitForUnauthorized.json()).booking.id;

    // Try approving as student
    const studentApproveRes = await fetch(`${BASE_URL}/api/venues/bookings/${unauthorizedBookingId}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reviewerId: 'usr_001',
        reviewerName: 'Aarav Sharma',
        reviewerRole: 'student' // Student attempting unauthorized approval!
      })
    });
    const studentApproveData = await studentApproveRes.json();
    assert(
      studentApproveRes.status === 403 && !studentApproveData.success,
      'Student approval attempt strictly rejected with HTTP 403 Forbidden'
    );

    // -------------------------------------------------------------
    // Scenario 9: Overlapping confirmed reservations are prevented
    // -------------------------------------------------------------
    console.log('\n--- Scenario 9: Overlapping confirmed reservations are prevented ---');
    // Now Turing Lab on 2026-10-18 (10:00 - 12:00) is CONFIRMED (from Scenario 7)
    // Attempting to submit a booking overlapping this window (11:00 - 13:00) must be rejected
    const overlapRes = await fetch(`${BASE_URL}/api/venues/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validBookingPayload,
        bookingDate: '2026-10-18',
        startTime: '11:00',
        endTime: '13:00', // overlaps 10:00 - 12:00
        purpose: 'Conflicting AI Workshop Session'
      })
    });
    const overlapData = await overlapRes.json();
    assert(
      overlapRes.status === 400 && !overlapData.success,
      'Booking request overlapping confirmed reservation (11:00-13:00 vs 10:00-12:00) rejected with HTTP 400'
    );

    // -------------------------------------------------------------
    // Scenario 10: Concurrent booking requests cannot create conflicting confirmations
    // -------------------------------------------------------------
    console.log('\n--- Scenario 10: Concurrent booking requests conflict prevention ---');
    // Submit 2 overlapping requests in parallel to test concurrency lock
    const concurrent1 = fetch(`${BASE_URL}/api/venues/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validBookingPayload,
        bookingDate: '2026-10-25',
        startTime: '09:00',
        endTime: '11:00',
        purpose: 'Concurrent Candidate Booking 1'
      })
    });
    const concurrent2 = fetch(`${BASE_URL}/api/venues/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validBookingPayload,
        bookingDate: '2026-10-25',
        startTime: '10:00',
        endTime: '12:00',
        purpose: 'Concurrent Candidate Booking 2'
      })
    });

    const [cRes1, cRes2] = await Promise.all([concurrent1, concurrent2]);
    const cData1 = await cRes1.json();
    const cData2 = await cRes2.json();
    assert(
      (cRes1.status === 201 && cData1.success) && (cRes2.status === 201 && cData2.success),
      'Both pending requests accepted for review safely'
    );

    // Now approve Candidate 1
    const approveC1 = await fetch(`${BASE_URL}/api/venues/bookings/${cData1.booking.id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewerRole: 'admin' })
    });
    assert((await approveC1.json()).success, 'Candidate 1 approved');

    // Attempt to approve Candidate 2 which overlaps with Candidate 1!
    // Scenario 11 test: Approval re-check detects the newly confirmed conflict and rejects approval!
    console.log('\n--- Scenario 11: A booking is revalidated when approval is attempted ---');
    const approveC2 = await fetch(`${BASE_URL}/api/venues/bookings/${cData2.booking.id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewerRole: 'admin' })
    });
    const approveC2Data = await approveC2.json();
    assert(
      approveC2.status === 409 && !approveC2Data.success,
      'Approval of Candidate 2 revalidated and rejected with HTTP 409 Conflict due to overlapping confirmed slot'
    );

    // -------------------------------------------------------------
    // Scenario 12: Students can view their own booking history
    // -------------------------------------------------------------
    console.log('\n--- Scenario 12: Students can view their own booking history ---');
    const studentHistoryRes = await fetch(`${BASE_URL}/api/venues/bookings?userId=usr_001`);
    const studentHistory = await studentHistoryRes.json();
    assert(studentHistory.success && Array.isArray(studentHistory.bookings), 'GET /api/venues/bookings?userId=usr_001 succeeded');
    assert(studentHistory.bookings.length >= 3, `Student usr_001 has ${studentHistory.bookings.length} bookings in history`);
    const hasPending = studentHistory.bookings.some(b => b.status === 'pending');
    const hasApproved = studentHistory.bookings.some(b => b.status === 'approved');
    const hasRejected = studentHistory.bookings.some(b => b.status === 'rejected');
    assert(hasPending && (hasApproved || hasRejected), 'Student history contains pending and reviewed records');

    // -------------------------------------------------------------
    // Scenario 13: Eligible bookings can be cancelled
    // -------------------------------------------------------------
    console.log('\n--- Scenario 13: Eligible bookings can be cancelled ---');
    const cancelRes = await fetch(`${BASE_URL}/api/venues/bookings/${unauthorizedBookingId}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'usr_001', role: 'student' })
    });
    const cancelData = await cancelRes.json();
    assert(cancelRes.ok && cancelData.success, 'Student successfully cancelled eligible pending booking');
    assert(cancelData.booking.status === 'cancelled', 'Booking status updated to cancelled');

    // -------------------------------------------------------------
    // Scenario 14: Inactive venues cannot receive new bookings
    // -------------------------------------------------------------
    console.log('\n--- Scenario 14: Inactive venues cannot receive new bookings ---');
    // ven-007 is inactive (Old Annex Lecture Hall 4 - Renovations)
    const inactiveBookingRes = await fetch(`${BASE_URL}/api/venues/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validBookingPayload,
        venueId: 'ven-007',
        bookingDate: '2026-10-26'
      })
    });
    const inactiveBookingData = await inactiveBookingRes.json();
    assert(
      inactiveBookingRes.status === 400 && !inactiveBookingData.success,
      'Booking request for inactive venue (ven-007) rejected with HTTP 400'
    );

    // -------------------------------------------------------------
    // Scenario 15: Existing CampusHub features continue to work
    // -------------------------------------------------------------
    console.log('\n--- Scenario 15: Existing CampusHub features continue to work ---');
    // Check AI Assistant endpoint
    const aiRes = await fetch(`${BASE_URL}/api/ai/status`);
    const aiData = await aiRes.json();
    assert(aiRes.ok && aiData.success, 'AI Assistant /api/ai/status endpoint operates without regression');

    // Check main app client index
    const clientRes = await fetch(`${BASE_URL}/`);
    const clientHtml = await clientRes.text();
    assert(clientRes.ok && clientHtml.includes('CampusHub'), 'Vite client renders CampusHub HTML shell');

  } catch (err) {
    console.error('Test execution error:', err);
    failedTests++;
  }

  console.log('\n================================================================');
  console.log(`TEST SUMMARY: ${passedTests}/${totalTests} PASSED, ${failedTests} FAILED`);
  console.log('================================================================');
  
  if (failedTests > 0) {
    process.exit(1);
  }
}

runTests();
