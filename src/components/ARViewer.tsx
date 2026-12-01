import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Camera,
  Compass,
  RotateCw,
  Move,
  Clock,
  Sparkles,
  Trees,
  Check,
  Maximize2,
  RefreshCw,
  Eye,
  AlertTriangle,
  Hand,
  Ruler,
  Crosshair,
  Zap,
  Flower2,
  ShieldCheck,
  Wind,
  Lock,
  Unlock,
  ChevronLeft,
  ChevronRight,
  Sun,
  X,
} from 'lucide-react';
import { PropertyScanData, RecommendedTree, TimeHorizon, HandGesture, ARCalipersMeasurement } from '../types';

interface ARViewerProps {
  property: PropertyScanData;
  timeHorizon: TimeHorizon;
  onChangeTimeHorizon: (horizon: TimeHorizon) => void;
}

// Expanded library of rich tree & exotic specimens for AR
const EXTENDED_AR_TREES: RecommendedTree[] = [
  {
    id: 'tree-valley-oak',
    species: 'Valley Oak',
    scientificName: 'Quercus lobata',
    category: 'Primary Shade',
    bestFor: 'Maximum Canopy & Deep Summer Cooling',
    targetPosition: { x: 48, y: 56, label: 'West Courtyard Anchor' },
    matureSize: { heightFt: 60, canopyWidthFt: 55 },
    growthRate: 'Moderate (1.5-2 ft/yr)',
    reasonWhy: 'Massive heat reflection and natural summer canopy cooling for Central Valley climate.',
    shadeDirection: 'Full West and South-West',
    structureSeparationFt: 22,
    environmentalBenefit: '145 kg CO2/yr, 85% heat deflection',
    scores: {
      shade: 96,
      waterEfficiency: 92,
      longevity: 98,
      habitat: 98,
      maintenance: 88,
      siteCompatibility: 95,
      overall: 95,
    },
    costEstimate: { treeMin: 180, treeMax: 350, installMin: 150, installMax: 300 },
    alternatives: [],
    canopyStages: {
      now: { radiusPx: 28, heightFt: 10, opacity: 0.85 },
      yr5: { radiusPx: 45, heightFt: 18, opacity: 0.9 },
      yr10: { radiusPx: 65, heightFt: 32, opacity: 0.95 },
      yr20: { radiusPx: 95, heightFt: 58, opacity: 1.0 },
    },
    colorTheme: '#00FF88',
  },
  {
    id: 'tree-japanese-maple',
    species: 'Bloodgood Japanese Maple',
    scientificName: 'Acer palmatum',
    category: 'Ornamental Feature',
    bestFor: 'Exotic Crimson Foliage & Patio Focal Point',
    targetPosition: { x: 35, y: 65, label: 'Protected Courtyard Nook' },
    matureSize: { heightFt: 20, canopyWidthFt: 18 },
    growthRate: 'Slow (1 ft/yr)',
    reasonWhy: 'Sculptural architectural focal point with deep burgundy-crimson foliage.',
    shadeDirection: 'Filtered East/Courtyard',
    structureSeparationFt: 12,
    environmentalBenefit: 'High aesthetic valuation, microclimate moisture retention',
    scores: {
      shade: 78,
      waterEfficiency: 82,
      longevity: 90,
      habitat: 80,
      maintenance: 85,
      siteCompatibility: 90,
      overall: 89,
    },
    costEstimate: { treeMin: 280, treeMax: 550, installMin: 120, installMax: 250 },
    alternatives: [],
    canopyStages: {
      now: { radiusPx: 22, heightFt: 6, opacity: 0.85 },
      yr5: { radiusPx: 34, heightFt: 11, opacity: 0.9 },
      yr10: { radiusPx: 48, heightFt: 16, opacity: 0.95 },
      yr20: { radiusPx: 60, heightFt: 20, opacity: 1.0 },
    },
    colorTheme: '#F43F5E',
  },
  {
    id: 'tree-jacaranda',
    species: 'Blue Jacaranda',
    scientificName: 'Jacaranda mimosifolia',
    category: 'Ornamental Feature',
    bestFor: 'Spectacular Purple Bloom & Light Filtered Shade',
    targetPosition: { x: 55, y: 50, label: 'Lawn Focal Point' },
    matureSize: { heightFt: 40, canopyWidthFt: 35 },
    growthRate: 'Fast (3-4 ft/yr)',
    reasonWhy: 'Electric lavender-blue spring/summer flowers with feathery fern-like shade.',
    shadeDirection: 'South-West Patio',
    structureSeparationFt: 18,
    environmentalBenefit: 'Attracts native pollinators, high visual impact',
    scores: {
      shade: 86,
      waterEfficiency: 88,
      longevity: 89,
      habitat: 92,
      maintenance: 80,
      siteCompatibility: 91,
      overall: 90,
    },
    costEstimate: { treeMin: 220, treeMax: 450, installMin: 140, installMax: 280 },
    alternatives: [],
    canopyStages: {
      now: { radiusPx: 24, heightFt: 8, opacity: 0.85 },
      yr5: { radiusPx: 40, heightFt: 16, opacity: 0.9 },
      yr10: { radiusPx: 58, heightFt: 28, opacity: 0.95 },
      yr20: { radiusPx: 80, heightFt: 40, opacity: 1.0 },
    },
    colorTheme: '#A855F7',
  },
  {
    id: 'tree-desert-willow',
    species: 'Bubba Desert Willow',
    scientificName: 'Chilopsis linearis',
    category: 'Pollinator / Understory',
    bestFor: 'Extreme Drought Tolerance & Hummingbirds',
    targetPosition: { x: 62, y: 68, label: 'Perimeter Xeriscape' },
    matureSize: { heightFt: 24, canopyWidthFt: 20 },
    growthRate: 'Fast (3-4 ft/yr)',
    reasonWhy: 'Flourishes in 110°F+ heat with zero supplemental summer water once established.',
    shadeDirection: 'Perimeter Boundary',
    structureSeparationFt: 10,
    environmentalBenefit: 'Xeriscape anchor, zero irrigation runoff',
    scores: {
      shade: 82,
      waterEfficiency: 99,
      longevity: 92,
      habitat: 96,
      maintenance: 94,
      siteCompatibility: 98,
      overall: 94,
    },
    costEstimate: { treeMin: 140, treeMax: 260, installMin: 100, installMax: 200 },
    alternatives: [],
    canopyStages: {
      now: { radiusPx: 20, heightFt: 7, opacity: 0.85 },
      yr5: { radiusPx: 32, heightFt: 13, opacity: 0.9 },
      yr10: { radiusPx: 46, heightFt: 19, opacity: 0.95 },
      yr20: { radiusPx: 58, heightFt: 24, opacity: 1.0 },
    },
    colorTheme: '#38BDF8',
  },
  {
    id: 'tree-crape-myrtle',
    species: 'Natchez Crape Myrtle',
    scientificName: 'Lagerstroemia indica',
    category: 'Ornamental Feature',
    bestFor: '100-Day Summer Bloom & Cinnamon Exfoliating Bark',
    targetPosition: { x: 42, y: 60, label: 'Walkway & Courtyard Buffer' },
    matureSize: { heightFt: 28, canopyWidthFt: 22 },
    growthRate: 'Moderate (1.5-2 ft/yr)',
    reasonWhy: 'Prolific white summer blooms with sculptural cinnamon bark that glows in winter.',
    shadeDirection: 'Front Elevation Entryway',
    structureSeparationFt: 10,
    environmentalBenefit: 'Mildew resistant, drought hardy',
    scores: {
      shade: 84,
      waterEfficiency: 90,
      longevity: 94,
      habitat: 86,
      maintenance: 92,
      siteCompatibility: 95,
      overall: 92,
    },
    costEstimate: { treeMin: 160, treeMax: 320, installMin: 110, installMax: 220 },
    alternatives: [],
    canopyStages: {
      now: { radiusPx: 22, heightFt: 8, opacity: 0.85 },
      yr5: { radiusPx: 36, heightFt: 15, opacity: 0.9 },
      yr10: { radiusPx: 50, heightFt: 22, opacity: 0.95 },
      yr20: { radiusPx: 64, heightFt: 28, opacity: 1.0 },
    },
    colorTheme: '#FBBF24',
  },
  {
    id: 'tree-mission-olive',
    species: 'Mission Olive',
    scientificName: 'Olea europaea',
    category: 'Primary Shade',
    bestFor: 'Centuries-Old Mediterranean Character & Low Water',
    targetPosition: { x: 50, y: 48, label: 'Courtyard Statement Tree' },
    matureSize: { heightFt: 30, canopyWidthFt: 30 },
    growthRate: 'Slow (1 ft/yr)',
    reasonWhy: 'Gnarled sculptural trunk with silver-green canopy that thrives in arid climates.',
    shadeDirection: 'Central Patio Terrace',
    structureSeparationFt: 15,
    environmentalBenefit: 'Extreme drought tolerance, fire-resistant foliage',
    scores: {
      shade: 88,
      waterEfficiency: 96,
      longevity: 99,
      habitat: 85,
      maintenance: 90,
      siteCompatibility: 94,
      overall: 93,
    },
    costEstimate: { treeMin: 350, treeMax: 850, installMin: 180, installMax: 400 },
    alternatives: [],
    canopyStages: {
      now: { radiusPx: 24, heightFt: 8, opacity: 0.85 },
      yr5: { radiusPx: 38, heightFt: 15, opacity: 0.9 },
      yr10: { radiusPx: 54, heightFt: 22, opacity: 0.95 },
      yr20: { radiusPx: 72, heightFt: 30, opacity: 1.0 },
    },
    colorTheme: '#84CC16',
  },
];

