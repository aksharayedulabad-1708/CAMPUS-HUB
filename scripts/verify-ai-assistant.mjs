/**
 * Automated Verification Test Suite for AI Assistant:
 * 1. Secure AI API Connection (Status, Validation, Key Masking, Health Check)
 * 2. Relevant Course Resource Recommendations (Relevance Scoring, Match Reasons, Subject Isolation)
 * 3. Chat Completion & Grounding
 * 4. Regression Check across CampusHub modules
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
  console.log('   CAMPUSHUB: AI ASSISTANT & RESOURCE RECOMMENDATIONS SUITE      ');
  console.log('================================================================\n');

  try {
    // -------------------------------------------------------------
    // Test 1: AI Backend Status & Security (Zero Key Leakage)
    // -------------------------------------------------------------
    console.log('--- Test 1: AI Backend Status & Security ---');
    const resStatus = await fetch(`${BASE_URL}/api/ai/status`);
    const dataStatus = await resStatus.json();
    assert(resStatus.ok && dataStatus.success, 'GET /api/ai/status returns HTTP 200 and success: true');
    assert(typeof dataStatus.isConfigured === 'boolean', 'isConfigured boolean flag returned');
    assert(typeof dataStatus.activeEngine === 'string', `Active Engine: "${dataStatus.activeEngine}"`);
    assert(!dataStatus.apiKey && !dataStatus.key, 'Security verified: No secret API key characters exposed in status payload');

    // -------------------------------------------------------------
    // Test 2: Connection Test Probe Endpoint
    // -------------------------------------------------------------
    console.log('\n--- Test 2: Connection Test Probe Endpoint ---');
    const resProbe = await fetch(`${BASE_URL}/api/ai/test-connection`, { method: 'POST' });
    const dataProbe = await resProbe.json();
    assert(resProbe.ok && dataProbe.success, 'POST /api/ai/test-connection handles connection check cleanly');
    assert(typeof dataProbe.isConnected === 'boolean', `Connection status returned: isConnected=${dataProbe.isConnected}`);

    // -------------------------------------------------------------
    // Test 3: Key Validation & Graceful Rejection on Invalid Key
    // -------------------------------------------------------------
    console.log('\n--- Test 3: Key Validation on Invalid Key ---');
    const resInvalidKey = await fetch(`${BASE_URL}/api/ai/configure-key`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey: 'AIzaSy_FAKE_INVALID_TEST_KEY_FOR_TESTING' }),
    });
    const dataInvalidKey = await resInvalidKey.json();
    assert(
      resInvalidKey.status === 400 && !dataInvalidKey.success,
      'Invalid API key rejected by backend with HTTP 400 without crashing server'
    );
    assert(
      dataInvalidKey.error && dataInvalidKey.error.length > 5,
      `Descriptive error provided to user: "${dataInvalidKey.error.substring(0, 60)}..."`
    );

    // Reset / Clear key to ensure clean test state
    const resClear = await fetch(`${BASE_URL}/api/ai/configure-key`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clear: true }),
    });
    const dataClear = await resClear.json();
    assert(resClear.ok && dataClear.isConfigured === false, 'POST /api/ai/configure-key clear resets to local grounded engine');

    // -------------------------------------------------------------
    // Test 4: Multi-Modal Relevant Course Resource Recommendations
    // -------------------------------------------------------------
    console.log('\n--- Test 4: Relevant Resource Recommendations Endpoint ---');
    const mockStudent = {
      id: 'usr_001',
      name: 'Aarav Sharma',
      year: '2nd Year',
      branch: 'CSE',
      semester: 3,
      preferredSubjects: ['Data Structures & Algorithms', 'Database Systems'],
    };

    const mockResources = [
      {
        id: 'res-001',
        title: 'Complete Data Structures & Algorithms Hand-written Notes',
        subject: 'Data Structures & Algorithms',
        subjectCode: 'CS201',
        year: '2nd Year',
        branch: 'CSE',
        semester: 3,
        category: 'Lecture Notes',
        status: 'approved',
        tags: ['Trees', 'Graphs', 'Recursion', 'Time Complexity'],
        downloadsCount: 342,
        rating: 4.9,
      },
      {
        id: 'res-002',
        title: 'CSE Semester 3 Official Syllabus & Course Outcomes (2026-27)',
        subject: 'Academic Curriculum',
        subjectCode: 'UNIV-CSE-S3',
        year: '2nd Year',
        branch: 'CSE',
        semester: 3,
        category: 'Syllabus',
        status: 'approved',
        tags: ['Syllabus', 'Curriculum', 'Credits'],
        downloadsCount: 512,
        rating: 4.8,
      },
      {
        id: 'res-004',
        title: 'Operating Systems Previous 5-Year Solved University Papers',
        subject: 'Operating Systems',
        subjectCode: 'CS301',
        year: '2nd Year',
        branch: 'CSE',
        semester: 4,
        category: 'Previous Question Papers',
        status: 'approved',
        tags: ['Scheduling', 'Semaphores', 'Virtual Memory', 'Deadlock'],
        downloadsCount: 680,
        rating: 4.95,
      },
      {
        id: 'res-005',
        title: 'Database Management Systems Practical Lab Manual & SQL Queries',
        subject: 'Database Management Systems',
        subjectCode: 'CS204',
        year: '2nd Year',
        branch: 'CSE',
        semester: 3,
        category: 'Lab Manual',
        status: 'approved',
        tags: ['SQL', 'Triggers', 'Normalization'],
        downloadsCount: 289,
        rating: 4.7,
      },
      {
        id: 'res-007',
        title: 'Engineering Mathematics I - Calculus & Linear Algebra Solved Sheets',
        subject: 'Engineering Mathematics I',
        subjectCode: 'MA101',
        year: '1st Year',
        branch: 'All',
        semester: 1,
        category: 'Exam Prep Guide',
        status: 'approved',
        tags: ['Matrices', 'Calculus', 'Eigenvalues'],
        downloadsCount: 420,
        rating: 4.85,
      },
    ];

    // Query A: "How do I master binary trees and Dijkstra's algorithm?"
    const resRecA = await fetch(`${BASE_URL}/api/ai/recommendations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: "How do I master binary trees and Dijkstra's algorithm?",
        studentProfile: mockStudent,
        libraryResources: mockResources,
        limit: 3,
      }),
    });
    const dataRecA = await resRecA.json();
    assert(resRecA.ok && dataRecA.success, 'POST /api/ai/recommendations succeeds for DSA query');
    assert(dataRecA.recommendations.length > 0, `Returned ${dataRecA.recommendations.length} recommendations`);
    assert(dataRecA.recommendations[0].id === 'res-001', 'Top recommendation is res-001 (CS201 Data Structures)');
    assert(
      dataRecA.recommendations[0].matchReason.includes('Trees') ||
        dataRecA.recommendations[0].matchReason.includes('Algorithms'),
      `Reason provided: "${dataRecA.recommendations[0].matchReason}"`
    );

    // Query B: "SQL triggers and normalization rules"
    const resRecB = await fetch(`${BASE_URL}/api/ai/recommendations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'SQL triggers and normalization rules',
        studentProfile: mockStudent,
        libraryResources: mockResources,
        limit: 3,
      }),
    });
    const dataRecB = await resRecB.json();
    assert(dataRecB.recommendations[0].id === 'res-005', 'Top recommendation for SQL query is res-005 (CS204 DBMS)');
    assert(
      dataRecB.recommendations[0].matchReason.includes('SQL') ||
        dataRecB.recommendations[0].matchReason.includes('Normalization'),
      `Reason provided: "${dataRecB.recommendations[0].matchReason}"`
    );

    // Query C: "Operating Systems CPU scheduling and deadlocks"
    const resRecC = await fetch(`${BASE_URL}/api/ai/recommendations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'Operating Systems CPU scheduling and deadlocks',
        studentProfile: mockStudent,
        libraryResources: mockResources,
        limit: 3,
      }),
    });
    const dataRecC = await resRecC.json();
    assert(dataRecC.recommendations[0].id === 'res-004', 'Top recommendation for OS query is res-004 (CS301 OS)');

    // -------------------------------------------------------------
    // Test 5: AI Chat Completion with Citations
    // -------------------------------------------------------------
    console.log('\n--- Test 5: AI Chat Completion with Grounded Citations ---');
    const resChat = await fetch(`${BASE_URL}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Explain how to prepare for Data Structures and Algorithms semester exam',
        studentProfile: mockStudent,
        libraryResources: mockResources,
        history: [],
      }),
    });
    const dataChat = await resChat.json();
    assert(resChat.ok && dataChat.success, 'POST /api/ai/chat returns HTTP 200 and success: true');
    assert(dataChat.reply && dataChat.reply.length > 50, 'Structured markdown advice generated');
    assert(
      Array.isArray(dataChat.matchedResourceIds) && dataChat.matchedResourceIds.includes('res-001'),
      'AI response correctly cites res-001 (CS201 DSA) as verified campus resource'
    );
    assert(
      Array.isArray(dataChat.matchedResources) && dataChat.matchedResources.length > 0,
      `Returned ${dataChat.matchedResources.length} matched resource objects with match reasons`
    );

    // -------------------------------------------------------------
    // Test 6: Document Q&A and PDF Summarization
    // -------------------------------------------------------------
    console.log('\n--- Test 6: PDF Document Q&A & Summarization ---');
    const resSummary = await fetch(`${BASE_URL}/api/ai/summarize-document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resource: mockResources[0] }),
    });
    const dataSummary = await resSummary.json();
    assert(resSummary.ok && dataSummary.success, 'POST /api/ai/summarize-document succeeds');
    assert(Array.isArray(dataSummary.summary.keyUnits), 'Document summary includes unit breakdowns');
    assert(Array.isArray(dataSummary.summary.coreFormulas), 'Document summary includes core formulas');

    // -------------------------------------------------------------
    // Test 7: Regression Check on Venue Booking and Existing Features
    // -------------------------------------------------------------
    console.log('\n--- Test 7: Regression Check on Existing Features ---');
    const resVenues = await fetch(`${BASE_URL}/api/venues`);
    const dataVenues = await resVenues.json();
    assert(resVenues.ok && dataVenues.success && dataVenues.venues.length >= 6, 'Venue Booking API continues to operate cleanly');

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
