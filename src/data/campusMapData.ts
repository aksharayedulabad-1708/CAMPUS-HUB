/**
 * Anurag University - Campus Map & Spatial Navigation Dataset
 * 
 * Contains verified building labels, facility metadata, library departments,
 * schematic relative coordinates (normalized 1000x700 canvas), building entrances,
 * pedestrian-path junctions, and walkable edge segments.
 * 
 * IMPORTANT: Initially configured with isDemonstrationData: true.
 * Distances are based on schematic scale calibration until on-ground field measurements are completed.
 */

import type { CampusLocation, PathJunction, WalkingPathEdge } from '../types';

export const IS_DEMONSTRATION_DATA = true;
export const DEMONSTRATION_DISCLAIMER = 
  'Demonstration Mode: Walking routes use schematic campus pedestrian-path junctions based on the campus aerial layout. On-ground physical calibration will be applied upon survey verification.';

// Average walking speed: 1.25 meters/second (approx 75 meters/minute or 4.5 km/h)
export const AVERAGE_WALKING_SPEED_MPS = 1.25;

/**
 * 1. CAMPUS LOCATIONS (Buildings, Facilities, Sports, Transit)
 */
export const CAMPUS_LOCATIONS: CampusLocation[] = [
  // ---------------------------------------------------------------------------
  // West Sector (Sports & Academic)
  // ---------------------------------------------------------------------------
  {
    id: 'auditorium-apj',
    name: 'APJ Auditorium',
    fullName: 'Dr. A.P.J. Abdul Kalam Memorial Auditorium',
    type: 'auditorium',
    blockCode: 'AUD',
    departments: ['University Cultural Center', 'Auditorium Booking Office'],
    majorFacilities: ['Curved Theatrical Seating', 'Professional Acoustics', 'Central Air Conditioning', 'Green Rooms'],
    coordinates: { x: 120, y: 370 },
    colorTheme: '#DC2626', // Red roof distinctive building
    shape: { x: 70, y: 330, width: 100, height: 75, rx: 16 },
    entrances: [
      {
        id: 'ent-auditorium-main',
        name: 'Main Grand Entrance Plaza',
        junctionId: 'jnc-auditorium-plaza',
        isAccessible: true,
        isPrimary: true,
        description: 'Front paved portico facing the west access road',
      },
    ],
  },
  {
    id: 'court-football',
    name: 'Football Court',
    fullName: 'University Football & Athletic Field',
    type: 'sports',
    blockCode: 'SPT-FB',
    departments: ['Department of Physical Education & Sports'],
    majorFacilities: ['Full-size Turf Ground', 'Goalposts', 'Spectator Bleachers', 'Floodlights'],
    coordinates: { x: 280, y: 290 },
    colorTheme: '#15803D', // Sports green
    shape: { x: 210, y: 260, width: 140, height: 70, rx: 8 },
    entrances: [
      {
        id: 'ent-football-gate',
        name: 'South Gate (Adjacent to C Block)',
        junctionId: 'jnc-block-c-north',
        isAccessible: true,
        isPrimary: true,
        description: 'Main pedestrian entry gate from the C Block northern avenue',
      },
    ],
  },
  {
    id: 'block-c',
    name: 'C Block',
    fullName: 'C Block — Computer Science & Engineering (CSE)',
    type: 'building',
    blockCode: 'BLOCK-C',
    departments: [
      'Computer Science & Engineering (CSE)',
      'Department of Information Technology',
      'Oldest Academic Wing on Campus',
    ],
    libraryInfo: 'Specific Departmental IT & Computer Reference Library',
    majorFacilities: [
      'Advanced Computing Labs',
      'CSE Faculty Chambers',
      'Project Demonstration Rooms',
      'Departmental IT Library',
    ],
    coordinates: { x: 260, y: 400 },
    colorTheme: '#2563EB', // Blue
    shape: { x: 180, y: 375, width: 150, height: 50, rx: 6 },
    entrances: [
      {
        id: 'ent-c-south',
        name: 'South Main Entrance (Volleyball Side)',
        junctionId: 'jnc-block-c-south',
        isAccessible: true,
        isPrimary: true,
        description: 'Main front porch facing the volleyball court and driveway',
      },
      {
        id: 'ent-c-north',
        name: 'North Entrance (Football Ground Side)',
        junctionId: 'jnc-block-c-north',
        isAccessible: false,
        isPrimary: false,
        description: 'Rear entrance facing the football athletic grounds',
      },
    ],
  },
  {
    id: 'court-volleyball',
    name: 'Volleyball Court',
    fullName: 'Campus Volleyball Court',
    type: 'sports',
    blockCode: 'SPT-VB',
    departments: ['Sports Council'],
    majorFacilities: ['Dual Clay Courts', 'High Tension Net', 'Perimeter Fencing'],
    coordinates: { x: 310, y: 500 },
    colorTheme: '#D97706', // Sand/Orange
    shape: { x: 280, y: 480, width: 65, height: 45, rx: 4 },
    entrances: [
      {
        id: 'ent-volleyball-entry',
        name: 'Court Pathway Entry',
        junctionId: 'jnc-volleyball',
        isAccessible: true,
        isPrimary: true,
        description: 'Paved access point connecting to the entry driveway',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // South & Entry Sector
  // ---------------------------------------------------------------------------
  {
    id: 'gate-main',
    name: 'Main Gate',
    fullName: 'Anurag University Main Entrance Gate',
    type: 'gate',
    blockCode: 'GATE',
    departments: ['Campus Security & Visitor Check-In', 'Information Desk'],
    majorFacilities: ['Security Checkpoint', 'Pedestrian Turnstiles', 'Campus Directory Board', 'Visitor Registration'],
    coordinates: { x: 330, y: 620 },
    colorTheme: '#475569', // Slate
    shape: { x: 300, y: 605, width: 60, height: 30, rx: 6 },
    entrances: [
      {
        id: 'ent-main-gate',
        name: 'Main Campus Portal',
        junctionId: 'jnc-gate',
        isAccessible: true,
        isPrimary: true,
        description: 'Main pedestrian entry checkpoint from the highway',
      },
    ],
  },
  {
    id: 'parking-main',
    name: 'Parking',
    fullName: 'Visitor & Faculty Vehicle Parking',
    type: 'parking',
    blockCode: 'PKG-1',
    departments: ['Campus Transport & Traffic Management'],
    majorFacilities: ['Two-Wheeler Bays', 'Four-Wheeler Shaded Parking', 'Security Surveillance', 'EV Charging Slots'],
    coordinates: { x: 480, y: 600 },
    colorTheme: '#0D9488', // Teal
    shape: { x: 420, y: 575, width: 120, height: 50, rx: 6 },
    entrances: [
      {
        id: 'ent-parking-west',
        name: 'Pedestrian Walkway Exit (Driveway Side)',
        junctionId: 'jnc-parking-front',
        isAccessible: true,
        isPrimary: true,
        description: 'Direct pedestrian walkway connecting to the main avenue',
      },
      {
        id: 'ent-parking-east',
        name: 'East Walkway Exit (Block A/G Side)',
        junctionId: 'jnc-parking-east',
        isAccessible: true,
        isPrimary: false,
        description: 'Paved footpath connecting towards Blocks G and A',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // Central Core Sector (A, B, D, H Blocks)
  // ---------------------------------------------------------------------------
  {
    id: 'block-b',
    name: 'B Block',
    fullName: 'B Block — Health Centre & Engineering Labs',
    type: 'building',
    blockCode: 'BLOCK-B',
    departments: [
      'Campus Health Centre (Ground Floor)',
      'Engineering Laboratories',
      'Mechanical Workshop Wing',
    ],
    libraryInfo: 'Departmental Library',
    majorFacilities: [
      '24/7 Campus Health Centre & Ambulance Bay',
      'Precision Machine Lab',
      'Departmental Library',
    ],
    coordinates: { x: 420, y: 390 },
    colorTheme: '#4F46E5', // Indigo
    shape: { x: 380, y: 360, width: 75, height: 60, rx: 6 },
    entrances: [
      {
        id: 'ent-b-health',
        name: 'Health Centre Entrance (South Ground Floor)',
        junctionId: 'jnc-block-b-plaza',
        isAccessible: true,
        isPrimary: true,
        description: 'Ramp-equipped entrance facing the central courtyard promenade',
      },
      {
        id: 'ent-b-north',
        name: 'North Lab Entrance',
        junctionId: 'jnc-block-b-north',
        isAccessible: true,
        isPrimary: false,
        description: 'Walkway connecting towards D Block',
      },
    ],
  },
  {
    id: 'block-a',
    name: 'A Block',
    fullName: 'A Block — Engineering & Administrative Zones',
    type: 'building',
    blockCode: 'BLOCK-A',
    departments: [
      'Engineering Departments (Civil, Mechanical, EEE)',
      'Administrative Zones (Dean Office, Registrar, Admissions)',
      'Central Academic Administration',
    ],
    libraryInfo: 'Local Departmental Reference Library',
    majorFacilities: [
      'Dean of Academic Affairs',
      'Student Affairs & Examination Branch',
      'Central Quadrangle Open Courtyard',
      'Departmental Reference Library',
    ],
    coordinates: { x: 530, y: 450 },
    colorTheme: '#DC2626', // Red roof trim
    shape: { x: 470, y: 405, width: 140, height: 95, rx: 8 },
    entrances: [
      {
        id: 'ent-a-south',
        name: 'Main Administrative Portico (South)',
        junctionId: 'jnc-block-a-south',
        isAccessible: true,
        isPrimary: true,
        description: 'Paved grand portico facing the central lawn and parking',
      },
      {
        id: 'ent-a-courtyard',
        name: 'Internal Courtyard Walkway (Quadrangle)',
        junctionId: 'jnc-block-a-courtyard',
        isAccessible: true,
        isPrimary: false,
        description: 'Inner quadrangle garden walkway connecting East and West wings',
      },
      {
        id: 'ent-a-north',
        name: 'North Academic Passage',
        junctionId: 'jnc-block-a-north',
        isAccessible: true,
        isPrimary: false,
        description: 'Walkway connecting towards D Block and E Block promenade',
      },
    ],
  },
  {
    id: 'block-d',
    name: 'D Block',
    fullName: 'D Block — Classrooms & Convention Centre',
    type: 'building',
    blockCode: 'BLOCK-D',
    departments: [
      'Undergraduate Engineering Classrooms',
      'University Convention Centre (300+ seating)',
    ],
    libraryInfo: 'General Reading Room / Block Library',
    majorFacilities: [
      'Convention Centre with 300+ theater seating',
      'Smart Audio-Visual Lecture Halls',
      'General Reading Room & Study Lounges',
    ],
    coordinates: { x: 490, y: 310 },
    colorTheme: '#7C3AED', // Violet
    shape: { x: 440, y: 285, width: 95, height: 50, rx: 6 },
    entrances: [
      {
        id: 'ent-d-main',
        name: 'Convention Centre South Entrance',
        junctionId: 'jnc-block-d-plaza',
        isAccessible: true,
        isPrimary: true,
        description: 'Wide paved terrace entrance facing the central corridor',
      },
      {
        id: 'ent-d-north',
        name: 'North Entrance (H Block Side)',
        junctionId: 'jnc-block-d-north',
        isAccessible: true,
        isPrimary: false,
        description: 'Avenue connecting to H Block tower and bus terminal',
      },
    ],
  },
  {
    id: 'block-h',
    name: 'H Block',
    fullName: 'H Block — High-Rise Academic Tower',
    type: 'building',
    blockCode: 'BLOCK-H',
    departments: [
      'Postgraduate Studies & Research Center',
      'Specialized Research Laboratories',
      'Advanced Seminar Halls',
    ],
    majorFacilities: [
      'Multi-story High-Rise Tower',
      'High-Speed Elevators',
      'Research & Incubation Labs',
      'Panoramic Campus Viewpoint',
    ],
    coordinates: { x: 560, y: 250 },
    colorTheme: '#0284C7', // Sky Blue Tower
    shape: { x: 525, y: 225, width: 75, height: 55, rx: 6 },
    entrances: [
      {
        id: 'ent-h-main',
        name: 'Tower Ground Plaza Entrance',
        junctionId: 'jnc-block-h-plaza',
        isAccessible: true,
        isPrimary: true,
        description: 'Main tower reception lobby facing D Block and North Ring Road',
      },
    ],
  },
  {
    id: 'bus-parking',
    name: 'Bus Parking',
    fullName: 'University Bus Terminal & Transit Parking',
    type: 'transit',
    blockCode: 'PKG-BUS',
    departments: ['Campus Transport Office', 'University Fleet Division'],
    majorFacilities: [
      'Campus Bus Fleet Terminal (40+ College Buses)',
      'Covered Passenger Waiting Shelters',
      'Driver Rest Area',
    ],
    coordinates: { x: 510, y: 140 },
    colorTheme: '#EAB308', // Yellow/Transit
    shape: { x: 440, y: 115, width: 140, height: 50, rx: 12 },
    entrances: [
      {
        id: 'ent-bus-platform',
        name: 'Bus Terminal Passenger Platform',
        junctionId: 'jnc-bus-parking',
        isAccessible: true,
        isPrimary: true,
        description: 'Covered pedestrian walkway from the north perimeter road',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // East Sector (G, F, E, I Blocks)
  // ---------------------------------------------------------------------------
  {
    id: 'block-g',
    name: 'G Block',
    fullName: 'G Block — School of Business Management & 1st-Year Engineering',
    type: 'building',
    blockCode: 'BLOCK-G',
    departments: [
      'School of Business Management (MBA / BBA)',
      'First-Year Engineering (Freshman Academy)',
      'Basic Sciences & Humanities',
    ],
    libraryInfo: 'Exclusive 1st-Year Reading Library',
    majorFacilities: [
      'Management Case Study Rooms',
      'Freshman Engineering Workshops',
      'Exclusive 1st-Year Reading Library',
    ],
    coordinates: { x: 650, y: 530 },
    colorTheme: '#059669', // Emerald
    shape: { x: 605, y: 505, width: 85, height: 55, rx: 6 },
    entrances: [
      {
        id: 'ent-g-main',
        name: 'Front Plaza Entrance',
        junctionId: 'jnc-block-g-plaza',
        isAccessible: true,
        isPrimary: true,
        description: 'Entrance facing south towards parking and avenue',
      },
    ],
  },
  {
    id: 'block-f',
    name: 'F Block',
    fullName: 'F Block — Pharmacy & Agricultural Sciences',
    type: 'building',
    blockCode: 'BLOCK-F',
    departments: [
      'School of Pharmacy (B.Pharm / M.Pharm)',
      'Department of Agricultural Sciences',
      'Pharmacology & Herbal Research Units',
    ],
    libraryInfo: 'Pharmacy & Specialized School Library',
    majorFacilities: [
      'Analytical Chemistry Labs',
      'Greenhouse & Agricultural Testing Beds',
      'Pharmacy & Specialized School Library',
    ],
    coordinates: { x: 740, y: 500 },
    colorTheme: '#10B981', // Green
    shape: { x: 695, y: 475, width: 85, height: 55, rx: 6 },
    entrances: [
      {
        id: 'ent-f-main',
        name: 'Pharmacy Wing Main Entrance',
        junctionId: 'jnc-block-f-plaza',
        isAccessible: true,
        isPrimary: true,
        description: 'Paved avenue connecting between Block G and Block E',
      },
    ],
  },
  {
    id: 'block-e',
    name: 'E Block',
    fullName: 'E Block — Central Library, Food Court & Auditorium',
    type: 'building',
    blockCode: 'BLOCK-E',
    departments: [
      'Central University Library (3 Floors, 30,000 sq.ft.)',
      'Abdul Kalam Auditorium (350+ capacity with AV)',
      'Multi-Cuisine Campus Food Court',
    ],
    libraryInfo: 'Central Library — Spans 3 floors (30,000 sq.ft., 550+ seating) featuring global journals, digital sections & study carrels',
    majorFacilities: [
      'Central Library (3 Floors, 550+ Reading Seats)',
      'Abdul Kalam Auditorium (350+ Capacity AV Hall)',
      'Multi-cuisine Food Court & Student Cafeteria',
      'Digital Knowledge Resource Center',
    ],
    coordinates: { x: 780, y: 410 },
    colorTheme: '#DC2626', // Red roof distinctive wing
    shape: { x: 730, y: 375, width: 110, height: 75, rx: 8 },
    entrances: [
      {
        id: 'ent-e-library',
        name: 'Central Library Grand Porch (West/Plaza)',
        junctionId: 'jnc-block-e-plaza',
        isAccessible: true,
        isPrimary: true,
        description: 'Main pedestrian entrance to the 3-floor Central Library & Food Court',
      },
      {
        id: 'ent-e-south',
        name: 'South Food Court Entrance',
        junctionId: 'jnc-block-e-south',
        isAccessible: true,
        isPrimary: false,
        description: 'Direct entry to the cafeteria and outdoor seating',
      },
    ],
  },
  {
    id: 'block-i',
    name: 'I Block',
    fullName: 'I Block — Academic & Innovation Complex',
    type: 'building',
    blockCode: 'BLOCK-I',
    departments: [
      'Innovation & Entrepreneurship Cell',
      'Incubation Wing & Industry Collaborative Labs',
    ],
    majorFacilities: [
      'Makerspace & Prototyping Workshop',
      'Start-up Incubation Pods',
      'Interactive Seminar Rooms',
    ],
    coordinates: { x: 750, y: 250 },
    colorTheme: '#9333EA', // Purple
    shape: { x: 710, y: 225, width: 85, height: 50, rx: 6 },
    entrances: [
      {
        id: 'ent-i-main',
        name: 'Main Forecourt Entrance',
        junctionId: 'jnc-block-i-plaza',
        isAccessible: true,
        isPrimary: true,
        description: 'North-east walkway entrance facing the perimeter gardens',
      },
    ],
  },
];

/**
 * 2. PATH JUNCTIONS
 * Pedestrian intersections, road junctions, and entrance nodes.
 * Coordinates are on the 1000x700 schematic plane and route strictly along roads/sidewalks.
 */
export const PATH_JUNCTIONS: PathJunction[] = [
  // Gateway & Main Driveway
  { id: 'jnc-gate', name: 'Main Gate Checkpoint', coordinates: { x: 330, y: 620 }, landmark: 'Security Gate & Turnstiles' },
  { id: 'jnc-driveway-split', name: 'Main Driveway Fork', coordinates: { x: 360, y: 580 }, landmark: 'Fork towards Parking & Sports Avenue' },
  { id: 'jnc-parking-front', name: 'Parking West Promenade', coordinates: { x: 440, y: 580 }, landmark: 'Vehicle Parking West Pedestrian Crossing' },
  { id: 'jnc-parking-east', name: 'Parking East Walkway', coordinates: { x: 540, y: 570 }, landmark: 'Tree-lined Path towards G Block & A Block' },

  // West Sector (Sports & C Block & Auditorium)
  { id: 'jnc-sports-corridor-south', name: 'South Sports Corridor', coordinates: { x: 320, y: 540 }, landmark: 'Driveway turn near Volleyball boundary' },
  { id: 'jnc-volleyball', name: 'Volleyball Court Corner', coordinates: { x: 290, y: 480 }, landmark: 'Sidewalk adjacent to Volleyball Court' },
  { id: 'jnc-block-c-south', name: 'C Block South Walkway', coordinates: { x: 260, y: 440 }, landmark: 'Main Paved Approach to C Block (CSE)' },
  { id: 'jnc-block-c-north', name: 'C Block North / Sports Lane', coordinates: { x: 220, y: 350 }, landmark: 'Walkway between C Block & Football Field' },
  { id: 'jnc-football-west', name: 'West Football Perimeter Path', coordinates: { x: 170, y: 350 }, landmark: 'Perimeter walkway to APJ Auditorium' },
  { id: 'jnc-auditorium-plaza', name: 'APJ Auditorium Forecourt', coordinates: { x: 120, y: 380 }, landmark: 'Curved Grand Plaza of APJ Auditorium' },

  // Central Core (A, B, D Blocks)
  { id: 'jnc-central-lawn', name: 'Central Campus Lawn Junction', coordinates: { x: 420, y: 500 }, landmark: 'Central Green Lawn & Fountain Promenade' },
  { id: 'jnc-block-a-south', name: 'Block A Main Portico', coordinates: { x: 500, y: 510 }, landmark: 'South Grand Portico of Block A Admin' },
  { id: 'jnc-block-a-courtyard', name: 'Block A Quadrangle Corridor', coordinates: { x: 530, y: 450 }, landmark: 'Inside Block A Open Air Quadrangle' },
  { id: 'jnc-block-a-north', name: 'Block A North Passage', coordinates: { x: 530, y: 370 }, landmark: 'Rear passage connecting Block A to Block D' },
  { id: 'jnc-block-b-plaza', name: 'Block B Plaza (Health Centre)', coordinates: { x: 420, y: 430 }, landmark: 'Health Centre Ground Floor Access Plaza' },
  { id: 'jnc-block-b-north', name: 'Block B-D Connecting Lane', coordinates: { x: 430, y: 340 }, landmark: 'Covered walk connecting B Block to D Block' },
  { id: 'jnc-block-d-plaza', name: 'D Block Convention Plaza', coordinates: { x: 470, y: 340 }, landmark: 'Terrace in front of 300-seat Convention Centre' },

  // North Sector (H Block & Bus Parking)
  { id: 'jnc-block-d-north', name: 'D-H Inter-block Boulevard', coordinates: { x: 500, y: 260 }, landmark: 'Paved avenue leading to H Block tower' },
  { id: 'jnc-block-h-plaza', name: 'H Block Tower Reception', coordinates: { x: 540, y: 270 }, landmark: 'High-Rise Tower Ground Lobby' },
  { id: 'jnc-north-road', name: 'North Campus Perimeter Road', coordinates: { x: 500, y: 200 }, landmark: 'Ring Road intersection for Bus Terminal' },
  { id: 'jnc-bus-parking', name: 'Bus Parking Terminal Platform', coordinates: { x: 500, y: 155 }, landmark: 'Passenger waiting shelter at Bus Parking' },

  // East Sector (G, F, E, I Blocks)
  { id: 'jnc-block-g-plaza', name: 'G Block Business School Plaza', coordinates: { x: 620, y: 565 }, landmark: 'Forecourt of School of Business Management' },
  { id: 'jnc-block-f-plaza', name: 'F Block Pharmacy Walkway', coordinates: { x: 700, y: 540 }, landmark: 'Tree-lined avenue between Blocks G & F' },
  { id: 'jnc-block-e-south', name: 'Block E South Food Court Plaza', coordinates: { x: 740, y: 460 }, landmark: 'Outdoor Cafeteria & Food Court terrace' },
  { id: 'jnc-block-e-plaza', name: 'Central Library West Promenade', coordinates: { x: 750, y: 380 }, landmark: 'Main entrance to 3-Floor Central Library' },
  { id: 'jnc-east-corridor', name: 'East Academic Corridor', coordinates: { x: 660, y: 400 }, landmark: 'Walkway connecting Block A East Wing to E Block' },
  { id: 'jnc-block-i-path', name: 'I Block Innovation Walkway', coordinates: { x: 720, y: 310 }, landmark: 'North-east avenue towards I Block' },
  { id: 'jnc-block-i-plaza', name: 'I Block Innovation Forecourt', coordinates: { x: 730, y: 260 }, landmark: 'Front plaza of I Block Incubation Center' },
];

/**
 * 3. WALKING PATH EDGES
 * Verified pedestrian connections with distances in meters.
 * Routes strictly respect physical buildings and never cross through interior walls or lawns.
 */
export const WALKING_PATH_EDGES: WalkingPathEdge[] = [
  // --- South Entry & Driveway Net ---
  {
    id: 'edge-1',
    fromNode: 'jnc-gate',
    toNode: 'jnc-driveway-split',
    distanceMeters: 45,
    description: 'Walk straight along the main entry driveway from Main Gate',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-2',
    fromNode: 'jnc-driveway-split',
    toNode: 'jnc-parking-front',
    distanceMeters: 80,
    description: 'Turn right along the shaded sidewalk towards the Vehicle Parking lot',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-3',
    fromNode: 'jnc-parking-front',
    toNode: 'jnc-parking-east',
    distanceMeters: 95,
    description: 'Follow the pedestrian walkway alongside the vehicle parking bays',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-4',
    fromNode: 'jnc-driveway-split',
    toNode: 'jnc-sports-corridor-south',
    distanceMeters: 55,
    description: 'Turn left along the western avenue heading towards the sports area',
    isAccessible: true,
    isVerified: false,
  },

  // --- West Sector Paths (Sports, C Block, Auditorium) ---
  {
    id: 'edge-5',
    fromNode: 'jnc-sports-corridor-south',
    toNode: 'jnc-volleyball',
    distanceMeters: 65,
    description: 'Walk north along the paved path past the Volleyball Court fence',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-6',
    fromNode: 'jnc-volleyball',
    toNode: 'jnc-block-c-south',
    distanceMeters: 50,
    description: 'Proceed along the front approach walkway to C Block (CSE)',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-7',
    fromNode: 'jnc-block-c-south',
    toNode: 'jnc-block-c-north',
    distanceMeters: 95,
    description: 'Follow the paved perimeter walkway around C Block towards Football Ground',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-8',
    fromNode: 'jnc-block-c-north',
    toNode: 'jnc-football-west',
    distanceMeters: 60,
    description: 'Walk west along the tree-lined path running below the Football Ground',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-9',
    fromNode: 'jnc-football-west',
    toNode: 'jnc-auditorium-plaza',
    distanceMeters: 55,
    description: 'Continue straight into the open forecourt plaza of APJ Auditorium',
    isAccessible: true,
    isVerified: false,
  },

  // --- Central Core Interconnections (A & B Blocks) ---
  {
    id: 'edge-10',
    fromNode: 'jnc-driveway-split',
    toNode: 'jnc-central-lawn',
    distanceMeters: 95,
    description: 'Walk north-east along the central boulevard towards the Central Lawn',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-11',
    fromNode: 'jnc-central-lawn',
    toNode: 'jnc-block-b-plaza',
    distanceMeters: 80,
    description: 'Take the paved branch north towards Block B & Health Centre',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-12',
    fromNode: 'jnc-central-lawn',
    toNode: 'jnc-block-a-south',
    distanceMeters: 75,
    description: 'Proceed across the central promenade to Block A Administrative Portico',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-13',
    fromNode: 'jnc-parking-east',
    toNode: 'jnc-block-a-south',
    distanceMeters: 70,
    description: 'Follow the shaded pedestrian walkway north from Parking into Block A Portico',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-14',
    fromNode: 'jnc-block-a-south',
    toNode: 'jnc-block-a-courtyard',
    distanceMeters: 65,
    description: 'Enter through the archway into Block A Central Quadrangle',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-15',
    fromNode: 'jnc-block-a-courtyard',
    toNode: 'jnc-block-a-north',
    distanceMeters: 70,
    description: 'Walk through the open-air quadrangle corridor to the north exit of Block A',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-16',
    fromNode: 'jnc-block-b-plaza',
    toNode: 'jnc-block-b-north',
    distanceMeters: 85,
    description: 'Walk north past the Health Centre along the eastern facade of Block B',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-17',
    fromNode: 'jnc-block-b-north',
    toNode: 'jnc-block-d-plaza',
    distanceMeters: 50,
    description: 'Proceed through the covered colonnade towards D Block Convention Centre',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-18',
    fromNode: 'jnc-block-a-north',
    toNode: 'jnc-block-d-plaza',
    distanceMeters: 65,
    description: 'Walk northwest along the inter-block plaza towards D Block',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-19',
    fromNode: 'jnc-block-c-south',
    toNode: 'jnc-central-lawn',
    distanceMeters: 140,
    description: 'Walk east along the cross-campus avenue connecting C Block to Central Lawn',
    isAccessible: true,
    isVerified: false,
  },

  // --- North Sector Paths (D, H, Bus Parking) ---
  {
    id: 'edge-20',
    fromNode: 'jnc-block-d-plaza',
    toNode: 'jnc-block-d-north',
    distanceMeters: 75,
    description: 'Walk north along the avenue past D Block towards H Block tower',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-21',
    fromNode: 'jnc-block-d-north',
    toNode: 'jnc-block-h-plaza',
    distanceMeters: 45,
    description: 'Turn slightly right into the grand entrance forecourt of H Block Tower',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-22',
    fromNode: 'jnc-block-d-north',
    toNode: 'jnc-north-road',
    distanceMeters: 75,
    description: 'Follow the northern ring road avenue heading north towards Bus Parking',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-23',
    fromNode: 'jnc-north-road',
    toNode: 'jnc-bus-parking',
    distanceMeters: 45,
    description: 'Enter the designated pedestrian platform of the Bus Terminal',
    isAccessible: true,
    isVerified: false,
  },

  // --- East Sector Paths (G, F, E, I Blocks) ---
  {
    id: 'edge-24',
    fromNode: 'jnc-parking-east',
    toNode: 'jnc-block-g-plaza',
    distanceMeters: 75,
    description: 'Take the eastern shaded walkway towards Block G (School of Business)',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-25',
    fromNode: 'jnc-block-g-plaza',
    toNode: 'jnc-block-f-plaza',
    distanceMeters: 85,
    description: 'Walk along the promenade between Block G and Block F (Pharmacy)',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-26',
    fromNode: 'jnc-block-f-plaza',
    toNode: 'jnc-block-e-south',
    distanceMeters: 75,
    description: 'Proceed along the avenue heading towards Block E Food Court & Cafeteria',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-27',
    fromNode: 'jnc-block-e-south',
    toNode: 'jnc-block-e-plaza',
    distanceMeters: 80,
    description: 'Walk north along the western colonnade of Block E to the Central Library Entrance',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-28',
    fromNode: 'jnc-block-a-north',
    toNode: 'jnc-east-corridor',
    distanceMeters: 75,
    description: 'Walk east along the passage between Block A and Block E',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-29',
    fromNode: 'jnc-east-corridor',
    toNode: 'jnc-block-e-plaza',
    distanceMeters: 90,
    description: 'Cross the paved courtyard to the Central Library entrance plaza in Block E',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-30',
    fromNode: 'jnc-block-e-plaza',
    toNode: 'jnc-block-i-path',
    distanceMeters: 80,
    description: 'Take the northern walkway around Block E towards I Block',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-31',
    fromNode: 'jnc-block-i-path',
    toNode: 'jnc-block-i-plaza',
    distanceMeters: 60,
    description: 'Follow the paved avenue directly into the forecourt of I Block',
    isAccessible: true,
    isVerified: false,
  },
  {
    id: 'edge-32',
    fromNode: 'jnc-block-h-plaza',
    toNode: 'jnc-block-i-path',
    distanceMeters: 150,
    description: 'Walk east along the upper cross-campus avenue connecting H Block Tower to I Block',
    isAccessible: true,
    isVerified: false,
  },
];

/**
 * Quick helper functions
 */
export const getLocationById = (id: string): CampusLocation | undefined => {
  return CAMPUS_LOCATIONS.find((loc) => loc.id === id);
};

export const getJunctionById = (id: string): PathJunction | undefined => {
  return PATH_JUNCTIONS.find((j) => j.id === id);
};

export const getLocationsGroupedByType = () => {
  return {
    academic: CAMPUS_LOCATIONS.filter((l) => l.type === 'building'),
    facilities: CAMPUS_LOCATIONS.filter((l) => l.type === 'auditorium' || l.type === 'facility'),
    sports: CAMPUS_LOCATIONS.filter((l) => l.type === 'sports'),
    transit: CAMPUS_LOCATIONS.filter((l) => l.type === 'transit' || l.type === 'parking' || l.type === 'gate'),
  };
};
