/**
 * Anurag University - 3D Campus Spatial & Mesh Dataset
 * 
 * Provides 3D world coordinates, conceptual building geometry parameters,
 * road and walkway meshes, landscaping elements, and camera perspectives.
 * 
 * Coordinate System:
 * - Center (0, 0, 0) corresponds to Central Campus Lawn & Fountain.
 * - X Axis: West (-X) to East (+X) [APJ Auditorium to Block E / I Block]
 * - Y Axis: Elevation / Height (0 = Ground Level, +Y = Up)
 * - Z Axis: North (-Z) to South (+Z) [Bus Parking / H Block to Main Gate / Parking]
 */

import { CAMPUS_LOCATIONS, PATH_JUNCTIONS } from './campusMapData.ts';
import type { 
  Building3DModel, 
  Position3D, 
  CameraPerspectiveMode, 
  DataVerificationStatus 
} from '../types';

/**
 * World Coordinate Scaler
 * Converts 2D schematic coordinates (1000x700) to 3D world coordinates
 */
export function to3DCoordinates(x2d: number, y2d: number, height: number = 0): Position3D {
  // Center: (500, 380), Scale: 0.6
  return {
    x: Number(((x2d - 500) * 0.6).toFixed(2)),
    y: height,
    z: Number(((y2d - 380) * 0.6).toFixed(2)),
  };
}

export interface Building3DSpec {
  locationId: string;
  name: string;
  blockCode: string;
  position: Position3D;
  dimensions: { width: number; height: number; depth: number };
  modelType: Building3DModel['modelType'];
  stories: number;
  wallColor: string;
  roofColor: string;
  accentColor: string;
  roofType: 'flat' | 'curved' | 'hipped' | 'quad_open';
  rotationY: number; // in radians
  verificationStatus: DataVerificationStatus;
  description: string;
}

/**
 * 3D Conceptual Geometry Specs for all 15 identified locations from the aerial photo
 */
