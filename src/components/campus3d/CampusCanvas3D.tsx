import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { 
  CAMPUS_3D_BUILDINGS, 
  CAMPUS_TREES, 
  CAMERA_PRESETS,
  to3DCoordinates,
  type Building3DSpec
} from '../../data/campus3DData';
import { 
  PATH_JUNCTIONS, 
  WALKING_PATH_EDGES 
} from '../../data/campusMapData';
import type { 
  CampusLocation, 
  CampusRouteResult, 
  CameraPerspectiveMode, 
  Position3D 
} from '../../types';
import { 
  Compass, 
  Eye, 
  RotateCcw, 
  Layers, 
  ZoomIn, 
  ZoomOut, 
  Crosshair, 
  AlertTriangle,
  Sparkles,
  ChevronRight,
  TreePine
} from 'lucide-react';

interface CampusCanvas3DProps {
  selectedLocation: CampusLocation | null;
  onSelectBuilding: (locationId: string) => void;
  activeRoute: CampusRouteResult | null;
  startLocationId: string;
  destLocationId: string;
  currentStepIndex?: number;
  onStepChange?: (index: number) => void;
  cameraMode: CameraPerspectiveMode;
  onCameraModeChange: (mode: CameraPerspectiveMode) => void;
}

interface ScreenLabel {
  id: string;
  name: string;
  blockCode: string;
  screenX: number;
  screenY: number;
  visible: boolean;
  distance: number;
  isStart: boolean;
  isDest: boolean;
  isSelected: boolean;
}

