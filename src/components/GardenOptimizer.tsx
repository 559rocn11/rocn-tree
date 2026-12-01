import React, { useState } from 'react';
import {
  Flower2,
  Sprout,
  Apple,
  Droplets,
  Calendar,
  Sparkles,
  Sun,
  ShieldCheck,
  Check,
  Compass,
  ArrowRight,
  Sliders,
} from 'lucide-react';
import { GardenElement, PropertyScanData } from '../types';
import { IrrigationPlanner } from './IrrigationPlanner';

interface GardenOptimizerProps {
  property: PropertyScanData;
  onSelectGardenElement: (element: GardenElement) => void;
}

export const GardenOptimizer: React.FC<GardenOptimizerProps> = ({
  property,
  onSelectGardenElement,
}) => {
  const [gardenViewMode, setGardenViewMode] = useState<'concepts' | 'irrigation'>('concepts');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'ALL CONCEPTS' },
    { id: 'pollinators', label: 'POLLINATORS & BEES' },
    { id: 'herbs', label: 'CULINARY & EDIBLE' },
    { id: 'shade', label: 'SHADE UNDERSTORY' },
    { id: 'drought', label: 'DROUGHT XERISCAPE' },
  ];

  const filteredElements =
    activeCategory === 'all'
      ? property.gardenElements
      : property.gardenElements.filter((e) => e.category === activeCategory);

  return (
    <div className="space-y-6">
      {/* View Switcher: Garden Concepts vs Irrigation Planner */}
      <div className="flex items-center gap-2 bg-[#0a0a0a] p-1.5 rounded-sm border border-[#222] font-mono text-xs">
        <button
          onClick={() => setGardenViewMode('concepts')}
          className={`flex-1 py-2 rounded-sm font-bold uppercase transition-all flex items-center justify-center gap-2 ${
            gardenViewMode === 'concepts'
              ? 'bg-[#00FF88] text-black shadow-[0_0_10px_rgba(0,255,136,0.3)]'
              : 'text-gray-400 hover:text-white hover:bg-[#111]'
          }`}
        >
          <Flower2 className="w-4 h-4" />
          <span>Garden Concepts & Understory</span>
        </button>

        <button
          onClick={() => setGardenViewMode('irrigation')}
          className={`flex-1 py-2 rounded-sm font-bold uppercase transition-all flex items-center justify-center gap-2 ${
            gardenViewMode === 'irrigation'
              ? 'bg-[#00FF88] text-black shadow-[0_0_10px_rgba(0,255,136,0.3)]'
              : 'text-gray-400 hover:text-white hover:bg-[#111]'
          }`}
        >
          <Droplets className="w-4 h-4" />
          <span>Smart Irrigation & Hydro-Zone Planner</span>
          <span className="px-1.5 py-0.5 bg-black/40 text-inherit text-[9px] rounded-sm">NEW</span>
        </button>
      </div>

      {gardenViewMode === 'irrigation' ? (
        <IrrigationPlanner property={property} />
      ) : (
        <>
          {/* Top Banner */}
          <div className="bg-[#0a0a0a] border border-[#222] rounded-sm p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Flower2 className="w-5 h-5 text-[#00FF88]" />
                  <h2 className="text-xl font-black font-mono text-white uppercase tracking-tight">
                    MAXIMIZE PROPERTY GARDEN & UNDERSTORY
                  </h2>
                </div>
                <p className="text-xs text-gray-400 font-mono max-w-xl">
                  Microclimate-aware spatial plant positioning. Automatically allocates pollinator patches, edible herbs, and water-conserving ground covers for {property.zone}.
                </p>
              </div>

              {/* Quick Water Saving Stat */}
              <div className="bg-[#050505] border border-[#222] px-4 py-2.5 rounded-sm font-mono text-right shrink-0">
                <div className="text-[10px] uppercase text-gray-500 flex items-center justify-end gap-1 font-bold">
                  <Droplets className="w-3 h-3 text-[#00FF88]" />
                  <span>EST. WATER SAVED</span>
                </div>
                <div className="text-lg font-black text-[#00FF88]">
                  ~{property.estimatedAnnualWaterSavingsGal.toLocaleString()} <span className="text-xs text-gray-400 font-normal">GAL/YR</span>
                </div>
              </div>
            </div>

            {/* Filter Categories */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3 border-t border-[#222]">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveCategory(c.id)}
                  className={`px-3 py-1.5 rounded-sm text-xs font-mono font-bold uppercase whitespace-nowrap transition-all border ${
                    activeCategory === c.id
                      ? 'bg-[#111] text-[#00FF88] border-[#00FF88]'
                      : 'bg-[#050505] text-gray-400 hover:text-white border-[#222]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Garden Cards Grid: WHERE, WHY, WHEN, HOW */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {filteredElements.map((element) => {
              return (
                <div
                  key={element.id}
                  onClick={() => onSelectGardenElement(element)}
                  className="bg-[#0a0a0a] hover:bg-[#111] border border-[#222] hover:border-[#00FF88] rounded-sm p-5 space-y-4 cursor-pointer transition-all shadow-lg flex flex-col justify-between group"
                >
                  <div className="space-y-3.5">
                    {/* Header */}
                    <div className="flex items-center justify-between font-mono">
                      <span className="px-2 py-0.5 text-[9px] font-bold bg-[#111] text-[#00FF88] border border-[#222] rounded-sm uppercase">
                        {element.category}
                      </span>
                      <span className="text-[10px] text-[#00FF88] bg-[#050505] px-2 py-0.5 rounded-sm border border-[#222] font-bold">
                        -{element.waterSavingsGalPerYr?.toLocaleString()} GAL/YR
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white font-mono uppercase group-hover:text-[#00FF88] transition-colors">
                      {element.name}
                    </h3>

                    {/* WHERE */}
                    <div className="space-y-1">
                      <div className="text-[10px] font-mono uppercase text-[#00FF88] font-bold flex items-center gap-1">
                        <Compass className="w-3 h-3" />
                        <span>WHERE (LOCATION ON PROPERTY)</span>
                      </div>
                      <p className="text-xs text-gray-300 font-mono leading-relaxed bg-[#050505] p-2.5 rounded-sm border border-[#222]">
                        {element.whyLocation}
                      </p>
                    </div>

                    {/* WHEN (Timing) */}
                    <div className="space-y-1">
                      <div className="text-[10px] font-mono uppercase text-yellow-400 font-bold flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>WHEN (PLANTING WINDOW)</span>
                      </div>
                      <p className="text-xs text-gray-300 font-mono leading-relaxed bg-[#050505] p-2.5 rounded-sm border border-[#222]">
                        {element.plantingTiming}
                      </p>
                    </div>

                    {/* HOW (Care & Water) */}
                    <div className="space-y-1">
                      <div className="text-[10px] font-mono uppercase text-[#00FF88] font-bold flex items-center gap-1">
                        <Sprout className="w-3 h-3" />
                        <span>HOW (CARE & MAINTENANCE)</span>
                      </div>
                      <p className="text-xs text-gray-300 font-mono leading-relaxed bg-[#050505] p-2.5 rounded-sm border border-[#222]">
                        {element.careRequirements}
                      </p>
                    </div>

                    {/* Recommended Species List */}
                    {element.speciesExamples && (
                      <div className="space-y-1.5 pt-1">
                        <div className="text-[10px] font-mono uppercase text-gray-500 font-bold">
                          COMPANION FLORA SPECIES:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {element.speciesExamples.map((sp, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-sm bg-[#050505] border border-[#222] text-[10px] font-mono text-gray-300"
                            >
                              {sp}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#222] flex items-center justify-between text-xs text-[#00FF88] font-mono font-bold uppercase tracking-wider">
                    <span>HIGHLIGHT IN CANVAS</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