export const CAMPUS_3D_BUILDINGS: Record<string, Building3DSpec> = {
  // 1. APJ Auditorium (West) - Curved Roof Distinctive Hall
  'auditorium-apj': {
    locationId: 'auditorium-apj',
    name: 'APJ Auditorium',
    blockCode: 'AUD',
    position: to3DCoordinates(120, 370, 0),
    dimensions: { width: 58, height: 16, depth: 44 },
    modelType: 'curved_auditorium',
    stories: 2,
    wallColor: '#F8FAFC',
    roofColor: '#DC2626', // Red barrel roof
    accentColor: '#991B1B',
    roofType: 'curved',
    rotationY: 0,
    verificationStatus: 'approximate',
    description: 'Dr. A.P.J. Abdul Kalam Memorial Auditorium with curved theatrical barrel roof and grand front portico.',
  },

  // 2. Football Court (North-West) - Green athletic field
  'court-football': {
    locationId: 'court-football',
    name: 'Football Court',
    blockCode: 'SPT-FB',
    position: to3DCoordinates(280, 290, 0),
    dimensions: { width: 84, height: 0.6, depth: 44 },
    modelType: 'sports_field',
    stories: 1,
    wallColor: '#15803D',
    roofColor: '#16A34A',
    accentColor: '#FFFFFF',
    roofType: 'flat',
    rotationY: 0,
    verificationStatus: 'verified',
    description: 'Full-size green athletic football turf with perimeter line markings and goalpost frames.',
  },

  // 3. C Block (West-Central) - CSE & IT Long Wing
  'block-c': {
    locationId: 'block-c',
    name: 'C Block',
    blockCode: 'BLOCK-C',
    position: to3DCoordinates(260, 400, 0),
    dimensions: { width: 88, height: 14, depth: 30 },
    modelType: 'box',
    stories: 2,
    wallColor: '#F1F5F9',
    roofColor: '#2563EB', // Blue roof trim
    accentColor: '#3B82F6',
    roofType: 'flat',
    rotationY: 0,
    verificationStatus: 'approximate',
    description: 'Oldest Academic Wing housing Computer Science & Engineering (CSE) and IT departmental library.',
  },

  // 4. Volleyball Court (South-West) - Sand/Clay court
  'court-volleyball': {
    locationId: 'court-volleyball',
    name: 'Volleyball Court',
    blockCode: 'SPT-VB',
    position: to3DCoordinates(310, 500, 0),
    dimensions: { width: 40, height: 0.6, depth: 26 },
    modelType: 'sports_court',
    stories: 1,
    wallColor: '#D97706',
    roofColor: '#F59E0B',
    accentColor: '#FFFFFF',
    roofType: 'flat',
    rotationY: 0,
    verificationStatus: 'verified',
    description: 'Outdoor volleyball court with clay surface, center net posts, and perimeter safety borders.',
  },

  // 5. Main Gate (South) - Entrance Arch & Security
  'gate-main': {
    locationId: 'gate-main',
    name: 'Main Gate',
    blockCode: 'GATE',
    position: to3DCoordinates(330, 620, 0),
    dimensions: { width: 36, height: 9, depth: 10 },
    modelType: 'arch_gate',
    stories: 1,
    wallColor: '#475569',
    roofColor: '#1E293B',
    accentColor: '#F59E0B',
    roofType: 'flat',
    rotationY: 0,
    verificationStatus: 'verified',
    description: 'Main campus security gate featuring monumental pylons, security checkpoint, and pedestrian portal.',
  },

  // 6. Parking (South-Central) - Visitor & Faculty bays
  'parking-main': {
    locationId: 'parking-main',
    name: 'Parking',
    blockCode: 'PKG-1',
    position: to3DCoordinates(480, 600, 0),
    dimensions: { width: 72, height: 1.2, depth: 32 },
    modelType: 'parking_lot',
    stories: 1,
    wallColor: '#334155',
    roofColor: '#0D9488',
    accentColor: '#FFFFFF',
    roofType: 'flat',
    rotationY: 0,
    verificationStatus: 'verified',
    description: 'Paved vehicle parking area with shaded canopy bays and pedestrian walkway connections.',
  },

  // 7. B Block (Central-West) - Health Centre & Labs
  'block-b': {
    locationId: 'block-b',
    name: 'B Block',
    blockCode: 'BLOCK-B',
    position: to3DCoordinates(420, 390, 0),
    dimensions: { width: 46, height: 16, depth: 36 },
    modelType: 'box',
    stories: 3,
    wallColor: '#F8FAFC',
    roofColor: '#4F46E5', // Indigo
    accentColor: '#10B981', // Health Centre green cross accent
    roofType: 'flat',
    rotationY: 0,
    verificationStatus: 'approximate',
    description: 'B Block housing 24/7 Campus Health Centre on Ground Floor, engineering labs, and workshops.',
  },

  // 8. A Block (Central) - Engineering Quadrangle with Courtyard
  'block-a': {
    locationId: 'block-a',
    name: 'A Block',
    blockCode: 'BLOCK-A',
    position: to3DCoordinates(530, 450, 0),
    dimensions: { width: 84, height: 20, depth: 56 },
    modelType: 'quadrangle_courtyard',
    stories: 4,
    wallColor: '#FFFFFF',
    roofColor: '#DC2626', // Red roof distinctive quadrangle
    accentColor: '#64748B',
    roofType: 'quad_open',
    rotationY: 0,
    verificationStatus: 'approximate',
    description: 'Administrative & Engineering headquarters featuring an iconic 4-story quadrangle surrounding an open courtyard.',
  },

  // 9. D Block (Central-North) - Convention Centre
  'block-d': {
    locationId: 'block-d',
    name: 'D Block',
    blockCode: 'BLOCK-D',
    position: to3DCoordinates(490, 310, 0),
    dimensions: { width: 56, height: 17, depth: 30 },
    modelType: 'box',
    stories: 3,
    wallColor: '#F8FAFC',
    roofColor: '#7C3AED', // Purple
    accentColor: '#A855F7',
    roofType: 'flat',
    rotationY: 0,
    verificationStatus: 'approximate',
    description: 'D Block academic wing hosting the 300+ seat University Convention Centre and lecture halls.',
  },

  // 10. H Block (North) - Tall Academic Tower
  'block-h': {
    locationId: 'block-h',
    name: 'H Block',
    blockCode: 'BLOCK-H',
    position: to3DCoordinates(560, 250, 0),
    dimensions: { width: 46, height: 38, depth: 34 },
    modelType: 'tower',
    stories: 7,
    wallColor: '#F0F9FF',
    roofColor: '#0284C7', // Sky Blue High-Rise
    accentColor: '#38BDF8',
    roofType: 'flat',
    rotationY: 0,
    verificationStatus: 'approximate',
    description: 'Tallest high-rise academic tower on campus housing postgraduate studies, research labs, and rooftop observation terrace.',
  },

  // 11. Bus Parking (Far North) - Bus Fleet Terminal
  'bus-parking': {
    locationId: 'bus-parking',
    name: 'Bus Parking',
    blockCode: 'PKG-BUS',
    position: to3DCoordinates(510, 140, 0),
    dimensions: { width: 84, height: 4, depth: 30 },
    modelType: 'bus_terminal',
    stories: 1,
    wallColor: '#E2E8F0',
    roofColor: '#EAB308', // Transit Yellow
    accentColor: '#CA8A04',
    roofType: 'flat',
    rotationY: 0,
    verificationStatus: 'verified',
    description: 'University bus transit terminal with covered passenger shelters and 40+ fleet bus staging bays.',
  },

  // 12. G Block (South-East) - Business School
  'block-g': {
    locationId: 'block-g',
    name: 'G Block',
    blockCode: 'BLOCK-G',
    position: to3DCoordinates(650, 530, 0),
    dimensions: { width: 52, height: 16, depth: 34 },
    modelType: 'box',
    stories: 3,
    wallColor: '#F8FAFC',
    roofColor: '#059669', // Emerald
    accentColor: '#10B981',
    roofType: 'flat',
    rotationY: 0,
    verificationStatus: 'approximate',
    description: 'School of Business Management (MBA/BBA) and Freshman Academy with specialized 1st-Year library.',
  },

  // 13. F Block (East) - Pharmacy & Agriculture
  'block-f': {
    locationId: 'block-f',
    name: 'F Block',
    blockCode: 'BLOCK-F',
    position: to3DCoordinates(740, 500, 0),
    dimensions: { width: 52, height: 16, depth: 34 },
    modelType: 'box',
    stories: 3,
    wallColor: '#F8FAFC',
    roofColor: '#10B981', // Green
    accentColor: '#059669',
    roofType: 'flat',
    rotationY: 0,
    verificationStatus: 'approximate',
    description: 'School of Pharmacy and Agricultural Sciences with chemistry research labs and herbal greenhouse.',
  },

  // 14. E Block (East-Central) - Central Library & Food Court
  'block-e': {
    locationId: 'block-e',
    name: 'E Block',
    blockCode: 'BLOCK-E',
    position: to3DCoordinates(780, 410, 0),
    dimensions: { width: 66, height: 22, depth: 46 },
    modelType: 'box',
    stories: 3,
    wallColor: '#FFFFFF',
    roofColor: '#DC2626', // Red roof distinctive building
    accentColor: '#F59E0B',
    roofType: 'flat',
    rotationY: 0,
    verificationStatus: 'approximate',
    description: '3-Story Central University Library (30,000 sq.ft., 550+ seats), Food Court, and Abdul Kalam AV Hall.',
  },

  // 15. I Block (North-East) - Innovation Complex
  'block-i': {
    locationId: 'block-i',
    name: 'I Block',
    blockCode: 'BLOCK-I',
    position: to3DCoordinates(750, 250, 0),
    dimensions: { width: 52, height: 16, depth: 32 },
    modelType: 'box',
    stories: 3,
    wallColor: '#FAF5FF',
    roofColor: '#9333EA', // Purple
    accentColor: '#A855F7',
    roofType: 'flat',
    rotationY: 0,
    verificationStatus: 'approximate',
    description: 'Innovation & Incubation Complex housing start-up incubation pods, makerspaces, and prototype labs.',
  },
};

