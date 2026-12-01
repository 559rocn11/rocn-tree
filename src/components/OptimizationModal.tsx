import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Check,
  ShieldCheck,
  Trees,
  Flame,
  Droplets,
  Sprout,
  SunMedium,
  Zap,
  BadgeDollarSign,
  Globe,
  Bird,
  Apple,
  Flower2,
  Armchair,
  ZapOff,
  Wand2,
  Crown,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { OPTIMIZATION_GOALS } from '../data/sampleProperties';
import { OptimizationGoalId, PropertyPotentialScore, ScoreDimension } from '../types';

interface OptimizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyOptimization: (selectedGoals: OptimizationGoalId[], isPerfectMode: boolean) => void;
  currentGoals: OptimizationGoalId[];
  potentialScore: PropertyPotentialScore;
}

export const OptimizationModal: React.FC<OptimizationModalProps> = ({
  isOpen,
  onClose,
  onApplyOptimization,
  currentGoals,
  potentialScore,
}) => {
  const [selectedGoals, setSelectedGoals] = useState<OptimizationGoalId[]>(
    currentGoals.length > 0 ? currentGoals : ['MAX_SHADE', 'MIN_WATER', 'NATIVE_ECO', 'HEAT_REDUCTION']
  );
  const [isPerfectMode, setIsPerfectMode] = useState<boolean>(false);
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);

  if (!isOpen) return null;

  const toggleGoal = (id: OptimizationGoalId) => {
    if (selectedGoals.includes(id)) {
      if (selectedGoals.length > 1) {
        setSelectedGoals(selectedGoals.filter((g) => g !== id));
      }
    } else {
      setSelectedGoals([...selectedGoals, id]);
    }
  };

  const handleAutoOptimize = () => {
    setIsPerfectMode(false);
    setSelectedGoals(['MAX_SHADE', 'MIN_WATER', 'NATIVE_ECO', 'HEAT_REDUCTION', 'VALUE', 'POLLINATOR']);
  };

  const handleTriggerPerfectProperty = () => {
    setIsPerfectMode(true);
    setSelectedGoals(OPTIMIZATION_GOALS.map((g) => g.id));
  };

  const handleRunOptimization = () => {
    setIsOptimizing(true);

    setTimeout(() => {
      setIsOptimizing(false);
      onApplyOptimization(selectedGoals, isPerfectMode);
      onClose();

      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#00FF88', '#ffffff', '#111111', '#00cc6a'],
      });
    }, 900);
  };

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'SunMedium':
        return SunMedium;
      case 'Droplets':
        return Droplets;
      case 'Sprout':
        return Sprout;
      case 'BadgeDollarSign':
        return BadgeDollarSign;
      case 'Globe':
        return Globe;
      case 'Trees':
        return Trees;
      case 'Bird':
        return Bird;
      case 'Apple':
        return Apple;
      case 'Flower2':
        return Flower2;
      case 'Armchair':
        return Armchair;
      case 'Flame':
        return Flame;
      case 'ZapOff':
        return ZapOff;
      default:
        return Sparkles;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-[#0a0a0a] border border-[#222] border-t-2 border-t-[#00FF88] rounded-sm p-6 shadow-2xl space-y-6 text-[#e0e0e0] my-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#222] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-sm bg-[#00FF88] flex items-center justify-center shadow-lg shadow-[#00FF88]/20">
              <Sparkles className="w-5 h-5 text-black fill-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black font-mono tracking-wider uppercase text-white">
                  MAXIMIZE PROPERTY POTENTIAL
                </h2>
                {isPerfectMode && (
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-[#111] text-[#00FF88] border border-[#00FF88]/40 rounded-sm flex items-center gap-1">
                    <Crown className="w-3 h-3 text-[#00FF88]" />
                    <span>PERFECT MODE</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 font-mono mt-0.5">
                Configure your arboricultural priorities to calculate the optimal landscape configuration.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-gray-500 hover:text-white hover:bg-[#111] rounded-sm border border-transparent hover:border-[#222] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Presets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleAutoOptimize}
            className={`p-3.5 rounded-sm border text-left transition-all flex items-start gap-3 ${
              !isPerfectMode
                ? 'bg-[#111] border-[#00FF88] shadow-[0_0_15px_rgba(0,255,136,0.15)]'
                : 'bg-[#050505] border-[#222] hover:border-gray-700'
            }`}
          >
            <div className="p-2 bg-black rounded-sm border border-[#222] text-[#00FF88] shrink-0">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white font-mono flex items-center gap-1.5 uppercase">
                <span>AUTO OPTIMIZE</span>
                <span className="text-[9px] bg-black text-[#00FF88] px-1.5 py-0.2 rounded-sm border border-[#00FF88]/40">
                  STANDARD
                </span>
              </div>
              <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                Balanced arborist strategy maximizing shade and water conservation with minimum maintenance overhead.
              </p>
            </div>
          </button>

          <button
            onClick={handleTriggerPerfectProperty}
            className={`p-3.5 rounded-sm border text-left transition-all flex items-start gap-3 ${
              isPerfectMode
                ? 'bg-[#111] border-[#00FF88] shadow-[0_0_15px_rgba(0,255,136,0.15)]'
                : 'bg-[#050505] border-[#222] hover:border-gray-700'
            }`}
          >
            <div className="p-2 bg-black rounded-sm border border-[#222] text-[#00FF88] shrink-0">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white font-mono flex items-center gap-1.5 uppercase">
                <span>PERFECT PROPERTY (MAX)</span>
              </div>
              <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                Ambitious maximum-potential layout. Populates all viable ecological niches respecting underground & structural boundaries.
              </p>
            </div>
          </button>
        </div>

        {/* Select Objectives Multi-Pills */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
              <span>TARGET OBJECTIVES ({selectedGoals.length})</span>
            </label>
            <span className="text-[10px] font-mono text-gray-500 uppercase">TOGGLE INDIVIDUAL VECTORS</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {OPTIMIZATION_GOALS.map((goal) => {
              const isSelected = selectedGoals.includes(goal.id);
              const Icon = getIconComponent(goal.icon);

              return (
                <button
                  key={goal.id}
                  onClick={() => {
                    setIsPerfectMode(false);
                    toggleGoal(goal.id);
                  }}
                  className={`p-2.5 rounded-sm border text-left transition-all flex items-center gap-2.5 ${
                    isSelected
                      ? 'bg-[#111] border-[#00FF88] text-white shadow-sm'
                      : 'bg-[#050505] border-[#222] text-gray-400 hover:border-gray-700 hover:text-gray-200'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-sm flex items-center justify-center shrink-0 border ${
                      isSelected ? 'bg-black border-[#00FF88]/50 text-[#00FF88]' : 'bg-black border-[#222] text-gray-500'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-mono font-medium truncate">{goal.label}</div>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#00FF88] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Safety & Preservation Rule Banner */}
        <div className="bg-[#050505] border border-[#222] rounded-sm p-3 flex items-start gap-2.5 text-xs text-gray-300">
          <ShieldCheck className="w-4 h-4 text-[#00FF88] shrink-0 mt-0.5" />
          <p className="leading-relaxed text-[11px] font-mono">
            <strong className="text-[#00FF88]">ARBORIST PRESERVATION RULE:</strong> Engine prioritizes preserving healthy existing canopies, 811 utility clearance, building setback, and fire safety buffers.
          </p>
        </div>

        {/* Action Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#222]">
          <div className="text-xs font-mono text-gray-400">
            PROJECTED SCORE: <span className="text-[#00FF88] font-bold text-sm">{potentialScore.optimizedOverall}/100</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="w-1/2 sm:w-auto px-5 py-2.5 bg-[#111] hover:bg-[#1a1a1a] text-gray-300 text-xs font-mono uppercase rounded-sm border border-[#222] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleRunOptimization}
              disabled={isOptimizing}
              className="w-1/2 sm:w-auto px-7 py-2.5 bg-[#00FF88] hover:brightness-110 text-black font-black text-xs font-mono tracking-widest uppercase rounded-sm shadow-[0_0_20px_rgba(0,255,136,0.3)] flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
            >
              {isOptimizing ? (
                <>
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-black border-t-transparent animate-spin" />
                  <span>Calculating Placement...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-black fill-black" />
                  <span>EXECUTE OPTIMIZATION</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PropertyPotentialBar: React.FC<{ potentialScore: PropertyPotentialScore; onOpenModal: () => void }> = ({
  potentialScore,
  onOpenModal,
}) => {
  return (
    <div className="bg-[#0a0a0a] border border-[#222] rounded-sm p-5 space-y-4 shadow-xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-black font-mono text-white uppercase tracking-wider">
              PROPERTY POTENTIAL INDEX
            </h2>
            <span className="px-2 py-0.5 text-[9px] font-mono bg-[#111] text-[#00FF88] border border-[#222] rounded-sm">
              AI ARBORIST ENGINE
            </span>
          </div>
          <p className="text-xs text-gray-400 font-mono mt-0.5">
            Holistic index evaluating shade, canopy volume, water efficiency, and climate resilience.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-[#050505] border border-[#222] px-4 py-2 rounded-sm font-mono">
          <div className="text-center">
            <div className="text-[9px] uppercase text-gray-500">CURRENT</div>
            <div className="text-lg font-bold text-gray-300">{potentialScore.currentOverall}</div>
          </div>
          <span className="text-gray-600 text-lg">→</span>
          <div className="text-center">
            <div className="text-[9px] uppercase text-[#00FF88]">OPTIMIZED</div>
            <div className="text-2xl font-black text-[#00FF88]">{potentialScore.optimizedOverall}</div>
          </div>
          <span className="text-xs text-gray-500">/100</span>
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 pt-2">
        {(Object.entries(potentialScore.breakdown) as [string, ScoreDimension][]).map(([key, dim]) => {
          const delta = dim.optimized - dim.current;
          return (
            <div key={key} className="bg-[#050505] border border-[#222] rounded-sm p-2.5 space-y-1.5 font-mono">
              <div className="flex items-center justify-between text-xs font-medium text-gray-300">
                <span className="truncate uppercase text-[11px]">{dim.name}</span>
                <span className="text-[10px] font-bold text-[#00FF88]">+{delta}</span>
              </div>
              <div className="w-full bg-[#151515] rounded-none h-1.5 overflow-hidden flex">
                <div style={{ width: `${dim.current}%` }} className="bg-gray-600 h-full" />
                <div style={{ width: `${delta}%` }} className="bg-[#00FF88] h-full" />
              </div>
              <div className="flex items-center justify-between text-[10px] text-gray-500">
                <span>{dim.current}{dim.unit || ''}</span>
                <span className="text-[#00FF88] font-bold">{dim.optimized}{dim.unit || ''}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t border-[#222] text-xs font-mono">
        <p className="text-gray-400 text-[11px] leading-relaxed flex-1">
          {potentialScore.summary}
        </p>
        <button
          onClick={onOpenModal}
          className="px-4 py-1.5 bg-[#111] hover:bg-[#181818] border border-[#222] hover:border-[#00FF88] text-[#00FF88] rounded-sm text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors"
        >
          RE-TUNE GOALS
        </button>
      </div>
    </div>
  );
};

