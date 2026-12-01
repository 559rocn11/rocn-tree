import React, { useState } from 'react';
import {
  Layers,
  Sparkles,
  Flower2,
  Clock,
  SplitSquareVertical,
  CalendarCheck,
  Compass,
  MapPin,
  Camera,
  AlertTriangle,
  Radio,
  Sun,
  Globe2,
  Cpu,
  HelpCircle,
  Menu,
  X,
  Trees,
  Sprout,
  ScanLine,
  Database,
  Box,
} from 'lucide-react';
import { ActiveView } from '../types';

interface HeaderProps {
  activeView: ActiveView | string;
  onSelectView: (view: ActiveView) => void;
  onOpenScanModal: () => void;
  onOpenOnboarding?: () => void;
  currentLocation?: string;
  location?: string;
  zipCode?: string;
  onUpdateLocation?: (zip: string, name: string) => void;
  onOpenDisclaimer?: () => void;
  potentialScore?: number | { current: number; optimized: number };
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onSelectView,
  onOpenScanModal,
  onOpenOnboarding,
  currentLocation = 'Fresno, CA',
  location,
  zipCode = '93720',
  onUpdateLocation,
  onOpenDisclaimer,
  potentialScore = 88,
}) => {
  const displayLocation = location || currentLocation;
  const [isEditingLoc, setIsEditingLoc] = useState(false);
  const [tempZip, setTempZip] = useState(zipCode);
  const [tempCity, setTempCity] = useState(displayLocation);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const scoreCurrent =
    typeof potentialScore === 'object' && potentialScore !== null
      ? (potentialScore as { current: number; optimized: number }).current
      : Math.max(50, (typeof potentialScore === 'number' ? potentialScore : 88) - 21);
  const scoreOptimized =
    typeof potentialScore === 'object' && potentialScore !== null
      ? (potentialScore as { current: number; optimized: number }).optimized
      : typeof potentialScore === 'number'
      ? potentialScore
      : 88;

  const handleSaveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateLocation) {
      onUpdateLocation(tempZip, tempCity);
    }
    setIsEditingLoc(false);
  };

  const navItems: { id: ActiveView; label: string; icon: React.ElementType; badge?: string }[] = [
    { id: 'property', label: 'Property Canvas', icon: Layers },
    { id: 'threejs3d', label: 'Three.js 3D', icon: Box, badge: 'R3F 3D' },
    { id: 'universal_identifier', label: 'Plant & Weed Identifier', icon: ScanLine, badge: 'AI VIT' },
    { id: 'species_catalog', label: 'Botanical & Exotic Catalog', icon: Trees, badge: 'REGIONAL' },
    { id: 'cesium3d', label: '3D Sun & Terrain', icon: Sun, badge: 'CESIUM' },
    { id: 'gis', label: 'GIS Multi-Layer', icon: Globe2, badge: 'QGIS' },
    { id: 'edge_ai', label: 'Edge AI Vision', icon: Cpu, badge: 'WASM' },
    { id: 'ar', label: 'AR Spatial View', icon: Compass, badge: 'LIVE' },
    { id: 'local_vault', label: 'Local Vault', icon: Database, badge: 'DEXIE' },
    { id: 'simulator', label: '20Yr Simulator', icon: Clock },
    { id: 'garden', label: 'Garden Mode', icon: Flower2 },
    { id: 'before_after', label: 'Before / After', icon: SplitSquareVertical },
    { id: 'plan', label: 'Action & Budget', icon: CalendarCheck },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0a0a0a] border-b border-[#222] text-[#e0e0e0] font-sans">
      {/* Top Banner with Brand & Utility Status */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-5 h-5 bg-[#00FF88] rounded-sm flex items-center justify-center shadow-[0_0_12px_rgba(0,255,136,0.5)] shrink-0">
            <span className="text-[10px] font-black text-black font-mono">R</span>
          </div>
          <div>
            <h1 className="text-base sm:text-xl font-bold tracking-tighter text-white flex items-center gap-1.5 sm:gap-2">
              ROCN TREE
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] uppercase font-mono tracking-[0.2em] font-bold bg-[#111] text-[#00FF88] border border-[#222] rounded-sm">
                v4.5 SPATIAL
              </span>
            </h1>
            <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-gray-500 hidden sm:block">
              Geospatial Intelligence & AI Arborist
            </p>
          </div>
        </div>

        {/* Location & Score Display */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Guide / Tour Button */}
          {onOpenOnboarding && (
            <button
              onClick={onOpenOnboarding}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#111] hover:bg-[#1a1a1a] border border-[#00FF88]/40 text-xs text-[#00FF88] hover:text-white transition-all shadow-[0_0_8px_rgba(0,255,136,0.15)]"
              title="Open Interactive Guide & Onboarding"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="font-mono text-[11px] font-bold uppercase hidden md:inline">How It Works</span>
              <span className="font-mono text-[11px] font-bold uppercase md:hidden">Tour</span>
            </button>
          )}

          {/* Location Badge */}
          <div className="relative hidden md:block">
            {isEditingLoc ? (
              <form
                onSubmit={handleSaveLocation}
                className="flex items-center gap-1.5 bg-[#111] border border-[#00FF88]/50 rounded-sm p-1 text-xs"
              >
                <input
                  type="text"
                  value={tempZip}
                  onChange={(e) => setTempZip(e.target.value)}
                  placeholder="ZIP"
                  className="w-16 bg-[#1a1a1a] px-2 py-1 rounded-sm text-white text-xs font-mono outline-none border border-[#222]"
                  autoFocus
                />
                <input
                  type="text"
                  value={tempCity}
                  onChange={(e) => setTempCity(e.target.value)}
                  placeholder="City, State"
                  className="w-28 bg-[#1a1a1a] px-2 py-1 rounded-sm text-white text-xs outline-none border border-[#222]"
                />
                <button
                  type="submit"
                  className="px-2 py-1 bg-[#00FF88] text-black font-bold rounded-sm text-[11px]"
                >
                  Set
                </button>
              </form>
            ) : (
              <button
                onClick={() => setIsEditingLoc(true)}
                title="Click to edit property location"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#111] hover:bg-[#1a1a1a] border border-[#222] text-xs text-gray-300 hover:text-white transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#00FF88] shrink-0" />
                <span className="font-mono text-[11px] truncate max-w-[130px]">{displayLocation}</span>
                <span className="text-[10px] text-gray-500 font-mono">[{zipCode}]</span>
              </button>
            )}
          </div>

          {/* Elegant Dark Property Score Pill */}
          <div className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 bg-[#111] border border-[#222] rounded-sm">
            <span className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest font-mono">Score</span>
            <div className="flex items-baseline gap-1">
              <span className="text-white font-mono font-bold text-xs sm:text-sm">{scoreCurrent}</span>
              <span className="text-[#00FF88] font-mono text-[10px] sm:text-xs font-medium">+{scoreOptimized - scoreCurrent}</span>
            </div>
          </div>

          {/* Scan Property Button */}
          <button
            onClick={onOpenScanModal}
            className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 bg-[#00FF88] text-black font-black text-xs tracking-wider uppercase rounded-sm hover:brightness-110 active:scale-95 shadow-[0_0_15px_rgba(0,255,136,0.25)] transition-all shrink-0"
          >
            <Camera className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="hidden sm:inline">Scan Property</span>
            <span className="sm:hidden">Scan</span>
          </button>
        </div>
      </div>

      {/* Mode Navigation Bar with Smooth Touch Scrolling on Mobile */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 overflow-x-auto no-scrollbar py-1 border-t border-[#222] flex items-center gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-all rounded-sm shrink-0 ${
                isActive
                  ? 'bg-[#111] text-white border-b-2 border-[#00FF88] shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-[#111] border-b-2 border-transparent'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#00FF88]' : 'text-gray-500'}`} />
              <span className={isActive ? 'font-bold' : ''}>{item.label}</span>
              {item.badge && (
                <span
                  className={`px-1 py-0.2 text-[8px] sm:text-[9px] font-mono rounded-sm font-bold border ${
                    isActive
                      ? 'bg-[#00FF88]/20 text-[#00FF88] border-[#00FF88]/40'
                      : 'bg-[#111] text-gray-400 border-[#222]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
};