/**
 * Landscape trees and park foliage positions
 */
export const CAMPUS_TREES: Position3D[] = [
  // Central Lawn perimeter
  { x: -50, y: 0, z: 60 },
  { x: -30, y: 0, z: 80 },
  { x: -10, y: 0, z: 90 },
  { x: 10, y: 0, z: 90 },
  { x: 30, y: 0, z: 80 },
  { x: 50, y: 0, z: 60 },
  // West Avenue trees
  { x: -160, y: 0, z: 40 },
  { x: -170, y: 0, z: 10 },
  { x: -170, y: 0, z: -20 },
  { x: -160, y: 0, z: -50 },
  // East Avenue trees (E & F Blocks)
  { x: 120, y: 0, z: 40 },
  { x: 130, y: 0, z: 10 },
  { x: 130, y: 0, z: -20 },
  { x: 120, y: 0, z: -50 },
  // North garden near D & H blocks
  { x: -10, y: 0, z: -60 },
  { x: 10, y: 0, z: -70 },
  { x: 60, y: 0, z: -60 },
  { x: 90, y: 0, z: -70 },
];

/**
 * Camera preset views
 */
export const CAMERA_PRESETS: Record<CameraPerspectiveMode, { position: Position3D; target: Position3D }> = {
  birds_eye: {
    position: { x: 0, y: 340, z: 140 },
    target: { x: 0, y: 0, z: -10 },
  },
  isometric: {
    position: { x: 180, y: 190, z: 220 },
    target: { x: 10, y: 0, z: -10 },
  },
  ground: {
    position: { x: -102, y: 12, z: 175 }, // Just inside Main Gate facing north
    target: { x: -20, y: 8, z: 20 },
  },
  step_guided: {
    position: { x: 0, y: 60, z: 60 },
    target: { x: 0, y: 0, z: 0 },
  },
};

/**
 * Helper to get 3D position of any location
 */
export function getLocation3DPosition(locationId: string): Position3D | null {
  const spec = CAMPUS_3D_BUILDINGS[locationId];
  if (spec) return spec.position;
  const loc = CAMPUS_LOCATIONS.find((l) => l.id === locationId);
  if (loc) return to3DCoordinates(loc.coordinates.x, loc.coordinates.y);
  return null;
}

/**
 * Helper to get 3D position of any junction
 */
export function getJunction3DPosition(junctionId: string, height: number = 0.6): Position3D | null {
  const junc = PATH_JUNCTIONS.find((j) => j.id === junctionId);
  if (junc) return to3DCoordinates(junc.coordinates.x, junc.coordinates.y, height);
  return null;
}