export const CampusCanvas3D: React.FC<CampusCanvas3DProps> = ({
  selectedLocation,
  onSelectBuilding,
  activeRoute,
  startLocationId,
  destLocationId,
  currentStepIndex = 0,
  cameraMode,
  onCameraModeChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Three.js internal references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());

  // Interactive Meshes
  const buildingMeshGroupMap = useRef<Map<string, THREE.Group>>(new Map());
  const clickableMeshesRef = useRef<THREE.Mesh[]>([]);
  const routeGroupRef = useRef<THREE.Group | null>(null);
  const flowParticleRef = useRef<THREE.Mesh | null>(null);

  // Camera Animation Transition State
  const cameraAnimRef = useRef<{
    isAnimating: boolean;
    startTime: number;
    duration: number;
    startPos: THREE.Vector3;
    targetPos: THREE.Vector3;
    startLookAt: THREE.Vector3;
    targetLookAt: THREE.Vector3;
  } | null>(null);

  // UI State
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [screenLabels, setScreenLabels] = useState<ScreenLabel[]>([]);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [showTrees, setShowTrees] = useState<boolean>(true);

  // Camera transition helper
  const animateCameraTo = useCallback((targetPos: Position3D, targetLookAt: Position3D, duration: number = 1000) => {
    if (!cameraRef.current || !controlsRef.current) return;

    cameraAnimRef.current = {
      isAnimating: true,
      startTime: performance.now(),
      duration,
      startPos: cameraRef.current.position.clone(),
      targetPos: new THREE.Vector3(targetPos.x, targetPos.y, targetPos.z),
      startLookAt: controlsRef.current.target.clone(),
      targetLookAt: new THREE.Vector3(targetLookAt.x, targetLookAt.y, targetLookAt.z),
    };
  }, []);

  // 1. Procedural Building Model Generators
  const createBuildingMesh = (spec: Building3DSpec): THREE.Group => {
    const group = new THREE.Group();
    group.name = `building_${spec.locationId}`;
    group.userData = { locationId: spec.locationId, spec };
    group.position.set(spec.position.x, spec.position.y, spec.position.z);
    if (spec.rotationY) group.rotation.y = spec.rotationY;

    const { width, height, depth } = spec.dimensions;

    // Materials
    const wallMaterial = new THREE.MeshLambertMaterial({
      color: new THREE.Color(spec.wallColor),
      reflectivity: 0.2,
    });
    const roofMaterial = new THREE.MeshLambertMaterial({
      color: new THREE.Color(spec.roofColor),
      reflectivity: 0.1,
    });
    const accentMaterial = new THREE.MeshLambertMaterial({
      color: new THREE.Color(spec.accentColor),
    });
    const windowMaterial = new THREE.MeshLambertMaterial({
      color: new THREE.Color('#38BDF8'),
      emissive: new THREE.Color('#0369A1'),
      emissiveIntensity: 0.2,
    });

    switch (spec.modelType) {
      // -------------------------------------------------------------
      // Arch Gate (Main Gate)
      // -------------------------------------------------------------
      case 'arch_gate': {
        // Left Pylon
        const pylonGeo = new THREE.BoxGeometry(4, height, 4);
        const leftPylon = new THREE.Mesh(pylonGeo, wallMaterial);
        leftPylon.position.set(-width / 2 + 3, height / 2, 0);
        leftPylon.castShadow = true;
        group.add(leftPylon);
        clickableMeshesRef.current.push(leftPylon);

        // Right Pylon
        const rightPylon = new THREE.Mesh(pylonGeo, wallMaterial);
        rightPylon.position.set(width / 2 - 3, height / 2, 0);
        rightPylon.castShadow = true;
        group.add(rightPylon);
        clickableMeshesRef.current.push(rightPylon);

        // Top Spanning Arch Beam
        const beamGeo = new THREE.BoxGeometry(width, 2.5, 5);
        const beam = new THREE.Mesh(beamGeo, roofMaterial);
        beam.position.set(0, height + 1, 0);
        beam.castShadow = true;
        group.add(beam);
        clickableMeshesRef.current.push(beam);

        // Security Guard Cabin
        const cabinGeo = new THREE.BoxGeometry(6, 4, 6);
        const cabin = new THREE.Mesh(cabinGeo, wallMaterial);
        cabin.position.set(0, 2, 0);
        cabin.castShadow = true;
        group.add(cabin);
        clickableMeshesRef.current.push(cabin);

        // Entrance Portico Plinth
        const plinthGeo = new THREE.BoxGeometry(width + 4, 0.4, depth + 4);
        const plinth = new THREE.Mesh(plinthGeo, new THREE.MeshLambertMaterial({ color: '#64748B' }));
        plinth.position.set(0, 0.2, 0);
        group.add(plinth);
        break;
      }

      // -------------------------------------------------------------
      // Quadrangle with Open Courtyard (A Block)
      // -------------------------------------------------------------
      case 'quadrangle_courtyard': {
        const wallThickness = 12;
        const courtWidth = width - wallThickness * 2;
        const courtDepth = depth - wallThickness * 2;

        // North Wing
        const nWingGeo = new THREE.BoxGeometry(width, height, wallThickness);
        const nWing = new THREE.Mesh(nWingGeo, wallMaterial);
        nWing.position.set(0, height / 2, -depth / 2 + wallThickness / 2);
        nWing.castShadow = true;
        group.add(nWing);
        clickableMeshesRef.current.push(nWing);

        // South Wing (Administrative Entrance Front)
        const sWingGeo = new THREE.BoxGeometry(width, height, wallThickness);
        const sWing = new THREE.Mesh(sWingGeo, wallMaterial);
        sWing.position.set(0, height / 2, depth / 2 - wallThickness / 2);
        sWing.castShadow = true;
        group.add(sWing);
        clickableMeshesRef.current.push(sWing);

        // West Wing
        const wWingGeo = new THREE.BoxGeometry(wallThickness, height, courtDepth);
        const wWing = new THREE.Mesh(wWingGeo, wallMaterial);
        wWing.position.set(-width / 2 + wallThickness / 2, height / 2, 0);
        wWing.castShadow = true;
        group.add(wWing);
        clickableMeshesRef.current.push(wWing);

        // East Wing
        const eWingGeo = new THREE.BoxGeometry(wallThickness, height, courtDepth);
        const eWing = new THREE.Mesh(eWingGeo, wallMaterial);
        eWing.position.set(width / 2 - wallThickness / 2, height / 2, 0);
        eWing.castShadow = true;
        group.add(eWing);
        clickableMeshesRef.current.push(eWing);

        // Red Roof Borders
        const roofTrimGeoN = new THREE.BoxGeometry(width + 2, 1.5, wallThickness + 2);
        const roofTrimN = new THREE.Mesh(roofTrimGeoN, roofMaterial);
        roofTrimN.position.set(0, height + 0.75, -depth / 2 + wallThickness / 2);
        group.add(roofTrimN);

        const roofTrimGeoS = new THREE.BoxGeometry(width + 2, 1.5, wallThickness + 2);
        const roofTrimS = new THREE.Mesh(roofTrimGeoS, roofMaterial);
        roofTrimS.position.set(0, height + 0.75, depth / 2 - wallThickness / 2);
        group.add(roofTrimS);

        // Inner Courtyard Grass Garden Lawn
        const courtGardenGeo = new THREE.BoxGeometry(courtWidth, 0.3, courtDepth);
        const courtGarden = new THREE.Mesh(
          courtGardenGeo,
          new THREE.MeshLambertMaterial({ color: '#22C55E' })
        );
        courtGarden.position.set(0, 0.15, 0);
        group.add(courtGarden);

        // South Grand Portico Entrance Canopy
        const porticoGeo = new THREE.BoxGeometry(22, 6, 8);
        const portico = new THREE.Mesh(porticoGeo, accentMaterial);
        portico.position.set(0, 3, depth / 2 + 3);
        portico.castShadow = true;
        group.add(portico);
        clickableMeshesRef.current.push(portico);
        break;
      }

      // -------------------------------------------------------------
      // Tall High-Rise Academic Tower (H Block)
      // -------------------------------------------------------------
      case 'tower': {
        // Main Tower Body (7 stories)
        const towerGeo = new THREE.BoxGeometry(width, height, depth);
        const tower = new THREE.Mesh(towerGeo, wallMaterial);
        tower.position.set(0, height / 2, 0);
        tower.castShadow = true;
        group.add(tower);
        clickableMeshesRef.current.push(tower);

        // Floor bands
        for (let i = 1; i < spec.stories; i++) {
          const bandY = (height / spec.stories) * i;
          const bandGeo = new THREE.BoxGeometry(width + 0.8, 0.6, depth + 0.8);
          const band = new THREE.Mesh(bandGeo, accentMaterial);
          band.position.set(0, bandY, 0);
          group.add(band);
        }

        // Window Rows (Glass Curtain Wall effect)
        for (let i = 0; i < spec.stories; i++) {
          const winY = (height / spec.stories) * (i + 0.5);
          const winGeo = new THREE.BoxGeometry(width - 4, 1.8, depth + 0.2);
          const winMesh = new THREE.Mesh(winGeo, windowMaterial);
          winMesh.position.set(0, winY, 0);
          group.add(winMesh);
        }

        // Rooftop Observation Terrace Cap
        const roofCapGeo = new THREE.BoxGeometry(width * 0.7, 4, depth * 0.7);
        const roofCap = new THREE.Mesh(roofCapGeo, roofMaterial);
        roofCap.position.set(0, height + 2, 0);
        roofCap.castShadow = true;
        group.add(roofCap);
        clickableMeshesRef.current.push(roofCap);

        // Tower Reception Portico
        const porticoGeo = new THREE.BoxGeometry(16, 5, 6);
        const portico = new THREE.Mesh(porticoGeo, accentMaterial);
        portico.position.set(0, 2.5, depth / 2 + 2);
        group.add(portico);
        break;
      }

      // -------------------------------------------------------------
      // Curved Roof Auditorium (APJ Auditorium)
      // -------------------------------------------------------------
      case 'curved_auditorium': {
        // Lower Auditorium Hall
        const hallHeight = height * 0.65;
        const hallGeo = new THREE.BoxGeometry(width, hallHeight, depth);
        const hall = new THREE.Mesh(hallGeo, wallMaterial);
        hall.position.set(0, hallHeight / 2, 0);
        hall.castShadow = true;
        group.add(hall);
        clickableMeshesRef.current.push(hall);

        // Curved Barrel Roof (Half Cylinder)
        const roofRadius = width / 2;
        const barrelGeo = new THREE.CylinderGeometry(roofRadius, roofRadius, depth, 24, 1, false, 0, Math.PI);
        const barrelRoof = new THREE.Mesh(barrelGeo, roofMaterial);
        barrelRoof.rotation.z = Math.PI / 2;
        barrelRoof.rotation.x = Math.PI / 2;
        barrelRoof.position.set(0, hallHeight, 0);
        barrelRoof.castShadow = true;
        group.add(barrelRoof);
        clickableMeshesRef.current.push(barrelRoof);

        // Grand Front Curved Portico Plaza
        const porticoGeo = new THREE.CylinderGeometry(14, 14, 5, 16, 1, false, 0, Math.PI);
        const portico = new THREE.Mesh(porticoGeo, wallMaterial);
        portico.position.set(0, 2.5, depth / 2 + 4);
        portico.rotation.y = -Math.PI / 2;
        group.add(portico);
        clickableMeshesRef.current.push(portico);
        break;
      }

      // -------------------------------------------------------------
      // Football Court (Green Athletic Field)
      // -------------------------------------------------------------
      case 'sports_field': {
        // Turf Surface
        const turfGeo = new THREE.BoxGeometry(width, 0.5, depth);
        const turf = new THREE.Mesh(turfGeo, wallMaterial);
        turf.position.set(0, 0.25, 0);
        turf.receiveShadow = true;
        group.add(turf);
        clickableMeshesRef.current.push(turf);

        // White boundary border
        const lineGeo = new THREE.BoxGeometry(width - 4, 0.05, depth - 4);
        const lineEdges = new THREE.EdgesGeometry(lineGeo);
        const line = new THREE.LineSegments(
          lineEdges,
          new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 })
        );
        line.position.set(0, 0.52, 0);
        group.add(line);

        // Goalpost Frames (North and South ends)
        const goalpostMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const gp1 = new THREE.Mesh(new THREE.BoxGeometry(10, 3, 1), goalpostMat);
        gp1.position.set(-width / 2 + 4, 1.5, 0);
        group.add(gp1);

        const gp2 = new THREE.Mesh(new THREE.BoxGeometry(10, 3, 1), goalpostMat);
        gp2.position.set(width / 2 - 4, 1.5, 0);
        group.add(gp2);
        break;
      }

      // -------------------------------------------------------------
      // Volleyball Court (Clay/Sand surface)
      // -------------------------------------------------------------
      case 'sports_court': {
        const courtGeo = new THREE.BoxGeometry(width, 0.5, depth);
        const court = new THREE.Mesh(courtGeo, wallMaterial);
        court.position.set(0, 0.25, 0);
        court.receiveShadow = true;
        group.add(court);
        clickableMeshesRef.current.push(court);

        // Boundary line
        const courtLineGeo = new THREE.BoxGeometry(width - 2, 0.05, depth - 2);
        const courtEdges = new THREE.EdgesGeometry(courtLineGeo);
        const courtLine = new THREE.LineSegments(
          courtEdges,
          new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 })
        );
        courtLine.position.set(0, 0.52, 0);
        group.add(courtLine);

        // Center Net Line
        const netGeo = new THREE.BoxGeometry(0.4, 2.5, depth - 4);
        const net = new THREE.Mesh(
          netGeo,
          new THREE.MeshLambertMaterial({ color: '#E2E8F0', transparent: true, opacity: 0.85 })
        );
        net.position.set(0, 1.3, 0);
        group.add(net);
        break;
      }

      // -------------------------------------------------------------
      // Parking Lot (Visitor & Faculty bays)
      // -------------------------------------------------------------
      case 'parking_lot': {
        const lotGeo = new THREE.BoxGeometry(width, 0.4, depth);
        const lot = new THREE.Mesh(lotGeo, wallMaterial);
        lot.position.set(0, 0.2, 0);
        lot.receiveShadow = true;
        group.add(lot);
        clickableMeshesRef.current.push(lot);

        // Canopy Shade Structure
        const canopyGeo = new THREE.BoxGeometry(width - 6, 0.5, depth * 0.4);
        const canopy = new THREE.Mesh(canopyGeo, roofMaterial);
        canopy.position.set(0, 4.5, 0);
        canopy.castShadow = true;
        group.add(canopy);
        clickableMeshesRef.current.push(canopy);

        // Canopy Steel Pillars
        const pillarGeo = new THREE.CylinderGeometry(0.4, 0.4, 4.5);
        const pillarMat = new THREE.MeshLambertMaterial({ color: '#94A3B8' });
        for (let px = -width / 2 + 8; px < width / 2; px += 16) {
          const pil1 = new THREE.Mesh(pillarGeo, pillarMat);
          pil1.position.set(px, 2.25, -depth * 0.15);
          group.add(pil1);
          const pil2 = new THREE.Mesh(pillarGeo, pillarMat);
          pil2.position.set(px, 2.25, depth * 0.15);
          group.add(pil2);
        }
        break;
      }

      // -------------------------------------------------------------
      // Bus Terminal (Bus Parking)
      // -------------------------------------------------------------
      case 'bus_terminal': {
        const termGeo = new THREE.BoxGeometry(width, 0.4, depth);
        const term = new THREE.Mesh(termGeo, wallMaterial);
        term.position.set(0, 0.2, 0);
        term.receiveShadow = true;
        group.add(term);
        clickableMeshesRef.current.push(term);

        // Long Yellow Canopy Roof
        const canopyGeo = new THREE.BoxGeometry(width - 4, 1, depth * 0.5);
        const canopy = new THREE.Mesh(canopyGeo, roofMaterial);
        canopy.position.set(0, 5, 0);
        canopy.castShadow = true;
        group.add(canopy);
        clickableMeshesRef.current.push(canopy);

        // Stylized University Buses (3 parked buses)
        const busGeo = new THREE.BoxGeometry(16, 4, 6);
        const busMat = new THREE.MeshLambertMaterial({ color: '#EAB308' });
        for (let bx = -width / 3; bx <= width / 3; bx += 22) {
          const bus = new THREE.Mesh(busGeo, busMat);
          bus.position.set(bx, 2.2, 0);
          bus.castShadow = true;
          group.add(bus);
        }
        break;
      }

      // -------------------------------------------------------------
      // Standard Academic Block (B, C, D, E, F, G, I Blocks)
      // -------------------------------------------------------------
      case 'box':
      default: {
        // Main Block Body
        const boxGeo = new THREE.BoxGeometry(width, height, depth);
        const box = new THREE.Mesh(boxGeo, wallMaterial);
        box.position.set(0, height / 2, 0);
        box.castShadow = true;
        group.add(box);
        clickableMeshesRef.current.push(box);

        // Parapet / Roof Cap
        const roofGeo = new THREE.BoxGeometry(width + 1.2, 1.2, depth + 1.2);
        const roof = new THREE.Mesh(roofGeo, roofMaterial);
        roof.position.set(0, height + 0.6, 0);
        roof.castShadow = true;
        group.add(roof);
        clickableMeshesRef.current.push(roof);

        // Floor Stripes & Windows
        for (let s = 1; s < spec.stories; s++) {
          const floorY = (height / spec.stories) * s;
          const bandGeo = new THREE.BoxGeometry(width + 0.4, 0.5, depth + 0.4);
          const band = new THREE.Mesh(bandGeo, accentMaterial);
          band.position.set(0, floorY, 0);
          group.add(band);
        }

        // Windows Bands
        for (let s = 0; s < spec.stories; s++) {
          const winY = (height / spec.stories) * (s + 0.5);
          const winGeo = new THREE.BoxGeometry(width - 4, 1.4, depth + 0.1);
          const win = new THREE.Mesh(winGeo, windowMaterial);
          win.position.set(0, winY, 0);
          group.add(win);
        }

        // Entrance Canopy Portico
        const entranceCanopyGeo = new THREE.BoxGeometry(16, 1, 6);
        const entranceCanopy = new THREE.Mesh(entranceCanopyGeo, accentMaterial);
        entranceCanopy.position.set(0, 4.5, depth / 2 + 2.5);
        entranceCanopy.castShadow = true;
        group.add(entranceCanopy);
        break;
      }
    }

    return group;
  };

  // 2. Procedural Landscaping Elements
  const createCampusGround = (): THREE.Group => {
    const group = new THREE.Group();

    // Base Terrain Ground Plane
    const groundGeo = new THREE.PlaneGeometry(640, 560);
    const groundMat = new THREE.MeshLambertMaterial({
      color: '#E8EFE6', // Soft campus green
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    group.add(ground);

    // Central Lawn & Promenade (Grand Park Ring)
    const centralLawnGeo = new THREE.CylinderGeometry(45, 45, 0.3, 32);
    const centralLawnMat = new THREE.MeshLambertMaterial({ color: '#86EFAC' });
    const centralLawn = new THREE.Mesh(centralLawnGeo, centralLawnMat);
    centralLawn.position.set(0, 0.15, 0);
    centralLawn.receiveShadow = true;
    group.add(centralLawn);

    // Central Fountain Pool Ring
    const fountainGeo = new THREE.CylinderGeometry(10, 10, 0.6, 24);
    const fountainMat = new THREE.MeshLambertMaterial({ color: '#38BDF8' });
    const fountain = new THREE.Mesh(fountainGeo, fountainMat);
    fountain.position.set(0, 0.35, 0);
    group.add(fountain);

    // Dark Slate Roads and Walkways Network
    for (const edge of WALKING_PATH_EDGES) {
      const fromJunc = PATH_JUNCTIONS.find((j) => j.id === edge.fromNode);
      const toJunc = PATH_JUNCTIONS.find((j) => j.id === edge.toNode);
      if (!fromJunc || !toJunc) continue;

      const p1 = to3DCoordinates(fromJunc.coordinates.x, fromJunc.coordinates.y, 0.15);
      const p2 = to3DCoordinates(toJunc.coordinates.x, toJunc.coordinates.y, 0.15);

      const dx = p2.x - p1.x;
      const dz = p2.z - p1.z;
      const length = Math.sqrt(dx * dx + dz * dz);
      const angle = Math.atan2(dx, dz);

      // Pedestrian walkway slab
      const pathGeo = new THREE.BoxGeometry(4.5, 0.1, length);
      const pathMat = new THREE.MeshLambertMaterial({ color: '#CBD5E1' }); // Slate paved footpath
      const pathMesh = new THREE.Mesh(pathGeo, pathMat);

      pathMesh.position.set((p1.x + p2.x) / 2, 0.1, (p1.z + p2.z) / 2);
      pathMesh.rotation.y = angle;
      pathMesh.receiveShadow = true;
      group.add(pathMesh);
    }

    // Trees
    if (showTrees) {
      const trunkGeo = new THREE.CylinderGeometry(0.5, 0.8, 4, 8);
      const trunkMat = new THREE.MeshLambertMaterial({ color: '#78350F' });
      const foliageGeo = new THREE.DodecahedronGeometry(3.5, 1);
      const foliageMat = new THREE.MeshLambertMaterial({ color: '#15803D' });

      CAMPUS_TREES.forEach((treePos) => {
        const treeGroup = new THREE.Group();
        treeGroup.position.set(treePos.x, 0, treePos.z);

        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = 2;
        trunk.castShadow = true;
        treeGroup.add(trunk);

        const foliage = new THREE.Mesh(foliageGeo, foliageMat);
        foliage.position.y = 5.5;
        foliage.castShadow = true;
        treeGroup.add(foliage);

        group.add(treeGroup);
      });
    }

    return group;
  };

  // 3. Initialize Three.js WebGL Scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    try {
      // Scene
      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#E2E8F0'); // Soft sky blue-gray
      scene.fog = new THREE.FogExp2('#E2E8F0', 0.0018);
      sceneRef.current = scene;

      // Camera
      const aspect = container.clientWidth / container.clientHeight;
      const camera = new THREE.PerspectiveCamera(45, aspect, 1, 2500);
      const initPreset = CAMERA_PRESETS[cameraMode] || CAMERA_PRESETS.isometric;
      camera.position.set(initPreset.position.x, initPreset.position.y, initPreset.position.z);
      cameraRef.current = camera;

      // Renderer
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      container.appendChild(renderer.domElement);
      rendererRef.current = renderer;

      // Orbit Controls
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.maxPolarAngle = Math.PI / 2 - 0.04; // Keep camera above ground
      controls.minDistance = 20;
      controls.maxDistance = 600;
      controls.target.set(initPreset.target.x, initPreset.target.y, initPreset.target.z);
      controlsRef.current = controls;

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
      scene.add(ambientLight);

      const sunLight = new THREE.DirectionalLight(0xfffaed, 1.25);
      sunLight.position.set(120, 220, 150);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 2048;
      sunLight.shadow.mapSize.height = 2048;
      sunLight.shadow.camera.near = 10;
      sunLight.shadow.camera.far = 600;
      sunLight.shadow.camera.left = -260;
      sunLight.shadow.camera.right = 260;
      sunLight.shadow.camera.top = 260;
      sunLight.shadow.camera.bottom = -260;
      scene.add(sunLight);

      const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.45);
      scene.add(hemiLight);

      // Add Campus Ground and Network
      const groundGroup = createCampusGround();
      scene.add(groundGroup);

      // Add All 15 Conceptual 3D Buildings
      clickableMeshesRef.current = [];
      buildingMeshGroupMap.current.clear();

      Object.values(CAMPUS_3D_BUILDINGS).forEach((spec) => {
        const buildingMeshGroup = createBuildingMesh(spec);
        scene.add(buildingMeshGroup);
        buildingMeshGroupMap.current.set(spec.locationId, buildingMeshGroup);
      });

      // Route Group Holder
      const routeGroup = new THREE.Group();
      routeGroup.name = 'routeGroup';
      scene.add(routeGroup);
      routeGroupRef.current = routeGroup;

      setIsLoaded(true);

      // Render & Animation Loop
      const clock = new THREE.Clock();

      const animate = () => {
        animFrameIdRef.current = requestAnimationFrame(animate);

        const elapsedTime = clock.getElapsedTime();

        // 1. Camera transition animation
        if (cameraAnimRef.current && cameraAnimRef.current.isAnimating) {
          const { startTime, duration, startPos, targetPos, startLookAt, targetLookAt } = cameraAnimRef.current;
          const progress = Math.min((performance.now() - startTime) / duration, 1);
          // EaseInOutCubic
          const eased = progress < 0.5 
            ? 4 * progress * progress * progress 
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;

          camera.position.lerpVectors(startPos, targetPos, eased);
          controls.target.lerpVectors(startLookAt, targetLookAt, eased);

          if (progress >= 1) {
            cameraAnimRef.current.isAnimating = false;
          }
        }

        controls.update();

        // 2. Animate route flow particle
        if (flowParticleRef.current && activeRoute && activeRoute.pathCoordinates3D && activeRoute.pathCoordinates3D.length > 1) {
          const coords = activeRoute.pathCoordinates3D;
          const speed = 0.5; // loops every ~2 seconds
          const totalSegments = coords.length - 1;
          const loopT = (elapsedTime * speed) % 1;
          const currentSegmentFloat = loopT * totalSegments;
          const segIndex = Math.floor(currentSegmentFloat);
          const segProgress = currentSegmentFloat - segIndex;

          const pA = coords[segIndex];
          const pB = coords[Math.min(segIndex + 1, totalSegments)];

          flowParticleRef.current.position.set(
            pA.x + (pB.x - pA.x) * segProgress,
            pA.y + 0.8 + Math.sin(elapsedTime * 6) * 0.2,
            pA.z + (pB.z - pA.z) * segProgress
          );
        }

        // 3. Project 3D building labels to screen coordinates
        if (showLabels && container) {
          const widthHalf = container.clientWidth / 2;
          const heightHalf = container.clientHeight / 2;
          const projVector = new THREE.Vector3();

          const updatedLabels: ScreenLabel[] = [];

          Object.values(CAMPUS_3D_BUILDINGS).forEach((spec) => {
            projVector.set(spec.position.x, spec.position.y + spec.dimensions.height + 4, spec.position.z);
            projVector.project(camera);

            const isVisible = projVector.z < 1 && projVector.z > -1;
            const screenX = projVector.x * widthHalf + widthHalf;
            const screenY = -(projVector.y * heightHalf) + heightHalf;
            const distance = camera.position.distanceTo(
              new THREE.Vector3(spec.position.x, spec.position.y, spec.position.z)
            );

            updatedLabels.push({
              id: spec.locationId,
              name: spec.name,
              blockCode: spec.blockCode,
              screenX,
              screenY,
              visible: isVisible && distance < 450,
              distance,
              isStart: spec.locationId === startLocationId,
              isDest: spec.locationId === destLocationId,
              isSelected: spec.locationId === selectedLocation?.id,
            });
          });

          setScreenLabels(updatedLabels);
        }

        renderer.render(scene, camera);
      };

      animate();

      // Window / Container Resize Handler
      const handleResize = () => {
        if (!container || !renderer || !camera) return;
        const width = container.clientWidth;
        const height = container.clientHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      };

      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);

      // Cleanup on unmount
      return () => {
        resizeObserver.disconnect();
        if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
        controls.dispose();
        renderer.dispose();
        if (container && renderer.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch (err: unknown) {
      console.error('Failed to initialize 3D WebGL Canvas:', err);
      setLoadError(
        err instanceof Error ? err.message : 'WebGL 3D Context initialization failed on this device.'
      );
    }
  }, [showTrees]); // Reinit if tree setting changes

  // 4. Update 3D Walking Route Ribbon & Beacons
  useEffect(() => {
    const routeGroup = routeGroupRef.current;
    if (!routeGroup) return;

    // Clear existing route meshes
    while (routeGroup.children.length > 0) {
      const child = routeGroup.children[0];
      routeGroup.remove(child);
    }
    flowParticleRef.current = null;

    if (!activeRoute || !activeRoute.success || !activeRoute.pathCoordinates3D || activeRoute.pathCoordinates3D.length === 0) {
      return;
    }

    const coords = activeRoute.pathCoordinates3D;

    // Glowing Pedestrian Path Ribbon
    const pathCurvePoints = coords.map((c) => new THREE.Vector3(c.x, c.y + 0.6, c.z));
    if (pathCurvePoints.length > 1) {
      const curve = new THREE.CatmullRomCurve3(pathCurvePoints, false, 'centripetal', 0.2);
      const tubeGeo = new THREE.TubeGeometry(curve, 64, 1.2, 8, false);
      const tubeMat = new THREE.MeshLambertMaterial({
        color: '#3B82F6', // Glowing blue path ribbon
        emissive: '#1D4ED8',
        emissiveIntensity: 0.6,
        transparent: true,
        opacity: 0.9,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      routeGroup.add(tubeMesh);

      // Flowing Directional Pulse Indicator
      const flowGeo = new THREE.SphereGeometry(2, 16, 16);
      const flowMat = new THREE.MeshBasicMaterial({
        color: '#60A5FA',
      });
      const flowMesh = new THREE.Mesh(flowGeo, flowMat);
      flowMesh.position.copy(pathCurvePoints[0]);
      routeGroup.add(flowMesh);
      flowParticleRef.current = flowMesh;
    }

    // Waypoint Junction Marker Discs
    const junctionDiscGeo = new THREE.CylinderGeometry(2.5, 2.5, 0.4, 16);
    const junctionDiscMat = new THREE.MeshBasicMaterial({
      color: '#60A5FA',
      transparent: true,
      opacity: 0.8,
    });
    coords.forEach((c) => {
      const disc = new THREE.Mesh(junctionDiscGeo, junctionDiscMat);
      disc.position.set(c.x, c.y + 0.2, c.z);
      routeGroup.add(disc);
    });

    // Start Beacon (Emerald Green Pillar & Ring)
    if (coords.length > 0) {
      const startPos = coords[0];
      const startPillarGeo = new THREE.CylinderGeometry(1.2, 1.2, 14, 16);
      const startPillarMat = new THREE.MeshLambertMaterial({
        color: '#10B981',
        emissive: '#059669',
        emissiveIntensity: 0.8,
      });
      const startPillar = new THREE.Mesh(startPillarGeo, startPillarMat);
      startPillar.position.set(startPos.x, startPos.y + 7, startPos.z);
      routeGroup.add(startPillar);

      // Floating Pulsing Ring
      const ringGeo = new THREE.TorusGeometry(3.5, 0.6, 8, 24);
      const ringMat = new THREE.MeshBasicMaterial({ color: '#34D399' });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(startPos.x, startPos.y + 14, startPos.z);
      ring.rotation.x = Math.PI / 2;
      routeGroup.add(ring);
    }

    // Destination Beacon (Ruby Red Pillar & Ring)
    if (coords.length > 1) {
      const destPos = coords[coords.length - 1];
      const destPillarGeo = new THREE.CylinderGeometry(1.2, 1.2, 14, 16);
      const destPillarMat = new THREE.MeshLambertMaterial({
        color: '#EF4444',
        emissive: '#DC2626',
        emissiveIntensity: 0.8,
      });
      const destPillar = new THREE.Mesh(destPillarGeo, destPillarMat);
      destPillar.position.set(destPos.x, destPos.y + 7, destPos.z);
      routeGroup.add(destPillar);

      // Destination Top Marker Ring
      const destRingGeo = new THREE.TorusGeometry(3.5, 0.6, 8, 24);
      const destRingMat = new THREE.MeshBasicMaterial({ color: '#F87171' });
      const destRing = new THREE.Mesh(destRingGeo, destRingMat);
      destRing.position.set(destPos.x, destPos.y + 14, destPos.z);
      destRing.rotation.x = Math.PI / 2;
      routeGroup.add(destRing);
    }
  }, [activeRoute]);

  // 5. Handle Building Selection & Camera Mode Changes
  useEffect(() => {
    if (!controlsRef.current || !cameraRef.current) return;

    if (cameraMode === 'step_guided') {
      // Step-Guided mode: Focus on active route step
      if (activeRoute && activeRoute.steps && activeRoute.steps[currentStepIndex]) {
        const step = activeRoute.steps[currentStepIndex];
        if (step.coordinate3D) {
          const target = step.coordinate3D;
          // Offset camera behind and above the step waypoint
          animateCameraTo(
            { x: target.x + 35, y: target.y + 35, z: target.z + 40 },
            { x: target.x, y: target.y + 2, z: target.z },
            800
          );
        }
      }
    } else if (cameraMode === 'birds_eye') {
      const preset = CAMERA_PRESETS.birds_eye;
      animateCameraTo(preset.position, preset.target, 1200);
    } else if (cameraMode === 'ground') {
      const preset = CAMERA_PRESETS.ground;
      animateCameraTo(preset.position, preset.target, 1200);
    } else if (cameraMode === 'isometric') {
      const preset = CAMERA_PRESETS.isometric;
      animateCameraTo(preset.position, preset.target, 1200);
    }
  }, [cameraMode, currentStepIndex, activeRoute, animateCameraTo]);

  // 6. Focus on Selected Building Handler
  const handleFocusSelectedBuilding = useCallback(() => {
    if (!selectedLocation) return;
    const spec = CAMPUS_3D_BUILDINGS[selectedLocation.id];
    if (!spec) return;

    animateCameraTo(
      {
        x: spec.position.x + 45,
        y: spec.position.y + spec.dimensions.height + 30,
        z: spec.position.z + 55,
      },
      {
        x: spec.position.x,
        y: spec.position.y + spec.dimensions.height * 0.4,
        z: spec.position.z,
      },
      1000
    );
  }, [selectedLocation, animateCameraTo]);

  // 7. Raycast Mouse Click for Building Selection
  const handleCanvasClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    const camera = cameraRef.current;
    if (!container || !camera) return;

    const rect = container.getBoundingClientRect();
    mouseRef.current.x = ((event.clientX - rect.left) / container.clientWidth) * 2 - 1;
    mouseRef.current.y = -((event.clientY - rect.top) / container.clientHeight) * 2 + 1;

    raycasterRef.current.setFromCamera(mouseRef.current, camera);
    const intersects = raycasterRef.current.intersectObjects(clickableMeshesRef.current, false);

    if (intersects.length > 0) {
      let currentObj: THREE.Object3D | null = intersects[0].object;
      while (currentObj && !currentObj.userData.locationId) {
        currentObj = currentObj.parent;
      }
      if (currentObj && currentObj.userData.locationId) {
        onSelectBuilding(currentObj.userData.locationId);
      }
    }
  };

  // Zoom controls
  const handleZoomIn = () => {
    if (!cameraRef.current) return;
    const cam = cameraRef.current;
    cam.position.multiplyScalar(0.85);
  };

  const handleZoomOut = () => {
    if (!cameraRef.current) return;
    const cam = cameraRef.current;
    cam.position.multiplyScalar(1.18);
  };

  const handleResetView = () => {
    onCameraModeChange('isometric');
  };

  return (
    <div className="relative w-full h-[620px] bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-700/60 select-none group">
      {/* 3D WebGL Canvas Container */}
      <div 
        ref={containerRef}
        onClick={handleCanvasClick}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Floating 3D Building Screen Labels */}
      {showLabels && screenLabels.map((lbl) => {
        if (!lbl.visible) return null;

        return (
          <button
            key={lbl.id}
            onClick={(e) => {
              e.stopPropagation();
              onSelectBuilding(lbl.id);
            }}
            style={{
              position: 'absolute',
              left: `${lbl.screenX}px`,
              top: `${lbl.screenY}px`,
              transform: 'translate(-50%, -100%)',
            }}
            className={`pointer-events-auto transition-transform duration-150 hover:scale-110 px-2.5 py-1 rounded-lg text-xs font-semibold shadow-lg backdrop-blur-md border ${
              lbl.isStart
                ? 'bg-emerald-600/90 text-white border-emerald-400 ring-2 ring-emerald-300'
                : lbl.isDest
                ? 'bg-rose-600/90 text-white border-rose-400 ring-2 ring-rose-300 animate-bounce'
                : lbl.isSelected
                ? 'bg-indigo-600/95 text-white border-indigo-400 ring-2 ring-indigo-300'
                : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              {lbl.isStart && <span className="bg-emerald-900 text-emerald-200 text-[10px] px-1 rounded font-bold">START</span>}
              {lbl.isDest && <span className="bg-rose-900 text-rose-200 text-[10px] px-1 rounded font-bold">DEST</span>}
              <span>{lbl.name}</span>
            </div>
          </button>
        );
      })}

      {/* Top Floating Overlay Toolbar: Camera Mode Switchers */}
      <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 z-20">
        <div className="flex items-center bg-slate-900/80 backdrop-blur-md p-1 rounded-xl border border-slate-700 shadow-lg text-xs font-medium">
          <button
            onClick={() => onCameraModeChange('isometric')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              cameraMode === 'isometric' 
                ? 'bg-indigo-600 text-white shadow-sm font-semibold' 
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
            title="Overview 3D Perspective"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>3D View</span>
          </button>

          <button
            onClick={() => onCameraModeChange('birds_eye')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              cameraMode === 'birds_eye' 
                ? 'bg-indigo-600 text-white shadow-sm font-semibold' 
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
            title="Bird's-Eye Top Down"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Bird's-Eye</span>
          </button>

          <button
            onClick={() => onCameraModeChange('ground')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              cameraMode === 'ground' 
                ? 'bg-indigo-600 text-white shadow-sm font-semibold' 
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
            title="Pedestrian Ground Eye-Level"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Ground View</span>
          </button>

          {activeRoute && activeRoute.success && (
            <button
              onClick={() => onCameraModeChange('step_guided')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                cameraMode === 'step_guided' 
                  ? 'bg-emerald-600 text-white shadow-sm font-semibold ring-1 ring-emerald-400' 
                  : 'text-emerald-400 hover:text-emerald-200 hover:bg-emerald-950/40'
              }`}
              title="Step-by-Step Guided Navigation Flight"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Guided Step</span>
            </button>
          )}
        </div>

        {/* Selected Building Quick Focus Pill */}
        {selectedLocation && (
          <button
            onClick={handleFocusSelectedBuilding}
            className="flex items-center gap-1.5 bg-slate-900/80 backdrop-blur-md px-3 py-2 rounded-xl border border-indigo-500/40 text-indigo-300 hover:text-white hover:bg-indigo-900/40 shadow-lg text-xs font-medium transition-all"
            title="Focus camera on selected building"
          >
            <Crosshair className="w-3.5 h-3.5 text-indigo-400" />
            <span>Focus: {selectedLocation.name}</span>
          </button>
        )}
      </div>

      {/* Right Floating Control Tools (Zoom, Reset, Toggles) */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
        <div className="flex flex-col bg-slate-900/80 backdrop-blur-md rounded-xl border border-slate-700 shadow-lg p-1 text-slate-300">
          <button
            onClick={handleZoomIn}
            className="p-2 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetView}
            className="p-2 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            title="Reset Campus View"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col bg-slate-900/80 backdrop-blur-md rounded-xl border border-slate-700 shadow-lg p-1 text-slate-300">
          <button
            onClick={() => setShowLabels((prev) => !prev)}
            className={`p-2 rounded-lg transition-colors text-xs flex items-center justify-center font-bold ${
              showLabels ? 'text-indigo-400 bg-indigo-950/50' : 'text-slate-400 hover:bg-slate-800'
            }`}
            title="Toggle Building Labels"
          >
            Abc
          </button>
          <button
            onClick={() => setShowTrees((prev) => !prev)}
            className={`p-2 rounded-lg transition-colors text-xs flex items-center justify-center ${
              showTrees ? 'text-emerald-400 bg-emerald-950/50' : 'text-slate-400 hover:bg-slate-800'
            }`}
            title="Toggle Campus Landscaping & Trees"
          >
            <TreePine className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Active Route HUD Badge at Top Center */}
      {activeRoute && activeRoute.success && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-950/85 backdrop-blur-md border border-slate-700/80 px-4 py-2 rounded-2xl shadow-xl flex items-center gap-3 z-10 text-xs text-white">
          <div className="flex items-center gap-1.5 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-emerald-400 font-bold">START</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
          <div className="flex items-center gap-1.5 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="text-rose-400 font-bold">DEST</span>
          </div>
          <div className="h-3 w-px bg-slate-700" />
          <span className="text-slate-300 font-mono font-medium">
            {activeRoute.totalDistanceMeters}m
          </span>
          <span className="text-slate-400">
            (~{activeRoute.estimatedMinutes} min walk)
          </span>
        </div>
      )}

      {/* Bottom Hint Banner */}
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] text-slate-400 pointer-events-none z-10">
        <div className="flex items-center gap-2 bg-slate-950/70 backdrop-blur-sm px-3 py-1 rounded-lg border border-slate-800">
          <span>Click any building to inspect departments or set as route destination</span>
        </div>
        <div className="hidden sm:flex items-center gap-2 bg-slate-950/70 backdrop-blur-sm px-3 py-1 rounded-lg border border-slate-800 text-slate-500">
          <span>Left-click + drag to orbit • Right-click to pan • Scroll to zoom</span>
        </div>
      </div>

      {/* Loading Overlay */}
      {!isLoaded && !loadError && (
        <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm flex flex-col items-center justify-center text-white z-30">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm font-semibold">Initializing Anurag University 3D Campus Scene...</p>
          <p className="text-xs text-slate-400 mt-1">Generating 15 conceptual building models & walking paths</p>
        </div>
      )}

      {/* Error Fallback State */}
      {loadError && (
        <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center text-center p-6 z-30">
          <AlertTriangle className="w-12 h-12 text-amber-500 mb-3" />
          <h3 className="text-base font-bold text-white mb-1">3D WebGL Scene Unavailable</h3>
          <p className="text-xs text-slate-400 max-w-md mb-4">{loadError}</p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold"
            >
              Reload Page
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
