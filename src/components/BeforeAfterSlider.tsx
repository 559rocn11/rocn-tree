import React, { useState, useRef } from 'react';
import {
  SplitSquareVertical,
  Sparkles,
  Trees,
  Droplets,
  Sun,
  Flame,
  CheckCircle2,
  AlertTriangle,
  Zap,
  TrendingUp,
  DollarSign,
  ShieldCheck,
  RotateCcw,
  Layers,
  ThermometerSnowflake,
  ArrowRight,
} from 'lucide-react';
import { PropertyScanData } from '../types';
import { ThreeCanvas3D } from './ThreeCanvas3D';

interface BeforeAfterSliderProps {
  property: PropertyScanData;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({ property }) => {
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [comparisonMode, setComparisonMode] = useState<'slider' | 'side_by_side' | 'three_d'>('slider');
  const [showThermalOverlay, setShowThermalOverlay] = useState<boolean>(true);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging && e.buttons !== 1) return;
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    setSliderPosition(x);
  };

  // Touch drag support for mobile
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const x = Math.max(5, Math.min(95, ((touch.clientX - rect.left) / rect.width) * 100));
    setSliderPosition(x);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Top Banner & Mode Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0a0a0a] border border-[#222] p-4 rounded-sm">
        <div>
          <div className="flex items-center gap-2">
            <SplitSquareVertical className="w-5 h-5 text-[#00FF88]" />
            <h2 className="text-base font-black font-mono text-white uppercase tracking-wider">
              BEFORE VS ROCN OPTIMIZED COMPARISON
            </h2>
          </div>
          <p className="text-xs text-gray-400 font-mono mt-0.5">
            Compare unshaded heat island status against full arborist canopy, hydro-zoning, and microclimate cooling.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1.5 bg-[#111] p-1 rounded-sm border border-[#222] text-xs font-mono">
          <button
            onClick={() => setComparisonMode('slider')}
            className={`px-3 py-1.5 rounded-sm uppercase font-bold transition-all ${
              comparisonMode === 'slider'
                ? 'bg-[#00FF88] text-black shadow-[0_0_8px_rgba(0,255,136,0.3)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Split Slider
          </button>
          <button
            onClick={() => setComparisonMode('side_by_side')}
            className={`px-3 py-1.5 rounded-sm uppercase font-bold transition-all ${
              comparisonMode === 'side_by_side'
                ? 'bg-[#00FF88] text-black shadow-[0_0_8px_rgba(0,255,136,0.3)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Side-by-Side
          </button>
          <button
            onClick={() => setComparisonMode('three_d')}
            className={`px-3 py-1.5 rounded-sm uppercase font-bold transition-all ${
              comparisonMode === 'three_d'
                ? 'bg-[#00FF88] text-black shadow-[0_0_8px_rgba(0,255,136,0.3)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            3D Spatial Mode
          </button>
        </div>
      </div>

      {/* Primary KPI Comparative Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#0a0a0a] border border-[#222] p-3 rounded-sm font-mono">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">SURFACE HEAT PEAK</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xs text-rose-400 line-through">142°F</span>
            <span className="text-lg font-black text-[#00FF88]">94°F</span>
          </div>
          <span className="text-[10px] text-[#00FF88] font-bold mt-0.5 block">-48°F Shaded Delta</span>
        </div>

        <div className="bg-[#0a0a0a] border border-[#222] p-3 rounded-sm font-mono">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">ANNUAL HVAC COOLING</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xs text-gray-400 line-through">$2,840</span>
            <span className="text-lg font-black text-[#00FF88]">$2,045</span>
          </div>
          <span className="text-[10px] text-[#00FF88] font-bold mt-0.5 block">-28% Energy Deflection</span>
        </div>

        <div className="bg-[#0a0a0a] border border-[#222] p-3 rounded-sm font-mono">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">ANNUAL WATER SAVINGS</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xs text-gray-400 line-through">64k gal</span>
            <span className="text-lg font-black text-[#00FF88]">35.6k gal</span>
          </div>
          <span className="text-[10px] text-[#00FF88] font-bold mt-0.5 block">-44% via Hydro-Zones</span>
        </div>

        <div className="bg-[#0a0a0a] border border-[#222] p-3 rounded-sm font-mono">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">PROPERTY VALUE DELTA</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-lg font-black text-[#00FF88]">+$24,500</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-bold mt-0.5 block">+6.8% Appraisal Boost</span>
        </div>
      </div>

      {/* 3D Spatial Comparison View */}
      {comparisonMode === 'three_d' ? (
        <ThreeCanvas3D
          property={property}
          timeHorizon="10yr"
          onChangeTimeHorizon={() => {}}
        />
      ) : comparisonMode === 'side_by_side' ? (
        /* Side-by-Side Dual Visualizer */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 font-mono">
          {/* Before Column */}
          <div className="bg-[#080808] border border-rose-950/60 rounded-sm overflow-hidden space-y-3">
            <div className="p-3 bg-rose-950/20 border-b border-rose-900/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                <span className="text-xs font-black text-rose-300 uppercase">BEFORE: UNPROTECTED PARCEL</span>
              </div>
              <span className="px-2 py-0.5 bg-rose-950 text-rose-300 border border-rose-800 text-[10px] uppercase font-bold rounded-sm">
                12% Canopy • High Heat Load
              </span>
            </div>

            <div className="relative aspect-[16/10] overflow-hidden">
              <img
                src={property.imageUrl}
                alt="Before Property Scan"
                className="w-full h-full object-cover filter contrast-125 saturate-50 brightness-85"
              />
              {/* Thermal Hotspots */}
              <div className="absolute inset-0 bg-rose-500/10 pointer-events-none" />
              <div className="absolute top-4 left-4 bg-black/90 border border-rose-500 p-2 text-rose-300 text-[10px] rounded-sm">
                <div>SW Wall Surface: 142°F</div>
                <div>Lawn Evaporation: 8.2 gal/sqft/mo</div>
              </div>
            </div>

            <div className="p-3 text-xs text-gray-400 space-y-1.5">
              <div className="text-gray-300 font-bold uppercase">IDENTIFIED VULNERABILITIES:</div>
              <p>• Zero shade protection on primary residential windows during peak 2:00–6:00 PM sun.</p>
              <p>• High water demand turfgrass causing utility waste and surface heat reflection.</p>
            </div>
          </div>

          {/* After Column */}
          <div className="bg-[#080808] border border-[#00FF88]/40 rounded-sm overflow-hidden space-y-3">
            <div className="p-3 bg-[#00FF88]/10 border-b border-[#00FF88]/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#00FF88]" />
                <span className="text-xs font-black text-white uppercase">AFTER: ROCN CANOPY OPTIMIZED</span>
              </div>
              <span className="px-2 py-0.5 bg-[#00FF88] text-black font-black text-[10px] uppercase rounded-sm">
                48% Canopy • Zero Heat Island
              </span>
            </div>

            <div className="relative aspect-[16/10] overflow-hidden">
              <img
                src={property.imageUrl}
                alt="Optimized Property Scan"
                className="w-full h-full object-cover filter contrast-110 saturate-125 brightness-100"
              />
              <svg className="w-full h-full absolute inset-0 pointer-events-none">
                {property.recommendedTrees.map((tree) => (
                  <g key={tree.id}>
                    <circle
                      cx={`${tree.targetPosition.x}%`}
                      cy={`${tree.targetPosition.y}%`}
                      r="16%"
                      fill="rgba(0,255,136,0.3)"
                      stroke="#00FF88"
                      strokeWidth="2"
                    />
                    <circle
                      cx={`${tree.targetPosition.x}%`}
                      cy={`${tree.targetPosition.y}%`}
                      r="4%"
                      fill="#00FF88"
                    />
                  </g>
                ))}
              </svg>
              <div className="absolute top-4 right-4 bg-black/90 border border-[#00FF88] p-2 text-[#00FF88] text-[10px] rounded-sm text-right">
                <div>SW Wall Surface: 94°F (-48°F)</div>
                <div>Hydro-Zoned Drip Efficiency: 94%</div>
              </div>
            </div>

            <div className="p-3 text-xs text-gray-300 space-y-1.5">
              <div className="text-[#00FF88] font-bold uppercase">ARBORIST INTERVENTIONS:</div>
              <p>• Strategic Valley Oak anchor and Japanese Maple courtyard shading.</p>
              <p>• Hydro-zoned xeriscape converting 450 sq ft of high-water lawn into aromatic lavender beds.</p>
            </div>
          </div>
        </div>
      ) : (
        /* Interactive Split Curtain Slider */
        <div
          ref={containerRef}
          onPointerDown={() => setIsDragging(true)}
          onPointerUp={() => setIsDragging(false)}
          onPointerMove={handlePointerMove}
          onTouchMove={handleTouchMove}
          className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[620px] bg-[#050505] rounded-sm overflow-hidden border border-[#222] shadow-2xl select-none cursor-ew-resize"
        >
          {/* Underneath Layer: OPTIMIZED PROPERTY */}
          <div className="absolute inset-0">
            <img
              src={property.imageUrl}
              alt="Optimized Property"
              className="w-full h-full object-cover filter contrast-110 saturate-125 brightness-100"
            />

            {/* Recommended Trees Projected Full Mature Canopies */}
            <svg className="w-full h-full absolute inset-0 pointer-events-none">
              {property.recommendedTrees.map((tree) => (
                <g key={tree.id}>
                  <circle
                    cx={`${tree.targetPosition.x}%`}
                    cy={`${tree.targetPosition.y}%`}
                    r="15%"
                    fill="rgba(0,255,136,0.3)"
                    stroke="#00FF88"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx={`${tree.targetPosition.x}%`}
                    cy={`${tree.targetPosition.y}%`}
                    r="4%"
                    fill="#00FF88"
                  />
                </g>
              ))}

              {property.gardenElements.map((elem) => (
                <rect
                  key={elem.id}
                  x={`${elem.position.x}%`}
                  y={`${elem.position.y}%`}
                  width={`${elem.position.width}%`}
                  height={`${elem.position.height}%`}
                  rx="2"
                  fill="rgba(0,255,136,0.15)"
                  stroke="#00FF88"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
              ))}
            </svg>

            {/* Optimized Telemetry Badges */}
            <div className="absolute top-4 right-4 bg-black/85 border border-[#00FF88]/60 rounded-sm px-3 py-1.5 text-right font-mono text-xs text-[#00FF88] backdrop-blur-md">
              <div className="font-extrabold flex items-center justify-end gap-1.5 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#00FF88]" />
                <span>ROCN OPTIMIZED</span>
              </div>
              <div className="text-[10px] text-gray-300 mt-0.5">
                48% CANOPY COVERAGE • -48°F WALL COOLING
              </div>
            </div>
          </div>

          {/* Top Clipped Layer: BEFORE PROPERTY */}
          <div
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
            className="absolute inset-0 bg-[#050505]"
          >
            <img
              src={property.imageUrl}
              alt="Before Property Scan"
              className="w-full h-full object-cover filter contrast-125 saturate-50 brightness-85"
            />

            {showThermalOverlay && (
              <div className="absolute inset-0 bg-rose-500/10 pointer-events-none" />
            )}

            {/* Before Status Badge */}
            <div className="absolute top-4 left-4 bg-black/85 border border-rose-500/60 rounded-sm px-3 py-1.5 font-mono text-xs text-rose-400 backdrop-blur-md">
              <div className="font-extrabold flex items-center gap-1.5 uppercase tracking-wider">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                <span>BEFORE (SCORCHED YARD)</span>
              </div>
              <div className="text-[10px] text-gray-400 mt-0.5">
                12% CANOPY • 142°F HOT WALL • HIGH HVAC
              </div>
            </div>
          </div>

          {/* Divider Line & Center Draggable Grip */}
          <div
            style={{ left: `${sliderPosition}%` }}
            className="absolute top-0 bottom-0 w-0.5 bg-[#00FF88] shadow-[0_0_12px_#00FF88] pointer-events-none"
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-black border-2 border-[#00FF88] flex items-center justify-center text-[#00FF88] shadow-2xl">
              <SplitSquareVertical className="w-4 h-4" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
