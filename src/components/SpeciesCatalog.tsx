import React, { useState, useMemo } from 'react';
import {
  Trees,
  Search,
  Filter,
  Sparkles,
  MapPin,
  DollarSign,
  Sun,
  Droplets,
  Zap,
  Tag,
  CheckCircle2,
  AlertCircle,
  Flower2,
  Sprout,
  ShieldCheck,
  Compass,
  ArrowRight,
  SlidersHorizontal,
  Flame,
  BadgeDollarSign,
  Info,
} from 'lucide-react';
import { COMPREHENSIVE_BOTANICAL_SPECIES } from '../data/botanicalDatabase';
import { ComprehensiveSpecies, PlantKingdomCategory } from '../types';

interface SpeciesCatalogProps {
  currentRegion?: string;
  onSelectForPlacement?: (species: ComprehensiveSpecies) => void;
}

export const SpeciesCatalog: React.FC<SpeciesCatalogProps> = ({
  currentRegion = 'California Central Valley / Zone 9b',
  onSelectForPlacement,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedClimateTier, setSelectedClimateTier] = useState<string>('ALL');
  const [selectedPriceTier, setSelectedPriceTier] = useState<string>('ALL');
  const [showOnlyExotics, setShowOnlyExotics] = useState<boolean>(false);
  const [showOnlyNatives, setShowOnlyNatives] = useState<boolean>(false);
  const [selectedSpecies, setSelectedSpecies] = useState<ComprehensiveSpecies>(COMPREHENSIVE_BOTANICAL_SPECIES[0]);

  // Categories config
  const categories: { id: string; label: string; icon: React.ElementType }[] = [
    { id: 'ALL', label: 'All Botanical Species', icon: Trees },
    { id: 'TREES', label: 'Heritage & Shade Trees', icon: Trees },
    { id: 'FLOWERS_ORNAMENTALS', label: 'Flowers & Ornamentals', icon: Flower2 },
    { id: 'CANNABIS_BOTANY', label: 'Cannabis & High-Terpene Flora', icon: Sprout },
    { id: 'EXOTIC_SPECIMENS', label: 'Exotic & Luxury Specimens', icon: Sparkles },
    { id: 'EDIBLES_ORCHARD', label: 'Edible Orchards & Fruit', icon: Tag },
    { id: 'NATIVE_PERENNIALS', label: 'Native & Drought Xeriscape', icon: ShieldCheck },
  ];

  const climateTiers = ['ALL', 'Mediterranean', 'Desert / Arid', 'Temperate / Coastal', 'Subtropical / Exotic'];
  const priceTiers = ['ALL', '$', '$$', '$$$', '$$$$'];

  // Filtered Species
  const filteredSpecies = useMemo(() => {
    return COMPREHENSIVE_BOTANICAL_SPECIES.filter((item) => {
      // Search
      const matchesSearch =
        item.commonName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.scientificName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.idealRegions.some((r) => r.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.terpeneOrFragranceProfile && item.terpeneOrFragranceProfile.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      // Category
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) {
        return false;
      }

      // Climate
      if (selectedClimateTier !== 'ALL' && item.climateTier !== selectedClimateTier) {
        return false;
      }

      // Price Tier
      if (selectedPriceTier !== 'ALL' && item.priceTier !== selectedPriceTier) {
        return false;
      }

      // Exotics
      if (showOnlyExotics && !item.isExoticOrLuxury) {
        return false;
      }

      // Natives
      if (showOnlyNatives && item.climateTier !== 'Mediterranean' && item.climateTier !== 'Desert / Arid') {
        return false;
      }

      return true;
    });
  }, [searchQuery, selectedCategory, selectedClimateTier, selectedPriceTier, showOnlyExotics, showOnlyNatives]);

  return (
    <div className="space-y-5 font-sans">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a0a0a] border border-[#222] p-4 rounded-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-[#111] border border-[#222] flex items-center justify-center text-[#00FF88] shadow-[0_0_10px_rgba(0,255,136,0.3)]">
            <Trees className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-black font-mono text-white uppercase tracking-wider">
                COMPREHENSIVE BOTANICAL SPECIES & ARBORIST CATALOG
              </h2>
              <span className="px-2 py-0.5 bg-[#111] text-[#00FF88] border border-[#00FF88]/40 text-[9px] font-mono font-bold uppercase rounded-sm">
                REGIONALLY OPTIMIZED + EXOTIC SPECIMENS
              </span>
            </div>
            <p className="text-xs text-gray-400 font-mono">
              Filter by microclimate region, budget tier, exotic status, shade block factor, cannabis botanicals, and pollinator value.
            </p>
          </div>
        </div>

        {/* Region Tag */}
        <div className="flex items-center gap-2 bg-[#111] px-3 py-1.5 rounded-sm border border-[#222] text-xs font-mono">
          <MapPin className="w-3.5 h-3.5 text-[#00FF88]" />
          <span className="text-gray-400">Current Region:</span>
          <span className="text-white font-bold">{currentRegion}</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#0a0a0a] border border-[#222] p-4 rounded-sm space-y-4">
        {/* Search & Toggles */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="lg:col-span-6 relative">
            <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by species, scientific name, region, or terpene aroma..."
              className="w-full pl-10 pr-4 py-2 bg-[#111] border border-[#222] focus:border-[#00FF88] text-white text-xs font-mono rounded-sm outline-none transition-colors"
            />
          </div>

          {/* Quick Toggles */}
          <div className="lg:col-span-6 flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowOnlyExotics(!showOnlyExotics)}
              className={`px-3 py-2 text-xs font-mono rounded-sm border uppercase transition-all flex items-center gap-1.5 ${
                showOnlyExotics
                  ? 'bg-amber-400/20 text-amber-300 border-amber-400/50 shadow-sm'
                  : 'bg-[#111] text-gray-400 border-[#222] hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Exotic & Luxury Specimens</span>
            </button>

            <button
              onClick={() => setShowOnlyNatives(!showOnlyNatives)}
              className={`px-3 py-2 text-xs font-mono rounded-sm border uppercase transition-all flex items-center gap-1.5 ${
                showOnlyNatives
                  ? 'bg-[#00FF88]/20 text-[#00FF88] border-[#00FF88]/50 shadow-sm'
                  : 'bg-[#111] text-gray-400 border-[#222] hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#00FF88]" />
              <span>Native & Drought Adapted</span>
            </button>

            <div className="text-xs font-mono text-gray-500 ml-auto flex items-center gap-1">
              <span>Found:</span>
              <span className="text-[#00FF88] font-bold">{filteredSpecies.length} species</span>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-mono whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-[#00FF88] text-black font-bold border-[#00FF88] shadow-[0_0_10px_rgba(0,255,136,0.25)]'
                    : 'bg-[#111] text-gray-400 border-[#222] hover:text-white hover:border-gray-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Fine Filters (Climate & Price Tier) */}
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#1a1a1a] text-xs font-mono">
          {/* Climate Tier */}
          <div className="flex items-center gap-2">
            <span className="text-gray-500 uppercase">Climate Tier:</span>
            <div className="flex items-center gap-1">
              {climateTiers.map((tier) => (
                <button
                  key={tier}
                  onClick={() => setSelectedClimateTier(tier)}
                  className={`px-2 py-0.5 rounded-sm border text-[11px] ${
                    selectedClimateTier === tier
                      ? 'bg-[#1a1a1a] text-white border-[#00FF88]'
                      : 'bg-transparent text-gray-500 border-transparent hover:text-gray-300'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          {/* Price Tier */}
          <div className="flex items-center gap-2">
            <span className="text-gray-500 uppercase">Budget Tier:</span>
            <div className="flex items-center gap-1">
              {priceTiers.map((tier) => (
                <button
                  key={tier}
                  onClick={() => setSelectedPriceTier(tier)}
                  className={`px-2 py-0.5 rounded-sm border text-[11px] ${
                    selectedPriceTier === tier
                      ? 'bg-[#1a1a1a] text-[#00FF88] border-[#00FF88]'
                      : 'bg-transparent text-gray-500 border-transparent hover:text-gray-300'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Catalog List (Left 7 cols) & Deep Inspection Panel (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Species Card Grid */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filteredSpecies.map((species) => {
            const isSelected = selectedSpecies.id === species.id;
            return (
              <div
                key={species.id}
                onClick={() => setSelectedSpecies(species)}
                className={`group relative bg-[#0a0a0a] border rounded-sm overflow-hidden cursor-pointer transition-all hover:border-[#00FF88]/70 flex flex-col ${
                  isSelected
                    ? 'border-[#00FF88] ring-1 ring-[#00FF88] shadow-[0_0_15px_rgba(0,255,136,0.2)]'
                    : 'border-[#222]'
                }`}
              >
                {/* Image & Badges */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#111]">
                  <img
                    src={species.imageUrl}
                    alt={species.commonName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                    <span className="px-1.5 py-0.5 bg-black/80 backdrop-blur-md text-[#00FF88] border border-[#00FF88]/40 text-[9px] font-mono font-bold uppercase rounded-sm">
                      {species.categoryLabel}
                    </span>
                    {species.isExoticOrLuxury && (
                      <span className="px-1.5 py-0.5 bg-amber-500/90 text-black text-[9px] font-mono font-black uppercase rounded-sm">
                        EXOTIC SPECIMEN
                      </span>
                    )}
                  </div>

                  {/* Price Tier Badge */}
                  <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-black/80 backdrop-blur-md text-white border border-[#333] text-[10px] font-mono font-bold rounded-sm">
                    {species.priceTier}
                  </div>

                  {/* Bottom Image Stats */}
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] font-mono text-gray-300">
                    <span className="flex items-center gap-1">
                      <Sun className="w-3 h-3 text-amber-400" />
                      <span>{species.shadeIrradianceBlockPercent}% Shade</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Droplets className="w-3 h-3 text-cyan-400" />
                      <span>{species.waterNeeds} Water</span>
                    </span>
                  </div>
                </div>

                {/* Content Details */}
                <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-[#00FF88] transition-colors leading-tight">
                      {species.commonName}
                    </h3>
                    <p className="text-[11px] text-gray-400 italic font-serif mt-0.5">
                      {species.scientificName}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-1 border-t border-[#1a1a1a] text-xs font-mono">
                    <div className="flex items-center justify-between text-gray-400 text-[11px]">
                      <span>Mature Scale:</span>
                      <span className="text-white font-bold">{species.matureHeightFt}ft H × {species.matureSpreadFt}ft W</span>
                    </div>
                    <div className="flex items-center justify-between text-gray-400 text-[11px]">
                      <span>Cost Estimate:</span>
                      <span className="text-[#00FF88] font-bold">{species.estimatedCostRange}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right 5 Cols: Deep Species Arborist Dossier */}
        <div className="lg:col-span-5 sticky top-20 bg-[#0a0a0a] border border-[#222] rounded-sm p-4 sm:p-5 space-y-5">
          {/* Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2 py-0.5 bg-[#111] text-[#00FF88] border border-[#00FF88]/40 text-[10px] font-mono font-bold uppercase rounded-sm">
                {selectedSpecies.categoryLabel}
              </span>
              <span className="text-xs font-mono text-gray-400 font-bold">
                USDA Zones: {selectedSpecies.usdaZones}
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-black text-white leading-tight">
              {selectedSpecies.commonName}
            </h2>
            <p className="text-xs text-gray-400 italic font-serif">
              {selectedSpecies.scientificName}
            </p>
          </div>

          {/* Large Hero Image Preview */}
          <div className="relative aspect-[16/10] w-full rounded-sm overflow-hidden border border-[#222]">
            <img
              src={selectedSpecies.imageUrl}
              alt={selectedSpecies.commonName}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between font-mono text-xs text-white">
              <span className="bg-black/80 px-2 py-0.5 rounded-sm border border-[#333]">
                {selectedSpecies.climateTier}
              </span>
              <span className="bg-black/80 px-2 py-0.5 rounded-sm text-[#00FF88] border border-[#00FF88]/40 font-bold">
                Max Heat: {selectedSpecies.heatToleranceFahrenheit}°F
              </span>
            </div>
          </div>

          {/* Key Arborist Metric Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
              <span className="text-gray-500 uppercase text-[10px] block">Water Demands</span>
              <span className="text-cyan-400 font-bold mt-0.5 block">{selectedSpecies.waterNeeds}</span>
            </div>
            <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
              <span className="text-gray-500 uppercase text-[10px] block">Growth Rate</span>
              <span className="text-white font-bold mt-0.5 block">{selectedSpecies.growthRate}</span>
            </div>
            <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
              <span className="text-gray-500 uppercase text-[10px] block">Sun Requirement</span>
              <span className="text-amber-400 font-bold mt-0.5 block">{selectedSpecies.sunRequirement}</span>
            </div>
            <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
              <span className="text-gray-500 uppercase text-[10px] block">Root System Habit</span>
              <span className="text-white font-bold mt-0.5 block">{selectedSpecies.rootHabit}</span>
            </div>
          </div>

          {/* Key Benefits */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold font-mono uppercase text-gray-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#00FF88]" />
              <span>Primary Benefits & Landscape Value:</span>
            </h4>
            <div className="space-y-1.5">
              {selectedSpecies.keyBenefits.map((benefit, i) => (
                <div
                  key={i}
                  className="text-xs text-gray-300 bg-[#111] border border-[#1e1e1e] p-2 rounded-sm leading-relaxed"
                >
                  • {benefit}
                </div>
              ))}
            </div>
          </div>

          {/* Terpene / Fragrance Profile if present (Cannabis, Lavender, Rosemary, Citrus) */}
          {selectedSpecies.terpeneOrFragranceProfile && (
            <div className="bg-[#050505] border border-[#00FF88]/30 p-3 rounded-sm space-y-1.5 font-mono text-xs">
              <div className="flex items-center gap-1.5 text-[#00FF88] font-bold text-[11px] uppercase">
                <Sprout className="w-3.5 h-3.5" />
                <span>Terpene & Aromatic Profile (Companion Biology):</span>
              </div>
              <p className="text-gray-300 leading-relaxed text-[11px]">
                {selectedSpecies.terpeneOrFragranceProfile}
              </p>
            </div>
          )}

          {/* Certified Arborist Practice Guidance */}
          <div className="bg-[#050505] border border-[#222] p-3 rounded-sm space-y-1.5 font-mono text-xs">
            <div className="flex items-center gap-1.5 text-gray-300 font-bold text-[11px] uppercase">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Arborist Planting & Maintenance Protocol:</span>
            </div>
            <p className="text-gray-400 leading-relaxed text-[11px]">
              {selectedSpecies.arboristNotes}
            </p>
          </div>

          {/* Ideal Regions List */}
          <div className="space-y-1.5 text-xs font-mono">
            <span className="text-gray-500 uppercase text-[10px] block">Optimal Climate Regions:</span>
            <div className="flex flex-wrap gap-1.5">
              {selectedSpecies.idealRegions.map((region, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 bg-[#111] border border-[#222] text-gray-300 text-[10px] rounded-sm"
                >
                  {region}
                </span>
              ))}
            </div>
          </div>

          {/* Action / Placement Button */}
          {onSelectForPlacement && (
            <button
              onClick={() => onSelectForPlacement(selectedSpecies)}
              className="w-full py-2.5 bg-[#00FF88] hover:brightness-110 text-black font-mono font-black uppercase text-xs rounded-sm tracking-wider flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,255,136,0.25)] transition-all"
            >
              <span>Add Specimen to Property Blueprint</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
