import React, { useState, useRef } from 'react';
import {
  Sparkles,
  Sun,
  ShieldAlert,
  Trees,
  Maximize2,
  Eye,
  Info,
  Clock,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Move,
  RotateCcw,
  Layers,
  Flame,
  Droplets,
  Flower2,
} from 'lucide-react';
import { DetectedTree, RecommendedTree, GardenElement, TimeHorizon, PropertyScanData } from '../types';

interface PropertyViewerProps {
  property: PropertyScanData;
  timeHorizon: TimeHorizon;
  onChangeTimeHorizon: (horizon: TimeHorizon) => void;
  onSelectExistingTree: (tree: DetectedTree) => void;
  onSelectRecommendedTree: (tree: RecommendedTree) => void;
  onSelectGardenElement: (element: GardenElement) => void;
  onOpenMaximizeModal: () => void;
  isOptimized: boolean;
  onUpdateRecommendedPosition?: (id: string, newPos: { x: number; y: number }) => void;
}

export const PropertyViewer: React.FC<PropertyViewerProps> = ({
  property,
  timeHorizon,
  onChangeTimeHorizon,
  onSelectExistingTree,
  onSelectRecommendedTree,
  onSelectGardenElement,
  onOpenMaximizeModal,
  isOptimized,
  onUpdateRecommendedPosition,
}) => {
  // Layer Toggles
  const [showHUD, setShowHUD] = useState(true);
  const [showSunAngle, setShowSunAngle] = useState(true);
  const [showExisting, setShowExisting] = useState(true);
  const [showRecommended, setShowRecommended] = useState(true);
  const [showGarden, setShowGarden] = useState(true);
  const [showUtilities, setShowUtilities] = useState(false);
  const [sunHour, setSunHour] = useState(16); // 16 = 4:00 PM (peak west heat)

  // Dragging state for recommended tree placement adjustments
  const [draggingTreeId, setDraggingTreeId] = useState<string | null>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  // Calculate sun angle and shadow projection offset
  const shadowAngleDeg = (sunHour - 12) * 25 + 90;
  const shadowLength = Math.max(10, Math.abs(sunHour - 12) * 12);

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'Healthy':
        return 'border-[#00FF88] bg-black/70 text-[#00FF88]';
      case 'Watch':
        return 'border-yellow-500 bg-black/70 text-yellow-400';
      case 'Potential concern':
        return 'border-orange-500 bg-black/70 text-orange-400';
      case 'Severe concern':
        return 'border-red-500 bg-black/70 text-red-400';
      default:
        return 'border-gray-500 bg-black/70 text-gray-300';
    }
  };

  const getArboristActionBadge = (action: string) => {
    switch (action) {
      case 'KEEP':
        return 'bg-[#111] text-[#00FF88] border-[#00FF88]/60';
      case 'IMPROVE':
        return 'bg-yellow-950/80 text-yellow-300 border-yellow-700';
      case 'MONITOR':
        return 'bg-orange-950/80 text-orange-300 border-orange-700';
      case 'REPLACE':
        return 'bg-red-950/80 text-red-300 border-red-700';
      default:
        return 'bg-[#111] text-gray-400 border-[#222]';
    }
  };

  const handlePointerDown = (treeId: string, e: React.PointerEvent) => {
    e.stopPropagation();
    setDraggingTreeId(treeId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingTreeId || !canvasContainerRef.current || !onUpdateRecommendedPosition) return;
    const rect = canvasContainerRef.current.getBoundingClientRect();
    const x = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
    onUpdateRecommendedPosition(draggingTreeId, { x: Math.round(x), y: Math.round(y) });
  };

  const handlePointerUp = () => {
    setDraggingTreeId(null);
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a0a0a] border border-[#222] p-3 rounded-sm">
        {/* Layer Filters */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
          <span className="text-gray-500 mr-1 flex items-center gap-1 text-[11px] uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5 text-[#00FF88]" /> LAYERS:
          </span>

          <button
            onClick={() => setShowHUD(!showHUD)}
            className={`px-2.5 py-1 rounded-sm border text-[11px] transition-all ${
              showHUD ? 'bg-[#111] border-[#00FF88] text-[#00FF88]' : 'bg-[#0a0a0a] border-[#222] text-gray-400'
            }`}
          >
            Vision HUD
          </button>

          <button
            onClick={() => setShowExisting(!showExisting)}
            className={`px-2.5 py-1 rounded-sm border text-[11px] transition-all ${
              showExisting ? 'bg-[#111] border-[#00FF88] text-[#00FF88]' : 'bg-[#0a0a0a] border-[#222] text-gray-400'
            }`}
          >
            Existing ({property.existingTrees.length})
          </button>

          <button
            onClick={() => setShowRecommended(!showRecommended)}
            className={`px-2.5 py-1 rounded-sm border text-[11px] transition-all ${
              showRecommended ? 'bg-[#111] border-[#00FF88] text-[#00FF88]' : 'bg-[#0a0a0a] border-[#222] text-gray-400'
            }`}
          >
            Recommended (+{property.recommendedTrees.length})
          </button>

          <button
            onClick={() => setShowGarden(!showGarden)}
            className={`px-2.5 py-1 rounded-sm border text-[11px] transition-all ${
              showGarden ? 'bg-[#111] border-purple-400 text-purple-300' : 'bg-[#0a0a0a] border-[#222] text-gray-400'
            }`}
          >
            Garden Zones
          </button>

          <button
            onClick={() => setShowSunAngle(!showSunAngle)}
            className={`px-2.5 py-1 rounded-sm border text-[11px] transition-all flex items-center gap-1 ${
              showSunAngle ? 'bg-[#111] border-amber-400 text-amber-300' : 'bg-[#0a0a0a] border-[#222] text-gray-400'
            }`}
          >
            <Sun className="w-3 h-3 text-amber-400" />
            <span>Sun Path</span>
          </button>

          <button
            onClick={() => setShowUtilities(!showUtilities)}
            className={`px-2.5 py-1 rounded-sm border text-[11px] transition-all flex items-center gap-1 ${
              showUtilities ? 'bg-[#111] border-orange-400 text-orange-300' : 'bg-[#0a0a0a] border-[#222] text-gray-400'
            }`}
          >
            <ShieldAlert className="w-3 h-3 text-orange-400" />
            <span>Utilities</span>
          </button>
        </div>

        {/* Time Horizon Selector matching Elegant Dark Specs */}
        <div className="flex items-center gap-1 bg-[#111] p-1 rounded-full border border-[#222]">
          {(['now', '5yr', '10yr', '20yr'] as TimeHorizon[]).map((horizon) => {
            const labels: Record<TimeHorizon, string> = {
              now: 'NOW',
              '5yr': '5Y',
              '10yr': '10Y',
              '20yr': '20Y',
            };
            const isSelected = timeHorizon === horizon;
            return (
              <button
                key={horizon}
                onClick={() => onChangeTimeHorizon(horizon)}
                className={`px-5 py-1.5 text-xs font-bold transition-all rounded-full ${
                  isSelected
                    ? 'bg-[#00FF88] text-black shadow-[0_0_12px_rgba(0,255,136,0.3)]'
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                {labels[horizon]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sun Slider Controls */}
      {showSunAngle && (
        <div className="bg-[#0a0a0a] border border-[#222] px-4 py-2.5 rounded-sm flex items-center justify-between gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 text-amber-300 font-medium">
            <Sun className="w-4 h-4 text-amber-400" />
            <span className="uppercase tracking-wider text-[11px]">Solar Radiation Simulation:</span>
          </div>
          <div className="flex-1 max-w-md flex items-center gap-3">
            <span className="text-gray-500 font-mono text-[10px]">10 AM</span>
            <input
              type="range"
              min="10"
              max="19"
              step="1"
              value={sunHour}
              onChange={(e) => setSunHour(Number(e.target.value))}
              className="flex-1 accent-[#00FF88] cursor-pointer"
            />
            <span className="text-[#00FF88] font-mono font-bold text-xs w-16">
              {sunHour === 12 ? '12:00 PM' : sunHour > 12 ? `${sunHour - 12}:00 PM` : `${sunHour}:00 AM`}
            </span>
          </div>
          <span className="hidden md:inline text-[10px] text-gray-500 font-mono uppercase tracking-wider">
            {sunHour >= 15 && sunHour <= 18 ? 'Critical peak west exposure' : 'Moderate ambient angle'}
          </span>
        </div>
      )}

      {/* Main Interactive Canvas Viewer */}
      <div
        ref={canvasContainerRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[640px] bg-[#050505] rounded-sm overflow-hidden border border-[#222] shadow-2xl select-none"
      >
        {/* Scanned Property Image */}
        <img
          src={property.imageUrl}
          alt={property.title}
          className="w-full h-full object-cover filter contrast-[1.05] brightness-90"
        />

        {/* Dark Vignette & Dot Grid Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505]/40 pointer-events-none opacity-80" />
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-dot-grid" />

        {/* Vision HUD Scanning Grid & Reticles matching Elegant Dark design */}
        {showHUD && (
          <div className="absolute inset-0 pointer-events-none p-4">
            {/* Center HUD pulse reticle */}
            <div className="absolute top-[15%] left-[20%] w-[380px] h-[380px] border border-[#00FF88]/20 rounded-full flex items-center justify-center animate-pulse">
              <div className="w-[1px] h-full bg-[#00FF88]/15 absolute" />
              <div className="h-[1px] w-full bg-[#00FF88]/15 absolute" />
            </div>

            {/* Corner Bracket Reticles */}
            <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-[#00FF88]" />
            <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-[#00FF88]" />
            <div className="absolute bottom-16 left-3 w-6 h-6 border-b-2 border-l-2 border-[#00FF88]" />
            <div className="absolute bottom-16 right-3 w-6 h-6 border-b-2 border-r-2 border-[#00FF88]" />

            {/* Top HUD Telemetry Pill */}
            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md border border-[#222] rounded-sm px-3 py-1.5 font-mono text-[11px] text-white flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-[#00FF88]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-pulse" />
                <span>[ AR ENGINE ACTIVE ]</span>
              </span>
              <span className="text-gray-600">|</span>
              <span className="text-gray-400">{property.zone}</span>
              <span className="text-gray-600">|</span>
              <span className="text-white font-bold">{property.sunExposure}</span>
            </div>

            {/* Structure Detection Bounding Box */}
            <div className="absolute top-[18%] left-[12%] w-[28%] h-[30%] border border-[#00FF88]/40 bg-black/30 backdrop-blur-sm rounded-sm flex flex-col justify-between p-2">
              <span className="text-[10px] font-mono bg-black/80 text-white px-1.5 py-0.5 rounded-sm w-fit border border-[#222]">
                Structure: Primary Residence
              </span>
              <span className="text-[9px] font-mono text-gray-400 self-end">
                Thermal Mass: West Solar Load
              </span>
            </div>

            {/* Available Planting Corridor */}
            <div className="absolute bottom-[28%] right-[20%] p-3 border border-dashed border-gray-500 bg-black/40 backdrop-blur-sm rounded-sm">
              <div className="text-[10px] font-mono text-gray-400 mb-1">VACANT PLANTING ZONE #04</div>
              <div className="text-xs text-gray-300 font-mono">
                Optimal: <span className="text-[#00FF88] font-bold">Western Red Cedar</span>
              </div>
            </div>
          </div>
        )}

        {/* Utility Hazard Lines */}
        {showUtilities && (
          <div className="absolute inset-0 pointer-events-none p-4">
            <svg className="w-full h-full absolute inset-0">
              <line
                x1="0%"
                y1="82%"
                x2="100%"
                y2="82%"
                stroke="#f97316"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            </svg>
            <div className="absolute bottom-[22%] right-6 bg-black/80 border border-orange-600 text-orange-200 px-2.5 py-1 rounded-sm text-xs font-mono">
              ⚠️ Underground Utility Corridor (811 Clearance Required)
            </div>
          </div>
        )}

        {/* Dynamic Sun Shade Shadows */}
        {showSunAngle && (
          <svg className="w-full h-full absolute inset-0 pointer-events-none">
            <defs>
              <radialGradient id="shadowGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.85" />
                <stop offset="70%" stopColor="#000000" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Shadows for Existing Trees */}
            {showExisting &&
              property.existingTrees.map((tree) => {
                const offsetX = Math.cos((shadowAngleDeg * Math.PI) / 180) * shadowLength;
                const offsetY = Math.sin((shadowAngleDeg * Math.PI) / 180) * (shadowLength * 0.5);
                return (
                  <ellipse
                    key={`shadow-ex-${tree.id}`}
                    cx={`${tree.position.x + offsetX * 0.15}%`}
                    cy={`${tree.position.y + offsetY * 0.15}%`}
                    rx={`${tree.estimatedSize.canopyWidthFt * 0.9}%`}
                    ry={`${tree.estimatedSize.canopyWidthFt * 0.5}%`}
                    fill="url(#shadowGradient)"
                  />
                );
              })}

            {/* Shadows for Recommended Trees */}
            {showRecommended &&
              property.recommendedTrees.map((tree) => {
                const stage = tree.canopyStages[timeHorizon];
                const scale = stage.radiusPx / 20;
                const offsetX = Math.cos((shadowAngleDeg * Math.PI) / 180) * (shadowLength * 1.2);
                const offsetY = Math.sin((shadowAngleDeg * Math.PI) / 180) * (shadowLength * 0.6);
                return (
                  <ellipse
                    key={`shadow-rec-${tree.id}`}
                    cx={`${tree.targetPosition.x + offsetX * 0.2}%`}
                    cy={`${tree.targetPosition.y + offsetY * 0.2}%`}
                    rx={`${12 * scale}%`}
                    ry={`${7 * scale}%`}
                    fill="url(#shadowGradient)"
                  />
                );
              })}
          </svg>
        )}

        {/* Garden Zones Layer */}
        {showGarden &&
          property.gardenElements.map((elem) => (
            <div
              key={elem.id}
              onClick={() => onSelectGardenElement(elem)}
              style={{
                left: `${elem.position.x}%`,
                top: `${elem.position.y}%`,
                width: `${elem.position.width}%`,
                height: `${elem.position.height}%`,
              }}
              className="absolute border border-purple-400/80 bg-purple-950/20 hover:bg-purple-950/40 rounded-sm cursor-pointer transition-all p-2 flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold bg-black/90 text-purple-300 px-1.5 py-0.5 rounded-sm border border-purple-700 flex items-center gap-1">
                  <Flower2 className="w-3 h-3 text-purple-400" />
                  <span>{elem.name}</span>
                </span>
                <span className="text-[9px] bg-black/80 text-[#00FF88] px-1 rounded font-mono">
                  -{elem.waterSavingsGalPerYr?.toLocaleString()} gal/yr
                </span>
              </div>
              <p className="text-[9px] text-purple-200/90 hidden sm:block truncate">
                {elem.whyLocation}
              </p>
            </div>
          ))}

        {/* Existing Trees Pins with Elegant Dark telemetry box on hover */}
        {showExisting &&
          property.existingTrees.map((tree) => {
            const condClass = getConditionColor(tree.condition);
            const actionBadge = getArboristActionBadge(tree.arboristAction);

            return (
              <div
                key={tree.id}
                onClick={() => onSelectExistingTree(tree)}
                style={{
                  left: `${tree.position.x}%`,
                  top: `${tree.position.y}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-20"
              >
                {/* Visual Canopy Circle */}
                <div
                  style={{
                    width: `${tree.estimatedSize.canopyWidthFt * 2.8}px`,
                    height: `${tree.estimatedSize.canopyWidthFt * 2.8}px`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#00FF88]/30 bg-[#00FF88]/5 pointer-events-none"
                />

                {/* Pin Target Button */}
                <div
                  className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-sm border shadow-xl backdrop-blur-md transition-transform group-hover:scale-110 ${condClass}`}
                >
                  <Trees className="w-3.5 h-3.5 text-[#00FF88]" />
                  <span className="text-xs font-mono font-bold">{tree.label}</span>
                  <span className={`text-[9px] font-mono px-1 py-0.2 rounded-sm border font-semibold ${actionBadge}`}>
                    {tree.arboristAction}
                  </span>
                </div>

                {/* Telemetry Card matching Design Spec */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 w-52 bg-[#0a0a0a]/95 border-l-2 border-t-2 border-[#00FF88] border-[#222] rounded-sm p-3 shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30 text-left">
                  <div className="text-[10px] font-mono text-[#00FF88] mb-0.5">[ ID_{tree.id.slice(0, 3)} ] ANALYZED</div>
                  <div className="text-sm font-bold text-white uppercase">{tree.likelySpecies}</div>
                  <div className="grid grid-cols-2 gap-2 mt-2 font-mono text-[10px]">
                    <div>
                      <div className="text-gray-500">HEIGHT</div>
                      <div className="text-white font-bold">{tree.estimatedSize.heightFt} FT</div>
                    </div>
                    <div>
                      <div className="text-gray-500">CONFIDENCE</div>
                      <div className="text-white font-bold">{tree.confidence}%</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

        {/* Recommended Tree Additions Pins */}
        {showRecommended &&
          property.recommendedTrees.map((tree) => {
            const stage = tree.canopyStages[timeHorizon];
            const isDragging = draggingTreeId === tree.id;

            return (
              <div
                key={tree.id}
                onPointerDown={(e) => handlePointerDown(tree.id, e)}
                onClick={() => onSelectRecommendedTree(tree)}
                style={{
                  left: `${tree.targetPosition.x}%`,
                  top: `${tree.targetPosition.y}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing group z-30 ${
                  isDragging ? 'scale-110 z-40' : ''
                }`}
              >
                {/* Animated Growing Canopy Ring */}
                <div
                  style={{
                    width: `${stage.radiusPx * 2.2}px`,
                    height: `${stage.radiusPx * 2.2}px`,
                    borderColor: '#00FF88',
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed bg-[#00FF88]/10 transition-all duration-700 pointer-events-none flex items-center justify-center"
                >
                  <span className="text-[9px] font-mono text-[#00FF88] bg-black/90 px-1 rounded-sm border border-[#00FF88]/40">
                    {stage.heightFt}ft
                  </span>
                </div>

                {/* Pulse Ring */}
                <div className="absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#00FF88]/20 animate-ping pointer-events-none" />

                {/* Pin Button */}
                <div className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-black/90 border border-[#00FF88] text-white shadow-2xl backdrop-blur-md group-hover:scale-105 transition-transform">
                  <Sparkles className="w-3.5 h-3.5 text-[#00FF88] animate-pulse" />
                  <div className="text-left">
                    <div className="text-xs font-mono font-bold text-white flex items-center gap-1">
                      <span>{tree.species}</span>
                      <Move className="w-2.5 h-2.5 text-gray-500 group-hover:text-[#00FF88]" />
                    </div>
                    <div className="text-[9px] text-[#00FF88] font-mono">
                      {tree.category} • {tree.scores.overall}/100
                    </div>
                  </div>
                </div>

                {/* "WHY HERE?" Callout Line on Hover */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-[#0a0a0a]/95 border-l-2 border-t-2 border-[#00FF88] border-[#222] rounded-sm p-3 shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-40 text-left">
                  <div className="text-[10px] font-mono text-[#00FF88] font-bold mb-1">
                    WHY THIS LOCATION?
                  </div>
                  <p className="text-[11px] text-gray-300 leading-snug">{tree.reasonWhy}</p>
                  <div className="mt-2 text-[10px] text-gray-500 font-mono flex items-center justify-between border-t border-[#222] pt-1.5">
                    <span>Shade Score: {tree.scores.shade}/100</span>
                    <span className="text-[#00FF88] underline">Click to inspect</span>
                  </div>
                </div>
              </div>
            );
          })}

        {/* Bottom Property Summary Callout */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#0a0a0a]/95 backdrop-blur-md border border-[#222] rounded-sm p-3 z-30">
          <div className="space-y-0.5 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white font-mono uppercase">{property.title}</span>
              <span className="px-1.5 py-0.5 text-[9px] font-mono rounded-sm bg-[#111] text-[#00FF88] border border-[#222]">
                {property.propertyType}
              </span>
            </div>
            <p className="text-xs text-gray-400 line-clamp-1">{property.summary}</p>
          </div>

          {/* Maximize Potential Trigger matching Design HTML */}
          <button
            onClick={onOpenMaximizeModal}
            className="w-full sm:w-auto px-7 py-2.5 bg-[#00FF88] text-black font-black text-xs tracking-widest uppercase rounded-sm hover:brightness-110 active:scale-95 shadow-[0_0_20px_rgba(0,255,136,0.3)] flex items-center justify-center gap-2 shrink-0 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 fill-black text-black" />
            <span>MAXIMIZE POTENTIAL</span>
          </button>
        </div>
      </div>
    </div>
  );
};

