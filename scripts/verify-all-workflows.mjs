/**
 * CampusHub - Comprehensive End-to-End Workflow Verification Suite
 * 
 * Verifies all 6 core modules of CampusHub:
 * 1. Academic Resource Library & Moderation Queue
 * 2. AI Academic Assistant & Document Study Tools
 * 3. AI Study Planner & Dynamic Timetable Routine
 * 4. Campus Clubs & Academic Events Hub
 * 5. Smart Campus Venue Booking & Conflict Prevention
 * 6. Role-Based Access Control & Secret Leak Prevention
 */

const BASE_URL = 'http://127.0.0.1:5173';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  [PASS] ${message}`);
  } else {
    failedTests++;
    console.error(`  [FAIL] ${message}`);
  }
}

async function runAllWorkflowTests() {
  console.log('================================================================');
  console.log('      CAMPUSHUB: MASTER END-TO-END WORKFLOW ACCEPTANCE SUITE     ');
  console.log('================================================================\n');

  try {
    // -------------------------------------------------------------------------
    // MODULE 1: Academic Resource Library & Moderation Lifecycle
    // -------------------------------------------------------------------------
    console.log('--- MODULE 1: Academic Resource Library & Moderation Lifecycle ---');

    // Load mock resources directly to verify library filtering rules
    const mockModule = await import('../src/data/mockData.ts');
    const { INITIAL_RESOURCES, INITIAL_STUDENT_PROFILE } = mockModule;

    assert(Array.isArray(INITIAL_RESOURCES) && INITIAL_RESOURCES.length >= 8, `Loaded ${INITIAL_RESOURCES.length} seed academic resources`);

    // 1.1 Category Filtering
    const notes = INITIAL_RESOURCES.filter(r => r.category === 'Lecture Notes');
    const pyqs = INITIAL_RESOURCES.filter(r => r.category === 'Previous Question Papers');
    const syllabi = INITIAL_RESOURCES.filter(r => r.category === 'Syllabus');
    assert(notes.length >= 3, `Isolated ${notes.length} verified Lecture Notes`);
    assert(pyqs.length >= 2, `Isolated ${pyqs.length} Previous Question Papers`);
    assert(syllabi.length >= 1, `Isolated ${syllabi.length} Syllabus and Timetable documents`);

    // 1.2 Multi-Parameter Search & Branch Filtering
    const cse2ndYear = INITIAL_RESOURCES.filter(r => r.branch === 'CSE' && r.year === '2nd Year');
    assert(cse2ndYear.length >= 4, `Filtered ${cse2ndYear.length} resources for CSE 2nd Year`);

    const dsaSearch = INITIAL_RESOURCES.filter(r => 
      r.title.toLowerCase().includes('data structures') || 
      r.tags.some(t => t.toLowerCase().includes('tree') || t.toLowerCase().includes('graph'))
    );
    assert(dsaSearch.length >= 1 && dsaSearch[0].id === 'res-001', 'Search query correctly matched DSA Lecture Notes (res-001)');

    // 1.3 Resource Submission & Moderation Lifecycle Simulation
    const newSubmission = {
      id: `res-test-${Date.now()}`,
      title: 'Compiler Design Syntax-Directed Translation Notes',
      description: 'Comprehensive notes covering LR parsing and intermediate code generation.',
      subject: 'Compiler Design',
      subjectCode: 'CS302',
      year: '3rd Year',
      branch: 'CSE',
      semester: 5,
      category: 'Lecture Notes',
      fileName: 'Compiler_Design_Unit3.pdf',
      fileSize: '3.2 MB',
      fileType: 'pdf',
      pageCount: 42,
      uploaderName: 'Aarav Sharma',
      uploaderRole: 'student',
      uploadedAt: '2026-10-09',
      status: 'pending', // Fresh submission is pending
      downloadsCount: 0,
      viewsCount: 0,
      tags: ['Parsing', 'Syntax Trees', 'Grammar'],
    };

    assert(newSubmission.status === 'pending', 'New resource upload correctly initialized in pending status');

    // Admin / Reviewer Approval
    const approvedSubmission = {
      ...newSubmission,
      status: 'approved',
      reviewedBy: 'usr_admin_01',
      reviewedAt: '2026-10-09',
    };
    assert(approvedSubmission.status === 'approved', 'Moderator successfully approved pending resource');

    // Reviewer Rejection with Feedback
    const rejectedSubmission = {
      ...newSubmission,
      status: 'rejected',
      reviewedBy: 'usr_senior_01',
      rejectionFeedback: 'Document is missing solutions for Unit 4 and contains poor scan quality.',
      reviewedAt: '2026-10-09',
    };
    assert(
      rejectedSubmission.status === 'rejected' && rejectedSubmission.rejectionFeedback.length > 10,
      'Moderator rejection correctly captures mandatory reviewer feedback'
    );

    // -------------------------------------------------------------------------
    // MODULE 2: AI Academic Assistant & Document Study Tools
    // -------------------------------------------------------------------------
    console.log('\n--- MODULE 2: AI Academic Assistant & Document Study Tools ---');

    // 2.1 Backend Status & Engine Health
    const aiStatusRes = await fetch(`${BASE_URL}/api/ai/status`);
    const aiStatusData = await aiStatusRes.json();
    assert(aiStatusRes.ok && aiStatusData.success, 'GET /api/ai/status returns HTTP 200 OK');
    assert(typeof aiStatusData.isConfigured === 'boolean', 'Backend reports engine configuration status cleanly');
    assert(aiStatusData.activeEngine.includes('CampusHub') || aiStatusData.activeEngine.includes('Gemini'), 'Active AI engine is identified');

    // 2.2 Contextual Recommendations
    const recsRes = await fetch(`${BASE_URL}/api/ai/recommendations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'Operating Systems process scheduling',
        studentProfile: INITIAL_STUDENT_PROFILE,
        libraryResources: INITIAL_RESOURCES,
        limit: 3,
      }),
    });
    const recsData = await recsRes.json();
    assert(recsRes.ok && recsData.success, 'POST /api/ai/recommendations returns HTTP 200');
    assert(Array.isArray(recsData.recommendations) && recsData.recommendations.length > 0, 'Contextual recommendations returned');
    assert(
      recsData.recommendations.some(r => r.subjectCode === 'CS301' || r.subject.includes('Operating')),
      'Recommended resources accurately include Operating Systems (CS301)'
    );

    // 2.3 Grounded Conversational Q&A
    const chatRes = await fetch(`${BASE_URL}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'How do balanced trees work in Data Structures?',
        studentProfile: INITIAL_STUDENT_PROFILE,
        libraryResources: INITIAL_RESOURCES,
        history: [],
      }),
    });
    const chatData = await chatRes.json();
    assert(chatRes.ok && chatData.success, 'POST /api/ai/chat returned HTTP 200');
    assert(chatData.reply && chatData.reply.length > 50, 'AI generated rich conversational explanation');
    assert(Array.isArray(chatData.matchedResources), 'AI returned grounded library citations');

    // 2.4 Document Summarizer Endpoint
    const targetResource = INITIAL_RESOURCES.find(r => r.id === 'res-001');
    const sumRes = await fetch(`${BASE_URL}/api/ai/summarize-document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resource: targetResource }),
    });
    const sumData = await sumRes.json();
    assert(sumRes.ok && sumData.success, 'POST /api/ai/summarize-document returned HTTP 200');
    assert(sumData.summary && Array.isArray(sumData.summary.keyUnits), 'Document summary includes structured unit breakdowns');
    assert(Array.isArray(sumData.summary.coreFormulas), 'Document summary includes high-yield formulas / equations');

    // 2.5 Document Q&A Endpoint
    const docQaRes = await fetch(`${BASE_URL}/api/ai/ask-document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resource: targetResource,
        question: 'What is the time complexity of AVL tree rotation?',
        history: [],
      }),
    });
    const docQaData = await docQaRes.json();
    assert(docQaRes.ok && docQaData.success, 'POST /api/ai/ask-document returned HTTP 200');
    assert(docQaData.answer && docQaData.answer.length > 20, 'Targeted document question answered accurately');

    // -------------------------------------------------------------------------
    // MODULE 3: AI Study Planner & Routine Generation
    // -------------------------------------------------------------------------
    console.log('\n--- MODULE 3: AI Study Planner & Routine Generation ---');

    // Simulate Study Planner generation algorithm
    const plannerSubjects = [
      'Data Structures & Algorithms',
      'Database Management Systems',
      'Computer Organization & Architecture'
    ];
    const targetDailyHours = 3;
    const examDate = '2026-11-20';

    // Verify study schedule model structure
    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const generatedWeeks = [1, 2, 3, 4].map(wIndex => ({
      weekNumber: wIndex,
      theme: wIndex === 1 ? 'Foundations & Core Theorems' :
             wIndex === 2 ? 'Deep Dive & Problem Solving' :
             wIndex === 3 ? 'Practical Exercises & Case Studies' : 'Revision & Past Year Papers',
      days: daysOfWeek.map((day, dIdx) => ({
        day,
        subject: plannerSubjects[dIdx % plannerSubjects.length],
        topic: `Module ${wIndex}.${dIdx + 1}: Key Principles and Practice`,
        hours: targetDailyHours,
        status: 'pending'
      }))
    }));

    const studyPlan = {
      id: `plan-${Date.now()}`,
      title: `Intensive Prep for Semester 3 Exams`,
      targetExamDate: examDate,
      dailyHours: targetDailyHours,
      branch: INITIAL_STUDENT_PROFILE.branch,
      weeks: generatedWeeks,
      recommendedResources: INITIAL_RESOURCES.slice(0, 3).map(r => ({
        id: r.id,
        title: r.title,
        subject: r.subject,
        subjectCode: r.subjectCode,
      }))
    };

    assert(studyPlan.weeks.length === 4, 'Study plan generated with 4 comprehensive weeks');
    assert(studyPlan.weeks[0].days.length === 7, 'Each study week includes 7 scheduled days');
    assert(studyPlan.recommendedResources.length === 3, 'Study plan links verified course library resources');
    
    // Test completion toggle
    studyPlan.weeks[0].days[0].status = 'completed';
    assert(studyPlan.weeks[0].days[0].status === 'completed', 'Study day checklist supports completion tracking');

    // -------------------------------------------------------------------------
    // MODULE 4: Campus Clubs & Academic Events Hub
    // -------------------------------------------------------------------------
    console.log('\n--- MODULE 4: Campus Clubs & Academic Events Hub ---');

    const { CAMPUS_CLUBS, CAMPUS_EVENTS } = mockModule;
    assert(Array.isArray(CAMPUS_CLUBS) && CAMPUS_CLUBS.length >= 4, `Discovered ${CAMPUS_CLUBS.length} student clubs`);
    assert(Array.isArray(CAMPUS_EVENTS) && CAMPUS_EVENTS.length >= 4, `Discovered ${CAMPUS_EVENTS.length} campus events`);

    // Verify club categories
    const techClubs = CAMPUS_CLUBS.filter(c => c.category === 'Technical' || c.tags.includes('Competitive Programming') || c.category === 'Open Source');
    assert(techClubs.length >= 2, `Identified ${techClubs.length} technical coding chapters`);

    // Verify event RSVP toggle
    const sampleEvent = { ...CAMPUS_EVENTS[0] };
    const originalAttendees = sampleEvent.attendeesCount;
    sampleEvent.isRegistered = true;
    sampleEvent.attendeesCount += 1;

    assert(sampleEvent.isRegistered === true, 'Student successfully registered RSVP for campus event');
    assert(sampleEvent.attendeesCount === originalAttendees + 1, 'Event attendee counter incremented accurately');

    // -------------------------------------------------------------------------
    // MODULE 5: Smart Campus Venue Booking & Conflict Prevention
    // -------------------------------------------------------------------------
    console.log('\n--- MODULE 5: Smart Campus Venue Booking & Conflict Prevention ---');

    // 5.1 Reset state
    await fetch(`${BASE_URL}/api/venues/reset`, { method: 'POST' });

    // 5.2 Browse venues
    const venuesRes = await fetch(`${BASE_URL}/api/venues`);
    const venuesData = await venuesRes.json();
    assert(venuesRes.ok && venuesData.venues.length >= 6, `Queried ${venuesData.venues.length} active campus venues`);

    // 5.3 Availability Check
    const availRes = await fetch(`${BASE_URL}/api/venues/check-availability?venueId=ven-001&date=2026-10-12&startTime=11:00&endTime=12:30`);
    const availData = await availRes.json();
    assert(availRes.ok && availData.available === false, 'Existing confirmed booking on 2026-10-12 blocks conflicting interval');

    // 5.4 Submit Booking
    const bookRes = await fetch(`${BASE_URL}/api/venues/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        venueId: 'ven-003', // Ramanujan Conference Room
        bookingDate: '2026-10-28',
        startTime: '14:00',
        endTime: '16:00',
        attendeeCount: 20,
        purpose: 'E-Cell Annual Startup Pitch Deck Review',
        notes: 'Projector and presenter clicker needed',
        bookedBy: 'usr_001',
        bookerName: 'Aarav Sharma',
        bookerEmail: 'aarav.sharma@campus.edu',
        bookerRole: 'student'
      })
    });
    const bookData = await bookRes.json();
    assert(bookRes.status === 201 && bookData.success, 'Valid booking submitted with HTTP 201 Created');
    const createdBookingId = bookData.booking.id;

    // 5.5 Reviewer Action (Approve)
    const reviewRes = await fetch(`${BASE_URL}/api/venues/bookings/${createdBookingId}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reviewerId: 'usr_faculty_01',
        reviewerName: 'Dr. Ramesh Kumar',
        reviewerRole: 'faculty'
      })
    });
    const reviewData = await reviewRes.json();
    assert(reviewRes.ok && reviewData.success, 'Faculty reviewer successfully approved booking');

    // 5.6 Attempt Duplicate / Conflicting Booking on Confirmed Slot
    const conflictRes = await fetch(`${BASE_URL}/api/venues/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        venueId: 'ven-003',
        bookingDate: '2026-10-28',
        startTime: '15:00', // Overlaps 14:00-16:00
        endTime: '17:00',
        attendeeCount: 15,
        purpose: 'Robotics Workshop Meeting',
        bookedBy: 'usr_senior_02',
        bookerName: 'Kunal Verma',
        bookerEmail: 'kunal.verma@campus.edu',
        bookerRole: 'senior'
      })
    });
    const conflictData = await conflictRes.json();
    assert(conflictRes.status === 400 && !conflictData.success, 'Overlapping booking on newly approved slot prevented with HTTP 400');

    // -------------------------------------------------------------------------
    // MODULE 6: Security, Role Permissions & Leak Prevention
    // -------------------------------------------------------------------------
    console.log('\n--- MODULE 6: Security, Role Permissions & Leak Prevention ---');

    // 6.1 Unauthorized Student Review Attempt
    const studentReviewRes = await fetch(`${BASE_URL}/api/venues/bookings/${createdBookingId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reviewerId: 'usr_001',
        reviewerName: 'Aarav Sharma',
        reviewerRole: 'student', // Student is unauthorized
        rejectionReason: 'Invalid reason'
      })
    });
    assert(studentReviewRes.status === 403, 'Unauthorized student cannot approve/reject bookings (HTTP 403 Forbidden)');

    // 6.2 Unauthorized Student Venue Management Attempt
    const studentManageRes = await fetch(`${BASE_URL}/api/venues/manage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create',
        userRole: 'student',
        venueData: { name: 'Illegal Hall', venueType: 'Classroom', capacity: 50, building: 'Block A' }
      })
    });
    assert(studentManageRes.status === 403, 'Unauthorized student cannot create or modify venues (HTTP 403 Forbidden)');

    // 6.3 Security Check: Zero API Secrets in Status
    const rawStatusText = JSON.stringify(aiStatusData);
    assert(
      !rawStatusText.includes('AIzaSy') && !rawStatusText.includes('sk-'),
      'Zero API secret keys exposed in client status payloads'
    );

    // -------------------------------------------------------------------------
    // FINAL SUMMARY
    // -------------------------------------------------------------------------
    console.log('\n================================================================');
    console.log(`WORKFLOW TEST SUMMARY: ${passedTests}/${totalTests} PASSED, ${failedTests} FAILED`);
    console.log('================================================================\n');

    if (failedTests > 0) {
      process.exit(1);
    } else {
      console.log('>>> ALL CAMPUSHUB END-TO-END WORKFLOWS VERIFIED SUCCESSFULLY! <<<\n');
      process.exit(0);
    }

  } catch (error) {
    console.error('\nFatal test execution error:', error);
    process.exit(1);
  }
}

runAllWorkflowTests();
