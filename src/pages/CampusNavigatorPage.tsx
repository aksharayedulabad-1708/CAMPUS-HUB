import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  MapPin, 
  Navigation, 
  ArrowRightLeft, 
  X, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Clock, 
  AlertCircle, 
  BookOpen, 
  CornerDownRight, 
  CornerDownLeft, 
  MoveRight, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  Sparkles, 
  Map as MapIcon, 
  Box 
} from 'lucide-react';
import { 
  CAMPUS_LOCATIONS, 
  PATH_JUNCTIONS, 
  WALKING_PATH_EDGES, 
  IS_DEMONSTRATION_DATA, 
  DEMONSTRATION_DISCLAIMER,
  getLocationById 
} from '../data/campusMapData';
import { findCampusRoute } from '../utils/campusRouter';
import { CampusCanvas3D } from '../components/campus3d/CampusCanvas3D';
import type { 
  CampusLocation, 
  CampusRouteResult, 
  RouteStep, 
  CameraPerspectiveMode 
} from '../types';

export const CampusNavigatorPage: React.FC = () => {
  // Navigation State
  const [startLocId, setStartLocId] = useState<string>('gate-main');
  const [destLocId, setDestLocId] = useState<string>('block-h');
  const [startEntId, setStartEntId] = useState<string>('');
  const [destEntId, setDestEntId] = useState<string>('');

  // View Mode: '3d' Realistic WebGL canvas or '2d' Architectural Schematic
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [cameraMode, setCameraMode] = useState<CameraPerspectiveMode>('isometric');
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);

  // Active calculated route
  const [activeRoute, setActiveRoute] = useState<CampusRouteResult | null>(() => {
    return findCampusRoute('gate-main', 'block-h');
  });

  // Selected building on map for inspection drawer
  const [selectedLocation, setSelectedLocation] = useState<CampusLocation | null>(() => {
    return getLocationById('block-h') || null;
  });

  // 2D Map Canvas Zoom & Pan State
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showPathJunctions, setShowPathJunctions] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Selected location helpers
  const startLocation = useMemo(() => getLocationById(startLocId), [startLocId]);
  const destLocation = useMemo(() => getLocationById(destLocId), [destLocId]);

  // Reset step index when route changes
  useEffect(() => {
    setCurrentStepIndex(0);
  }, [activeRoute]);

  // Route calculation handler
  const handleCalculateRoute = () => {
    if (!startLocId || !destLocId) return;
    const result = findCampusRoute(startLocId, destLocId, startEntId, destEntId);
    setActiveRoute(result);
    setCurrentStepIndex(0);
  };

  // Swap locations handler
  const handleSwapLocations = () => {
    const prevStart = startLocId;
    const prevStartEnt = startEntId;
    setStartLocId(destLocId);
    setStartEntId(destEntId);
    setDestLocId(prevStart);
    setDestEntId(prevStartEnt);

    const result = findCampusRoute(destLocId, prevStart, destEntId, prevStartEnt);
    setActiveRoute(result);
    setCurrentStepIndex(0);
  };

  // Clear route handler
  const handleClearRoute = () => {
    setActiveRoute(null);
    setCurrentStepIndex(0);
  };

  // Preset route shortcuts
  const handleSelectPreset = (fromId: string, toId: string) => {
    setStartLocId(fromId);
    setDestLocId(toId);
    setStartEntId('');
    setDestEntId('');
    const result = findCampusRoute(fromId, toId);
    setActiveRoute(result);
    setCurrentStepIndex(0);
    const dest = getLocationById(toId);
    if (dest) setSelectedLocation(dest);
  };

  // 2D Zoom handlers
  const handleZoomIn = () => setZoomScale((prev) => Math.min(2.5, prev + 0.25));
  const handleZoomOut = () => setZoomScale((prev) => Math.max(0.7, prev - 0.25));
  const handleResetZoom = () => {
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  // 2D Mouse pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPanOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Step-by-Step Guided Navigation handlers
  const handleNextStep = () => {
    if (!activeRoute || !activeRoute.steps) return;
    if (currentStepIndex < activeRoute.steps.length - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      setCameraMode('step_guided');
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      setCameraMode('step_guided');
    }
  };

  const handleJumpToStep = (index: number) => {
    setCurrentStepIndex(index);
    setCameraMode('step_guided');
  };

  // SVG Polyline points generator for 2D walking path
  const routePointsString = useMemo(() => {
    if (!activeRoute || !activeRoute.success || activeRoute.pathCoordinates.length < 2) {
      return '';
    }
    return activeRoute.pathCoordinates.map((coord) => `${coord.x},${coord.y}`).join(' ');
  }, [activeRoute]);

  // Turn direction icon helper
  const getStepIcon = (actionType: RouteStep['actionType']) => {
    switch (actionType) {
      case 'start':
        return <Navigation className="w-4 h-4 text-emerald-600" />;
      case 'turn_left':
        return <CornerDownLeft className="w-4 h-4 text-violet-600" />;
      case 'turn_right':
        return <CornerDownRight className="w-4 h-4 text-violet-600" />;
      case 'arrive':
        return <MapPin className="w-4 h-4 text-rose-600" />;
      default:
        return <MoveRight className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. Header Banner & Demonstration Disclaimer */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-card border border-navy-800/80 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-500/20 text-teal-300 rounded-full text-xs font-bold border border-teal-400/30">
                <Box className="w-3.5 h-3.5 text-teal-300" />
                <span>3D Anurag University Campus Navigator</span>
              </span>
              {IS_DEMONSTRATION_DATA && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-500/20 text-amber-300 rounded-full text-[11px] font-bold border border-amber-400/30">
                  <AlertCircle className="w-3 h-3" />
                  <span>Demonstration Mode</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Interactive 3D Campus Walking Guide
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Navigate seamlessly between all 15 university blocks, auditorium, parking lots, and sports facilities with realistic 3D building models, pedestrian pathfinding, and step-by-step turn guidance.
            </p>
          </div>

          {/* Quick Presets for Target Routes */}
          <div className="bg-navy-900/80 backdrop-blur-md p-4 rounded-2xl border border-navy-700/80 shadow-subtle flex flex-col gap-2 shrink-0">
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Featured Campus Routes:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
              <button
                onClick={() => handleSelectPreset('gate-main', 'block-h')}
                className="text-left text-xs bg-navy-950/60 hover:bg-teal-700/60 text-white px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center justify-between gap-2 border border-navy-800"
              >
                <span>Main Gate ➔ H Block (Tower)</span>
                <ChevronRight className="w-3 h-3 opacity-60" />
              </button>
              <button
                onClick={() => handleSelectPreset('block-a', 'block-h')}
                className="text-left text-xs bg-navy-950/60 hover:bg-teal-700/60 text-white px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center justify-between gap-2 border border-navy-800"
              >
                <span>A Block ➔ H Block (Tower)</span>
                <ChevronRight className="w-3 h-3 opacity-60" />
              </button>
              <button
                onClick={() => handleSelectPreset('block-c', 'auditorium-apj')}
                className="text-left text-xs bg-navy-950/60 hover:bg-teal-700/60 text-white px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center justify-between gap-2 border border-navy-800"
              >
                <span>C Block ➔ APJ Auditorium</span>
                <ChevronRight className="w-3 h-3 opacity-60" />
              </button>
              <button
                onClick={() => handleSelectPreset('parking-main', 'block-e')}
                className="text-left text-xs bg-navy-950/60 hover:bg-teal-700/60 text-white px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center justify-between gap-2 border border-navy-800"
              >
                <span>Parking ➔ E Block (Central Library)</span>
                <ChevronRight className="w-3 h-3 opacity-60" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Demonstration Mode Notice Banner */}
      {IS_DEMONSTRATION_DATA && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 space-y-1">
            <p className="font-bold">Conceptual 3D Campus Model & Calibrated Path Net</p>
            <p className="text-amber-800 leading-relaxed">
              {DEMONSTRATION_DISCLAIMER} Building 3D dimensions and shapes are conceptual representations based on the campus aerial photo layout. Walking paths follow verified pedestrian walkways without cutting through buildings or lawns.
            </p>
          </div>
        </div>
      )}

      {/* 2. Route Planner Control Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-subtle space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          
          {/* Start Location Dropdown */}
          <div className="lg:col-span-4 space-y-1.5">
            <label className="text-xs font-bold text-navy-900 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Starting Location</span>
            </label>
            <select
              value={startLocId}
              onChange={(e) => {
                setStartLocId(e.target.value);
                setStartEntId('');
              }}
              className="w-full bg-slate-50 border border-slate-200/80 text-slate-800 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:bg-white transition-all"
            >
              <optgroup label="Entrances & Transit">
                <option value="gate-main">Main Gate (Campus Entrance)</option>
                <option value="parking-main">Parking (Visitor & Faculty)</option>
                <option value="bus-parking">Bus Parking (Campus Fleet Terminal)</option>
              </optgroup>
              <optgroup label="Academic Blocks">
                <option value="block-a">A Block (Admin & Engineering Quadrangle)</option>
                <option value="block-b">B Block (Health Centre & Labs)</option>
                <option value="block-c">C Block (CSE & IT Department)</option>
                <option value="block-d">D Block (Classrooms & Convention Centre)</option>
                <option value="block-e">E Block (Central Library & Food Court)</option>
                <option value="block-f">F Block (Pharmacy & Agriculture)</option>
                <option value="block-g">G Block (Business School & 1st Year)</option>
                <option value="block-h">H Block (High-Rise Academic Tower)</option>
                <option value="block-i">I Block (Innovation & Research Complex)</option>
              </optgroup>
              <optgroup label="Auditoriums & Sports">
                <option value="auditorium-apj">APJ Auditorium</option>
                <option value="court-football">Football Court</option>
                <option value="court-volleyball">Volleyball Court</option>
              </optgroup>
            </select>

            {/* Optional Specific Entrance Selection */}
            {startLocation && startLocation.entrances.length > 1 && (
              <div className="pt-1">
                <label className="text-[11px] text-slate-500 font-medium">Specific Entrance:</label>
                <select
                  value={startEntId || startLocation.entrances[0].id}
                  onChange={(e) => setStartEntId(e.target.value)}
                  className="w-full text-xs bg-slate-100/70 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 mt-0.5"
                >
                  {startLocation.entrances.map((ent) => (
                    <option key={ent.id} value={ent.id}>
                      {ent.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Swap Locations Button */}
          <div className="lg:col-span-1 flex justify-center pt-2 lg:pt-5">
            <button
              onClick={handleSwapLocations}
              className="p-2.5 rounded-xl border border-slate-200/80 hover:bg-slate-100 hover:border-slate-300 text-slate-600 transition-colors shadow-2xs"
              title="Swap Start and Destination"
            >
              <ArrowRightLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Destination Dropdown */}
          <div className="lg:col-span-4 space-y-1.5">
            <label className="text-xs font-bold text-navy-950 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
              <span>Destination</span>
            </label>
            <select
              value={destLocId}
              onChange={(e) => {
                setDestLocId(e.target.value);
                setDestEntId('');
              }}
              className="w-full bg-slate-50 border border-slate-200/80 text-slate-800 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:bg-white transition-all"
            >
              <optgroup label="Academic Blocks">
                <option value="block-h">H Block (High-Rise Academic Tower)</option>
                <option value="block-e">E Block (Central Library & Food Court)</option>
                <option value="block-a">A Block (Admin & Engineering Quadrangle)</option>
                <option value="block-b">B Block (Health Centre & Labs)</option>
                <option value="block-c">C Block (CSE & IT Department)</option>
                <option value="block-d">D Block (Classrooms & Convention Centre)</option>
                <option value="block-f">F Block (Pharmacy & Agriculture)</option>
                <option value="block-g">G Block (Business School & 1st Year)</option>
                <option value="block-i">I Block (Innovation & Research Complex)</option>
              </optgroup>
              <optgroup label="Auditoriums & Sports">
                <option value="auditorium-apj">APJ Auditorium</option>
                <option value="court-football">Football Court</option>
                <option value="court-volleyball">Volleyball Court</option>
              </optgroup>
              <optgroup label="Entrances & Transit">
                <option value="gate-main">Main Gate (Campus Entrance)</option>
                <option value="parking-main">Parking (Visitor & Faculty)</option>
                <option value="bus-parking">Bus Parking (Campus Fleet Terminal)</option>
              </optgroup>
            </select>

            {/* Optional Specific Entrance Selection */}
            {destLocation && destLocation.entrances.length > 1 && (
              <div className="pt-1">
                <label className="text-[11px] text-slate-500 font-medium">Specific Entrance:</label>
                <select
                  value={destEntId || destLocation.entrances[0].id}
                  onChange={(e) => setDestEntId(e.target.value)}
                  className="w-full text-xs bg-slate-100/70 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 mt-0.5"
                >
                  {destLocation.entrances.map((ent) => (
                    <option key={ent.id} value={ent.id}>
                      {ent.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="lg:col-span-3 flex items-center gap-2 pt-2 lg:pt-5">
            <button
              onClick={handleCalculateRoute}
              className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm py-2.5 px-4 rounded-xl transition-all shadow-subtle flex items-center justify-center gap-2"
            >
              <Navigation className="w-4 h-4" />
              <span>Find Route</span>
            </button>
            <button
              onClick={handleClearRoute}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm py-2.5 px-3 rounded-xl transition-colors border border-slate-200/80"
              title="Clear highlighted route"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      {/* 3. Main Navigator Grid (Map Viewport + Details / Turn-by-Turn Panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Interactive Map Canvas (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 shadow-subtle overflow-hidden flex flex-col">
          
          {/* Map Toolbar & View Mode Switcher */}
          <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
            {/* View Mode Toggle Pill */}
            <div className="flex items-center bg-slate-200/70 p-1 rounded-xl text-xs font-bold">
              <button
                onClick={() => setViewMode('3d')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === '3d'
                    ? 'bg-white text-navy-950 shadow-subtle'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Box className={`w-3.5 h-3.5 ${viewMode === '3d' ? 'text-teal-600' : ''}`} />
                <span>3D Interactive Map</span>
              </button>

              <button
                onClick={() => setViewMode('2d')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === '2d'
                    ? 'bg-white text-navy-950 shadow-subtle'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MapIcon className={`w-3.5 h-3.5 ${viewMode === '2d' ? 'text-teal-600' : ''}`} />
                <span>2D Schematic Diagram</span>
              </button>
            </div>

            {/* Mode-Specific Sub-Controls */}
            {viewMode === '2d' ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowPathJunctions((prev) => !prev)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border font-semibold transition-colors ${
                    showPathJunctions 
                      ? 'bg-teal-50 border-teal-300 text-teal-800' 
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                  title="Toggle pedestrian pathway junctions"
                >
                  {showPathJunctions ? 'Hide Junctions' : 'Show Junctions'}
                </button>
                <button
                  onClick={handleZoomIn}
                  className="p-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg shadow-sm"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={handleZoomOut}
                  className="p-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg shadow-sm"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={handleResetZoom}
                  className="p-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg shadow-sm"
                  title="Reset View"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="text-xs text-slate-500 font-medium flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>WebGL 3D Engine Active (60 FPS)</span>
              </div>
            )}
          </div>

          {/* VIEWPORT CONTENT: EITHER 3D OR 2D */}
          {viewMode === '3d' ? (
            <div className="p-2 sm:p-3 bg-slate-950">
              <CampusCanvas3D
                selectedLocation={selectedLocation}
                onSelectBuilding={(locId) => {
                  const loc = getLocationById(locId);
                  if (loc) {
                    setSelectedLocation(loc);
                    setDestLocId(locId);
                  }
                }}
                activeRoute={activeRoute}
                startLocationId={startLocId}
                destLocationId={destLocId}
                currentStepIndex={currentStepIndex}
                cameraMode={cameraMode}
                onCameraModeChange={setCameraMode}
              />
            </div>
          ) : (
            /* 2D SVG Schematic Diagram Canvas */
            <div 
              ref={mapContainerRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className={`relative w-full h-[540px] sm:h-[620px] bg-slate-900 select-none overflow-hidden ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {/* Compass Rose Inset */}
              <div className="absolute top-4 right-4 z-10 bg-slate-900/80 backdrop-blur-md border border-slate-700/60 p-2.5 rounded-2xl flex flex-col items-center shadow-lg pointer-events-none">
                <div className="w-6 h-6 rounded-full border border-teal-400/40 flex items-center justify-center text-[10px] font-black text-teal-300">
                  N
                </div>
                <span className="text-[9px] text-slate-400 font-semibold tracking-tighter mt-0.5">COMPASS</span>
              </div>

              {/* Transform Layer for Pan & Zoom */}
              <div 
                style={{
                  transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomScale})`,
                  transformOrigin: '50% 50%',
                  transition: isDragging ? 'none' : 'transform 0.15s ease-out',
                  width: '100%',
                  height: '100%',
                }}
              >
                <svg
                  viewBox="0 0 1000 700"
                  className="w-full h-full"
                  preserveAspectRatio="xMidYMid meet"
                >
                  <defs>
                    <pattern id="campus-grid-2" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1E293B" strokeWidth="0.8" opacity="0.6" />
                    </pattern>
                  </defs>

                  <rect width="1000" height="700" fill="#0F172A" />
                  <rect width="1000" height="700" fill="url(#campus-grid-2)" />

                  {/* Football Court */}
                  <rect x="210" y="260" width="140" height="70" rx="8" fill="#15803D" stroke="#22C55E" strokeWidth="1.5" />
                  <text x="280" y="299" fill="#FFFFFF" fontSize="10" fontWeight="bold" textAnchor="middle" opacity="0.85">FOOTBALL COURT</text>

                  {/* Volleyball Court */}
                  <rect x="280" y="475" width="65" height="45" rx="4" fill="#B45309" stroke="#F59E0B" strokeWidth="1.2" opacity="0.9" />
                  <text x="312" y="493" fill="#FFFFFF" fontSize="8" fontWeight="bold" textAnchor="middle">VOLLEYBALL</text>

                  {/* Parking */}
                  <rect x="420" y="575" width="120" height="50" rx="6" fill="#1E293B" stroke="#0D9488" strokeWidth="1.5" />
                  <text x="480" y="605" fill="#5EEAD4" fontSize="11" fontWeight="extrabold" textAnchor="middle">PARKING</text>

                  {/* Bus Parking */}
                  <rect x="440" y="115" width="140" height="50" rx="10" fill="#1E293B" stroke="#EAB308" strokeWidth="1.5" />
                  <text x="510" y="145" fill="#FDE047" fontSize="11" fontWeight="extrabold" textAnchor="middle">BUS PARKING</text>

                  {/* Road Network */}
                  <line x1="80" y1="660" x2="920" y2="660" stroke="#334155" strokeWidth="18" strokeLinecap="round" />
                  <line x1="330" y1="650" x2="330" y2="620" stroke="#475569" strokeWidth="16" />
                  <line x1="330" y1="620" x2="360" y2="580" stroke="#475569" strokeWidth="12" />
                  <line x1="360" y1="580" x2="540" y2="570" stroke="#475569" strokeWidth="12" />
                  <line x1="360" y1="580" x2="320" y2="540" stroke="#475569" strokeWidth="12" />

                  {/* Walking edges */}
                  {WALKING_PATH_EDGES.map((edge) => {
                    const u = PATH_JUNCTIONS.find((j) => j.id === edge.fromNode);
                    const v = PATH_JUNCTIONS.find((j) => j.id === edge.toNode);
                    if (!u || !v) return null;
                    return (
                      <line
                        key={edge.id}
                        x1={u.coordinates.x}
                        y1={u.coordinates.y}
                        x2={v.coordinates.x}
                        y2={v.coordinates.y}
                        stroke="#475569"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        opacity="0.75"
                      />
                    );
                  })}

                  {/* 15 Building Blocks */}
                  {CAMPUS_LOCATIONS.map((loc) => {
                    const isSelected = selectedLocation?.id === loc.id;
                    const isStart = startLocId === loc.id;
                    const isDest = destLocId === loc.id;
                    const shape = loc.shape || { x: loc.coordinates.x - 30, y: loc.coordinates.y - 20, width: 60, height: 40 };

                    return (
                      <g
                        key={loc.id}
                        onClick={() => setSelectedLocation(loc)}
                        className="cursor-pointer transition-transform duration-150"
                      >
                        <rect
                          x={shape.x}
                          y={shape.y}
                          width={shape.width}
                          height={shape.height}
                          rx={shape.rx || 6}
                          fill={loc.colorTheme || '#334155'}
                          stroke={
                            isSelected 
                              ? '#FFFFFF' 
                              : isDest 
                              ? '#F43F5E' 
                              : isStart 
                              ? '#10B981' 
                              : '#1E293B'
                          }
                          strokeWidth={isSelected ? 3.5 : isDest || isStart ? 3 : 1.5}
                          fillOpacity={0.88}
                        />
                        <text
                          x={loc.coordinates.x}
                          y={loc.coordinates.y + 4}
                          fill="#FFFFFF"
                          fontSize="11"
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          {loc.name}
                        </text>
                      </g>
                    );
                  })}

                  {/* Active Route Highlight Ribbon */}
                  {activeRoute && activeRoute.success && routePointsString && (
                    <polyline
                      points={routePointsString}
                      fill="none"
                      stroke="#14B8A6"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="animate-pulse"
                    />
                  )}
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Directions & Building Details (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* A. Active Route Guidance Summary Card */}
          {activeRoute && activeRoute.success ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-card hover:shadow-card-hover transition-all space-y-4">
              
              {/* Header metrics */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Calculated Route</span>
                  <h3 className="text-base font-extrabold text-navy-900">
                    {startLocation?.name} ➔ {destLocation?.name}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-50 border border-teal-200/60 text-teal-800 rounded-full font-extrabold text-xs">
                    <Clock className="w-3.5 h-3.5 text-teal-600" />
                    <span>~{activeRoute.estimatedMinutes} min walk</span>
                  </div>
                </div>
              </div>

              {/* Distance Metrics Strip */}
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold uppercase">Total Distance</span>
                  <p className="text-base font-black text-navy-900">{activeRoute.totalDistanceMeters} meters</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold uppercase">Pedestrian Pace</span>
                  <p className="text-base font-black text-teal-700">~1.25 m/sec</p>
                </div>
              </div>

              {/* Step-by-Step Guided Navigation Flight Controls */}
              {viewMode === '3d' && activeRoute.steps.length > 1 && (
                <div className="bg-navy-950 text-white p-3.5 rounded-2xl border border-navy-900 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-teal-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                      <span>3D Guided Camera Tour</span>
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      Step {currentStepIndex + 1} of {activeRoute.steps.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePrevStep}
                      disabled={currentStepIndex === 0}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Prev</span>
                    </button>
                    <div className="flex-1 bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-teal-500 h-full transition-all duration-300"
                        style={{
                          width: `${((currentStepIndex + 1) / activeRoute.steps.length) * 100}%`,
                        }}
                      />
                    </div>
                    <button
                      onClick={handleNextStep}
                      disabled={currentStepIndex === activeRoute.steps.length - 1}
                      className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-40 disabled:hover:bg-teal-600 text-white text-xs font-semibold flex items-center gap-1 transition-colors shadow-subtle"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Turn-by-turn Step List */}
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                <span className="text-xs font-bold text-navy-900 block">Step-by-Step Directions:</span>
                
                {activeRoute.steps.map((step, idx) => {
                  const isCurrent = idx === currentStepIndex;

                  return (
                    <div 
                      key={step.stepNumber}
                      onClick={() => handleJumpToStep(idx)}
                      className={`p-3 rounded-xl border transition-all flex items-start gap-3 shadow-2xs cursor-pointer ${
                        isCurrent
                          ? 'border-teal-400 bg-teal-50/70 ring-1 ring-teal-300'
                          : 'border-slate-100 bg-white hover:border-slate-200'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                        {getStepIcon(step.actionType)}
                      </div>
                      <div className="space-y-0.5 text-xs flex-1">
                        <div className="flex items-center justify-between">
                          <span className={`font-extrabold ${isCurrent ? 'text-teal-900' : 'text-navy-900'}`}>
                            Step {step.stepNumber}
                          </span>
                          {step.distanceMeters > 0 && (
                            <span className="text-[10px] font-bold text-slate-500">{step.distanceMeters} m</span>
                          )}
                        </div>
                        <p className="text-slate-600 leading-relaxed text-[11px]">{step.instruction}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : activeRoute && !activeRoute.success ? (
            /* Incomplete Path Notice */
            <div className="bg-rose-50 rounded-3xl border border-rose-200 p-6 shadow-subtle space-y-3">
              <div className="flex items-center gap-2 text-rose-700">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <h3 className="font-bold text-sm">Path Data Incomplete</h3>
              </div>
              <p className="text-xs text-rose-800 leading-relaxed">
                {activeRoute.errorMessage}
              </p>
              <p className="text-[11px] text-rose-600">
                CampusHub never invents straight lines through buildings. Please select an adjacent block or check back once pedestrian path segments for this corridor are field-verified.
              </p>
            </div>
          ) : (
            /* Empty State */
            <div className="bg-white rounded-3xl border border-slate-200/80 p-8 text-center space-y-3 shadow-subtle">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <Navigation className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-sm text-navy-900">No Active Route</h3>
              <p className="text-xs text-slate-500">
                Choose a starting point and destination above, then click <strong>Find Route</strong> to view walking instructions.
              </p>
            </div>
          )}

          {/* B. Building Inspector Detail Card */}
          {selectedLocation ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-card hover:shadow-card-hover transition-all space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200/60">
                    {selectedLocation.type.toUpperCase()}
                  </span>
                  <h3 className="text-lg font-extrabold text-navy-900 mt-1">
                    {selectedLocation.fullName}
                  </h3>
                </div>
                <div 
                  className="w-4 h-4 rounded-full border border-white shadow-sm shrink-0 mt-1" 
                  style={{ backgroundColor: selectedLocation.colorTheme || '#475569' }} 
                />
              </div>

              {/* Department information provided by user */}
              {selectedLocation.departments.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Departments & Zones</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedLocation.departments.map((dept, i) => (
                      <span key={i} className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-medium">
                        {dept}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Library information from user specification */}
              {selectedLocation.libraryInfo && (
                <div className="bg-teal-50/70 border border-teal-200/60 p-3.5 rounded-2xl space-y-1">
                  <div className="flex items-center gap-1.5 text-teal-900 font-bold text-xs">
                    <BookOpen className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>Library & Academic Facilities</span>
                  </div>
                  <p className="text-xs text-teal-800 leading-relaxed font-medium">
                    {selectedLocation.libraryInfo}
                  </p>
                </div>
              )}

              {/* Major Facilities */}
              {selectedLocation.majorFacilities && selectedLocation.majorFacilities.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Key Facilities</span>
                  <ul className="text-xs text-slate-600 space-y-1">
                    {selectedLocation.majorFacilities.map((fac, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{fac}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Quick Route Actions */}
              <div className="pt-2 flex items-center gap-2 border-t border-slate-100">
                <button
                  onClick={() => {
                    setStartLocId(selectedLocation.id);
                    setStartEntId('');
                    const result = findCampusRoute(selectedLocation.id, destLocId);
                    setActiveRoute(result);
                  }}
                  className="flex-1 text-xs py-2 px-3 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-bold rounded-xl transition-colors border border-slate-200/80 flex items-center justify-center gap-1.5 shadow-subtle"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Start Here</span>
                </button>
                <button
                  onClick={() => {
                    setDestLocId(selectedLocation.id);
                    setDestEntId('');
                    const result = findCampusRoute(startLocId, selectedLocation.id);
                    setActiveRoute(result);
                  }}
                  className="flex-1 text-xs py-2 px-3 bg-navy-950 hover:bg-teal-700 text-white font-bold rounded-xl transition-colors border border-navy-950 flex items-center justify-center gap-1.5 shadow-subtle"
                >
                  <Navigation className="w-3.5 h-3.5 text-teal-400" />
                  <span>Go Here</span>
                </button>
              </div>

            </div>
          ) : null}

        </div>

      </div>

    </div>
  );
};

export default CampusNavigatorPage;
