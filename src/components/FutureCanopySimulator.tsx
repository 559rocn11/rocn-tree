import React, { useState } from 'react';
import {
  Clock,
  Sparkles,
  Trees,
  Sun,
  Flame,
  Droplets,
  Wind,
  Layers,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { PropertyScanData, TimeHorizon } from '../types';

interface FutureCanopySimulatorProps {
  property: PropertyScanData;
  timeHorizon: TimeHorizon;
  onChangeTimeHorizon: (horizon: TimeHorizon) => void;
}

export const FutureCanopySimulator: React.FC<FutureCanopySimulatorProps> = ({
  property,
  timeHorizon,
  onChangeTimeHorizon,
}) => {
  const horizons: { id: TimeHorizon; label: string; yearLabel: string; subtitle: string }[] = [
    { id: 'now', label: 'TODAY', yearLabel: 'Year 0 (Establishment Phase)', subtitle: 'Initial 15-gal & 24-inch container installation. Root system establishment.' },
    { id: '5yr', label: '5 YEARS', yearLabel: 'Year 5 (Active Canopy Expansion)', subtitle: 'Canopies reach 18-22ft. Measurable microclimate cooling begins.' },
    { id: '10yr', label: '10 YEARS', yearLabel: 'Year 10 (Architectural Shade Phase)', subtitle: 'Interlocking shade umbrellas cover 80%+ of target west wall exposure.' },
    { id: '20yr', label: '20 YEARS', yearLabel: 'Year 20 (Full Specimen Maturity)', subtitle: 'Majestic 45ft canopy. Peak carbon sequestration, 12°F thermal drop.' },
  ];

  // Dynamic statistics calculated per horizon
  const getHorizonMetrics = (h: TimeHorizon) => {
    switch (h) {
      case 'now':
        return {
          canopySqFt: 450,
          shadeCoveragePercent: 35,
          carbonKgCumulative: 180,
          tempReductionF: 3,
          waterSavedGalCumulative: 0,
        };
      case '5yr':
        return {
          canopySqFt: 1250,
          shadeCoveragePercent: 62,
          carbonKgCumulative: 1450,
          tempReductionF: 6,
          waterSavedGalCumulative: 160000,
        };
      case '10yr':
        return {
          canopySqFt: 2400,
          shadeCoveragePercent: 84,
          carbonKgCumulative: 3900,
          tempReductionF: 9,
          waterSavedGalCumulative: 320000,
        };
      case '20yr':
        return {
          canopySqFt: 3850,
          shadeCoveragePercent: 96,
          carbonKgCumulative: 8800,
          tempReductionF: 12,
          waterSavedGalCumulative: 640000,
        };
    }
  };

  const currentMetrics = getHorizonMetrics(timeHorizon);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#0a0a0a] border border-[#222] rounded-sm p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#00FF88]" />
              <h2 className="text-xl font-black font-mono text-white uppercase tracking-tight">
                20-YEAR CANOPY GROWTH & CLIMATE SIMULATOR
              </h2>
            </div>
            <p className="text-xs text-gray-400 font-mono max-w-xl">
              Simulate architectural growth curves, solar shade umbrella expansion, and surface temperature drop over two decades.
            </p>
          </div>

          {/* Time Horizon Button Group */}
          <div className="flex items-center gap-1 bg-[#111] p-1 rounded-full border border-[#222]">
            {horizons.map((h) => {
              const isSelected = timeHorizon === h.id;
              return (
                <button
                  key={h.id}
                  onClick={() => onChangeTimeHorizon(h.id)}
                  className={`px-4 py-1.5 text-xs font-bold font-mono uppercase transition-all rounded-full ${
                    isSelected
                      ? 'bg-[#00FF88] text-black shadow-[0_0_10px_rgba(0,255,136,0.3)]'
                      : 'text-gray-500 hover:text-white'
                  }`}
                >
                  {h.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Horizon Timeline Indicator */}
        <div className="pt-3 border-t border-[#222]">
          {horizons.map((h) => {
            if (h.id !== timeHorizon) return null;
            return (
              <div key={h.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                <span className="font-bold text-[#00FF88] uppercase tracking-wider">{h.yearLabel}</span>
                <span className="text-gray-400 italic">{h.subtitle}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4-Metric Projection Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0a0a0a] border border-[#222] rounded-sm p-4 font-mono space-y-1">
          <div className="flex items-center justify-between text-gray-500 text-[10px] uppercase font-bold">
            <span>CANOPY VOLUME</span>
            <Trees className="w-3.5 h-3.5 text-[#00FF88]" />
          </div>
          <div className="text-2xl font-black text-white">{currentMetrics.canopySqFt.toLocaleString()} <span className="text-xs text-gray-400 font-normal">SQ FT</span></div>
          <div className="text-[10px] text-[#00FF88] font-bold">+{(currentMetrics.canopySqFt - 450).toLocaleString()} sq ft added canopy</div>
        </div>

        <div className="bg-[#0a0a0a] border border-[#222] rounded-sm p-4 font-mono space-y-1">
          <div className="flex items-center justify-between text-gray-500 text-[10px] uppercase font-bold">
            <span>PEAK SOLAR SHADE</span>
            <Sun className="w-3.5 h-3.5 text-[#00FF88]" />
          </div>
          <div className="text-2xl font-black text-white">{currentMetrics.shadeCoveragePercent}%</div>
          <div className="text-[10px] text-gray-400">Blocks 4 PM peak solar radiation</div>
        </div>

        <div className="bg-[#0a0a0a] border border-[#222] rounded-sm p-4 font-mono space-y-1">
          <div className="flex items-center justify-between text-gray-500 text-[10px] uppercase font-bold">
            <span>SURFACE COOLING</span>
            <Flame className="w-3.5 h-3.5 text-[#00FF88]" />
          </div>
          <div className="text-2xl font-black text-[#00FF88]">-{currentMetrics.tempReductionF}°F</div>
          <div className="text-[10px] text-gray-400">Ambient wall heat reduction</div>
        </div>

        <div className="bg-[#0a0a0a] border border-[#222] rounded-sm p-4 font-mono space-y-1">
          <div className="flex items-center justify-between text-gray-500 text-[10px] uppercase font-bold">
            <span>CARBON SEQUESTERED</span>
            <Wind className="w-3.5 h-3.5 text-[#00FF88]" />
          </div>
          <div className="text-2xl font-black text-white">{currentMetrics.carbonKgCumulative.toLocaleString()} <span className="text-xs text-gray-400 font-normal">KG</span></div>
          <div className="text-[10px] text-gray-400">Air filtration & clean O2</div>
        </div>
      </div>

      {/* Tree-by-Tree Growth Progression Cards */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono font-black uppercase text-gray-400 tracking-wider">
          INDIVIDUAL SPECIMEN CANOPY TIMELINE
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {property.recommendedTrees.map((tree) => {
            const stage = tree.canopyStages[timeHorizon];
            return (
              <div
                key={tree.id}
                className="bg-[#0a0a0a] border border-[#222] rounded-sm p-5 space-y-4 shadow-lg"
              >
                <div className="flex items-center justify-between font-mono">
                  <span className="text-sm font-bold text-white uppercase">{tree.species}</span>
                  <span className="text-[9px] px-2 py-0.5 rounded-sm bg-[#111] text-[#00FF88] border border-[#222] uppercase font-bold">
                    {tree.growthRate}
                  </span>
                </div>

                {/* Visual Circle Growth Indicator */}
                <div className="h-32 bg-[#050505] rounded-sm border border-[#222] flex items-center justify-center relative overflow-hidden">
                  <div
                    style={{
                      width: `${stage.radiusPx * 1.6}px`,
                      height: `${stage.radiusPx * 1.6}px`,
                    }}
                    className="rounded-full border-2 border-[#00FF88] bg-[#00FF88]/15 flex items-center justify-center transition-all duration-700 shadow-inner"
                  >
                    <Trees className="w-5 h-5 text-[#00FF88]" />
                  </div>
                  <div className="absolute bottom-2 left-2 text-[10px] font-mono text-gray-400 bg-black/80 px-2 py-0.5 rounded-sm border border-[#222]">
                    HEIGHT: <strong className="text-white">{stage.heightFt} FT</strong>
                  </div>
                  <div className="absolute bottom-2 right-2 text-[10px] font-mono text-gray-400 bg-black/80 px-2 py-0.5 rounded-sm border border-[#222]">
                    SPREAD: <strong className="text-white">{Math.round(stage.heightFt * 0.9)} FT</strong>
                  </div>
                </div>

                <p className="text-xs text-gray-400 font-mono leading-relaxed">{tree.reasonWhy}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

