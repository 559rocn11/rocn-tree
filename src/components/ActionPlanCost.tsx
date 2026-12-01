import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  BadgeDollarSign,
  FileText,
  Copy,
  Printer,
  ChevronRight,
  ShieldCheck,
  Trees,
  Hammer,
  Sparkles,
  Droplets,
  Sprout,
  Check,
} from 'lucide-react';
import { PropertyScanData } from '../types';

interface ActionPlanCostProps {
  property: PropertyScanData;
}

export const ActionPlanCost: React.FC<ActionPlanCostProps> = ({ property }) => {
  const [isDIYMode, setIsDIYMode] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  const toggleStep = (stepId: string) => {
    setCompletedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const laborMultiplier = isDIYMode ? 0.35 : 1.0;

  const costItems = [
    { label: 'Specimen Trees (3 Specimens, 15-24" Box)', min: 1450, max: 2300, note: 'Coast Live Oak, Desert Willow, Western Redbud' },
    { label: 'Soil Preparation & Mycorrhizal Inoculant', min: 350, max: 600, note: 'Compost aeration & organic root mycorrhizae' },
    { label: 'Drip Irrigation Retrofit & Zone Valves', min: 450, max: 850, note: 'Subsurface drip line directly to root zone' },
    { label: 'Mulch, Hardscaping & Pollinator Plugs', min: 400, max: 750, note: '3-inch cedar mulch & 30 native perennial plugs' },
    {
      label: isDIYMode ? 'DIY Equipment Rental & Staking Kits' : 'Professional Arborist Planting & Staking Labor',
      min: Math.round(900 * laborMultiplier),
      max: Math.round(1600 * laborMultiplier),
      note: isDIYMode ? 'Auger rental + lodging stakes' : 'Certified crew planting, staking & 1-year guarantee',
    },
  ];

  const totalMin = costItems.reduce((acc, item) => acc + item.min, 0);
  const totalMax = costItems.reduce((acc, item) => acc + item.max, 0);

  const phases = [
    {
      phase: 'PHASE 1 — NOW (WEEK 1)',
      title: 'Preservation, Safety Audit & Utility Clearance',
      duration: 'Immediate',
      badge: 'Safety First',
      badgeColor: 'bg-yellow-950/60 text-yellow-300 border-yellow-700',
      tasks: [
        { id: 'p1-1', text: 'Call 811 (DigAlert) to mark all underground gas, electric, and telecom lines.' },
        { id: 'p1-2', text: 'Inspect existing Tree #1 (Valley Oak): Clear lower codominant branch rubbing against patio gutter.' },
        { id: 'p1-3', text: 'Apply 3-inch organic wood mulch layer around existing oak base (keep 6" clear of trunk flare).' },
      ],
    },
    {
      phase: 'PHASE 2 — NEXT 30 DAYS',
      title: 'Lawn Conversion & Soil Microclimate Prep',
      duration: 'Month 1',
      badge: 'Water Efficiency',
      badgeColor: 'bg-[#111] text-[#00FF88] border-[#00FF88]/40',
      tasks: [
        { id: 'p2-1', text: `Sheet-mulch or mechanically remove ~${property.lawnReductionSqFt} sq ft of western lawn zone.` },
        { id: 'p2-2', text: 'Install low-flow subsurface drip lines connected to smart weather-based controller.' },
        { id: 'p2-3', text: 'Dig specimen planting holes 3x root ball width with sloped saucer edges.' },
      ],
    },
    {
      phase: 'PHASE 3 — NEXT 6 MONTHS',
      title: 'Primary Tree & Garden Placement',
      duration: 'Autumn / Spring Window',
      badge: 'Planting Season',
      badgeColor: 'bg-[#111] text-[#00FF88] border-[#00FF88]',
      tasks: [
        { id: 'p3-1', text: 'Plant Coast Live Oak 22ft from western wall for primary solar barrier.' },
        { id: 'p3-2', text: 'Plant Desert Willow and Western Redbud in southern & eastern understory microclimates.' },
        { id: 'p3-3', text: 'Establish California Poppy, Salvia, and Yarrow companion pollinator border.' },
      ],
    },
    {
      phase: 'PHASE 4 — YEARS 1 TO 3',
      title: 'Establishment & Structural Training',
      duration: 'Years 1–3',
      badge: 'Canopy Training',
      badgeColor: 'bg-[#111] text-gray-300 border-[#222]',
      tasks: [
        { id: 'p4-1', text: 'Deep-soak watering schedule (once every 10–14 days during summer dry spells).' },
        { id: 'p4-2', text: 'Structural subordinate pruning to guide dominant central leader on primary shade oak.' },
        { id: 'p4-3', text: 'Remove nursery staking once root flare is established (Month 18).' },
      ],
    },
    {
      phase: 'PHASE 5 — YEARS 5 TO 20',
      title: 'Mature Canopy Performance & Zero-Maintenance Shade',
      duration: 'Years 5–20',
      badge: 'Peak Value',
      badgeColor: 'bg-[#00FF88]/10 text-[#00FF88] border-[#00FF88]',
      tasks: [
        { id: 'p5-1', text: 'Enjoy full 45ft shade umbrella covering roof and eliminating 4 PM air conditioning spike.' },
        { id: 'p5-2', text: 'Zero supplemental irrigation required for established native oaks.' },
        { id: 'p5-3', text: 'Cumulative ~320,000 gallons saved and 8,800 kg carbon sequestered.' },
      ],
    },
  ];

  const handleCopyPlan = () => {
    const text = `ROCN TREE — OPTIMIZATION ACTION PLAN\nProperty: ${property.title} (${property.location})\nProjected Value Score: ${property.potentialScore.optimizedOverall}/100\n\nESTIMATED BUDGET: $${totalMin.toLocaleString()} – $${totalMax.toLocaleString()}\n\n` +
      phases.map((p) => `${p.phase}: ${p.title}\n` + p.tasks.map((t) => `  [ ] ${t.text}`).join('\n')).join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0a0a0a] border border-[#222] p-5 rounded-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#00FF88]" />
            <h2 className="text-base font-black font-mono text-white uppercase tracking-wider">
              SEQUENTIAL 5-PHASE EXECUTION ROADMAP
            </h2>
          </div>
          <p className="text-xs text-gray-400 font-mono">
            From immediate tree preservation and safety checks to 20-year mature canopy performance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyPlan}
            className="px-4 py-2 bg-[#111] hover:bg-[#181818] border border-[#222] hover:border-[#00FF88] text-[#00FF88] text-xs font-mono font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#00FF88]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'PLAN COPIED' : 'COPY ROADMAP'}</span>
          </button>
        </div>
      </div>

      {/* 5-Phase Roadmap */}
      <div className="space-y-4">
        {phases.map((phase, idx) => (
          <div
            key={idx}
            className="bg-[#0a0a0a] border border-[#222] rounded-sm p-5 space-y-4 hover:border-[#00FF88]/40 transition-colors shadow-lg"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#222] pb-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-sm bg-[#111] text-[#00FF88] border border-[#222] text-xs font-mono font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="font-mono font-bold text-xs text-[#00FF88]">{phase.phase}</span>
                <span className="text-gray-600 hidden sm:inline">•</span>
                <h3 className="text-sm font-bold text-white font-mono uppercase">{phase.title}</h3>
              </div>
              <span className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded-sm border uppercase w-fit ${phase.badgeColor}`}>
                {phase.badge}
              </span>
            </div>

            <div className="space-y-2 font-mono">
              {phase.tasks.map((task) => {
                const isChecked = !!completedSteps[task.id];
                return (
                  <div
                    key={task.id}
                    onClick={() => toggleStep(task.id)}
                    className={`flex items-start gap-3 p-2.5 rounded-sm border text-xs cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-[#050505] border-[#222] text-gray-500 line-through'
                        : 'bg-[#050505] border-[#222] text-gray-300 hover:border-[#00FF88]'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-sm mt-0.5 flex items-center justify-center border shrink-0 transition-colors ${
                        isChecked ? 'bg-[#00FF88] border-[#00FF88] text-black' : 'border-[#333] bg-[#111]'
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className="leading-relaxed flex-1">{task.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Cost & Budget Estimator Section */}
      <div className="bg-[#0a0a0a] border border-[#222] rounded-sm p-6 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#222] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BadgeDollarSign className="w-5 h-5 text-[#00FF88]" />
              <h2 className="text-base font-black font-mono text-white uppercase tracking-wider">
                TRANSPARENT PROJECT BUDGET ESTIMATOR
              </h2>
            </div>
            <p className="text-xs text-gray-400 font-mono">
              Itemized materials, specimen procurement, and professional planting labor estimates.
            </p>
          </div>

          {/* DIY vs Pro Toggle */}
          <div className="flex items-center gap-1 bg-[#050505] border border-[#222] p-1 rounded-sm text-xs font-mono">
            <button
              onClick={() => setIsDIYMode(false)}
              className={`px-3 py-1.5 rounded-sm font-bold uppercase transition-all ${
                !isDIYMode ? 'bg-[#00FF88] text-black shadow' : 'text-gray-400 hover:text-white'
              }`}
            >
              Arborist Crew
            </button>
            <button
              onClick={() => setIsDIYMode(true)}
              className={`px-3 py-1.5 rounded-sm font-bold uppercase transition-all ${
                isDIYMode ? 'bg-[#00FF88] text-black shadow' : 'text-gray-400 hover:text-white'
              }`}
            >
              DIY Install
            </button>
          </div>
        </div>

        {/* Cost Table */}
        <div className="space-y-2 font-mono">
          {costItems.map((item, i) => (
            <div
              key={i}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-[#050505] border border-[#222] rounded-sm text-xs"
            >
              <div className="space-y-0.5">
                <div className="font-bold text-white uppercase">{item.label}</div>
                <div className="text-[11px] text-gray-500">{item.note}</div>
              </div>
              <div className="font-bold text-[#00FF88] text-right shrink-0">
                ${item.min.toLocaleString()} – ${item.max.toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        {/* Total Cost Range Footer */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-[#050505] border border-[#222] rounded-sm">
          <div>
            <div className="text-xs font-mono font-bold uppercase text-[#00FF88] tracking-wider">TOTAL PROJECTED INVESTMENT</div>
            <div className="text-[11px] text-gray-500 font-mono">
              {isDIYMode ? 'Self-installed homeowner budget' : 'Full turnkey professional installation with 1-yr tree warranty'}
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-white">
            ${totalMin.toLocaleString()} – ${totalMax.toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
};

