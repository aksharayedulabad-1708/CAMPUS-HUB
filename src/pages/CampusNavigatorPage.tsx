import React, { useState, useMemo, useRef } from 'react';
import { 
  Compass, 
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
  CheckCircle2,
  Info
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
import type { CampusLocation, CampusRouteResult, RouteStep } from '../types';

export const CampusNavigatorPage: React.FC = () => {
  // Navigation State
  const [startLocId, setStartLocId] = useState<string>('gate-main');
  const [destLocId, setDestLocId] = useState<string>('block-e');
  const [startEntId, setStartEntId] = useState<string>('');
  const [destEntId, setDestEntId] = useState<string>('');

  // Active calculated route
  const [activeRoute, setActiveRoute] = useState<CampusRouteResult | null>(() => {
    return findCampusRoute('gate-main', 'block-e');
  });

  // Selected building on map for inspection drawer
  const [selectedLocation, setSelectedLocation] = useState<CampusLocation | null>(() => {
    return getLocationById('block-e') || null;
  });

  // Map Canvas Zoom & Pan State
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showPathJunctions, setShowPathJunctions] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Selected location helpers
  const startLocation = useMemo(() => getLocationById(startLocId), [startLocId]);
  const destLocation = useMemo(() => getLocationById(destLocId), [destLocId]);

  // Route calculation handler
  const handleCalculateRoute = () => {
    if (!startLocId || !destLocId) return;
    const result = findCampusRoute(startLocId, destLocId, startEntId, destEntId);
    setActiveRoute(result);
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
  };

  // Clear route handler
  const handleClearRoute = () => {
    setActiveRoute(null);
  };

  // Preset route shortcut
  const handleSelectPreset = (fromId: string, toId: string) => {
    setStartLocId(fromId);
    setDestLocId(toId);
    setStartEntId('');
    setDestEntId('');
    const result = findCampusRoute(fromId, toId);
    setActiveRoute(result);
    const dest = getLocationById(toId);
    if (dest) setSelectedLocation(dest);
  };

  // Zoom handlers
  const handleZoomIn = () => setZoomScale((prev) => Math.min(2.5, prev + 0.25));
  const handleZoomOut = () => setZoomScale((prev) => Math.max(0.7, prev - 0.25));
  const handleResetZoom = () => {
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  // Mouse pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only primary click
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

  // SVG Polyline points generator for walking path
  const routePointsString = useMemo(() => {
    if (!activeRoute || !activeRoute.success || activeRoute.pathCoordinates.length < 2) {
      return '';
    }
    return activeRoute.pathCoordinates.map((pt) => `${pt.x},${pt.y}`).join(' ');
  }, [activeRoute]);

  // Step directional icon helper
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
      <div className="bg-gradient-to-r from-navy-900 via-slate-900 to-violet-950 rounded-3xl p-6 sm:p-8 text-white shadow-elevated relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-500/20 text-violet-200 rounded-full text-xs font-bold border border-violet-400/30">
                <Compass className="w-3.5 h-3.5" />
                <span>Anurag University Campus Navigator</span>
              </span>
              {IS_DEMONSTRATION_DATA && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-500/20 text-amber-300 rounded-full text-[11px] font-bold border border-amber-400/30">
                  <AlertCircle className="w-3 h-3" />
                  <span>Demonstration Mode</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Interactive Campus Walking Guide
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Find verified walking routes, discover academic departments, libraries, convention halls, and sports facilities across the university grounds.
            </p>
          </div>

          {/* Quick Presets */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex flex-col gap-2 shrink-0">
            <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">Popular Visitor Destinations:</span>
            <div className="flex flex-wrap md:flex-col gap-1.5">
              <button
                onClick={() => handleSelectPreset('gate-main', 'block-e')}
                className="text-left text-xs bg-white/10 hover:bg-violet-600/50 text-white px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center justify-between gap-2"
              >
                <span>Main Gate ➔ Central Library (Block E)</span>
                <ChevronRight className="w-3 h-3 opacity-60" />
              </button>
              <button
                onClick={() => handleSelectPreset('gate-main', 'block-c')}
                className="text-left text-xs bg-white/10 hover:bg-violet-600/50 text-white px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center justify-between gap-2"
              >
                <span>Main Gate ➔ CSE Wing (Block C)</span>
                <ChevronRight className="w-3 h-3 opacity-60" />
              </button>
              <button
                onClick={() => handleSelectPreset('parking-main', 'block-b')}
                className="text-left text-xs bg-white/10 hover:bg-violet-600/50 text-white px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center justify-between gap-2"
              >
                <span>Parking ➔ Health Centre (Block B)</span>
                <ChevronRight className="w-3 h-3 opacity-60" />
              </button>
              <button
                onClick={() => handleSelectPreset('gate-main', 'auditorium-apj')}
                className="text-left text-xs bg-white/10 hover:bg-violet-600/50 text-white px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center justify-between gap-2"
              >
                <span>Main Gate ➔ APJ Auditorium</span>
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
            <p className="font-bold">Demonstration Navigation System Active</p>
            <p className="text-amber-800 leading-relaxed">
              {DEMONSTRATION_DISCLAIMER} Walking distances and travel times are computed from calibrated pedestrian graph segments. No straight lines through buildings are ever generated.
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
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-violet-500 focus:bg-white transition-all"
            >
              <optgroup label="Entrances & Transit">
                <option value="gate-main">Main Gate (Campus Entrance)</option>
                <option value="parking-main">Parking (Visitor & Faculty)</option>
                <option value="bus-parking">Bus Parking (Campus Fleet Terminal)</option>
              </optgroup>
              <optgroup label="Academic Blocks">
                <option value="block-a">A Block (Engineering & Administration)</option>
                <option value="block-b">B Block (Health Centre & Engineering Labs)</option>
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

            {/* Optional Specific Entrance Selection if multiple exist */}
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

          {/* Swap Button */}
          <div className="lg:col-span-1 flex justify-center pt-2 lg:pt-5">
            <button
              onClick={handleSwapLocations}
              className="p-2.5 bg-slate-100 hover:bg-violet-100 text-slate-700 hover:text-violet-700 rounded-full transition-colors border border-slate-200/60 shadow-sm"
              title="Swap Start and Destination"
              aria-label="Swap Locations"
            >
              <ArrowRightLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Destination Dropdown */}
          <div className="lg:col-span-4 space-y-1.5">
            <label className="text-xs font-bold text-navy-900 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>Destination Block / Facility</span>
            </label>
            <select
              value={destLocId}
              onChange={(e) => {
                setDestLocId(e.target.value);
                setDestEntId('');
              }}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-violet-500 focus:bg-white transition-all"
            >
              <optgroup label="Academic Blocks">
                <option value="block-e">E Block (Central Library & Food Court)</option>
                <option value="block-a">A Block (Engineering & Administration)</option>
                <option value="block-b">B Block (Health Centre & Engineering Labs)</option>
                <option value="block-c">C Block (CSE & IT Department)</option>
                <option value="block-d">D Block (Classrooms & Convention Centre)</option>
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
              <optgroup label="Entrances & Transit">
                <option value="gate-main">Main Gate (Campus Entrance)</option>
                <option value="parking-main">Parking (Visitor & Faculty)</option>
                <option value="bus-parking">Bus Parking (Campus Fleet Terminal)</option>
              </optgroup>
            </select>

            {/* Optional Specific Entrance Selection if multiple exist */}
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
              className="flex-1 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs sm:text-sm py-2.5 px-4 rounded-xl transition-all shadow-md shadow-violet-500/20 flex items-center justify-center gap-2"
            >
              <Navigation className="w-4 h-4" />
              <span>Find Route</span>
            </button>
            <button
              onClick={handleClearRoute}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm py-2.5 px-3 rounded-xl transition-colors"
              title="Clear highlighted route"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      {/* 3. Main Navigator Grid (Map Viewport + Details / Turn-by-Turn Panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Interactive Zoomable Map Canvas (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 shadow-subtle overflow-hidden flex flex-col">
          
          {/* Map Toolbar */}
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-navy-900">Anurag University Schematic Canvas</span>
              <span className="text-[10px] bg-slate-200/80 text-slate-600 px-2 py-0.5 rounded-full font-mono">
                {Math.round(zoomScale * 100)}% Zoom
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowPathJunctions((prev) => !prev)}
                className={`text-[11px] px-2.5 py-1 rounded-lg border font-semibold transition-colors ${
                  showPathJunctions 
                    ? 'bg-violet-50 border-violet-300 text-violet-700' 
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
          </div>

          {/* SVG Map Canvas Viewport with Pan & Drag */}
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
              <div className="w-6 h-6 rounded-full border border-violet-400/40 flex items-center justify-center text-[10px] font-black text-violet-300">
                N
              </div>
              <span className="text-[9px] text-slate-400 font-semibold tracking-tighter mt-0.5">COMPASS</span>
            </div>

            {/* Aerial Orientation Hint */}
            <div className="absolute bottom-4 left-4 z-10 bg-slate-900/80 backdrop-blur-md border border-slate-700/60 px-3 py-1.5 rounded-xl shadow-lg pointer-events-none text-[11px] text-slate-300 flex items-center gap-2">
              <Info className="w-3.5 h-3.5 text-violet-400" />
              <span>Click any block to inspect or route • Drag to pan</span>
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
                  {/* Grid background pattern */}
                  <pattern id="campus-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1E293B" strokeWidth="0.8" opacity="0.6" />
                  </pattern>

                  {/* Gradient for Football turf */}
                  <linearGradient id="turf-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#15803D" />
                    <stop offset="100%" stopColor="#166534" />
                  </linearGradient>

                  {/* Gradient for Roads */}
                  <linearGradient id="road-grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#334155" />
                    <stop offset="100%" stopColor="#475569" />
                  </linearGradient>

                  {/* Active Route Pulse Animation */}
                  <filter id="route-glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#A855F7" floodOpacity="0.8" />
                  </filter>
                </defs>

                {/* 1. Canvas Background */}
                <rect width="1000" height="700" fill="#0F172A" />
                <rect width="1000" height="700" fill="url(#campus-grid)" />

                {/* 2. Campus Landscaping & Grounds */}
                {/* Football Field Turf */}
                <rect x="210" y="260" width="140" height="70" rx="8" fill="url(#turf-grad)" stroke="#22C55E" strokeWidth="1.5" />
                <rect x="220" y="270" width="120" height="50" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="3,3" opacity="0.7" />
                <circle cx="280" cy="295" r="14" fill="none" stroke="#FFFFFF" strokeWidth="1" opacity="0.7" />
                <text x="280" y="299" fill="#FFFFFF" fontSize="10" fontWeight="bold" textAnchor="middle" opacity="0.85">FOOTBALL COURT</text>

                {/* Volleyball Sand Court */}
                <rect x="280" y="475" width="65" height="45" rx="4" fill="#B45309" stroke="#F59E0B" strokeWidth="1.2" opacity="0.9" />
                <line x1="280" y1="497.5" x2="345" y2="497.5" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="2,2" opacity="0.8" />
                <text x="312" y="493" fill="#FFFFFF" fontSize="8" fontWeight="bold" textAnchor="middle">VOLLEYBALL</text>

                {/* Main Vehicle Parking Bays */}
                <rect x="420" y="575" width="120" height="50" rx="6" fill="#1E293B" stroke="#0D9488" strokeWidth="1.5" />
                <text x="480" y="605" fill="#5EEAD4" fontSize="11" fontWeight="extrabold" textAnchor="middle">PARKING</text>

                {/* Bus Parking Transit Bay */}
                <rect x="440" y="115" width="140" height="50" rx="10" fill="#1E293B" stroke="#EAB308" strokeWidth="1.5" />
                <text x="510" y="145" fill="#FDE047" fontSize="11" fontWeight="extrabold" textAnchor="middle">BUS PARKING</text>

                {/* 3. Campus Road Network & Pedestrian Paths */}
                {/* Main Entrance Highway across South */}
                <line x1="80" y1="660" x2="920" y2="660" stroke="#334155" strokeWidth="18" strokeLinecap="round" />
                <line x1="80" y1="660" x2="920" y2="660" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="12,12" opacity="0.5" />
                <text x="500" y="682" fill="#94A3B8" fontSize="10" fontWeight="bold" textAnchor="middle">CAMPUS ACCESS HIGHWAY / ROADWAY</text>

                {/* Entry Driveway from Main Gate to Central Campus */}
                <path d="M 330 660 L 330 620 L 360 580 L 440 580 L 540 570" fill="none" stroke="#475569" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />

                {/* Central Lawn Circle */}
                <circle cx="420" cy="500" r="32" fill="#064E3B" stroke="#10B981" strokeWidth="1.5" opacity="0.85" />
                <text x="420" y="504" fill="#6EE7B7" fontSize="8" fontWeight="bold" textAnchor="middle">CENTRAL LAWN</text>

                {/* Pedestrian Pathways Network */}
                {WALKING_PATH_EDGES.map((edge) => {
                  const fromJunc = PATH_JUNCTIONS.find((j) => j.id === edge.fromNode);
                  const toJunc = PATH_JUNCTIONS.find((j) => j.id === edge.toNode);
                  if (!fromJunc || !toJunc) return null;

                  return (
                    <line
                      key={edge.id}
                      x1={fromJunc.coordinates.x}
                      y1={fromJunc.coordinates.y}
                      x2={toJunc.coordinates.x}
                      y2={toJunc.coordinates.y}
                      stroke="#475569"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeDasharray="4,4"
                      opacity="0.4"
                    />
                  );
                })}

                {/* 4. Active Walking Route Polyline */}
                {routePointsString && (
                  <>
                    {/* Underlying Glow Path */}
                    <polyline
                      points={routePointsString}
                      fill="none"
                      stroke="#8B5CF6"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      filter="url(#route-glow)"
                      opacity="0.6"
                    />
                    {/* Foreground Animated Route Path */}
                    <polyline
                      points={routePointsString}
                      fill="none"
                      stroke="#C084FC"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="8,6"
                      className="animate-pulse"
                    />
                  </>
                )}

                {/* 5. Campus Buildings Footprints */}
                {CAMPUS_LOCATIONS.map((loc) => {
                  const isSelected = selectedLocation?.id === loc.id;
                  const isStart = startLocId === loc.id;
                  const isDest = destLocId === loc.id;

                  // Shape rendering
                  const shape = loc.shape || { x: loc.coordinates.x - 30, y: loc.coordinates.y - 20, width: 60, height: 40, rx: 6 };

                  let strokeColor = '#64748B';
                  let strokeWidth = 1.5;
                  if (isSelected) {
                    strokeColor = '#FBBF24'; // Gold selection highlight
                    strokeWidth = 3;
                  } else if (isStart) {
                    strokeColor = '#10B981'; // Green start
                    strokeWidth = 3;
                  } else if (isDest) {
                    strokeColor = '#F43F5E'; // Red dest
                    strokeWidth = 3;
                  }

                  return (
                    <g 
                      key={loc.id} 
                      onClick={() => setSelectedLocation(loc)}
                      className="cursor-pointer group"
                    >
                      {/* Building Base Rectangle */}
                      <rect
                        x={shape.x}
                        y={shape.y}
                        width={shape.width}
                        height={shape.height}
                        rx={shape.rx || 6}
                        fill={loc.colorTheme || '#1E293B'}
                        fillOpacity="0.85"
                        stroke={strokeColor}
                        strokeWidth={strokeWidth}
                        className="transition-all duration-200 group-hover:fill-opacity-100"
                      />

                      {/* Block Roof Architectural Trim */}
                      <rect
                        x={shape.x + 3}
                        y={shape.y + 3}
                        width={shape.width - 6}
                        height={Math.max(6, shape.height * 0.25)}
                        rx={Math.max(2, (shape.rx || 6) - 2)}
                        fill="#FFFFFF"
                        fillOpacity="0.15"
                      />

                      {/* Block Label text */}
                      <text
                        x={loc.coordinates.x}
                        y={loc.coordinates.y + 2}
                        fill="#FFFFFF"
                        fontSize={loc.name.length > 10 ? '9' : '11'}
                        fontWeight="extrabold"
                        textAnchor="middle"
                        className="pointer-events-none drop-shadow-md tracking-wide"
                      >
                        {loc.name}
                      </text>

                      {/* Small Sub-label */}
                      {loc.blockCode && (
                        <text
                          x={loc.coordinates.x}
                          y={loc.coordinates.y + 14}
                          fill="#CBD5E1"
                          fontSize="7"
                          fontWeight="bold"
                          textAnchor="middle"
                          opacity="0.85"
                          className="pointer-events-none"
                        >
                          {loc.blockCode}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* 6. Path Junctions (When toggled on) */}
                {showPathJunctions &&
                  PATH_JUNCTIONS.map((junc) => (
                    <g key={junc.id} className="pointer-events-none">
                      <circle cx={junc.coordinates.x} cy={junc.coordinates.y} r="4" fill="#A855F7" stroke="#FFFFFF" strokeWidth="1" />
                      <text x={junc.coordinates.x} y={junc.coordinates.y - 7} fill="#C084FC" fontSize="7" textAnchor="middle" fontWeight="bold">
                        {junc.name.split(' ')[0]}
                      </text>
                    </g>
                  ))}

                {/* 7. Start & Destination Pins on the Map */}
                {activeRoute && activeRoute.success && activeRoute.pathCoordinates.length >= 2 && (
                  <>
                    {/* Start Pin Marker */}
                    {activeRoute.pathCoordinates[0] && (
                      <g className="pointer-events-none">
                        <circle
                          cx={activeRoute.pathCoordinates[0].x}
                          cy={activeRoute.pathCoordinates[0].y}
                          r="12"
                          fill="#10B981"
                          fillOpacity="0.3"
                          className="animate-ping"
                        />
                        <circle
                          cx={activeRoute.pathCoordinates[0].x}
                          cy={activeRoute.pathCoordinates[0].y}
                          r="7"
                          fill="#10B981"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <text
                          x={activeRoute.pathCoordinates[0].x}
                          y={activeRoute.pathCoordinates[0].y - 12}
                          fill="#34D399"
                          fontSize="10"
                          fontWeight="black"
                          textAnchor="middle"
                        >
                          START
                        </text>
                      </g>
                    )}

                    {/* Destination Pin Marker */}
                    {activeRoute.pathCoordinates[activeRoute.pathCoordinates.length - 1] && (
                      <g className="pointer-events-none">
                        <circle
                          cx={activeRoute.pathCoordinates[activeRoute.pathCoordinates.length - 1].x}
                          cy={activeRoute.pathCoordinates[activeRoute.pathCoordinates.length - 1].y}
                          r="14"
                          fill="#F43F5E"
                          fillOpacity="0.3"
                          className="animate-ping"
                        />
                        <circle
                          cx={activeRoute.pathCoordinates[activeRoute.pathCoordinates.length - 1].x}
                          cy={activeRoute.pathCoordinates[activeRoute.pathCoordinates.length - 1].y}
                          r="8"
                          fill="#F43F5E"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <text
                          x={activeRoute.pathCoordinates[activeRoute.pathCoordinates.length - 1].x}
                          y={activeRoute.pathCoordinates[activeRoute.pathCoordinates.length - 1].y - 14}
                          fill="#FDA4AF"
                          fontSize="10"
                          fontWeight="black"
                          textAnchor="middle"
                        >
                          DESTINATION
                        </text>
                      </g>
                    )}
                  </>
                )}
              </svg>
            </div>
          </div>
        </div>

        {/* Right Column: Directions & Building Details (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* A. Active Route Guidance Summary Card */}
          {activeRoute && activeRoute.success ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-subtle space-y-4">
              
              {/* Header metrics */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Calculated Route</span>
                  <h3 className="text-base font-extrabold text-navy-900">
                    {startLocation?.name} ➔ {destLocation?.name}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-50 text-violet-700 rounded-full font-extrabold text-xs">
                    <Clock className="w-3.5 h-3.5" />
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
                  <p className="text-base font-black text-violet-600">~1.25 m/sec</p>
                </div>
              </div>

              {/* Turn-by-turn Step List */}
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                <span className="text-xs font-bold text-navy-900 block">Step-by-Step Directions:</span>
                
                {activeRoute.steps.map((step) => (
                  <div 
                    key={step.stepNumber}
                    className="p-3 rounded-xl border border-slate-100 bg-white hover:border-slate-200 transition-colors flex items-start gap-3 shadow-2xs"
                  >
                    <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                      {getStepIcon(step.actionType)}
                    </div>
                    <div className="space-y-0.5 text-xs flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-navy-900">Step {step.stepNumber}</span>
                        {step.distanceMeters > 0 && (
                          <span className="text-[10px] font-bold text-slate-500">{step.distanceMeters} m</span>
                        )}
                      </div>
                      <p className="text-slate-600 leading-relaxed text-[11px]">{step.instruction}</p>
                    </div>
                  </div>
                ))}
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
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-subtle space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-violet-600 uppercase tracking-wider bg-violet-50 px-2 py-0.5 rounded-md border border-violet-100">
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
                <div className="bg-blue-50/80 border border-blue-200/70 p-3.5 rounded-2xl space-y-1">
                  <div className="flex items-center gap-1.5 text-blue-900 font-bold text-xs">
                    <BookOpen className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Library & Academic Facilities</span>
                  </div>
                  <p className="text-xs text-blue-800 leading-relaxed font-medium">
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
                  className="flex-1 text-xs py-2 px-3 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-bold rounded-xl transition-colors border border-slate-200/80 flex items-center justify-center gap-1.5"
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
                  className="flex-1 text-xs py-2 px-3 bg-violet-50 hover:bg-violet-100 text-violet-700 font-bold rounded-xl transition-colors border border-violet-200/80 flex items-center justify-center gap-1.5"
                >
                  <Navigation className="w-3.5 h-3.5 text-violet-600" />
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
