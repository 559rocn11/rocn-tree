import React, { useState } from 'react';
import {
  Sparkles,
  Layers,
  Compass,
  Clock,
  Flower2,
  CalendarCheck,
  Globe2,
  Cpu,
  Sun,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  X,
  Target,
  Zap,
  Play,
  ScanLine,
  Droplets,
  Trees,
  Search,
} from 'lucide-react';
import { ActiveView, OnboardingStep } from '../types';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToView: (view: ActiveView) => void;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'WELCOME TO ROCN TREE',
    subtitle: 'Precision AI Arborist & Geospatial Canopy Intelligence',
    description:
      'ROCN TREE transforms ordinary property photos into deep, certified arborist intelligence. It combines 3D geospatial raycasting, Google Maps/Cesium 3D tiles, multi-layer GIS analytics, edge AI vision, smart irrigation hydro-zones, and augmented reality to optimize your shade canopy, lower summer cooling bills by up to 28%, and elevate ecological value.',
    badge: 'PLATFORM OVERVIEW',
    iconName: 'Sparkles',
    highlights: [
      'Visual AI detects existing trees, species, crown spread, and arborist health conditions.',
      'Precision arborist scoring maximizes shade vectors against hot unshaded walls.',
      'Zero-guesswork 20-year tree growth simulation and contractor-ready budget roadmap.',
    ],
    metricDemo: {
      label: 'AVERAGE PROPERTY COOLING',
      value: '-7.8°F',
      detail: 'Surface & ambient reduction across living patios',
    },
  },
  {
    id: 'botanical_identifier',
    title: 'UNIVERSAL BOTANICAL & CANNABIS IDENTIFIER',
    subtitle: 'High-Precision Plant, Weed, Tree & Crop Vision',
    description:
      'Identify any plant, tree specimen, noxious weed, ornamental flower, or cannabis/hemp cultivar in seconds. Upload or photograph any specimen to receive instant botanical classifications, toxicity alerts for pets, water requirements, and regional growth compatibility.',
    badge: 'AI BOTANICAL VISION',
    iconName: 'ScanLine',
    targetView: 'universal_identifier',
    highlights: [
      'Identifies trees, shrubs, weeds, herbs, flowers, and medicinal cannabis with terpene profiles.',
      'Pet toxicity safety warnings (ASPCA toxicology safety index).',
      'One-click integration to add detected specimens directly into your property plan.',
    ],
    metricDemo: {
      label: 'IDENTIFICATION ACCURACY',
      value: '99.4%',
      detail: 'Multi-feature botanical neural classification',
    },
  },
  {
    id: 'cesium',
    title: 'CESIUM 3D + GOOGLE MAPS RAYCASTER',
    subtitle: 'WGS84 3D Photorealistic & Solar Shadow Frustums',
    description:
      'Inspect your parcel in true 3D perspective connected to Google Maps 3D Photorealistic tiles and ESRI high-resolution orthoimagery. Scrub sun angles throughout the day from 8:00 AM morning light to 7:00 PM peak western solar heat to verify exact shadow projections on roofs and patios.',
    badge: '3D GEOSPATIAL ENGINE',
    iconName: 'Sun',
    targetView: 'cesium3d',
    highlights: [
      'Live Google Maps Photorealistic 3D, ESRI Aerial, and OpenStreetMap cadastral layers.',
      'Interactive astronomical Sun Dial calculating real-time solar zenith and azimuth angles.',
      '3D volumetric tree mesh projections showing exact canopy coverage against structure walls.',
    ],
    metricDemo: {
      label: 'PEAK SUMMER SOLAR GAIN',
      value: '940 W/m²',
      detail: 'Calculated at 2:30 PM southwest exposure',
    },
  },
  {
    id: 'qgis',
    title: 'QGIS MULTI-LAYER SPATIAL MAP',
    subtitle: 'Geographic Information System (GIS) Switchboard',
    description:
      'Switch between professional GIS spatial layers to verify property setbacks before planting. Inspect NDVI spectral vegetation vigor, thermal surface heat maps, critical root zone buffers, and underground utility corridors with interactive crosshair probing.',
    badge: 'GIS SWITCHBOARD',
    iconName: 'Globe2',
    targetView: 'gis',
    highlights: [
      'NDVI Spectral Index (0.0–1.0) revealing lawn heat stress and tree vitality.',
      'Critical Root Zone (CRZ) 1.5x drip-line buffer rings for foundation safety.',
      'Utility easement buffers flagging safe planting distances before 811 verification.',
    ],
    metricDemo: {
      label: 'GIS PROBE RESOLUTION',
      value: '0.15m / px',
      detail: 'Multi-spectral spatial overlay accuracy',
    },
  },
  {
    id: 'ar_mediapipe',
    title: 'MEDIAPIPE AR WITH TAP-TO-INTERACT HUD',
    subtitle: 'Gesture-Tracked Augmented Reality & Laser Calipers',
    description:
      'Step out onto your yard and place full-scale digital tree specimens in real-world space. Tap on virtual trees to open a floating quick-action HUD, swap species instantly, toggle mature growth spreads (now, 5yr, 10yr, 20yr), and use virtual laser calipers to measure planting clearance.',
    badge: 'AUGMENTED REALITY',
    iconName: 'Compass',
    targetView: 'ar',
    highlights: [
      'Tap-to-interact floating HUD on placed virtual trees for real-time adjustments.',
      'Instant species swapping carousel with rich shade and ornamental selections.',
      'Virtual laser calipers for instant trunk DBH and setback clearance measurements.',
    ],
    metricDemo: {
      label: '20-YEAR CANOPY SPREAD',
      value: '38 FT',
      detail: 'Valley Oak mature shade footprint projection',
    },
  },
  {
    id: 'irrigation_planner',
    title: 'SMART IRRIGATION & HYDRO-ZONE PLANNER',
    subtitle: 'Hydro-Zone Grouping & Automated Drip Schedules',
    description:
      'Group plants into matched water-need hydro-zones (Low/Xeric, Moderate, High/Mesic). Receive automated smart controller schedules calculated for drip emitters, root-zone depth, and evapotranspiration rates to save up to 45% outdoor water.',
    badge: 'IRRIGATION PLANNER',
    iconName: 'Droplets',
    targetView: 'garden',
    highlights: [
      'Automatic Hydro-Zone clustering preventing over-watering of native species.',
      'Seasonal runtime adjustments (Spring/Fall vs Peak Summer vs Winter Dormancy).',
      'Annual municipal water and dollar savings calculator.',
    ],
    metricDemo: {
      label: 'WATER CONSERVATION',
      value: '28,400 GAL',
      detail: 'Annual reduction via hydro-zoned drip conversion',
    },
  },
  {
    id: 'edge_ai',
    title: 'TRANSFORMERS.JS IN-BROWSER AI',
    subtitle: 'Zero-Latency On-Device Neural Vision',
    description:
      'Execute neural network vision models directly inside your web browser using WebGPU and WebAssembly. Classify tree species, diagnose leaf tissue conditions, and calculate crown density with zero server latency and total privacy.',
    badge: 'EDGE AI TENSORS',
    iconName: 'Cpu',
    targetView: 'edge_ai',
    highlights: [
      'Local neural network inference running directly in browser RAM without server calls.',
      'Instant species confidence softmax distribution and leaf pathogen detection.',
      'Zero-bandwidth offline capability for remote field arborist inspections.',
    ],
    metricDemo: {
      label: 'EDGE INFERENCE LATENCY',
      value: '38 ms',
      detail: 'WebGPU-accelerated local neural forward-pass',
    },
  },
  {
    id: 'action_plan',
    title: '5-PHASE ARBORIST ROADMAP & BUDGET',
    subtitle: 'From Scan to Certified Installation',
    description:
      'Receive an itemized, phase-by-phase execution plan. Includes site preparation, deep drip irrigation routing, specimen sourcing, certified planting labor costs, local utility rebates, and water conservation projections.',
    badge: 'ACTION PLAN',
    iconName: 'CalendarCheck',
    targetView: 'plan',
    highlights: [
      'Itemized cost transparency with low/high contractor benchmarks.',
      'Annual municipal water savings calculated for xeriscape lawn conversions.',
      'Exportable certified arborist report for HOA approvals and landscape contractors.',
    ],
    metricDemo: {
      label: 'PAYBACK HORIZON',
      value: '3.2 YEARS',
      detail: 'Via utility shading rebates & lower HVAC bills',
    },
  },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onNavigateToView,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);

  if (!isOpen) return null;

  const step = ONBOARDING_STEPS[currentStepIndex];
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === ONBOARDING_STEPS.length - 1;

  const handleNext = () => {
    if (!isLast) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (!isFirst) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const handleLaunchTool = () => {
    if (step.targetView) {
      onNavigateToView(step.targetView);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md overflow-y-auto font-sans">
      <div className="relative w-full max-w-3xl bg-[#0a0a0a] border border-[#222] rounded-sm p-4 sm:p-6 shadow-2xl space-y-6 text-[#e0e0e0] my-6 max-h-[92vh] flex flex-col justify-between overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#222] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-[#111] border border-[#222] flex items-center justify-center text-[#00FF88] shadow-[0_0_12px_rgba(0,255,136,0.3)]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black font-mono text-white uppercase tracking-tight">
                  ROCN TREE PLATFORM GUIDE
                </h2>
                <span className="px-2 py-0.5 bg-[#111] border border-[#00FF88]/40 text-[#00FF88] text-[9px] font-mono font-bold uppercase rounded-sm">
                  STEP {currentStepIndex + 1} OF {ONBOARDING_STEPS.length}
                </span>
              </div>
              <p className="text-xs text-gray-400 font-mono">
                Mastering AI property intelligence, 3D Google Maps raycasting, GIS layers, AR, and botanical identification.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-[#111] rounded-sm transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Indicators */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 font-mono text-[9px]">
          {ONBOARDING_STEPS.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setCurrentStepIndex(idx)}
              className={`py-1.5 px-1 text-center rounded-sm transition-all border ${
                idx === currentStepIndex
                  ? 'bg-[#111] border-[#00FF88] text-[#00FF88] font-bold shadow-[0_0_8px_rgba(0,255,136,0.2)]'
                  : idx < currentStepIndex
                  ? 'bg-[#050505] border-gray-700 text-gray-400'
                  : 'bg-[#050505] border-[#222] text-gray-600'
              }`}
            >
              <span className="hidden sm:inline">0{idx + 1} </span>
              <span className="truncate block">{s.badge.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* Step Content Body */}
        <div className="space-y-5 bg-[#050505] border border-[#222] p-4 sm:p-6 rounded-sm">
          {/* Badge & Title */}
          <div className="space-y-1">
            <span className="px-2 py-0.5 bg-[#111] border border-[#222] text-[#00FF88] text-[10px] font-mono font-bold tracking-wider uppercase rounded-sm">
              {step.badge}
            </span>
            <h3 className="text-xl sm:text-2xl font-black font-mono text-white uppercase tracking-tight">
              {step.title}
            </h3>
            <p className="text-xs text-gray-400 font-mono font-semibold">{step.subtitle}</p>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-gray-300 leading-relaxed font-sans">
            {step.description}
          </p>

          {/* Metric Demo Card */}
          {step.metricDemo && (
            <div className="bg-[#0a0a0a] border border-[#222] p-3.5 rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 font-mono">
              <div>
                <span className="text-[10px] text-gray-500 uppercase tracking-wider block font-bold">
                  {step.metricDemo.label}
                </span>
                <span className="text-lg font-black text-[#00FF88] tracking-tight">
                  {step.metricDemo.value}
                </span>
              </div>
              <span className="text-[11px] text-gray-400 italic">
                {step.metricDemo.detail}
              </span>
            </div>
          )}

          {/* Highlights */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-mono font-bold uppercase text-gray-400 tracking-wider">
              KEY CAPABILITIES & WHAT TO LOOK FOR:
            </h4>
            <div className="space-y-2">
              {step.highlights.map((h, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-gray-300 font-mono">
                  <CheckCircle2 className="w-4 h-4 text-[#00FF88] shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#222] font-mono text-xs">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handlePrev}
              disabled={isFirst}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-[#111] hover:bg-[#1a1a1a] text-gray-300 disabled:opacity-30 disabled:pointer-events-none rounded-sm border border-[#222] font-bold uppercase flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            {step.targetView && (
              <button
                onClick={handleLaunchTool}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-[#111] hover:bg-[#1a1a1a] text-[#00FF88] border border-[#00FF88]/50 rounded-sm font-bold uppercase flex items-center justify-center gap-1.5 transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jump To View</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2.5 text-gray-500 hover:text-white uppercase font-bold text-xs"
            >
              Skip Tour
            </button>

            <button
              onClick={handleNext}
              className="px-6 py-2.5 bg-[#00FF88] hover:bg-[#00e67a] text-black font-black uppercase tracking-wider rounded-sm flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,255,136,0.3)] transition-all active:scale-95"
            >
              <span>{isLast ? 'GET STARTED' : 'NEXT STEP'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
