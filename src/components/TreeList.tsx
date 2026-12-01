import React from 'react';
import {
  Trees,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Droplets,
  Clock,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { DetectedTree, RecommendedTree, TreeCondition, ArboristAction } from '../types';

interface TreeListProps {
  existingTrees: DetectedTree[];
  recommendedTrees: RecommendedTree[];
  onSelectExistingTree: (tree: DetectedTree) => void;
  onSelectRecommendedTree: (tree: RecommendedTree) => void;
  onOpenMaximizeModal: () => void;
}

export const TreeList: React.FC<TreeListProps> = ({
  existingTrees,
  recommendedTrees,
  onSelectExistingTree,
  onSelectRecommendedTree,
  onOpenMaximizeModal,
}) => {
  const getConditionBadge = (condition: TreeCondition) => {
    switch (condition) {
      case 'Healthy':
        return { bg: 'bg-[#111] text-[#00FF88] border-[#00FF88]/40', icon: CheckCircle2 };
      case 'Watch':
        return { bg: 'bg-yellow-950/60 text-yellow-300 border-yellow-700', icon: AlertCircle };
      case 'Potential concern':
        return { bg: 'bg-orange-950/60 text-orange-300 border-orange-700', icon: AlertTriangle };
      case 'Severe concern':
        return { bg: 'bg-red-950/60 text-red-300 border-red-700', icon: AlertTriangle };
      default:
        return { bg: 'bg-[#111] text-gray-400 border-[#222]', icon: HelpCircle };
    }
  };

  const getActionBadge = (action: ArboristAction) => {
    switch (action) {
      case 'KEEP':
        return 'bg-[#111] text-[#00FF88] border-[#00FF88]/60';
      case 'IMPROVE':
        return 'bg-yellow-950/60 text-yellow-300 border-yellow-700';
      case 'MONITOR':
        return 'bg-orange-950/60 text-orange-300 border-orange-700';
      case 'REPLACE':
        return 'bg-red-950/60 text-red-300 border-red-700';
    }
  };

  return (
    <div className="space-y-8">
      {/* Existing Trees Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trees className="w-5 h-5 text-[#00FF88]" />
            <h2 className="text-base font-black font-mono text-white uppercase tracking-wider">
              DETECTED EXISTING CANOPY ({existingTrees.length})
            </h2>
          </div>
          <span className="text-xs text-gray-500 font-mono uppercase tracking-wider">AI VISION INVENTORY</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {existingTrees.map((tree) => {
            const cond = getConditionBadge(tree.condition);
            const CondIcon = cond.icon;
            const actionClass = getActionBadge(tree.arboristAction);

            return (
              <div
                key={tree.id}
                onClick={() => onSelectExistingTree(tree)}
                className="bg-[#0a0a0a] hover:bg-[#111] border border-[#222] hover:border-[#00FF88]/60 rounded-sm p-5 space-y-4 cursor-pointer transition-all flex flex-col justify-between group shadow-lg"
              >
                <div className="space-y-3">
                  {/* Top Bar with Label & Action */}
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-extrabold text-sm text-gray-200 group-hover:text-[#00FF88] transition-colors">
                      {tree.label}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded-sm border uppercase ${actionClass}`}
                    >
                      {tree.arboristAction}
                    </span>
                  </div>

                  {/* Species & Scientific Name */}
                  <div>
                    <h3 className="text-base font-bold text-white uppercase leading-tight font-mono">
                      {tree.likelySpecies}
                    </h3>
                    <p className="text-xs text-gray-500 italic mt-0.5">{tree.scientificName}</p>
                  </div>

                  {/* Condition & Confidence */}
                  <div className="flex items-center gap-2 font-mono">
                    <span
                      className={`px-2 py-0.5 rounded-sm border text-[10px] font-medium flex items-center gap-1 ${cond.bg}`}
                    >
                      <CondIcon className="w-3 h-3" />
                      <span>{tree.condition}</span>
                    </span>
                    <span className="text-[10px] text-gray-500">
                      {tree.confidence}% Match
                    </span>
                  </div>

                  {/* Estimated Size Stats */}
                  <div className="grid grid-cols-3 gap-1 bg-[#050505] p-2.5 rounded-sm border border-[#222] text-center font-mono text-xs">
                    <div>
                      <div className="text-[9px] text-gray-500 uppercase">HEIGHT</div>
                      <div className="font-bold text-white">{tree.estimatedSize.heightFt} FT</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-gray-500 uppercase">CANOPY</div>
                      <div className="font-bold text-white">{tree.estimatedSize.canopyWidthFt} FT</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-gray-500 uppercase">TRUNK</div>
                      <div className="font-bold text-white">{tree.estimatedSize.trunkDiameterInches}&quot;</div>
                    </div>
                  </div>

                  {/* Arborist Reason Preview */}
                  <p className="text-xs text-gray-400 leading-relaxed line-clamp-2">
                    {tree.actionReason}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#222] flex items-center justify-between text-xs text-[#00FF88] font-mono font-bold uppercase tracking-wider">
                  <span>INSPECT ARBORIST CARD</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommended Tree Additions Section */}
      <div className="space-y-4 pt-4 border-t border-[#222]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#00FF88]" />
            <div>
              <h2 className="text-base font-black font-mono text-white uppercase tracking-wider">
                RECOMMENDED PLACEMENTS (+{recommendedTrees.length} TREES)
              </h2>
              <p className="text-xs text-gray-500 font-mono mt-0.5">
                Spatially optimized for shade geometry, structural setbacks, and microclimate tolerance.
              </p>
            </div>
          </div>

          <button
            onClick={onOpenMaximizeModal}
            className="px-4 py-1.5 bg-[#111] hover:bg-[#181818] border border-[#222] hover:border-[#00FF88] text-[#00FF88] text-xs font-mono font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>TUNE OBJECTIVES</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendedTrees.map((tree) => {
            return (
              <div
                key={tree.id}
                onClick={() => onSelectRecommendedTree(tree)}
                className="bg-[#0a0a0a] hover:bg-[#111] border border-[#222] hover:border-[#00FF88] rounded-sm p-5 space-y-4 cursor-pointer transition-all flex flex-col justify-between group shadow-lg"
              >
                <div className="space-y-3">
                  {/* Category & Overall Score */}
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 text-[9px] font-mono font-bold bg-[#111] text-[#00FF88] border border-[#222] rounded-sm uppercase">
                      {tree.category}
                    </span>
                    <div className="flex items-center gap-1 font-mono">
                      <span className="text-xs text-gray-500 uppercase">Score</span>
                      <span className="text-sm font-black text-[#00FF88]">
                        {tree.scores.overall}/100
                      </span>
                    </div>
                  </div>

                  {/* Species */}
                  <div>
                    <h3 className="text-base font-bold text-white font-mono uppercase group-hover:text-[#00FF88] transition-colors">
                      {tree.species}
                    </h3>
                    <p className="text-xs text-gray-500 italic mt-0.5">{tree.scientificName}</p>
                  </div>

                  {/* Best For Tag */}
                  <div className="text-xs text-gray-300 font-mono bg-[#050505] border border-[#222] rounded-sm p-2">
                    🎯 {tree.bestFor}
                  </div>

                  {/* Placement Logic */}
                  <div className="space-y-1 font-mono">
                    <div className="text-[10px] uppercase text-gray-500 font-bold">
                      LOCATION & SEPARATION
                    </div>
                    <p className="text-xs text-gray-300 leading-snug">
                      {tree.structureSeparationFt}ft separation • {tree.shadeDirection}
                    </p>
                  </div>

                  {/* Quick Metric Bars */}
                  <div className="space-y-1.5 pt-1 font-mono text-[10px]">
                    <div className="flex items-center justify-between text-gray-400">
                      <span>SHADE IMPACT</span>
                      <span className="text-[#00FF88] font-bold">{tree.scores.shade}/100</span>
                    </div>
                    <div className="w-full bg-[#181818] h-1">
                      <div style={{ width: `${tree.scores.shade}%` }} className="bg-[#00FF88] h-full" />
                    </div>

                    <div className="flex items-center justify-between text-gray-400 pt-1">
                      <span>WATER EFFICIENCY</span>
                      <span className="text-[#00FF88] font-bold">{tree.scores.waterEfficiency}/100</span>
                    </div>
                    <div className="w-full bg-[#181818] h-1">
                      <div style={{ width: `${tree.scores.waterEfficiency}%` }} className="bg-[#00FF88] h-full" />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#222] flex items-center justify-between text-xs text-[#00FF88] font-mono font-bold uppercase tracking-wider">
                  <span>WHY THIS TREE?</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

