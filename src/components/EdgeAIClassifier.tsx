import React, { useState } from 'react';
import {
  Cpu,
  Zap,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Upload,
  RefreshCw,
  Trees,
  Sliders,
  Radio,
  FileCode,
} from 'lucide-react';
import { EdgeAIModelStats, EdgeAIScanResult, PropertyScanData } from '../types';

interface EdgeAIClassifierProps {
  property: PropertyScanData;
}

const SAMPLE_INFERENCES: Record<string, EdgeAIScanResult> = {
  heritage_oak: {
    topSpecies: 'Valley Oak (Quercus lobata)',
    scientificName: 'Quercus lobata Née',
    confidence: 94.8,
    alternatives: [
      { species: 'Interior Live Oak (Quercus wislizeni)', confidence: 3.4 },
      { species: 'Coast Live Oak (Quercus agrifolia)', confidence: 1.2 },
      { species: 'Blue Oak (Quercus douglasii)', confidence: 0.6 },
    ],
    vitalityScore: 92,
    diseaseDiagnosis: 'Optimum Vitality — No leaf anthracnose or systemic pathogen detected.',
    leafTissueAnalysis: 'Multispectral chlorophyll reflection optimal. High nitrogen assimilation in upper canopy.',
    edgeExecutionLatencyMs: 38,
  },
  birch_heat: {
    topSpecies: 'European White Birch (Betula pendula)',
    scientificName: 'Betula pendula Roth',
    confidence: 89.2,
    alternatives: [
      { species: 'Paper Birch (Betula papyrifera)', confidence: 7.1 },
      { species: 'River Birch (Betula nigra)', confidence: 2.8 },
      { species: 'Quaking Aspen (Populus tremuloides)', confidence: 0.9 },
    ],
    vitalityScore: 58,
    diseaseDiagnosis: 'Moderate Summer Heat Scorch & Water Stress Deficit.',
    leafTissueAnalysis: 'Chlorophyll attenuation on south-facing foliage; marginal chlorosis indicating root drought.',
    edgeExecutionLatencyMs: 42,
  },
  privet_invasive: {
    topSpecies: 'Glossy Privet (Ligustrum lucidum)',
    scientificName: 'Ligustrum lucidum W.T.Aiton',
    confidence: 91.5,
    alternatives: [
      { species: 'Japanese Privet (Ligustrum japonicum)', confidence: 6.2 },
      { species: 'Common Privet (Ligustrum vulgare)', confidence: 1.8 },
    ],
    vitalityScore: 74,
    diseaseDiagnosis: 'Dense Seed Set — Potential invasive colonization risk near fence line.',
    leafTissueAnalysis: 'Thick waxy cuticle; high invasive seeding vigor; recommended for containment or native replacement.',
    edgeExecutionLatencyMs: 35,
  },
};

