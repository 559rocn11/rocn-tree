import React from 'react';
import {
  X,
  Trees,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  Droplets,
  Wind,
  Bird,
  Sun,
  Flame,
  Scale,
  BadgeDollarSign,
  AlertTriangle,
  HeartHandshake,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { DetectedTree, RecommendedTree } from '../types';

interface TreeCardModalProps {
  existingTree: DetectedTree | null;
  recommendedTree: RecommendedTree | null;
  onClose: () => void;
}

export const TreeCardModal: React.FC<TreeCardModalProps> = ({
  existingTree,
  recommendedTree,
  onClose,
}) => {
  if (!existingTree && !recommendedTree) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0a0a0a] border border-[#222] rounded-sm p-6 shadow-2xl space-y-6 text-[#e0e0e0] my-8 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white hover:bg-[#111] rounded-sm transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Existing Tree Detail View */}
        {existingTree && (
          <div className="space-y-6">
            {/* Header */}
            <div className="space-y-1.5 border-b border-[#222] pb-4">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 font-mono text-xs font-bold rounded-sm bg-[#111] text-white border border-[#222] uppercase">
                  {existingTree.label}
                </span>
                <span
                  className={`px-2 py-0.5 font-mono text-xs font-bold rounded-sm border uppercase ${
                    existingTree.arboristAction === 'KEEP'
                      ? 'bg-[#00FF88]/10 text-[#00FF88] border-[#00FF88]'
                      : existingTree.arboristAction === 'IMPROVE'
                      ? 'bg-yellow-950/60 text-yellow-300 border-yellow-600'
                      : 'bg-red-950/60 text-red-300 border-red-600'
                  }`}
                >
                  ARBORIST ACTION: {existingTree.arboristAction}
                </span>
              </div>
              <h2 className="text-2xl font-black font-mono text-white uppercase">{existingTree.likelySpecies}</h2>
              <p className="text-xs text-gray-400 font-mono italic">{existingTree.scientificName}</p>
            </div>

            {/* AI Vision Metrics Card */}
            <div className="bg-[#050505] border border-[#222] rounded-sm p-4 space-y-2.5 font-mono">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">VISION CONFIDENCE</span>
                <span className="text-[#00FF88] font-bold">{existingTree.confidence}% MATCH</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">ASSESSED CONDITION</span>
                <span className="text-white font-bold">{existingTree.condition}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">ESTIMATED AGE</span>
                <span className="text-gray-300">{existingTree.estimatedAge}</span>
              </div>
            </div>

            {/* Estimated Size Stats */}
            <div>
              <h4 className="text-xs font-mono font-bold uppercase text-gray-400 tracking-wider mb-2">
                ESTIMATED DIMENSIONS (COMPUTER VISION)
              </h4>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-[#050505] p-3 rounded-sm border border-[#222] text-center font-mono">
                  <div className="text-[10px] text-gray-500 uppercase">HEIGHT</div>
                  <div className="text-lg font-black text-white">{existingTree.estimatedSize.heightFt} FT</div>
                </div>
                <div className="bg-[#050505] p-3 rounded-sm border border-[#222] text-center font-mono">
                  <div className="text-[10px] text-gray-500 uppercase">CANOPY WIDTH</div>
                  <div className="text-lg font-black text-white">{existingTree.estimatedSize.canopyWidthFt} FT</div>
                </div>
                <div className="bg-[#050505] p-3 rounded-sm border border-[#222] text-center font-mono">
                  <div className="text-[10px] text-gray-500 uppercase">TRUNK DBH</div>
                  <div className="text-lg font-black text-white">{existingTree.estimatedSize.trunkDiameterInches} IN</div>
                </div>
              </div>
            </div>

            {/* Ecological & Cooling Benefits */}
            <div>
              <h4 className="text-xs font-mono font-bold uppercase text-gray-400 tracking-wider mb-2">
                ENVIRONMENTAL & SHADE CONTRIBUTIONS
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-[#050505] p-3 rounded-sm border border-[#222] font-mono text-center">
                  <Sun className="w-4 h-4 text-yellow-400 mx-auto mb-1" />
                  <div className="text-[10px] text-gray-400">SHADE VALUE</div>
                  <div className="text-sm font-bold text-white">{existingTree.benefits.shadeScore}/100</div>
                </div>
                <div className="bg-[#050505] p-3 rounded-sm border border-[#222] font-mono text-center">
                  <Bird className="w-4 h-4 text-[#00FF88] mx-auto mb-1" />
                  <div className="text-[10px] text-gray-400">HABITAT SCORE</div>
                  <div className="text-sm font-bold text-white">{existingTree.benefits.habitatScore}/100</div>
                </div>
                <div className="bg-[#050505] p-3 rounded-sm border border-[#222] font-mono text-center">
                  <Wind className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                  <div className="text-[10px] text-gray-400">CARBON OFFSET</div>
                  <div className="text-sm font-bold text-white">{existingTree.benefits.carbonKgPerYear} KG/YR</div>
                </div>
                <div className="bg-[#050505] p-3 rounded-sm border border-[#222] font-mono text-center">
                  <Flame className="w-4 h-4 text-rose-400 mx-auto mb-1" />
                  <div className="text-[10px] text-gray-400">COOLING IMPACT</div>
                  <div className="text-sm font-bold text-white">-{existingTree.benefits.coolingFahrenheitReduction}°F</div>
                </div>
              </div>
            </div>

            {/* Considerations & Risks */}
            <div>
              <h4 className="text-xs font-mono font-bold uppercase text-gray-400 tracking-wider mb-2">
                ARBORIST CONSIDERATIONS & SETBACKS
              </h4>
              <div className="bg-[#050505] border border-[#222] rounded-sm p-4 space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">WATER REQUIREMENTS:</span>
                  <span className="text-white font-bold">{existingTree.considerations.waterNeeds}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">ROOT INVASIVENESS LEVEL:</span>
                  <span className="text-white font-bold">{existingTree.considerations.rootInvasiveness}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">PROXIMITY TO STRUCTURE:</span>
                  <span className="text-white font-bold">{existingTree.considerations.proximityToStructureFt} FT</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">UTILITY LINE CONFLICT:</span>
                  <span className="text-white font-bold">{existingTree.considerations.utilityConflictRisk}</span>
                </div>
              </div>
            </div>

            {/* Arborist Recommendation Reasoning */}
            <div className="bg-[#050505] border border-[#222] rounded-sm p-4 space-y-2 font-mono">
              <div className="flex items-center gap-2 text-[#00FF88] text-xs font-bold uppercase tracking-wider">
                <HeartHandshake className="w-4 h-4" />
                <span>ARBORIST RECOMMENDATION & CARE PROTOCOL</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">{existingTree.actionReason}</p>
            </div>
          </div>
        )}

        {/* Recommended Tree Detail View */}
        {recommendedTree && (
          <div className="space-y-6">
            {/* Header */}
            <div className="space-y-1.5 border-b border-[#222] pb-4">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 font-mono text-xs font-bold rounded-sm bg-[#111] text-[#00FF88] border border-[#222] uppercase">
                  {recommendedTree.category}
                </span>
                <span className="px-2 py-0.5 font-mono text-xs font-bold rounded-sm bg-[#050505] text-[#00FF88] border border-[#00FF88]/50 uppercase">
                  OVERALL FIT: {recommendedTree.scores.overall}/100
                </span>
              </div>
              <h2 className="text-2xl font-black font-mono text-white uppercase">{recommendedTree.species}</h2>
              <p className="text-xs text-gray-400 font-mono italic">{recommendedTree.scientificName}</p>
            </div>

            {/* WHY THIS TREE & WHY HERE? */}
            <div className="bg-[#050505] border border-[#222] rounded-sm p-4 space-y-2.5 font-mono">
              <div className="flex items-center gap-2 text-[#00FF88] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-[#00FF88]" />
                <span>WHY THIS TREE & WHY THIS EXACT LOCATION</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">{recommendedTree.reasonWhy}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-400 pt-2 border-t border-[#222]">
                <div>
                  <span className="text-gray-500 uppercase">SHADE VECTOR: </span>
                  <span className="text-white font-bold">{recommendedTree.shadeDirection}</span>
                </div>
                <div>
                  <span className="text-gray-500 uppercase">STRUCTURE SETBACK: </span>
                  <span className="text-white font-bold">{recommendedTree.structureSeparationFt} FT</span>
                </div>
              </div>
            </div>

            {/* Scoring Breakdown (6 Dimensions) */}
            <div>
              <h4 className="text-xs font-mono font-bold uppercase text-gray-400 tracking-wider mb-2.5">
                TRANSPARENT SPECIES SCORING (1–100)
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono text-xs">
                {[
                  { label: 'SOLAR SHADE', score: recommendedTree.scores.shade },
                  { label: 'WATER EFFICIENCY', score: recommendedTree.scores.waterEfficiency },
                  { label: 'TREE LONGEVITY', score: recommendedTree.scores.longevity },
                  { label: 'ECOLOGY / HABITAT', score: recommendedTree.scores.habitat },
                  { label: 'LOW MAINTENANCE', score: recommendedTree.scores.maintenance },
                  { label: 'SITE COMPATIBILITY', score: recommendedTree.scores.siteCompatibility },
                ].map((s) => (
                  <div key={s.label} className="bg-[#050505] p-2.5 rounded-sm border border-[#222] space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-gray-400">{s.label}</span>
                      <span className="text-white font-bold">{s.score}</span>
                    </div>
                    <div className="w-full bg-[#1a1a1a] rounded-sm h-1.5 overflow-hidden">
                      <div style={{ width: `${s.score}%` }} className="bg-[#00FF88] h-full rounded-sm" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Alternatives Considered & Why They Ranked Lower */}
            <div>
              <h4 className="text-xs font-mono font-bold uppercase text-gray-400 tracking-wider mb-2">
                ALTERNATIVES CONSIDERED & RANKING RATIONALE
              </h4>
              <div className="space-y-2 font-mono">
                {recommendedTree.alternatives.map((alt, idx) => (
                  <div
                    key={idx}
                    className="bg-[#050505] border border-[#222] rounded-sm p-3 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="font-bold text-white uppercase">{alt.name}</div>
                      <p className="text-[11px] text-gray-400 leading-snug">{alt.reasonLower}</p>
                    </div>
                    <span className="px-2 py-1 bg-[#111] text-[10px] text-gray-400 rounded-sm border border-[#222] shrink-0 font-bold">
                      SCORE: {alt.overallScore}/100
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Estimated Project Cost Range */}
            <div className="bg-[#050505] border border-[#222] rounded-sm p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono">
              <div>
                <span className="text-gray-500 block text-[10px] uppercase font-bold">ESTIMATED SPECIMEN & INSTALLATION</span>
                <span className="text-lg font-black text-[#00FF88]">
                  ${recommendedTree.costEstimate.treeMin + recommendedTree.costEstimate.installMin} – $
                  {recommendedTree.costEstimate.treeMax + recommendedTree.costEstimate.installMax}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 italic">
                Includes 15-gal specimen container, root staking kit, soil prep & certified planting labor.
              </p>
            </div>
          </div>
        )}

        {/* Arborist Safety Note */}
        <div className="pt-2 border-t border-[#222] text-[10px] text-gray-500 flex items-center gap-1.5 font-mono">
          <AlertTriangle className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
          <span>
            Visual AI assessment. Verify soil drainage, structural clearances and call 811 before planting.
          </span>
        </div>
      </div>
    </div>
  );
};

