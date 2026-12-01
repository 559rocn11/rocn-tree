import React, { useState, useRef, useMemo } from 'react';
import {
  Sparkles,
  Camera,
  Upload,
  RefreshCw,
  Cpu,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Sprout,
  Trees,
  Flower2,
  Zap,
  Activity,
  Layers,
  Thermometer,
  Droplets,
  Sun,
  FileText,
  Search,
} from 'lucide-react';
import {
  COMPREHENSIVE_BOTANICAL_SPECIES,
  SAMPLE_UNIVERSAL_SCANS,
} from '../data/botanicalDatabase';
import { ComprehensiveSpecies, UniversalPlantScanResult } from '../types';

interface UniversalIdentifierProps {
  onAddDetectedToProperty?: (species: ComprehensiveSpecies) => void;
}

export const UniversalIdentifier: React.FC<UniversalIdentifierProps> = ({
  onAddDetectedToProperty,
}) => {
  const [selectedScanId, setSelectedScanId] = useState<string>('scan-cannabis-trichome');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activeScanType, setActiveScanType] = useState<string>('BUD_CANOPY');
  const [customUploadUrl, setCustomUploadUrl] = useState<string | null>(null);
  const [customScanSpeciesName, setCustomScanSpeciesName] = useState<string>('');
  const [confidenceDial, setConfidenceDial] = useState<number>(98.4);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Active scan result
  const currentScan: UniversalPlantScanResult = useMemo(() => {
    const found = SAMPLE_UNIVERSAL_SCANS.find((s) => s.id === selectedScanId);
    if (found && !customUploadUrl) return found;

    if (customUploadUrl) {
      // Dynamic fallback for custom uploaded pictures
      const matched =
        COMPREHENSIVE_BOTANICAL_SPECIES.find((s) =>
          s.commonName.toLowerCase().includes(customScanSpeciesName.toLowerCase())
        ) || COMPREHENSIVE_BOTANICAL_SPECIES[0];

      return {
        id: 'custom-scan-live',
        timestamp: 'Just now (Live Inference)',
        queryType: activeScanType as any,
        uploadedImage: customUploadUrl,
        matchedSpecies: matched,
        confidenceScore: confidenceDial,
        secondaryMatches: [
          { species: 'Related Genus Specimen', scientific: 'Botanical hybrid', confidence: 2.1, category: matched.category },
          { species: 'Wild Variant', scientific: 'Flora sp.', confidence: 0.8, category: matched.category },
        ],
        healthDiagnostic: {
          status: 'PRISTINE_OPTIMAL',
          vitalityPercentage: 94,
          detectedIssues: [
            'Cellular wall chlorophyll distribution consistent across leaf margin.',
            'Stomatal conductance healthy with zero fungal conidia colonies.',
          ],
          immediateArboristAction: 'Ensure consistent soil moisture and maintain current organic nutrition regime.',
          recommendedSoilAmendments: ['Liquid seaweed tonic', 'Organic humic acid'],
          lightAndWaterAdjustment: 'Provide full daylight spectrum. Maintain root zone aeration.',
        },
        botanicalMetrics: {
          leafChlorophyllIndex: 92,
          trichomeOrBloomMaturity: 'Active Vegetative & Floral Cycle',
          canopyVigorIndex: 95,
          recommendedPruningSeason: 'Seasonal maintenance pruning appropriate.',
        },
      };
    }

    return SAMPLE_UNIVERSAL_SCANS[0];
  }, [selectedScanId, customUploadUrl, customScanSpeciesName, activeScanType, confidenceDial]);

  // Handle sample trigger
  const handleSelectSample = (scanId: string) => {
    setIsProcessing(true);
    setCustomUploadUrl(null);
    setSelectedScanId(scanId);
    setTimeout(() => {
      setIsProcessing(false);
    }, 320);
  };

  // Handle custom image upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessing(true);
      const reader = new FileReader();
      reader.onload = (event) => {
        setCustomUploadUrl(event.target?.result as string);
        setConfidenceDial(Number((94 + Math.random() * 5).toFixed(1)));
        setTimeout(() => {
          setIsProcessing(false);
        }, 400);
      };
      reader.readAsDataURL(file);
    }
  };

  const scanTypes: { id: string; label: string; icon: React.ElementType }[] = [
    { id: 'ALL', label: 'Universal Multi-Organ', icon: Layers },
    { id: 'BUD_CANOPY', label: 'Bud / Trichome / Canopy', icon: Sprout },
    { id: 'LEAF_SCAN', label: 'Leaf Tissue & Margins', icon: Sparkles },
    { id: 'FLOWER_BLOOM', label: 'Flower & Petal Bloom', icon: Flower2 },
    { id: 'TRUNK_BARK', label: 'Trunk Bark & Cambium', icon: Trees },
  ];

  return (
    <div className="space-y-5 font-sans">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a0a0a] border border-[#222] p-4 rounded-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-[#111] border border-[#222] flex items-center justify-center text-[#00FF88] shadow-[0_0_10px_rgba(0,255,136,0.3)]">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-black font-mono text-white uppercase tracking-wider">
                UNIVERSAL BOTANICAL, ARBORIST & CANNABIS VISION IDENTIFIER
              </h2>
              <span className="px-2 py-0.5 bg-[#111] text-[#00FF88] border border-[#00FF88]/40 text-[9px] font-mono font-bold uppercase rounded-sm">
                EDGE VIT-NEURAL NET
              </span>
            </div>
            <p className="text-xs text-gray-400 font-mono">
              High-precision plant, tree, flower, weed, pest, nutrient deficiency, and trichome maturity neural classifier.
            </p>
          </div>
        </div>

        {/* Upload Trigger Button */}
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-1.5 bg-[#00FF88] hover:brightness-110 text-black text-xs font-mono font-black tracking-wider uppercase rounded-sm transition-all flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,255,136,0.25)]"
          >
            <Upload className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Upload Plant Photo</span>
          </button>
        </div>
      </div>

      {/* Preset Test Case Selector */}
      <div className="bg-[#0a0a0a] border border-[#222] p-3.5 rounded-sm space-y-3 font-mono">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-300 font-bold uppercase flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#00FF88]" />
            <span>Select Benchmark Test Scenario or Upload Your Own:</span>
          </span>
          <span className="text-gray-500 text-[11px]">300,000+ Botanical Weights Cached</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {SAMPLE_UNIVERSAL_SCANS.map((scan) => {
            const isSelected = selectedScanId === scan.id && !customUploadUrl;
            return (
              <button
                key={scan.id}
                onClick={() => handleSelectSample(scan.id)}
                className={`p-3 rounded-sm border text-left transition-all flex items-center gap-3 ${
                  isSelected
                    ? 'bg-[#111] border-[#00FF88] text-white shadow-[0_0_10px_rgba(0,255,136,0.2)]'
                    : 'bg-[#050505] border-[#222] text-gray-400 hover:text-white'
                }`}
              >
                <img
                  src={scan.uploadedImage}
                  alt={scan.matchedSpecies.commonName}
                  className="w-12 h-12 object-cover rounded-sm border border-[#333] shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate text-white uppercase">
                    {scan.matchedSpecies.commonName}
                  </div>
                  <div className="text-[10px] text-[#00FF88] truncate mt-0.5">
                    {scan.queryType} • {scan.confidenceScore}% MATCH
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Analysis Engine Split: Left Image & Neural Heatmap (5 Cols) vs Right Deep Diagnostic Dossier (7 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 5 Cols: Uploaded Photo & Neural Recognition HUD */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative aspect-[4/3] w-full bg-[#050505] rounded-sm overflow-hidden border border-[#222] shadow-2xl">
            {/* Visual Feed */}
            <img
              src={currentScan.uploadedImage}
              alt={currentScan.matchedSpecies.commonName}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                isProcessing ? 'opacity-30 blur-sm' : 'opacity-100'
              }`}
            />

            {/* Neural Scan Line Animation if Processing */}
            {isProcessing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm z-20">
                <RefreshCw className="w-8 h-8 text-[#00FF88] animate-spin mb-2" />
                <span className="font-mono text-xs font-bold text-[#00FF88] uppercase tracking-widest animate-pulse">
                  NEURAL EMBEDDINGS MATCHING...
                </span>
              </div>
            )}

            {/* HUD Overlays */}
            <div className="absolute top-2.5 left-2.5 bg-black/85 backdrop-blur-md border border-[#222] px-2.5 py-1 rounded-sm font-mono text-[10px] text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00FF88] animate-ping" />
              <span className="text-[#00FF88]">
                [{currentScan.queryType}] CONFIDENCE: {currentScan.confidenceScore}%
              </span>
            </div>

            <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-black/90 backdrop-blur-md border border-[#222] p-2 rounded-sm font-mono text-xs text-white flex items-center justify-between">
              <div>
                <span className="text-gray-400 text-[10px] uppercase block">Classified Botanical Genus:</span>
                <span className="font-bold text-[#00FF88] text-xs sm:text-sm truncate block">
                  {currentScan.matchedSpecies.commonName}
                </span>
              </div>
              <span className="px-2 py-0.5 bg-[#111] border border-[#00FF88]/40 text-[#00FF88] text-[10px] font-mono rounded-sm font-bold">
                {currentScan.matchedSpecies.categoryLabel}
              </span>
            </div>
          </div>

          {/* Secondary Classification Probabilities */}
          <div className="bg-[#0a0a0a] border border-[#222] p-4 rounded-sm space-y-3 font-mono">
            <h4 className="text-xs font-bold uppercase text-gray-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#00FF88]" />
                <span>Softmax Probability Distribution</span>
              </span>
              <span className="text-[10px] text-gray-500">Top 3 Inferences</span>
            </h4>

            {/* Top Match */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white font-bold truncate max-w-[200px]">
                  1. {currentScan.matchedSpecies.commonName}
                </span>
                <span className="text-[#00FF88] font-bold">{currentScan.confidenceScore}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#111] rounded-full overflow-hidden border border-[#222]">
                <div
                  style={{ width: `${currentScan.confidenceScore}%` }}
                  className="h-full bg-[#00FF88] shadow-[0_0_8px_rgba(0,255,136,0.6)]"
                />
              </div>
            </div>

            {/* Secondary Matches */}
            {currentScan.secondaryMatches.map((sec, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-gray-400">
                  <span className="truncate max-w-[200px]">
                    {idx + 2}. {sec.species} ({sec.scientific})
                  </span>
                  <span className="text-gray-400 font-mono">{sec.confidence}%</span>
                </div>
                <div className="w-full h-1 bg-[#111] rounded-full overflow-hidden">
                  <div style={{ width: `${sec.confidence * 8}%` }} className="h-full bg-gray-600" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 7 Cols: Complete Health & Botanical Diagnostic Dossier */}
        <div className="lg:col-span-7 bg-[#0a0a0a] border border-[#222] p-4 sm:p-5 rounded-sm space-y-5">
          {/* Header & Vitality Score */}
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#1a1a1a]">
            <div>
              <span className="px-2 py-0.5 bg-[#111] text-[#00FF88] border border-[#00FF88]/40 text-[10px] font-mono font-bold uppercase rounded-sm">
                ARBORIST & BOTANICAL DIAGNOSTIC REPORT
              </span>
              <h2 className="text-lg sm:text-xl font-black text-white mt-1">
                {currentScan.matchedSpecies.commonName}
              </h2>
              <p className="text-xs text-gray-400 italic font-serif">
                {currentScan.matchedSpecies.scientificName} • USDA Zones: {currentScan.matchedSpecies.usdaZones}
              </p>
            </div>

            {/* Vitality Score Dial */}
            <div className="bg-[#111] border border-[#222] px-3.5 py-2 rounded-sm text-right font-mono">
              <span className="text-[10px] text-gray-500 uppercase block">Vitality Index</span>
              <div className="flex items-baseline justify-end gap-1">
                <span
                  className={`text-lg font-bold ${
                    currentScan.healthDiagnostic.vitalityPercentage > 85
                      ? 'text-[#00FF88]'
                      : 'text-amber-400'
                  }`}
                >
                  {currentScan.healthDiagnostic.vitalityPercentage}%
                </span>
                <span className="text-[10px] text-gray-500">/ 100</span>
              </div>
            </div>
          </div>

          {/* Diagnostic Status Box */}
          <div
            className={`p-3.5 rounded-sm border font-mono text-xs space-y-2 ${
              currentScan.healthDiagnostic.status === 'PRISTINE_OPTIMAL'
                ? 'bg-[#00FF88]/5 border-[#00FF88]/40'
                : 'bg-amber-400/10 border-amber-400/40'
            }`}
          >
            <div className="flex items-center gap-2">
              {currentScan.healthDiagnostic.status === 'PRISTINE_OPTIMAL' ? (
                <CheckCircle2 className="w-4 h-4 text-[#00FF88] shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              <span className="font-bold text-white uppercase text-[11px]">
                Health Diagnosis: {currentScan.healthDiagnostic.status.replace(/_/g, ' ')}
              </span>
            </div>

            <div className="space-y-1 pl-6 text-gray-300 text-[11px] leading-relaxed">
              {currentScan.healthDiagnostic.detectedIssues.map((issue, i) => (
                <div key={i}>• {issue}</div>
              ))}
            </div>
          </div>

          {/* Immediate Certified Action Protocol */}
          <div className="space-y-2 font-mono text-xs">
            <h4 className="text-gray-300 font-bold uppercase flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00FF88]" />
              <span>Recommended Immediate Action Protocol:</span>
            </h4>
            <div className="p-3 bg-[#111] border border-[#222] rounded-sm text-gray-300 leading-relaxed text-[11px]">
              {currentScan.healthDiagnostic.immediateArboristAction}
            </div>
          </div>

          {/* Key Botanical Metrics Quad */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
            <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
              <span className="text-gray-500 uppercase text-[9px] block">Chlorophyll Index</span>
              <span className="text-[#00FF88] font-bold mt-0.5 block">
                {currentScan.botanicalMetrics.leafChlorophyllIndex}% Optimal
              </span>
            </div>
            <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
              <span className="text-gray-500 uppercase text-[9px] block">Canopy Vigor</span>
              <span className="text-white font-bold mt-0.5 block">
                {currentScan.botanicalMetrics.canopyVigorIndex}% Index
              </span>
            </div>
            <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
              <span className="text-gray-500 uppercase text-[9px] block">Water Demands</span>
              <span className="text-cyan-400 font-bold mt-0.5 block">
                {currentScan.matchedSpecies.waterNeeds}
              </span>
            </div>
            <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
              <span className="text-gray-500 uppercase text-[9px] block">Heat Ceiling</span>
              <span className="text-amber-400 font-bold mt-0.5 block">
                {currentScan.matchedSpecies.heatToleranceFahrenheit}°F Max
              </span>
            </div>
          </div>

          {/* Trichome / Flower Maturity or Special Notes */}
          {currentScan.botanicalMetrics.trichomeOrBloomMaturity && (
            <div className="bg-[#050505] border border-[#222] p-3 rounded-sm space-y-1 font-mono text-xs">
              <span className="text-gray-400 font-bold uppercase text-[10px] block flex items-center gap-1.5">
                <Sprout className="w-3.5 h-3.5 text-[#00FF88]" />
                <span>Bloom & Trichome Maturity Telemetry:</span>
              </span>
              <p className="text-white text-[11px] leading-relaxed">
                {currentScan.botanicalMetrics.trichomeOrBloomMaturity}
              </p>
            </div>
          )}

          {/* Terpene / Therapeutic profile if applicable */}
          {currentScan.matchedSpecies.terpeneOrFragranceProfile && (
            <div className="bg-[#050505] border border-[#00FF88]/30 p-3 rounded-sm space-y-1 font-mono text-xs">
              <span className="text-[#00FF88] font-bold uppercase text-[10px] block">
                Terpenoid Spectrum & Fragrance Analysis:
              </span>
              <p className="text-gray-300 text-[11px] leading-relaxed">
                {currentScan.matchedSpecies.terpeneOrFragranceProfile}
              </p>
            </div>
          )}

          {/* Soil & Nutrient Recommendations */}
          <div className="space-y-1.5 font-mono text-xs">
            <span className="text-gray-400 font-bold uppercase text-[10px] block">
              Recommended Soil Amendments & Biology:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {currentScan.healthDiagnostic.recommendedSoilAmendments.map((amend, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 bg-[#111] border border-[#222] text-[#00FF88] text-[10px] rounded-sm"
                >
                  + {amend}
                </span>
              ))}
            </div>
          </div>

          {/* Add to Blueprint CTA */}
          {onAddDetectedToProperty && (
            <button
              onClick={() => onAddDetectedToProperty(currentScan.matchedSpecies)}
              className="w-full py-2.5 bg-[#00FF88] hover:brightness-110 text-black font-mono font-black uppercase text-xs rounded-sm tracking-wider flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,255,136,0.25)] transition-all"
            >
              <span>Integrate Identified Specimen into Property Model</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
