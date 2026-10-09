/**
 * Anurag University Campus Navigator - Pathfinding & Turn-by-Turn Router
 * 
 * Implements Dijkstra's algorithm over the pedestrian junction graph.
 * Computes exact walking distances, estimated walking times, and directional
 * turn-by-turn guidance.
 */

import { 
  PATH_JUNCTIONS, 
  WALKING_PATH_EDGES, 
  AVERAGE_WALKING_SPEED_MPS,
  IS_DEMONSTRATION_DATA, 
  getLocationById, 
  getJunctionById 
} from '../data/campusMapData.ts';
import { to3DCoordinates } from '../data/campus3DData.ts';
import type { CampusRouteResult, RouteStep } from '../types';

interface AdjacencyEdge {
  toNode: string;
  distanceMeters: number;
  description: string;
}

/**
 * Builds an undirected adjacency graph from the walking path edges
 */
function buildGraph(): Map<string, AdjacencyEdge[]> {
  const graph = new Map<string, AdjacencyEdge[]>();

  // Initialize all junctions in the graph
  for (const junc of PATH_JUNCTIONS) {
    graph.set(junc.id, []);
  }

  // Populate edges bidirectionally
  for (const edge of WALKING_PATH_EDGES) {
    // Forward
    const fromList = graph.get(edge.fromNode) || [];
    fromList.push({
      toNode: edge.toNode,
      distanceMeters: edge.distanceMeters,
      description: edge.description,
    });
    graph.set(edge.fromNode, fromList);

    // Reverse
    const toList = graph.get(edge.toNode) || [];
    toList.push({
      toNode: edge.fromNode,
      distanceMeters: edge.distanceMeters,
      description: edge.description,
    });
    graph.set(edge.toNode, toList);
  }

  return graph;
}

/**
 * Calculates bearing angle in degrees between two 2D points (0 = North/Up, 90 = East/Right, etc.)
 */
function calculateBearing(x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  // In screen SVG coords, Y increases downwards, so invert dy for standard compass
  const dy = -(y2 - y1);
  let angle = Math.atan2(dx, dy) * (180 / Math.PI);
  if (angle < 0) angle += 360;
  return angle;
}

/**
 * Determines relative turn direction given previous and current bearings
 */
function getTurnDirection(prevBearing: number, currBearing: number): 'straight' | 'turn_left' | 'turn_right' {
  let diff = currBearing - prevBearing;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;

  if (diff > 35) return 'turn_right';
  if (diff < -35) return 'turn_left';
  return 'straight';
}

/**
 * Finds the shortest verified walking route between two campus locations
 */
