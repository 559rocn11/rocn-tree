import React from 'react';
import { Camera, Sparkles, Trees, Eye, Cpu, Compass, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { PropertyScanData } from '../types';

interface LandingHeroProps {
  onScanClick: () => void;
  onSelectSample: (property: PropertyScanData) => void;
  sampleProperties: PropertyScanData[];
  currentPropertyId: string;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  onScanClick,
  onSelectSample,
  sampleProperties,
  currentPropertyId,
}) => {
  return (
    <div className="relative overflow-hidden bg-[#050505] border-b border-[#222] text-[#e0e0e0] py-10 px-4 sm:px-6">
      {/* Background Dot Grid */}
      <div className="absolute inset-0 opacity-25 pointer-events-none bg-dot-grid" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050505]/60 to-[#050505] pointer-events-none" />

      <div className="relative max-w-5xl mx-auto text-center space-y-6">
        {/* Futuristic Sub-tag */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-[#111] border border-[#222] text-[#00FF88] text-[10px] font-mono tracking-[0.2em] uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-pulse" />
          <span>AUTONOMOUS PROPERTY & ARBORIST VISION ENGINE</span>
        </div>

        {/* Hero Title */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tighter text-white font-sans uppercase">
            ROCN <span className="text-[#00FF88]">TREE</span>
          </h1>
          <p className="text-lg sm:text-xl font-light text-gray-300 max-w-2xl mx-auto">
            See what your property <span className="font-semibold text-white underline decoration-[#00FF88] underline-offset-4">could become</span>.
          </p>
        </div>

        {/* Core Philosophy Motto */}
        <p className="text-xs sm:text-sm text-gray-400 max-w-2xl mx-auto leading-relaxed">
          Scan your yard, identify trees, diagnose health, design optimal shade microclimates, and simulate 20-year canopy growth in simulated AR.
        </p>

        {/* Primary CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={onScanClick}
            className="w-full sm:w-auto px-8 py-3 bg-[#00FF88] text-black font-black text-xs sm:text-sm tracking-widest uppercase rounded-sm hover:brightness-110 active:scale-95 shadow-[0_0_20px_rgba(0,255,136,0.3)] flex items-center justify-center gap-2.5 transition-all"
          >
            <Camera className="w-4 h-4 stroke-[2.5]" />
            <span>Scan My Property</span>
          </button>

          <button
            onClick={() => onSelectSample(sampleProperties[0])}
            className="w-full sm:w-auto px-7 py-3 bg-[#111] hover:bg-[#1a1a1a] border border-[#222] hover:border-[#00FF88]/50 text-white font-bold text-xs sm:text-sm tracking-wider uppercase rounded-sm transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#00FF88]" />
            <span>Try Interactive Demo</span>
          </button>
        </div>

        {/* 4-Step Process Pipeline */}
        <div className="pt-6 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto text-left">
          {[
            {
              step: '01',
              title: 'IDENTIFY',
              desc: 'Species, condition, mature dimensions & utility clearance.',
              icon: Eye,
            },
            {
              step: '02',
              title: 'ANALYZE',
              desc: 'Solar exposure, heat islands, and unshaded microclimates.',
              icon: Cpu,
            },
            {
              step: '03',
              title: 'OPTIMIZE',
              desc: 'Multi-goal engine places optimal trees & garden beds.',
              icon: Sparkles,
            },
            {
              step: '04',
              title: 'VISUALIZE',
              desc: 'Project 5, 10 & 20-year mature canopy shade in AR.',
              icon: Compass,
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-[#0a0a0a] border border-[#222] rounded-sm p-3.5 space-y-2 hover:border-[#333] transition-colors"
              >
                <div className="flex items-center justify-between text-gray-500 font-mono text-xs">
                  <span className="text-[#00FF88] font-bold">[{item.step}]</span>
                  <Icon className="w-3.5 h-3.5 text-gray-400" />
                </div>
                <h2 className="text-xs font-bold font-mono tracking-widest text-white uppercase">{item.title}</h2>
                <p className="text-[11px] text-gray-400 leading-snug">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Demo Property Switcher Tabs */}
        <div className="pt-6 border-t border-[#222] max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="text-gray-400 font-mono uppercase tracking-widest flex items-center gap-1.5 text-[11px]">
              <Trees className="w-3.5 h-3.5 text-[#00FF88]" />
              <span>Loaded Property Scans</span>
            </span>
            <span className="text-gray-500 text-[10px] font-mono uppercase">Select Scenario</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
            {sampleProperties.map((prop) => {
              const isSelected = prop.id === currentPropertyId;
              return (
                <button
                  key={prop.id}
                  onClick={() => onSelectSample(prop)}
                  className={`p-3 rounded-sm border text-xs transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'bg-[#111] border-l-2 border-[#00FF88] border-[#222]'
                      : 'bg-[#0a0a0a] hover:bg-[#111] border-[#222] text-gray-400'
                  }`}
                >
                  <img
                    src={prop.imageUrl}
                    alt={prop.title}
                    className="w-14 h-14 rounded-sm object-cover shrink-0 border border-[#222]"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white truncate">{prop.title}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#00FF88] shrink-0" />}
                    </div>
                    <p className="text-[11px] text-gray-400 truncate">{prop.location}</p>
                    <div className="flex items-center gap-2 text-[10px] text-[#00FF88] font-mono">
                      <span>{prop.existingTrees.length} Trees</span>
                      <span>•</span>
                      <span>+{prop.recommendedTrees.length} Recommended</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