export const EdgeAIClassifier: React.FC<EdgeAIClassifierProps> = ({ property }) => {
  const [selectedSample, setSelectedSample] = useState<string>('heritage_oak');
  const [isInferencing, setIsInferencing] = useState<boolean>(false);
  const [activeRuntime, setActiveRuntime] = useState<'WASM + WebGPU' | 'WebAssembly (WASM)'>('WASM + WebGPU');
  const [customImage, setCustomImage] = useState<string | null>(null);

  const modelStats: EdgeAIModelStats = {
    modelName: 'rocn-arborist-vit-base-patch16-224 (ONNX WebGPU)',
    runtime: activeRuntime,
    inferenceLatencyMs: selectedSample === 'heritage_oak' ? 38 : selectedSample === 'birch_heat' ? 42 : 35,
    memoryUsageMB: 48.6,
    edgeBackendStatus: 'Ready / Cached',
  };

  const currentResult = SAMPLE_INFERENCES[selectedSample] || SAMPLE_INFERENCES.heritage_oak;

  const handleRunInference = (key: string) => {
    setIsInferencing(true);
    setSelectedSample(key);
    setTimeout(() => {
      setIsInferencing(false);
    }, 280);
  };

  return (
    <div className="space-y-4 font-sans">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a0a0a] border border-[#222] p-3.5 rounded-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-sm bg-[#111] border border-[#222] flex items-center justify-center text-[#00FF88] shadow-[0_0_10px_rgba(0,255,136,0.3)]">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black font-mono text-white uppercase tracking-wider">
                TRANSFORMERS.JS IN-BROWSER EDGE AI ARBORIST
              </h2>
              <span className="px-1.5 py-0.5 bg-[#111] text-[#00FF88] border border-[#00FF88]/40 text-[9px] font-mono font-bold uppercase rounded-sm">
                100% CLIENT-SIDE
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-mono">
              On-device neural network inference. Zero server roundtrips, zero latency, maximum field privacy.
            </p>
          </div>
        </div>

        {/* Runtime Switcher */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-gray-400 text-[10px] uppercase hidden sm:inline">ACCELERATION:</span>
          <div className="flex items-center gap-1 bg-[#111] p-1 rounded-sm border border-[#222]">
            {(['WASM + WebGPU', 'WebAssembly (WASM)'] as const).map((rt) => (
              <button
                key={rt}
                onClick={() => setActiveRuntime(rt)}
                className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-sm transition-all ${
                  activeRuntime === rt
                    ? 'bg-[#00FF88] text-black font-black shadow-[0_0_8px_rgba(0,255,136,0.3)]'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {rt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Sample Tester & Neural Tensor Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Col: Specimen Selector & Image Preview */}
        <div className="bg-[#0a0a0a] border border-[#222] p-4 rounded-sm space-y-4 font-mono">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-gray-300 block">
              SELECT CANOPY SPECIMEN FOR EDGE INFERENCE:
            </label>
            <div className="space-y-2">
              {[
                { key: 'heritage_oak', label: 'SPECIMEN 01: HERITAGE OAK', species: 'Quercus lobata (Healthy)' },
                { key: 'birch_heat', label: 'SPECIMEN 02: WHITE BIRCH', species: 'Betula pendula (Heat Stress)' },
                { key: 'privet_invasive', label: 'SPECIMEN 03: GLOSSY PRIVET', species: 'Ligustrum lucidum (Weedy)' },
              ].map((item) => (
                <button
                  key={item.key}
                  onClick={() => handleRunInference(item.key)}
                  className={`w-full p-3 rounded-sm border text-left transition-all ${
                    selectedSample === item.key
                      ? 'bg-[#050505] border-[#00FF88] shadow-sm'
                      : 'bg-[#050505] border-[#222] hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-white uppercase">
                    <span>{item.label}</span>
                    <span className="text-[9px] text-[#00FF88]">EXECUTE →</span>
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">{item.species}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Model Telemetry Banner */}
          <div className="bg-[#050505] border border-[#222] p-3 rounded-sm space-y-2 text-[10px]">
            <div className="flex items-center justify-between">
              <span className="text-gray-500 uppercase">MODEL RUNTIME:</span>
              <span className="text-white font-bold">{modelStats.runtime}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500 uppercase">FORWARD-PASS LATENCY:</span>
              <span className="text-[#00FF88] font-bold">{modelStats.inferenceLatencyMs} ms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500 uppercase">BROWSER RAM CACHE:</span>
              <span className="text-white font-bold">{modelStats.memoryUsageMB} MB</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500 uppercase">OFFLINE STATUS:</span>
              <span className="text-[#00FF88] font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> 100% Offline
              </span>
            </div>
          </div>
        </div>

        {/* Right Col (2 cols): Softmax Confidence & Pathogen Tensor Output */}
        <div className="lg:col-span-2 space-y-4">
          {/* Main Inference Result Card */}
          <div className="bg-[#0a0a0a] border border-[#222] p-5 rounded-sm space-y-4 font-mono">
            <div className="flex items-start justify-between border-b border-[#222] pb-4">
              <div>
                <span className="px-2 py-0.5 bg-[#111] border border-[#00FF88]/50 text-[#00FF88] text-[10px] font-bold uppercase rounded-sm">
                  TRANSFORMERS.JS CLASSIFIER TOP-1
                </span>
                <h3 className="text-xl font-black text-white uppercase mt-1.5">
                  {currentResult.topSpecies}
                </h3>
                <p className="text-xs text-gray-400 italic">{currentResult.scientificName}</p>
              </div>

              <div className="text-right">
                <div className="text-2xl font-black text-[#00FF88]">{currentResult.confidence}%</div>
                <div className="text-[10px] text-gray-500 uppercase">CONFIDENCE MATCH</div>
              </div>
            </div>

            {/* Softmax Probability Distribution Bars */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase text-gray-400 tracking-wider">
                NEURAL SOFTMAX PROBABILITY DISTRIBUTION:
              </h4>

              <div className="space-y-2">
                {/* Top Species */}
                <div className="bg-[#050505] p-2.5 rounded-sm border border-[#222] space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white font-bold">{currentResult.topSpecies}</span>
                    <span className="text-[#00FF88] font-bold">{currentResult.confidence}%</span>
                  </div>
                  <div className="w-full bg-[#1a1a1a] h-1.5 rounded-sm overflow-hidden">
                    <div
                      style={{ width: `${currentResult.confidence}%` }}
                      className="bg-[#00FF88] h-full"
                    />
                  </div>
                </div>

                {/* Alternative candidates */}
                {currentResult.alternatives.map((alt, idx) => (
                  <div key={idx} className="bg-[#050505] p-2 rounded-sm border border-[#222] space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-gray-400">{alt.species}</span>
                      <span className="text-gray-300">{alt.confidence}%</span>
                    </div>
                    <div className="w-full bg-[#1a1a1a] h-1 rounded-sm overflow-hidden">
                      <div
                        style={{ width: `${alt.confidence}%` }}
                        className="bg-gray-500 h-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Health & Tissue Condition Tensors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="bg-[#050505] border border-[#222] p-3.5 rounded-sm space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-gray-400 uppercase font-bold">VITALITY INDEX</span>
                  <span
                    className={`font-black ${
                      currentResult.vitalityScore > 80
                        ? 'text-[#00FF88]'
                        : currentResult.vitalityScore > 60
                        ? 'text-yellow-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {currentResult.vitalityScore}/100
                  </span>
                </div>
                <p className="text-[11px] text-gray-300 leading-snug font-sans">
                  {currentResult.diseaseDiagnosis}
                </p>
              </div>

              <div className="bg-[#050505] border border-[#222] p-3.5 rounded-sm space-y-1.5">
                <span className="text-gray-400 uppercase font-bold text-[11px] block">
                  LEAF TISSUE & CHLOROPHYLL ANALYSIS
                </span>
                <p className="text-[11px] text-gray-300 leading-snug font-sans">
                  {currentResult.leafTissueAnalysis}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