export function findCampusRoute(
  startLocationId: string,
  destinationLocationId: string,
  startEntranceId?: string,
  destinationEntranceId?: string
): CampusRouteResult {
  const startLoc = getLocationById(startLocationId);
  const destLoc = getLocationById(destinationLocationId);

  if (!startLoc || !destLoc) {
    return {
      success: false,
      startLocationId,
      destinationLocationId,
      startEntranceId: startEntranceId || '',
      destinationEntranceId: destinationEntranceId || '',
      totalDistanceMeters: 0,
      estimatedMinutes: 0,
      pathNodeIds: [],
      pathCoordinates: [],
      pathCoordinates3D: [],
      steps: [],
      isDemonstrationData: IS_DEMONSTRATION_DATA,
      errorMessage: 'Invalid location selection: Start or Destination was not found in campus database.',
    };
  }

  // Handle same starting and ending location
  if (startLocationId === destinationLocationId) {
    const coords3D = to3DCoordinates(startLoc.coordinates.x, startLoc.coordinates.y, 0.7);
    return {
      success: true,
      startLocationId,
      destinationLocationId,
      startEntranceId: startLoc.entrances[0]?.id || '',
      destinationEntranceId: destLoc.entrances[0]?.id || '',
      totalDistanceMeters: 0,
      estimatedMinutes: 0,
      pathNodeIds: [startLoc.entrances[0]?.junctionId || ''],
      pathCoordinates: [startLoc.coordinates],
      pathCoordinates3D: [coords3D],
      steps: [
        {
          stepNumber: 1,
          instruction: `You are already at ${startLoc.name}. No walking needed.`,
          distanceMeters: 0,
          fromJunctionId: startLoc.entrances[0]?.junctionId || '',
          toJunctionId: startLoc.entrances[0]?.junctionId || '',
          actionType: 'arrive',
          landmark: startLoc.name,
          coordinate3D: coords3D,
        },
      ],
      isDemonstrationData: IS_DEMONSTRATION_DATA,
    };
  }

  // Select appropriate entrances
  const startEnt = 
    startLoc.entrances.find((e) => e.id === startEntranceId) ||
    startLoc.entrances.find((e) => e.isPrimary) ||
    startLoc.entrances[0];

  const destEnt = 
    destLoc.entrances.find((e) => e.id === destinationEntranceId) ||
    destLoc.entrances.find((e) => e.isPrimary) ||
    destLoc.entrances[0];

  if (!startEnt || !destEnt) {
    return {
      success: false,
      startLocationId,
      destinationLocationId,
      startEntranceId: startEnt?.id || '',
      destinationEntranceId: destEnt?.id || '',
      totalDistanceMeters: 0,
      estimatedMinutes: 0,
      pathNodeIds: [],
      pathCoordinates: [],
      pathCoordinates3D: [],
      steps: [],
      isDemonstrationData: IS_DEMONSTRATION_DATA,
      errorMessage: 'Campus path data is incomplete: Missing verified entrance points for this building.',
    };
  }

  const startJunctionId = startEnt.junctionId;
  const destJunctionId = destEnt.junctionId;

  // Build the graph and run Dijkstra
  const graph = buildGraph();
  const distances = new Map<string, number>();
  const previous = new Map<string, { node: string; edge: AdjacencyEdge } | null>();
  const unvisited = new Set<string>();

  for (const junc of PATH_JUNCTIONS) {
    distances.set(junc.id, Infinity);
    previous.set(junc.id, null);
    unvisited.add(junc.id);
  }

  distances.set(startJunctionId, 0);

  while (unvisited.size > 0) {
    // Find unvisited node with minimum distance
    let currentNode: string | null = null;
    let minDistance = Infinity;

    for (const node of unvisited) {
      const d = distances.get(node)!;
      if (d < minDistance) {
        minDistance = d;
        currentNode = node;
      }
    }

    if (!currentNode || minDistance === Infinity) {
      break; // Remaining nodes are unreachable
    }

    if (currentNode === destJunctionId) {
      break; // Reached destination
    }

    unvisited.delete(currentNode);

    const neighbors = graph.get(currentNode) || [];
    for (const neighbor of neighbors) {
      if (!unvisited.has(neighbor.toNode)) continue;

      const alt = minDistance + neighbor.distanceMeters;
      if (alt < distances.get(neighbor.toNode)!) {
        distances.set(neighbor.toNode, alt);
        previous.set(neighbor.toNode, { node: currentNode, edge: neighbor });
      }
    }
  }

  // Check if destination is reachable
  const totalDistance = distances.get(destJunctionId);
  if (!totalDistance || totalDistance === Infinity) {
    return {
      success: false,
      startLocationId,
      destinationLocationId,
      startEntranceId: startEnt.id,
      destinationEntranceId: destEnt.id,
      totalDistanceMeters: 0,
      estimatedMinutes: 0,
      pathNodeIds: [],
      pathCoordinates: [],
      pathCoordinates3D: [],
      steps: [],
      isDemonstrationData: IS_DEMONSTRATION_DATA,
      errorMessage: `Campus path data is incomplete: No verified walking path connects ${startLoc.name} and ${destLoc.name} yet. Additional pedestrian walkway segments need to be mapped.`,
    };
  }

  // Reconstruct path node IDs in order
  const pathNodeIds: string[] = [];
  const edgeSequence: AdjacencyEdge[] = [];
  let curr = destJunctionId;

  while (curr !== startJunctionId) {
    pathNodeIds.unshift(curr);
    const prevEntry = previous.get(curr);
    if (!prevEntry) break;
    edgeSequence.unshift(prevEntry.edge);
    curr = prevEntry.node;
  }
  pathNodeIds.unshift(startJunctionId);

  // Collect precise coordinates along path
  const pathCoordinates = pathNodeIds.map((nodeId) => {
    const junc = getJunctionById(nodeId);
    return junc ? junc.coordinates : { x: 0, y: 0 };
  });

  const pathCoordinates3D = pathNodeIds.map((nodeId) => {
    const junc = getJunctionById(nodeId);
    return junc ? to3DCoordinates(junc.coordinates.x, junc.coordinates.y, 0.7) : { x: 0, y: 0.7, z: 0 };
  });

  // Calculate estimated walk time (minimum 1 minute)
  const estimatedMinutes = Math.max(1, Math.round(totalDistance / (AVERAGE_WALKING_SPEED_MPS * 60)));

  // Generate turn-by-turn guidance
  const steps: RouteStep[] = [];
  let prevBearing: number | null = null;

  // Step 1: Initial departure from starting entrance
  const firstJunc = getJunctionById(pathNodeIds[0]);
  steps.push({
    stepNumber: 1,
    instruction: `Depart from ${startLoc.name} (${startEnt.name}). ${firstJunc?.landmark ? `Begin at ${firstJunc.landmark}.` : ''}`,
    distanceMeters: 0,
    fromJunctionId: pathNodeIds[0],
    toJunctionId: pathNodeIds[0],
    actionType: 'start',
    landmark: startLoc.name,
    coordinate3D: firstJunc ? to3DCoordinates(firstJunc.coordinates.x, firstJunc.coordinates.y, 0.7) : undefined,
  });

  // Intermediate walking segments
  for (let i = 0; i < pathNodeIds.length - 1; i++) {
    const uId = pathNodeIds[i];
    const vId = pathNodeIds[i + 1];
    const uJunc = getJunctionById(uId);
    const vJunc = getJunctionById(vId);
    const edge = edgeSequence[i];

    if (!uJunc || !vJunc || !edge) continue;

    const currBearing = calculateBearing(uJunc.coordinates.x, uJunc.coordinates.y, vJunc.coordinates.x, vJunc.coordinates.y);
    let actionType: 'straight' | 'turn_left' | 'turn_right' = 'straight';

    if (prevBearing !== null) {
      actionType = getTurnDirection(prevBearing, currBearing);
    }
    prevBearing = currBearing;

    let turnPhrase = 'Continue straight along';
    if (actionType === 'turn_left') turnPhrase = 'Turn left onto';
    if (actionType === 'turn_right') turnPhrase = 'Turn right onto';

    const instruction = `${turnPhrase} the walkway toward ${vJunc.name} (${edge.distanceMeters} m). ${edge.description}.`;

    steps.push({
      stepNumber: steps.length + 1,
      instruction,
      distanceMeters: edge.distanceMeters,
      fromJunctionId: uId,
      toJunctionId: vId,
      actionType,
      landmark: vJunc.landmark || vJunc.name,
      coordinate3D: to3DCoordinates(vJunc.coordinates.x, vJunc.coordinates.y, 0.7),
    });
  }

  // Final step: Arrival at destination
  const destJunc = getJunctionById(destJunctionId);
  steps.push({
    stepNumber: steps.length + 1,
    instruction: `Arrive at your destination: ${destLoc.name} via ${destEnt.name}. ${destLoc.departments[0] ? `(${destLoc.departments[0]})` : ''}`,
    distanceMeters: 0,
    fromJunctionId: destJunctionId,
    toJunctionId: destJunctionId,
    actionType: 'arrive',
    landmark: destLoc.name,
    coordinate3D: destJunc ? to3DCoordinates(destJunc.coordinates.x, destJunc.coordinates.y, 0.7) : undefined,
  });

  return {
    success: true,
    startLocationId,
    destinationLocationId,
    startEntranceId: startEnt.id,
    destinationEntranceId: destEnt.id,
    totalDistanceMeters: totalDistance,
    estimatedMinutes,
    pathNodeIds,
    pathCoordinates,
    pathCoordinates3D,
    steps,
    isDemonstrationData: IS_DEMONSTRATION_DATA,
  };
}