export const ARViewer: React.FC<ARViewerProps> = ({
  property,
  timeHorizon,
  onChangeTimeHorizon,
}) => {
  const allAvailableTrees = useMemo(() => {
    const existing = property.recommendedTrees || [];
    const combined = [...existing];
    EXTENDED_AR_TREES.forEach((et) => {
      if (!combined.some((t) => t.species.toLowerCase() === et.species.toLowerCase())) {
        combined.push(et);
      }
    });
    return combined;
  }, [property]);

  const [selectedTreeIndex, setSelectedTreeIndex] = useState<number>(0);
  const [treePosition, setTreePosition] = useState<{ x: number; y: number }>({ x: 50, y: 55 });
  const [treeRotation, setTreeRotation] = useState<number>(0);
  const [treeScale, setTreeScale] = useState<number>(1);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Quick Action Menu & Interactive Tap State
  const [isQuickMenuOpen, setIsQuickMenuOpen] = useState<boolean>(false);
  const [isAnchorLocked, setIsAnchorLocked] = useState<boolean>(false);
  const [isWindSwayActive, setIsWindSwayActive] = useState<boolean>(true);
  const [foliageSeason, setFoliageSeason] = useState<'summer' | 'spring' | 'autumn'>('summer');
  const [trunkCaliperInches, setTrunkCaliperInches] = useState<number>(4.5);

  // MediaPipe Vision Tracking & Calipers state
  const [isCalipersActive, setIsCalipersActive] = useState<boolean>(false);
  const [showPlaneMesh, setShowPlaneMesh] = useState<boolean>(true);
  const [caliperPoints, setCaliperPoints] = useState<{ p1: { x: number; y: number } | null; p2: { x: number; y: number } | null }>({
    p1: { x: 45, y: 70 },
    p2: { x: 55, y: 70 },
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const arContainerRef = useRef<HTMLDivElement>(null);

  const selectedTree = allAvailableTrees[selectedTreeIndex] || allAvailableTrees[0];
  const stage = selectedTree.canopyStages[timeHorizon] || { radiusPx: 50, heightFt: 25, opacity: 0.95 };

  // Start Camera
  const startCamera = async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.warn('Camera access error or permission denied:', err);
      setCameraError('Camera access not available in this preview container. Using simulated high-resolution yard backdrop with MediaPipe synthetic plane tracking.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handlePointerDownMove = (e: React.PointerEvent) => {
    if (isAnchorLocked) return;
    if (!arContainerRef.current) return;
    const rect = arContainerRef.current.getBoundingClientRect();
    const x = Math.max(15, Math.min(85, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(25, Math.min(85, ((e.clientY - rect.top) / rect.height) * 100));

    if (isCalipersActive) {
      setCaliperPoints((prev) => ({
        ...prev,
        p2: { x: Math.round(x), y: Math.round(y) },
      }));
    } else {
      setTreePosition({ x: Math.round(x), y: Math.round(y) });
    }
  };

  // Next / Prev Tree Switcher
  const handlePrevTree = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedTreeIndex((prev) => (prev > 0 ? prev - 1 : allAvailableTrees.length - 1));
  };

  const handleNextTree = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedTreeIndex((prev) => (prev < allAvailableTrees.length - 1 ? prev + 1 : 0));
  };

  // Compute caliper measured distance in feet
  const measuredDistanceFt = useMemo(() => {
    if (!caliperPoints.p1 || !caliperPoints.p2) return 0;
    const dx = caliperPoints.p2.x - caliperPoints.p1.x;
    const dy = caliperPoints.p2.y - caliperPoints.p1.y;
    const pixelDist = Math.sqrt(dx * dx + dy * dy);
    return Number(((pixelDist / 10) * 4.2).toFixed(1));
  }, [caliperPoints]);

  return (
    <div className="space-y-4 font-sans">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a0a0a] border border-[#222] p-3.5 rounded-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-sm bg-[#111] border border-[#222] flex items-center justify-center text-[#00FF88] shadow-[0_0_10px_rgba(0,255,136,0.3)]">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black font-mono text-white uppercase tracking-wider">
                MEDIAPIPE AR SPATIAL CANOPY ENGINE
              </h2>
              <span className="px-1.5 py-0.5 bg-[#111] text-[#00FF88] border border-[#00FF88]/40 text-[9px] font-mono font-bold uppercase rounded-sm">
                TAP-TO-INTERACT HUD
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-mono">
              Tap virtual tree anchor to open real-time growth controls, instant species swapping, and laser calipers.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Lock Anchor Toggle */}
          <button
            onClick={() => setIsAnchorLocked(!isAnchorLocked)}
            className={`px-3 py-1.5 text-xs font-mono font-bold rounded-sm border uppercase transition-all flex items-center gap-1.5 ${
              isAnchorLocked
                ? 'bg-amber-400 text-black border-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.3)]'
                : 'bg-[#111] text-gray-300 border-[#222] hover:text-white'
            }`}
          >
            {isAnchorLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            <span>{isAnchorLocked ? 'Anchor Locked' : 'Anchor Free'}</span>
          </button>

          {/* Calipers Toggle */}
          <button
            onClick={() => setIsCalipersActive(!isCalipersActive)}
            className={`px-3 py-1.5 text-xs font-mono font-bold rounded-sm border uppercase transition-all flex items-center gap-1.5 ${
              isCalipersActive
                ? 'bg-[#00FF88] text-black border-[#00FF88] shadow-[0_0_10px_rgba(0,255,136,0.3)]'
                : 'bg-[#111] text-gray-300 border-[#222] hover:text-white'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
            <span>Laser Calipers {isCalipersActive ? 'ACTIVE' : 'OFF'}</span>
          </button>

          {/* Camera Button */}
          {isCameraActive ? (
            <button
              onClick={stopCamera}
              className="px-3.5 py-1.5 bg-[#111] hover:bg-[#1a1a1a] text-gray-300 text-xs font-mono uppercase rounded-sm border border-[#222] transition-colors"
            >
              <span>Stop Camera</span>
            </button>
          ) : (
            <button
              onClick={startCamera}
              className="px-3.5 py-1.5 bg-[#00FF88] hover:brightness-110 text-black text-xs font-mono font-black tracking-wider uppercase rounded-sm transition-all flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,255,136,0.2)]"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Camera</span>
            </button>
          )}

          {/* Time Horizon Selector */}
          <div className="flex items-center gap-1 bg-[#111] p-1 rounded-full border border-[#222]">
            {(['now', '5yr', '10yr', '20yr'] as TimeHorizon[]).map((horizon) => {
              const isSelected = timeHorizon === horizon;
              return (
                <button
                  key={horizon}
                  onClick={() => onChangeTimeHorizon(horizon)}
                  className={`px-3 py-0.5 text-xs font-bold font-mono transition-all rounded-full ${
                    isSelected
                      ? 'bg-[#00FF88] text-black shadow-[0_0_10px_rgba(0,255,136,0.3)]'
                      : 'text-gray-500 hover:text-white'
                  }`}
                >
                  {horizon.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {cameraError && (
        <div className="bg-[#050505] border border-yellow-700/60 p-2.5 rounded-sm text-xs text-yellow-300 font-mono flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0" />
          <span>{cameraError}</span>
        </div>
      )}

      {/* Main AR Stage Canvas */}
      <div
        ref={arContainerRef}
        onPointerDown={handlePointerDownMove}
        className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[620px] bg-[#050505] rounded-sm overflow-hidden border border-[#222] shadow-2xl select-none cursor-crosshair"
      >
        {/* Real Camera Stream or Simulated Property Backdrop */}
        {isCameraActive ? (
          <video
            ref={videoRef}
            playsInline
            autoPlay
            muted
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src={property.imageUrl}
            alt={property.title}
            className="w-full h-full object-cover filter brightness-90 contrast-105"
          />
        )}

        {/* Ground Plane Mesh feature points overlay */}
        {showPlaneMesh && (
          <div className="absolute inset-0 pointer-events-none opacity-40">
            <svg className="w-full h-full">
              <defs>
                <pattern id="arGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#00FF88" strokeWidth="0.5" strokeDasharray="2 2" />
                  <circle cx="0" cy="0" r="1.5" fill="#00FF88" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#arGrid)" />
            </svg>
          </div>
        )}

        {/* Reticle Overlay HUD */}
        <div className="absolute inset-0 pointer-events-none p-3 sm:p-4">
          <div className="absolute top-3 left-3 bg-black/85 backdrop-blur-md border border-[#222] rounded-sm px-3 py-1.5 font-mono text-[10px] sm:text-[11px] text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00FF88] animate-ping" />
            <span className="text-[#00FF88]">[ MEDIAPIPE AR: {isCameraActive ? 'LIVE CAMERA' : 'SIMULATED YARD'} ]</span>
            <span className="text-gray-600">|</span>
            <span className="font-bold text-white uppercase">{selectedTree.species}</span>
            <span className="px-1.5 py-0.5 bg-[#111] border border-[#00FF88]/40 text-[#00FF88] rounded-sm text-[9px]">
              {timeHorizon.toUpperCase()} CANOPY
            </span>
          </div>

          <div className="absolute bottom-3 left-3 bg-black/85 backdrop-blur-md border border-[#222] rounded-sm px-3 py-1.5 font-mono text-[10px] text-gray-300 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#00FF88]" />
            <span>
              {isAnchorLocked
                ? 'ANCHOR LOCKED • TAP ON VIRTUAL TREE TO OPEN QUICK-ACTION HUD'
                : 'DRAG TO POSITION • TAP VIRTUAL TREE TO CONFIGURE GROWTH & SPECIES'}
            </span>
          </div>
        </div>

        {/* Laser Caliper Measurement Visual Overlay if Active */}
        {isCalipersActive && caliperPoints.p1 && caliperPoints.p2 && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <line
              x1={`${caliperPoints.p1.x}%`}
              y1={`${caliperPoints.p1.y}%`}
              x2={`${caliperPoints.p2.x}%`}
              y2={`${caliperPoints.p2.y}%`}
              stroke="#00FF88"
              strokeWidth="2.5"
              strokeDasharray="4 2"
            />
            <circle cx={`${caliperPoints.p1.x}%`} cy={`${caliperPoints.p1.y}%`} r="6" fill="#00FF88" />
            <circle cx={`${caliperPoints.p2.x}%`} cy={`${caliperPoints.p2.y}%`} r="6" fill="#00FF88" />
            <rect
              x={`${(caliperPoints.p1.x + caliperPoints.p2.x) / 2 - 4}%`}
              y={`${(caliperPoints.p1.y + caliperPoints.p2.y) / 2 - 3}%`}
              width="80"
              height="22"
              fill="#000"
              stroke="#00FF88"
              rx="2"
            />
            <text
              x={`${(caliperPoints.p1.x + caliperPoints.p2.x) / 2}%`}
              y={`${(caliperPoints.p1.y + caliperPoints.p2.y) / 2}%`}
              fill="#00FF88"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="bold"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {measuredDistanceFt} FT
            </text>
          </svg>
        )}

        {/* 3D AR Ground Plane Grid & Interactive Virtual Tree */}
        <div
          style={{
            left: `${treePosition.x}%`,
            top: `${treePosition.y}%`,
            transform: `translate(-50%, -50%) rotate(${treeRotation}deg) scale(${treeScale})`,
          }}
          className="absolute cursor-pointer transition-transform duration-150 group z-30"
          onClick={(e) => {
            e.stopPropagation();
            setIsQuickMenuOpen(!isQuickMenuOpen);
          }}
        >
          {/* Ground Anchor Shadow Ring & Setback Clearance Buffer */}
          <div
            style={{
              width: `${stage.radiusPx * 2.8}px`,
              height: `${stage.radiusPx * 1.4}px`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/85 border border-[#00FF88]/40 blur-[1px] shadow-2xl"
          />

          {/* Root Clearance Boundary Ring */}
          <div
            style={{
              width: `${stage.radiusPx * 3.4}px`,
              height: `${stage.radiusPx * 1.7}px`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#00FF88]/30 pointer-events-none animate-pulse"
          />

          {/* AR Target Reticle Circle */}
          <div className="absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full border border-dashed border-[#00FF88] animate-spin-slow" />

          {/* 3D Tree Vector Representation */}
          <div
            className={`relative -translate-x-1/2 -translate-y-full flex flex-col items-center ${
              isWindSwayActive ? 'animate-pulse' : ''
            }`}
          >
            {/* Canopy */}
            <div
              style={{
                width: `${stage.radiusPx * 2.4}px`,
                height: `${stage.radiusPx * 2.4}px`,
                backgroundColor:
                  foliageSeason === 'autumn'
                    ? 'rgba(234, 88, 12, 0.35)'
                    : foliageSeason === 'spring'
                    ? 'rgba(236, 72, 153, 0.35)'
                    : 'rgba(0, 255, 136, 0.25)',
                borderColor:
                  foliageSeason === 'autumn'
                    ? '#EA580C'
                    : foliageSeason === 'spring'
                    ? '#EC4899'
                    : selectedTree.colorTheme || '#00FF88',
              }}
              className="rounded-full border-2 shadow-2xl backdrop-blur-sm flex items-center justify-center relative transition-all duration-300 hover:scale-105"
            >
              {foliageSeason === 'spring' ? (
                <Flower2 className="w-10 h-10 text-pink-300 drop-shadow-md" />
              ) : (
                <Trees
                  style={{
                    color:
                      foliageSeason === 'autumn'
                        ? '#FB923C'
                        : selectedTree.colorTheme || '#00FF88',
                  }}
                  className="w-12 h-12 drop-shadow-md"
                />
              )}

              {/* Specimen Tag */}
              <div className="absolute -top-7 bg-black/90 border border-[#00FF88] text-[#00FF88] px-2 py-0.5 rounded-sm text-[10px] font-mono whitespace-nowrap shadow-lg flex items-center gap-1.5">
                <span className="font-bold">{selectedTree.species}</span>
                <span className="text-gray-400">({stage.heightFt}ft H)</span>
              </div>
            </div>

            {/* Trunk */}
            <div
              style={{ width: `${Math.max(4, trunkCaliperInches * 1.2)}px` }}
              className="h-12 bg-amber-900 border border-amber-950 rounded-b transition-all"
            />
          </div>

          {/* TAP-TO-INTERACT QUICK-ACTION FLOATING HUD */}
          {isQuickMenuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute left-1/2 -top-12 -translate-x-1/2 -translate-y-full w-72 sm:w-80 bg-black/95 backdrop-blur-xl border-2 border-[#00FF88] p-3.5 rounded-sm shadow-[0_0_30px_rgba(0,255,136,0.3)] z-50 font-mono space-y-3 cursor-default"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#222] pb-2">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#00FF88]" />
                  <span className="text-xs font-black text-white uppercase tracking-wider">
                    AR SPECIMEN QUICK ACTIONS
                  </span>
                </div>
                <button
                  onClick={() => setIsQuickMenuOpen(false)}
                  className="p-1 text-gray-400 hover:text-white rounded-sm hover:bg-[#111]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Instant Species Swapping Carousel */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] text-gray-400 uppercase">
                  <span>Swap Species Instantly:</span>
                  <span className="text-[#00FF88] font-bold">
                    {selectedTreeIndex + 1} / {allAvailableTrees.length}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 bg-[#111] p-1 rounded-sm border border-[#222]">
                  <button
                    onClick={handlePrevTree}
                    className="p-1 hover:bg-[#222] text-gray-300 hover:text-white rounded-sm"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex-1 text-center min-w-0">
                    <div className="text-xs font-bold text-white truncate uppercase">
                      {selectedTree.species}
                    </div>
                    <div className="text-[9px] text-[#00FF88] italic truncate">
                      {selectedTree.scientificName}
                    </div>
                  </div>
                  <button
                    onClick={handleNextTree}
                    className="p-1 hover:bg-[#222] text-gray-300 hover:text-white rounded-sm"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Mature Growth Visibility 1-Click Toggles */}
              <div className="space-y-1.5">
                <span className="text-[10px] text-gray-400 uppercase block">
                  Toggle Growth Canopy Spread:
                </span>
                <div className="grid grid-cols-4 gap-1">
                  {(['now', '5yr', '10yr', '20yr'] as TimeHorizon[]).map((horizon) => {
                    const isSelected = timeHorizon === horizon;
                    const stg = selectedTree.canopyStages[horizon];
                    return (
                      <button
                        key={horizon}
                        onClick={() => onChangeTimeHorizon(horizon)}
                        className={`py-1.5 px-1 rounded-sm text-[10px] font-bold uppercase transition-all flex flex-col items-center ${
                          isSelected
                            ? 'bg-[#00FF88] text-black shadow-[0_0_8px_rgba(0,255,136,0.3)]'
                            : 'bg-[#111] text-gray-400 hover:text-white border border-[#222]'
                        }`}
                      >
                        <span>{horizon}</span>
                        <span className="text-[8px] opacity-80">{stg?.heightFt || 20}ft</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Foliage Season & Trunk Caliper Adjuster */}
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#1a1a1a]">
                <div>
                  <span className="text-[9px] text-gray-400 uppercase block mb-1">Foliage Phenology:</span>
                  <div className="flex items-center gap-1 bg-[#111] p-0.5 rounded-sm border border-[#222]">
                    {(['summer', 'autumn', 'spring'] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => setFoliageSeason(s)}
                        className={`flex-1 py-0.5 text-[9px] font-bold uppercase rounded-sm ${
                          foliageSeason === s ? 'bg-[#00FF88] text-black' : 'text-gray-400'
                        }`}
                      >
                        {s.slice(0, 3)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[9px] text-gray-400 uppercase block mb-1">
                    Trunk Caliper: <strong className="text-white">{trunkCaliperInches}" DBH</strong>
                  </span>
                  <input
                    type="range"
                    min="2"
                    max="16"
                    step="0.5"
                    value={trunkCaliperInches}
                    onChange={(e) => setTrunkCaliperInches(Number(e.target.value))}
                    className="w-full accent-[#00FF88] cursor-pointer"
                  />
                </div>
              </div>

              {/* Anchor Lock & Wind Sway Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => setIsAnchorLocked(!isAnchorLocked)}
                  className={`flex-1 py-1 text-[10px] font-bold rounded-sm border flex items-center justify-center gap-1 ${
                    isAnchorLocked
                      ? 'bg-amber-400 text-black border-amber-400'
                      : 'bg-[#111] border-[#222] text-gray-300 hover:text-white'
                  }`}
                >
                  {isAnchorLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  <span>{isAnchorLocked ? 'Locked' : 'Unlocked'}</span>
                </button>

                <button
                  onClick={() => setIsWindSwayActive(!isWindSwayActive)}
                  className={`flex-1 py-1 text-[10px] font-bold rounded-sm border flex items-center justify-center gap-1 ${
                    isWindSwayActive
                      ? 'bg-[#00FF88]/20 border-[#00FF88] text-[#00FF88]'
                      : 'bg-[#111] border-[#222] text-gray-400'
                  }`}
                >
                  <Wind className="w-3 h-3" />
                  <span>Sway: {isWindSwayActive ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AR Fine-Tuning Controls & Species Selector Carousel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#0a0a0a] border border-[#222] p-4 rounded-sm">
        {/* Species Switcher */}
        <div className="space-y-2 font-mono">
          <div className="flex items-center justify-between">
            <label className="text-xs uppercase text-gray-300 font-bold block">
              SPECIES LIBRARY ({allAvailableTrees.length} SELECTIONS):
            </label>
            <span className="text-[10px] text-[#00FF88]">TAP TO SPAWN IN AR</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
            {allAvailableTrees.map((tree, idx) => (
              <button
                key={tree.id}
                onClick={() => setSelectedTreeIndex(idx)}
                className={`p-2.5 rounded-sm border text-xs text-left transition-all ${
                  selectedTreeIndex === idx
                    ? 'bg-[#111] border-[#00FF88] text-white shadow-sm'
                    : 'bg-[#050505] border-[#222] text-gray-400 hover:text-white'
                }`}
              >
                <div className="font-bold truncate uppercase">{tree.species}</div>
                <div className="text-[9px] text-[#00FF88] mt-0.5">{tree.category}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Rotate & Scale Sliders */}
        <div className="space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-gray-300 flex items-center gap-1.5 uppercase font-bold text-[11px]">
              <RotateCw className="w-3.5 h-3.5 text-[#00FF88]" />
              <span>Rotate Orientation ({treeRotation}°):</span>
            </span>
            <button
              onClick={() => setTreeRotation(0)}
              className="text-[10px] text-gray-500 hover:text-white underline uppercase"
            >
              Reset
            </button>
          </div>
          <input
            type="range"
            min="0"
            max="360"
            value={treeRotation}
            onChange={(e) => setTreeRotation(Number(e.target.value))}
            className="w-full accent-[#00FF88] cursor-pointer"
          />

          <div className="flex items-center justify-between pt-1">
            <span className="text-gray-300 flex items-center gap-1.5 uppercase font-bold text-[11px]">
              <Maximize2 className="w-3.5 h-3.5 text-[#00FF88]" />
              <span>Scale Multiplier ({treeScale}x):</span>
            </span>
            <button
              onClick={() => setTreeScale(1)}
              className="text-[10px] text-gray-500 hover:text-white underline uppercase"
            >
              Reset
            </button>
          </div>
          <input
            type="range"
            min="0.5"
            max="1.8"
            step="0.1"
            value={treeScale}
            onChange={(e) => setTreeScale(Number(e.target.value))}
            className="w-full accent-[#00FF88] cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
