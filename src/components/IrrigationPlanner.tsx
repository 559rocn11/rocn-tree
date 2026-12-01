import React, { useState, useMemo } from 'react';
import {
  Droplets,
  Zap,
  Calendar,
  Clock,
  Sliders,
  ShieldCheck,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Download,
  Settings,
  Sun,
  CloudRain,
  Wind,
  Thermometer,
  Layers,
  Trees,
  Flower2,
  Sprout,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { PropertyScanData, DetectedTree, RecommendedTree, GardenElement } from '../types';

interface IrrigationPlannerProps {
  property: PropertyScanData;
}

export interface IrrigationZone {
  id: string;
  zoneNumber: number;
  name: string;
  type: 'Drip Line' | 'Deep Root Bubbler' | 'Micro-Spray' | 'Subsurface Drip';
  plantsTargeted: string[];
  nozzleType: string;
  operatingPressurePsi: number;
  flowRateGpm: number;
  runTimeMinutesPerCycle: number;
  cyclesPerWeek: {
    summer: number;
    spring: number;
    fall: number;
    winter: number;
  };
  cycleAndSoak: {
    runMinutes: number;
    soakMinutes: number;
    repeats: number;
  };
  soilType: 'Clay Loam' | 'Sandy Loam' | 'Decomposed Granite' | 'Clay Hardpan';
  solarExposure: 'Full Sun (West/South)' | 'Partial Shade' | 'Understory Shade';
  waterSavingsGalPerYear: number;
  weatherSkipRules: string[];
}

export const IrrigationPlanner: React.FC<IrrigationPlannerProps> = ({ property }) => {
  const [selectedSeason, setSelectedSeason] = useState<'summer' | 'spring' | 'fall' | 'winter'>('summer');
  const [activeZoneId, setActiveZoneId] = useState<string>('zone-1');
  const [isSimulatingRun, setIsSimulatingRun] = useState<boolean>(false);
  const [simulatedElapsedSec, setSimulatedElapsedSec] = useState<number>(0);
  const [smartControllerModel, setSmartControllerModel] = useState<string>('Rachio 3 Smart ET / Hunter Hydrawise');
  const [soilMoistureSensorEnabled, setSoilMoistureSensorEnabled] = useState<boolean>(true);
  const [rainSkipActive, setRainSkipActive] = useState<boolean>(false);

  // Generate automated smart irrigation zones from detected trees & garden flora
  const zones: IrrigationZone[] = useMemo(() => {
    return [
      {
        id: 'zone-1',
        zoneNumber: 1,
        name: 'Deep-Root Tree Canopy & Bubblers',
        type: 'Deep Root Bubbler',
        plantsTargeted: [
          ...property.recommendedTrees.map((t) => t.species),
          ...property.existingTrees.map((t) => t.likelySpecies),
        ],
        nozzleType: 'Pressure Compensating Tree Bubbler (2.0 GPM)',
        operatingPressurePsi: 25,
        flowRateGpm: 6.4,
        runTimeMinutesPerCycle: 45,
        cyclesPerWeek: {
          summer: 2,
          spring: 1,
          fall: 1,
          winter: 0, // Winter rain dormancy
        },
        cycleAndSoak: {
          runMinutes: 15,
          soakMinutes: 30,
          repeats: 3,
        },
        soilType: 'Clay Loam',
        solarExposure: 'Full Sun (West/South)',
        waterSavingsGalPerYear: 32000,
        weatherSkipRules: [
          'Skip if precipitation > 0.25 in past 48h',
          'Skip if wind speed > 18 mph',
          'Deep soak trigger when temp > 102°F',
        ],
      },
      {
        id: 'zone-2',
        zoneNumber: 2,
        name: 'Micro-Drip Sub-Canopy & Mediterranean Shrubs',
        type: 'Drip Line',
        plantsTargeted: ['Grosso Lavender', 'Prostrate Rosemary', 'White Sage', 'Ceanothus'],
        nozzleType: '0.6 GPH In-Line Emitter Tubing (12" spacing)',
        operatingPressurePsi: 20,
        flowRateGpm: 2.2,
        runTimeMinutesPerCycle: 35,
        cyclesPerWeek: {
          summer: 3,
          spring: 2,
          fall: 2,
          winter: 0,
        },
        cycleAndSoak: {
          runMinutes: 18,
          soakMinutes: 20,
          repeats: 2,
        },
        soilType: 'Sandy Loam',
        solarExposure: 'Full Sun (West/South)',
        waterSavingsGalPerYear: 18500,
        weatherSkipRules: [
          'Skip if soil moisture > 65%',
          'Rain skip trigger at 0.15 in',
        ],
      },
      {
        id: 'zone-3',
        zoneNumber: 3,
        name: 'Pollinator Floral & Understory Bloom Beds',
        type: 'Micro-Spray',
        plantsTargeted: ['California Poppy', 'Echinacea Coneflower', 'Foothill Penstemon', 'California Fuchsia'],
        nozzleType: 'Low-Trajectory Micro-Rotator (0.4 GPM)',
        operatingPressurePsi: 22,
        flowRateGpm: 3.5,
        runTimeMinutesPerCycle: 20,
        cyclesPerWeek: {
          summer: 3,
          spring: 3,
          fall: 2,
          winter: 1,
        },
        cycleAndSoak: {
          runMinutes: 10,
          soakMinutes: 15,
          repeats: 2,
        },
        soilType: 'Clay Loam',
        solarExposure: 'Partial Shade',
        waterSavingsGalPerYear: 12400,
        weatherSkipRules: [
          'Morning start only (5:30 AM) to prevent fungal mildew',
          'Wind skip > 12 mph to eliminate spray drift',
        ],
      },
      {
        id: 'zone-4',
        zoneNumber: 4,
        name: 'Precision High-Efficiency Edibles & Microclimate Beds',
        type: 'Drip Line',
        plantsTargeted: ['Culinary Kitchen Herbs', 'Citrus Tree Basin', 'Cannabis Terpene Bed', 'Raised Planters'],
        nozzleType: 'Point-Source 1.0 GPH Pressure Regulated Emitters',
        operatingPressurePsi: 18,
        flowRateGpm: 1.8,
        runTimeMinutesPerCycle: 25,
        cyclesPerWeek: {
          summer: 4,
          spring: 3,
          fall: 2,
          winter: 1,
        },
        cycleAndSoak: {
          runMinutes: 12,
          soakMinutes: 15,
          repeats: 2,
        },
        soilType: 'Sandy Loam',
        solarExposure: 'Full Sun (West/South)',
        waterSavingsGalPerYear: 9800,
        weatherSkipRules: [
          'VPD (Vapor Pressure Deficit) high heat pulsed micro-dosing',
          'Freeze protection shutoff < 34°F',
        ],
      },
    ];
  }, [property]);

  const activeZone = zones.find((z) => z.id === activeZoneId) || zones[0];

  // Calculate totals
  const totalWeeklyMinutes = useMemo(() => {
    return zones.reduce((sum, z) => sum + z.runTimeMinutesPerCycle * z.cyclesPerWeek[selectedSeason], 0);
  }, [zones, selectedSeason]);

  const totalWeeklyGallons = useMemo(() => {
    return zones.reduce((sum, z) => {
      const minutes = z.runTimeMinutesPerCycle * z.cyclesPerWeek[selectedSeason];
      return sum + Math.round(minutes * z.flowRateGpm);
    }, 0);
  }, [zones, selectedSeason]);

  const totalAnnualSavingsGallons = useMemo(() => {
    return zones.reduce((sum, z) => sum + z.waterSavingsGalPerYear, 0);
  }, [zones]);

  // Simulation timer effect
  React.useEffect(() => {
    let timer: any;
    if (isSimulatingRun) {
      timer = setInterval(() => {
        setSimulatedElapsedSec((prev) => (prev >= activeZone.runTimeMinutesPerCycle * 60 ? 0 : prev + 5));
      }, 100);
    }
    return () => clearInterval(timer);
  }, [isSimulatingRun, activeZone]);

  const handleDownloadSchedule = () => {
    const exportData = {
      propertyAddress: property.location,
      zoneRegion: property.zone,
      generatedDate: new Date().toISOString(),
      controllerProfile: smartControllerModel,
      activeSeason: selectedSeason.toUpperCase(),
      totalEstimatedAnnualWaterSavingsGallons: totalAnnualSavingsGallons,
      zones: zones.map((z) => ({
        zoneIndex: z.zoneNumber,
        name: z.name,
        type: z.type,
        nozzle: z.nozzleType,
        flowRateGpm: z.flowRateGpm,
        runTimeMinutes: z.runTimeMinutesPerCycle,
        weeklyFrequency: z.cyclesPerWeek[selectedSeason],
        weeklyGallons: Math.round(z.runTimeMinutesPerCycle * z.cyclesPerWeek[selectedSeason] * z.flowRateGpm),
        cycleAndSoak: z.cycleAndSoak,
        targetedFlora: z.plantsTargeted,
        weatherSkipRules: z.weatherSkipRules,
      })),
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `Smart_Irrigation_Schedule_${property.title.replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Top Banner */}
      <div className="bg-[#0a0a0a] border border-[#222] p-5 rounded-sm shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-sm bg-[#111] border border-[#222] flex items-center justify-center text-[#00FF88] shadow-[0_0_10px_rgba(0,255,136,0.3)]">
                <Droplets className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black font-mono text-white uppercase tracking-tight">
                AI SMART IRRIGATION & HYDRO-ZONE PLANNER
              </h2>
              <span className="px-2 py-0.5 bg-[#111] text-[#00FF88] border border-[#00FF88]/40 text-[9px] font-mono font-bold uppercase rounded-sm">
                EVAPOTRANSPIRATION (ET) CALIBRATED
              </span>
            </div>
            <p className="text-xs text-gray-400 font-mono max-w-2xl">
              Automated zone scheduling based on detected tree root depths, understory drought tolerances, and USDA {property.zone} soil moisture retention.
            </p>
          </div>

          {/* Quick Stats */}
          <div className="flex items-center gap-3 shrink-0 font-mono">
            <div className="bg-[#111] border border-[#222] px-3.5 py-2 rounded-sm text-right">
              <span className="text-[9px] text-gray-500 uppercase block font-bold">Annual Water Conserved</span>
              <div className="text-sm sm:text-base font-bold text-[#00FF88]">
                {totalAnnualSavingsGallons.toLocaleString()} <span className="text-[10px] text-gray-400">GAL/YR</span>
              </div>
            </div>

            <button
              onClick={handleDownloadSchedule}
              className="px-3.5 py-2.5 bg-[#00FF88] hover:brightness-110 text-black text-xs font-mono font-black uppercase tracking-wider rounded-sm transition-all flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,255,136,0.25)]"
            >
              <Download className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">Export Controller Schedule</span>
              <span className="sm:hidden">Export</span>
            </button>
          </div>
        </div>

        {/* Season & ET Selector Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#222] font-mono text-xs">
          <div className="flex items-center gap-2">
            <span className="text-gray-400 uppercase text-[10px] font-bold flex items-center gap-1">
              <Sun className="w-3 h-3 text-[#00FF88]" />
              <span>Target Season:</span>
            </span>
            <div className="flex items-center gap-1 bg-[#111] p-1 rounded-sm border border-[#222]">
              {(['summer', 'spring', 'fall', 'winter'] as const).map((season) => (
                <button
                  key={season}
                  onClick={() => setSelectedSeason(season)}
                  className={`px-3 py-1 rounded-sm text-xs font-bold uppercase transition-all ${
                    selectedSeason === season
                      ? 'bg-[#00FF88] text-black shadow-[0_0_8px_rgba(0,255,136,0.3)]'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {season}
                </button>
              ))}
            </div>
          </div>

          {/* Smart Weather Skips & Controller Status */}
          <div className="flex items-center gap-3 text-[11px] text-gray-300">
            <div className="flex items-center gap-1.5 bg-[#050505] px-2.5 py-1 rounded-sm border border-[#222]">
              <span className="w-2 h-2 rounded-full bg-[#00FF88] animate-pulse" />
              <span>Smart ET Rate: <strong className="text-white">{selectedSeason === 'summer' ? '0.31 in/day' : selectedSeason === 'spring' ? '0.18 in/day' : selectedSeason === 'fall' ? '0.14 in/day' : '0.04 in/day'}</strong></span>
            </div>

            <button
              onClick={() => setSoilMoistureSensorEnabled(!soilMoistureSensorEnabled)}
              className={`px-2.5 py-1 rounded-sm border flex items-center gap-1.5 transition-colors ${
                soilMoistureSensorEnabled
                  ? 'bg-[#00FF88]/10 border-[#00FF88]/40 text-[#00FF88]'
                  : 'bg-[#111] border-[#222] text-gray-500'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Moisture Probe: {soilMoistureSensorEnabled ? 'ACTIVE' : 'BYPASS'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Grid: Left Zones Overview & Schedule, Right Active Zone Telemetry & Flow Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column (5 Cols): Zones List & Weekly Program Overview */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#0a0a0a] border border-[#222] p-4 rounded-sm space-y-3 font-mono">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase text-gray-200 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#00FF88]" />
                <span>Detected Property Hydro-Zones ({zones.length})</span>
              </h3>
              <span className="text-[10px] text-gray-500">Auto-Generated</span>
            </div>

            <div className="space-y-2">
              {zones.map((zone) => {
                const isSelected = activeZoneId === zone.id;
                const weeklyGals = Math.round(
                  zone.runTimeMinutesPerCycle * zone.cyclesPerWeek[selectedSeason] * zone.flowRateGpm
                );
                return (
                  <button
                    key={zone.id}
                    onClick={() => {
                      setActiveZoneId(zone.id);
                      setIsSimulatingRun(false);
                      setSimulatedElapsedSec(0);
                    }}
                    className={`w-full p-3 rounded-sm border text-left transition-all flex flex-col gap-2 ${
                      isSelected
                        ? 'bg-[#111] border-[#00FF88] shadow-[0_0_12px_rgba(0,255,136,0.15)]'
                        : 'bg-[#050505] border-[#222] hover:border-[#333]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#111] border border-[#00FF88]/50 text-[#00FF88] text-[10px] font-bold flex items-center justify-center">
                          {zone.zoneNumber}
                        </span>
                        <span className="text-xs font-bold text-white uppercase">{zone.name}</span>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 bg-[#111] border border-[#222] text-[#00FF88] rounded-sm font-bold">
                        {zone.type}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-gray-400 pl-7">
                      <span>
                        {zone.cyclesPerWeek[selectedSeason]}x/wk • {zone.runTimeMinutesPerCycle}m/run
                      </span>
                      <span className="text-white font-bold">{weeklyGals.toLocaleString()} Gal/Wk</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Weekly Water Budget Card */}
          <div className="bg-[#0a0a0a] border border-[#222] p-4 rounded-sm space-y-3 font-mono text-xs">
            <h4 className="text-xs font-bold uppercase text-gray-300 flex items-center justify-between">
              <span>Weekly Water Consumption Telemetry</span>
              <span className="text-[#00FF88] font-bold">{selectedSeason.toUpperCase()}</span>
            </h4>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
                <span className="text-gray-500 uppercase text-[9px] block">Weekly Runtime</span>
                <span className="text-white font-bold text-sm mt-0.5 block">{totalWeeklyMinutes} Minutes</span>
              </div>
              <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
                <span className="text-gray-500 uppercase text-[9px] block">Weekly Dispensed</span>
                <span className="text-[#00FF88] font-bold text-sm mt-0.5 block">{totalWeeklyGallons.toLocaleString()} Gallons</span>
              </div>
            </div>

            <div className="p-2.5 bg-[#00FF88]/5 border border-[#00FF88]/20 rounded-sm text-[11px] text-gray-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#00FF88] shrink-0" />
              <span>Smart ET scheduling reduces Central Valley water bills by ~41% compared to standard timers.</span>
            </div>
          </div>
        </div>

        {/* Right Column (7 Cols): Active Zone Deep Diagnostics & Run Simulator */}
        <div className="lg:col-span-7 bg-[#0a0a0a] border border-[#222] p-4 sm:p-5 rounded-sm space-y-5 font-mono">
          {/* Active Zone Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#1a1a1a]">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-[#111] text-[#00FF88] border border-[#00FF88]/40 text-[10px] font-bold uppercase rounded-sm">
                  ZONE {activeZone.zoneNumber} DIAGNOSTIC
                </span>
                <span className="text-xs text-gray-400 font-bold">{activeZone.type}</span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white mt-1 uppercase">
                {activeZone.name}
              </h2>
            </div>

            {/* Run Simulation Controller */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSimulatingRun(!isSimulatingRun)}
                className={`px-3 py-1.5 rounded-sm text-xs font-bold uppercase transition-all flex items-center gap-1.5 ${
                  isSimulatingRun
                    ? 'bg-amber-400 text-black shadow-[0_0_10px_rgba(251,191,36,0.4)]'
                    : 'bg-[#00FF88] text-black hover:brightness-110 shadow-[0_0_10px_rgba(0,255,136,0.25)]'
                }`}
              >
                {isSimulatingRun ? <Pause className="w-3.5 h-3.5 fill-black" /> : <Play className="w-3.5 h-3.5 fill-black" />}
                <span>{isSimulatingRun ? 'Pause Valve' : 'Test Valve Simulation'}</span>
              </button>

              <button
                onClick={() => {
                  setIsSimulatingRun(false);
                  setSimulatedElapsedSec(0);
                }}
                className="p-1.5 bg-[#111] hover:bg-[#222] border border-[#333] text-gray-400 hover:text-white rounded-sm"
                title="Reset Simulation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Live Valve & Flow Telemetry Simulation HUD */}
          <div className="bg-[#050505] border border-[#222] p-4 rounded-sm space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-300 font-bold uppercase flex items-center gap-1.5">
                <Droplets className={`w-4 h-4 ${isSimulatingRun ? 'text-[#00FF88] animate-bounce' : 'text-gray-500'}`} />
                <span>Active Valve Solenoid State:</span>
                <span className={isSimulatingRun ? 'text-[#00FF88] font-bold' : 'text-gray-500'}>
                  {isSimulatingRun ? 'PRESSURIZED & DISPENSING' : 'IDLE / CLOSED'}
                </span>
              </span>
              <span className="text-[#00FF88] font-bold">
                {activeZone.flowRateGpm} GPM @ {activeZone.operatingPressurePsi} PSI
              </span>
            </div>

            {/* Progress Bar for Cycle */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-gray-400">
                <span>Cycle Runtime Progress</span>
                <span>
                  {Math.floor(simulatedElapsedSec / 60)}m {simulatedElapsedSec % 60}s / {activeZone.runTimeMinutesPerCycle}m
                </span>
              </div>
              <div className="w-full h-2 bg-[#111] rounded-full overflow-hidden border border-[#222]">
                <div
                  style={{
                    width: `${Math.min(100, (simulatedElapsedSec / (activeZone.runTimeMinutesPerCycle * 60)) * 100)}%`,
                  }}
                  className="h-full bg-[#00FF88] shadow-[0_0_8px_rgba(0,255,136,0.6)] transition-all duration-200"
                />
              </div>
            </div>
          </div>

          {/* Technical Specs Quad */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
              <span className="text-gray-500 uppercase text-[9px] block">Nozzle Specs</span>
              <span className="text-white font-bold text-[11px] mt-0.5 block truncate" title={activeZone.nozzleType}>
                {activeZone.nozzleType}
              </span>
            </div>
            <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
              <span className="text-gray-500 uppercase text-[9px] block">Soil Type</span>
              <span className="text-amber-400 font-bold mt-0.5 block">{activeZone.soilType}</span>
            </div>
            <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
              <span className="text-gray-500 uppercase text-[9px] block">Exposure</span>
              <span className="text-cyan-400 font-bold text-[11px] mt-0.5 block">{activeZone.solarExposure}</span>
            </div>
            <div className="bg-[#111] p-2.5 rounded-sm border border-[#222]">
              <span className="text-gray-500 uppercase text-[9px] block">Annual Water Saved</span>
              <span className="text-[#00FF88] font-bold mt-0.5 block">
                +{activeZone.waterSavingsGalPerYear.toLocaleString()} Gal
              </span>
            </div>
          </div>

          {/* Cycle & Soak Infiltration Algorithm */}
          <div className="bg-[#050505] border border-[#222] p-3.5 rounded-sm space-y-2 text-xs">
            <h4 className="text-gray-300 font-bold uppercase flex items-center gap-1.5 text-[11px]">
              <Clock className="w-3.5 h-3.5 text-[#00FF88]" />
              <span>Smart Cycle & Soak Infiltration Timing:</span>
            </h4>
            <p className="text-gray-400 text-[11px] leading-relaxed">
              To eliminate surface runoff on {activeZone.soilType}, this zone breaks its {activeZone.runTimeMinutesPerCycle}-minute schedule into{' '}
              <strong className="text-white">{activeZone.cycleAndSoak.repeats} pulses</strong> of{' '}
              <strong className="text-[#00FF88]">{activeZone.cycleAndSoak.runMinutes} minutes</strong> with{' '}
              <strong className="text-amber-400">{activeZone.cycleAndSoak.soakMinutes} minutes</strong> absorption rest between pulses.
            </p>
          </div>

          {/* Targeted Flora Protected */}
          <div className="space-y-1.5 text-xs">
            <span className="text-gray-400 font-bold uppercase text-[10px] block">
              Targeted Species Fed by This Hydro-Zone:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {activeZone.plantsTargeted.map((plant, i) => (
                <span
                  key={i}
                  className="px-2 py-1 bg-[#111] border border-[#222] text-gray-200 text-[11px] rounded-sm flex items-center gap-1"
                >
                  <Sprout className="w-3 h-3 text-[#00FF88]" />
                  <span>{plant}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Weather Skip Rules */}
          <div className="space-y-1.5 text-xs">
            <span className="text-gray-400 font-bold uppercase text-[10px] block">
              Automated Smart Weather Skip Logic:
            </span>
            <div className="space-y-1">
              {activeZone.weatherSkipRules.map((rule, i) => (
                <div
                  key={i}
                  className="p-2 bg-[#111] border border-[#1a1a1a] rounded-sm text-[11px] text-gray-300 flex items-center gap-2"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00FF88] shrink-0" />
                  <span>{rule}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
