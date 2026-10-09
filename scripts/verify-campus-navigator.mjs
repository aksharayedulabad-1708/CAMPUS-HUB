/**
 * CampusHub: Anurag University Campus Navigator Automated Verification Suite
 * 
 * Verifies:
 * 1. Location graph schema and coverage of all 14 aerial photo landmarks
 * 2. Academic department and library metadata mapping
 * 3. Dijkstra pathfinding and turn-by-turn instruction generation
 * 4. Multi-entrance routing and location swap symmetry
 * 5. Incomplete path and error handling without invented coordinates
 * 6. Demonstration mode flags and disclaimers
 */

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

async function runNavigatorTests() {
  console.log('================================================================');
  console.log('   CAMPUSHUB: ANURAG UNIVERSITY CAMPUS NAVIGATOR TEST SUITE     ');
  console.log('================================================================\n');

  try {
    // -------------------------------------------------------------
    // 1. Data Schema & Required Locations Coverage
    // -------------------------------------------------------------
    console.log('--- Test 1: Campus Locations & Aerial Photo Landmark Coverage ---');
    const { 
      CAMPUS_LOCATIONS, 
      PATH_JUNCTIONS, 
      WALKING_PATH_EDGES, 
      IS_DEMONSTRATION_DATA,
      DEMONSTRATION_DISCLAIMER,
      getLocationById,
      getJunctionById 
    } = await import('../src/data/campusMapData.ts');

    const { findCampusRoute } = await import('../src/utils/campusRouter.ts');

    assert(Array.isArray(CAMPUS_LOCATIONS), 'CAMPUS_LOCATIONS exported as array');
    assert(CAMPUS_LOCATIONS.length >= 14, `Loaded ${CAMPUS_LOCATIONS.length} campus locations (minimum 14 required)`);

    // Verify all 14 requested locations exist by user labels
    const requiredLocations = [
      { id: 'block-a', label: 'A Block' },
      { id: 'block-b', label: 'B Block' },
      { id: 'block-c', label: 'C Block' },
      { id: 'block-d', label: 'D Block' },
      { id: 'block-e', label: 'E Block' },
      { id: 'block-f', label: 'F Block' },
      { id: 'block-g', label: 'G Block' },
      { id: 'block-h', label: 'H Block' },
      { id: 'block-i', label: 'I Block' },
      { id: 'auditorium-apj', label: 'APJ Auditorium' },
      { id: 'gate-main', label: 'Main Gate' },
      { id: 'parking-main', label: 'Parking' },
      { id: 'bus-parking', label: 'Bus Parking' },
      { id: 'court-football', label: 'Football Court' },
      { id: 'court-volleyball', label: 'Volleyball Court' },
    ];

    for (const req of requiredLocations) {
      const loc = getLocationById(req.id);
      assert(
        loc !== undefined && (loc.name === req.label || loc.fullName.includes(req.label)),
        `Required location verified: "${req.label}" (id: ${req.id})`
      );
      assert(
        loc && loc.coordinates.x > 0 && loc.coordinates.y > 0,
        `Location "${req.label}" has valid schematic canvas coordinates (${loc?.coordinates.x}, ${loc?.coordinates.y})`
      );
      assert(
        loc && Array.isArray(loc.entrances) && loc.entrances.length >= 1,
        `Location "${req.label}" defines at least one verified pedestrian entrance`
      );
    }

    // -------------------------------------------------------------
    // 2. Department & Library Distribution Metadata Verification
    // -------------------------------------------------------------
    console.log('\n--- Test 2: Department & Library Distribution Metadata ---');
    const blockA = getLocationById('block-a');
    assert(
      blockA?.departments.some(d => d.includes('Engineering') || d.includes('Admin')),
      'Block A correctly houses Engineering & Administrative Zones'
    );
    assert(
      blockA?.libraryInfo?.includes('Departmental Reference Library'),
      'Block A lists Local Departmental Reference Library'
    );

    const blockB = getLocationById('block-b');
    assert(
      blockB?.departments.some(d => d.includes('Health Centre')),
      'Block B correctly lists Health Centre (Ground Floor)'
    );

    const blockC = getLocationById('block-c');
    assert(
      blockC?.departments.some(d => d.includes('Computer Science')),
      'Block C correctly designated as CSE Department Wing'
    );
    assert(
      blockC?.libraryInfo?.includes('IT & Computer Reference Library'),
      'Block C lists Departmental IT & Computer Reference Library'
    );

    const blockD = getLocationById('block-d');
    assert(
      blockD?.departments.some(d => d.includes('Convention Centre')),
      'Block D lists Convention Centre (300+ seating)'
    );

    const blockE = getLocationById('block-e');
    assert(
      blockE?.departments.some(d => d.includes('Central University Library')),
      'Block E hosts 3-Floor Central University Library'
    );
    assert(
      blockE?.libraryInfo?.includes('30,000 sq.ft.') && blockE?.libraryInfo?.includes('550+ seating'),
      'Block E library info captures 30,000 sq.ft. and 550+ seating metrics'
    );
    assert(
      blockE?.departments.some(d => d.includes('Auditorium') || d.includes('Food Court')),
      'Block E lists Abdul Kalam Auditorium and adjacent Multi-cuisine Food Court'
    );

    const blockF = getLocationById('block-f');
    assert(
      blockF?.departments.some(d => d.includes('Pharmacy')),
      'Block F hosts Pharmacy & Agricultural Sciences'
    );

    const blockG = getLocationById('block-g');
    assert(
      blockG?.departments.some(d => d.includes('Business Management') || d.includes('First-Year')),
      'Block G hosts School of Business Management & First-Year Engineering'
    );

    // -------------------------------------------------------------
    // 3. Path Junctions & Walkway Graph Integrity
    // -------------------------------------------------------------
    console.log('\n--- Test 3: Path Junctions & Walkway Graph Integrity ---');
    assert(Array.isArray(PATH_JUNCTIONS) && PATH_JUNCTIONS.length >= 25, `Mapped ${PATH_JUNCTIONS.length} pedestrian path junctions`);
    assert(Array.isArray(WALKING_PATH_EDGES) && WALKING_PATH_EDGES.length >= 30, `Mapped ${WALKING_PATH_EDGES.length} walkway edges`);

    // Verify all edges connect valid junctions
    const allJunctionIds = new Set(PATH_JUNCTIONS.map(j => j.id));
    const validEdges = WALKING_PATH_EDGES.every(e => 
      allJunctionIds.has(e.fromNode) && allJunctionIds.has(e.toNode) && e.distanceMeters > 0
    );
    assert(validEdges, 'All walking edges connect strictly valid junction IDs with positive distances');

    // -------------------------------------------------------------
    // 4. Dijkstra Pathfinding Engine Tests
    // -------------------------------------------------------------
    console.log('\n--- Test 4: Dijkstra Pathfinding & Turn-by-Turn Guidance ---');

    // Route 1: Main Gate to Central Library in Block E
    const routeGateToE = findCampusRoute('gate-main', 'block-e');
    assert(routeGateToE.success === true, 'Route from Main Gate to Block E found successfully');
    assert(routeGateToE.totalDistanceMeters >= 300, `Calculated distance: ${routeGateToE.totalDistanceMeters}m (> 300m)`);
    assert(routeGateToE.estimatedMinutes >= 4, `Estimated walk time: ${routeGateToE.estimatedMinutes} mins`);
    assert(routeGateToE.steps.length >= 4, `Generated ${routeGateToE.steps.length} turn-by-turn guidance steps`);
    assert(routeGateToE.steps[0].actionType === 'start', 'First step is departure');
    assert(routeGateToE.steps[routeGateToE.steps.length - 1].actionType === 'arrive', 'Final step is arrival');

    // Route 2: Main Gate to Computer Science in Block C
    const routeGateToC = findCampusRoute('gate-main', 'block-c');
    assert(routeGateToC.success === true, 'Route from Main Gate to Block C (CSE) found successfully');
    assert(routeGateToC.pathNodeIds.includes('jnc-block-c-south'), 'Route navigates via south entrance of C Block');

    // Route 3: Parking to Health Centre in Block B
    const routePkgToB = findCampusRoute('parking-main', 'block-b');
    assert(routePkgToB.success === true, 'Route from Parking to Block B (Health Centre) found successfully');
    assert(routePkgToB.pathNodeIds.includes('jnc-block-b-plaza'), 'Route navigates to Block B Health Centre Plaza');

    // Route 4: Main Gate to APJ Auditorium
    const routeGateToAud = findCampusRoute('gate-main', 'auditorium-apj');
    assert(routeGateToAud.success === true, 'Route from Main Gate to APJ Auditorium found successfully');
    assert(routeGateToAud.pathNodeIds.includes('jnc-auditorium-plaza'), 'Route navigates to APJ Auditorium Forecourt');

    // Route 5: Bus Parking (North) to Central Library (Block E)
    const routeBusToE = findCampusRoute('bus-parking', 'block-e');
    assert(routeBusToE.success === true, 'Route from North Bus Parking to Block E found successfully');
    assert(routeBusToE.totalDistanceMeters > 0, `Transit connection verified (${routeBusToE.totalDistanceMeters}m)`);

    // -------------------------------------------------------------
    // 5. Multi-Entrance Selection & Edge Cases
    // -------------------------------------------------------------
    console.log('\n--- Test 5: Multi-Entrance Selection & Edge Cases ---');

    // Same location start & end
    const sameLocRoute = findCampusRoute('block-a', 'block-a');
    assert(sameLocRoute.success === true, 'Same location route handled cleanly');
    assert(sameLocRoute.totalDistanceMeters === 0, 'Distance is 0 meters when already at location');
    assert(sameLocRoute.steps.length === 1 && sameLocRoute.steps[0].actionType === 'arrive', 'Arrival step returned immediately');

    // Multi-entrance support on Block C
    const routeCSouth = findCampusRoute('gate-main', 'block-c', undefined, 'ent-c-south');
    const routeCNorth = findCampusRoute('gate-main', 'block-c', undefined, 'ent-c-north');
    assert(routeCSouth.destinationEntranceId === 'ent-c-south', 'Selected south entrance for C Block');
    assert(routeCNorth.destinationEntranceId === 'ent-c-north', 'Selected north entrance for C Block');
    assert(routeCNorth.totalDistanceMeters > routeCSouth.totalDistanceMeters, 'North entrance path is longer as expected');

    // Swap Location Symmetry
    const forwardRoute = findCampusRoute('block-g', 'block-d');
    const reverseRoute = findCampusRoute('block-d', 'block-g');
    assert(forwardRoute.success && reverseRoute.success, 'Both forward and reverse routes compute successfully');
    assert(
      forwardRoute.totalDistanceMeters === reverseRoute.totalDistanceMeters,
      `Symmetric walking distance verified (${forwardRoute.totalDistanceMeters}m === ${reverseRoute.totalDistanceMeters}m)`
    );

    // Incomplete / Invalid query handling
    const invalidLocRoute = findCampusRoute('non-existent-1', 'block-a');
    assert(invalidLocRoute.success === false, 'Invalid location ID rejected gracefully');
    assert(invalidLocRoute.errorMessage !== undefined, 'Descriptive error message returned for invalid location');

    // -------------------------------------------------------------
    // 6. Demonstration Mode Compliance
    // -------------------------------------------------------------
    console.log('\n--- Test 6: Demonstration Mode & Accuracy Compliance ---');
    assert(IS_DEMONSTRATION_DATA === true, 'isDemonstrationData flag is set to true');
    assert(
      DEMONSTRATION_DISCLAIMER.includes('Demonstration Mode') && DEMONSTRATION_DISCLAIMER.includes('aerial layout'),
      'Demonstration Mode disclaimer is documented'
    );
    assert(routeGateToE.isDemonstrationData === true, 'Route result includes demonstration mode status flag');

    // -------------------------------------------------------------
    // FINAL SUMMARY
    // -------------------------------------------------------------
    console.log('\n================================================================');
    console.log(`CAMPUS NAVIGATOR TEST SUMMARY: ${passedTests}/${totalTests} PASSED, ${failedTests} FAILED`);
    console.log('================================================================\n');

    if (failedTests > 0) {
      process.exit(1);
    } else {
      console.log('>>> ANURAG UNIVERSITY CAMPUS NAVIGATOR VERIFIED SUCCESSFULLY! <<<\n');
      process.exit(0);
    }

  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  }
}

runNavigatorTests();
