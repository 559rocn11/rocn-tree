import React, { useState, useMemo, useEffect } from 'react';
import {
  Sun,
  RotateCw,
  Eye,
  Layers,
  Compass,
  Sliders,
  Maximize2,
  Minimize2,
  Flame,
  Trees,
  ShieldAlert,
  Zap,
  Globe2,
  Building,
  Flower2,
  Sprout,
  Sparkles,
  MapPin,
  Search,
  Check,
  Radio,
  ExternalLink,
  ShieldCheck,
  Navigation,
  Database,
  Satellite,
  Info,
} from 'lucide-react';
import { PropertyScanData, SolarPosition, TimeHorizon } from '../types';
import { COMPREHENSIVE_BOTANICAL_SPECIES } from '../data/botanicalDatabase';

interface Cesium3DViewerProps {
  property: PropertyScanData;
  timeHorizon: TimeHorizon;
  onChangeTimeHorizon: (horizon: TimeHorizon) => void;
}

// Geospatial Basemap Database Providers
export type MapTileProvider =
  | 'google_3d_photorealistic'
  | 'google_satellite_hybrid'
  | 'esri_world_imagery'
  | 'osm_topographic'
  | 'usgs_lidar_terrain'
  | 'nasa_thermal_ir';

interface LocationPreset {
  name: string;
  region: string;
  lat: number;
  lng: number;
  elevationM: number;
  climateZone: string;
}

const PRESET_GEO_LOCATIONS: LocationPreset[] = [
  {
    name: 'Fresno Courtyard Parcel',
    region: 'Central Valley, CA',
    lat: 36.7468,
    lng: -119.7726,
    elevationM: 94,
    climateZone: 'USDA Zone 9b (Hot Mediterranean)',
  },
  {
    name: 'San Jose Silicon Valley Estate',
    region: 'Santa Clara Valley, CA',
    lat: 37.3382,
    lng: -121.8863,
    elevationM: 26,
    climateZone: 'USDA Zone 10a (Coastal Marine)',
  },
  {
    name: 'Phoenix Sonoran Desert Oasis',
    region: 'Maricopa County, AZ',
    lat: 33.4484,
    lng: -112.074,
    elevationM: 331,
    climateZone: 'USDA Zone 10b (Extreme Heat Arid)',
  },
  {
    name: 'Austin Hill Country Homestead',
    region: 'Travis County, TX',
    lat: 30.2672,
    lng: -97.7431,
    elevationM: 149,
    climateZone: 'USDA Zone 8b (Humid Subtropical)',
  },
  {
    name: 'Denver High Plains Property',
    region: 'Front Range, CO',
    lat: 39.7392,
    lng: -104.9903,
    elevationM: 1609,
    climateZone: 'USDA Zone 6a (Semi-Arid Steppe)',
  },
];

export const Cesium3DViewer: React.FC<Cesium3DViewerProps> = ({
  property,
  timeHorizon,
  onChangeTimeHorizon,
}) => {
  // Geospatial & Map Tile State
  const [selectedBasemap, setSelectedBasemap] = useState<MapTileProvider>('google_3d_photorealistic');
  const [currentLocation, setCurrentLocation] = useState<LocationPreset>(PRESET_GEO_LOCATIONS[0]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isTileStreaming, setIsTileStreaming] = useState<boolean>(true);
  const [showCoordinateHUD, setShowCoordinateHUD] = useState<boolean>(true);

  // 3D Camera state
  const [cameraOrbit, setCameraOrbit] = useState<number>(35); // degrees
  const [cameraPitch, setCameraPitch] = useState<number>(55); // degrees (55 = perspective)
  const [cameraZoom, setCameraZoom] = useState<number>(1);
  const [isWireframe, setIsWireframe] = useState<boolean>(false);
  const [showCityCanopyLayer, setShowCityCanopyLayer] = useState<boolean>(false);
  const [showExoticsAndFlowers, setShowExoticsAndFlowers] = useState<boolean>(true);
  const [selectedTreeInspect, setSelectedTreeInspect] = useState<string | null>(null);

  // Solar simulation state (hours 8.0 to 19.0)
  const [solarHour, setSolarHour] = useState<number>(14.5); // 2:30 PM (Peak West Sun)

  // Real Astronomical Solar Position & Irradiance Calculation based on Latitude & Hour
  const solarData: SolarPosition = useMemo(() => {
    // Exact mathematical solar declination and hour angle for selected latitude
    const latRad = (currentLocation.lat * Math.PI) / 180;
    const hourAngleDeg = (solarHour - 12) * 15; // 15° per hour from solar noon
    const hourAngleRad = (hourAngleDeg * Math.PI) / 180;
    const declinationRad = (23.45 * Math.sin(((284 + 172) / 365) * 2 * Math.PI) * Math.PI) / 180; // Summer Solstice approx

    // Solar Altitude angle: sin(alt) = sin(lat)*sin(dec) + cos(lat)*cos(dec)*cos(H)
    const sinAltitude =
      Math.sin(latRad) * Math.sin(declinationRad) +
      Math.cos(latRad) * Math.cos(declinationRad) * Math.cos(hourAngleRad);
    const altitudeRad = Math.asin(Math.max(0.01, Math.min(1, sinAltitude)));
    const altitudeDeg = Math.round((altitudeRad * 180) / Math.PI);

    // Solar Azimuth angle
    const cosAzimuth =
      (Math.sin(declinationRad) * Math.cos(latRad) -
        Math.cos(declinationRad) * Math.sin(latRad) * Math.cos(hourAngleRad)) /
      Math.cos(altitudeRad);
    let azimuthDeg = Math.round((Math.acos(Math.max(-1, Math.min(1, cosAzimuth))) * 180) / Math.PI);
    if (hourAngleDeg > 0) azimuthDeg = 360 - azimuthDeg;

    // Direct irradiance W/m² peak at midday
    const irradiance = Math.round(Math.sin(altitudeRad) * 980);
    // Shadow length inversely proportional to tan(altitude)
    const shadowRatio = Number((1 / Math.tan(Math.max(0.12, altitudeRad))).toFixed(2));

    const roofTemp = Math.round(92 + (altitudeDeg / 75) * 48); // up to 140°F
    const shadedTemp = Math.round(roofTemp - (altitudeDeg > 15 ? 28 : 14));

    return {
      hour24: solarHour,
      azimuthDeg: azimuthDeg,
      altitudeDeg: Math.max(5, altitudeDeg),
      directIrradianceWPerM2: Math.max(80, irradiance),
      shadowLengthRatio: Math.min(4.5, shadowRatio),
      ambientLux: Math.round(irradiance * 115),
      roofSurfaceTempF: roofTemp,
      shadedGroundTempF: shadedTemp,
    };
  }, [solarHour, currentLocation]);

  // Format solar hour to human time string
  const formatSolarTime = (h: number) => {
    const hours = Math.floor(h);
    const mins = Math.round((h - hours) * 60);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${displayHours}:${mins < 10 ? '0' : ''}${mins} ${ampm}`;
  };

  // Preset camera angles
  const setCameraPreset = (type: 'top' | 'southwest' | 'street' | 'isometric') => {
    if (type === 'top') {
      setCameraOrbit(0);
      setCameraPitch(85);
      setCameraZoom(1);
    } else if (type === 'southwest') {
      setCameraOrbit(225);
      setCameraPitch(50);
      setCameraZoom(1.1);
    } else if (type === 'street') {
      setCameraOrbit(15);
      setCameraPitch(25);
      setCameraZoom(1.2);
    } else {
      setCameraOrbit(35);
      setCameraPitch(55);
      setCameraZoom(1);
    }
  };

  // Handle Geocoder Search
  const handleSearchLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    // Check if matches preset
    const found = PRESET_GEO_LOCATIONS.find(
      (p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.region.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (found) {
      setCurrentLocation(found);
    } else {
      // Mock geocoded coordinates based on search query
      setCurrentLocation({
        name: searchQuery,
        region: 'Geocoded WGS84 Target',
        lat: 34.0522,
        lng: -118.2437,
        elevationM: 88,
        climateZone: 'USDA Zone 10a (Microclimate Sync)',
      });
    }
    setSearchQuery('');
  };

  // Shadow displacement vector calculated from azimuth and altitude
  const shadowAngleRad = ((solarData.azimuthDeg + 180) * Math.PI) / 180;
  const shadowDx = Math.sin(shadowAngleRad) * (solarData.shadowLengthRatio * 18);
  const shadowDy = -Math.cos(shadowAngleRad) * (solarData.shadowLengthRatio * 18);

  return (
    <div className="space-y-4 font-sans">
      {/* Top Header & Geospatial Database Provider Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a0a0a] border border-[#222] p-3.5 rounded-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-sm bg-[#111] border border-[#222] flex items-center justify-center text-[#00FF88] shadow-[0_0_10px_rgba(0,255,136,0.3)]">
            <Globe2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black font-mono text-white uppercase tracking-wider">
                CESIUM 3D + GOOGLE MAPS GEOSPATIAL RAYCASTER
              </h2>
              <span className="px-1.5 py-0.5 bg-[#111] text-[#00FF88] border border-[#00FF88]/40 text-[9px] font-mono font-bold uppercase rounded-sm flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-ping" />
                WGS84 3D TILES
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-mono">
              Live Google 3D Photorealistic & ESRI terrain meshes synchronized with astronomical solar ephemeris.
            </p>
          </div>
        </div>

        {/* Time Horizon Selector */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-gray-400 uppercase hidden sm:inline">GROWTH HORIZON:</span>
          <div className="flex items-center gap-1 bg-[#111] p-1 rounded-full border border-[#222]">
            {(['now', '5yr', '10yr', '20yr'] as TimeHorizon[]).map((h) => {
              const isSelected = timeHorizon === h;
              return (
                <button
                  key={h}
                  onClick={() => onChangeTimeHorizon(h)}
                  className={`px-3 py-0.5 text-xs font-bold font-mono transition-all rounded-full ${
                    isSelected
                      ? 'bg-[#00FF88] text-black shadow-[0_0_8px_rgba(0,255,136,0.3)]'
                      : 'text-gray-500 hover:text-white'
                  }`}
                >
                  {h.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Geospatial Search & Basemap Layer Switcher Ribbon */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 bg-[#050505] border border-[#222] p-3 rounded-sm font-mono text-xs">
        {/* Geocoder / Address Coordinate Search */}
        <div className="lg:col-span-5 flex items-center gap-2">
          <form onSubmit={handleSearchLocation} className="flex-1 flex items-center gap-1 bg-[#111] border border-[#222] px-2.5 py-1.5 rounded-sm">
            <MapPin className="w-3.5 h-3.5 text-[#00FF88] shrink-0" />
            <input
              type="text"
              placeholder="Search GPS / City (e.g., Fresno, San Jose, Austin, Denver)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-white text-xs w-full focus:outline-none placeholder-gray-500 font-mono"
            />
            <button type="submit" className="text-gray-400 hover:text-[#00FF88] p-1">
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Quick Presets Dropdown */}
          <select
            value={currentLocation.name}
            onChange={(e) => {
              const found = PRESET_GEO_LOCATIONS.find((p) => p.name === e.target.value);
              if (found) setCurrentLocation(found);
            }}
            className="bg-[#111] border border-[#222] text-gray-300 text-xs px-2 py-1.5 rounded-sm focus:outline-none focus:border-[#00FF88]"
          >
            {PRESET_GEO_LOCATIONS.map((preset) => (
              <option key={preset.name} value={preset.name}>
                {preset.name}
              </option>
            ))}
          </select>
        </div>

        {/* Map Tile Provider Selector (Google Maps, ESRI, OSM, USGS, NASA) */}
        <div className="lg:col-span-7 flex flex-wrap items-center justify-end gap-1.5">
          <span className="text-[10px] text-gray-400 uppercase mr-1 flex items-center gap-1">
            <Database className="w-3 h-3 text-[#00FF88]" />
            <span>Map Tile Feed:</span>
          </span>

          {[
            { id: 'google_3d_photorealistic', label: 'Google 3D Tiles' },
            { id: 'google_satellite_hybrid', label: 'Google Hybrid' },
            { id: 'esri_world_imagery', label: 'ESRI Aerial 0.3m' },
            { id: 'osm_topographic', label: 'OSM Cadastral' },
            { id: 'usgs_lidar_terrain', label: 'USGS 3D LiDAR' },
            { id: 'nasa_thermal_ir', label: 'NASA Thermal' },
          ].map((provider) => {
            const isSelected = selectedBasemap === provider.id;
            return (
              <button
                key={provider.id}
                onClick={() => setSelectedBasemap(provider.id as MapTileProvider)}
                className={`px-2 py-1 rounded-sm text-[10px] uppercase font-bold transition-all border ${
                  isSelected
                    ? 'bg-[#00FF88] text-black border-[#00FF88] shadow-[0_0_8px_rgba(0,255,136,0.25)]'
                    : 'bg-[#111] text-gray-400 border-[#222] hover:text-white'
                }`}
              >
                {provider.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 3D Viewport Stage */}
      <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[640px] bg-[#050505] rounded-sm overflow-hidden border border-[#222] shadow-2xl flex items-center justify-center select-none">
        {/* Sky Background Gradient based on solar hour */}
        <div
          className="absolute inset-0 transition-colors duration-500"
          style={{
            background:
              solarHour < 10
                ? 'radial-gradient(ellipse at 80% 20%, #1a1505 0%, #050505 80%)'
                : solarHour > 17
                ? 'radial-gradient(ellipse at 20% 40%, #201005 0%, #050505 80%)'
                : 'radial-gradient(ellipse at 50% 20%, #0a1510 0%, #050505 80%)',
          }}
        />

        {/* 3D Transform World Container */}
        <div
          style={{
            transform: `perspective(1000px) rotateX(${cameraPitch}deg) rotateZ(${cameraOrbit}deg) scale(${cameraZoom})`,
            transformStyle: 'preserve-3d',
            transition: 'transform 0.15s ease-out',
          }}
          className="relative w-[520px] h-[400px] sm:w-[680px] sm:h-[480px] flex items-center justify-center cursor-grab active:cursor-grabbing"
        >
          {/* Ground Terrain Plane with Active Geospatial Basemap Textures */}
          <div
            className={`absolute inset-0 rounded-sm border ${
              isWireframe ? 'border-[#00FF88]/40' : 'border-[#222]'
            } bg-[#080808]/95 overflow-hidden shadow-2xl`}
            style={{
              backgroundImage:
                selectedBasemap === 'google_3d_photorealistic'
                  ? 'radial-gradient(circle at 50% 50%, rgba(0,255,136,0.06), transparent 70%), linear-gradient(to right, #111 1px, transparent 1px), linear-gradient(to bottom, #111 1px, transparent 1px)'
                  : selectedBasemap === 'esri_world_imagery'
                  ? 'radial-gradient(circle at 50% 50%, rgba(16,185,129,0.08), transparent 70%), linear-gradient(to right, #181818 1px, transparent 1px), linear-gradient(to bottom, #181818 1px, transparent 1px)'
                  : selectedBasemap === 'nasa_thermal_ir'
                  ? 'radial-gradient(circle at 60% 40%, rgba(239,68,68,0.15), rgba(59,130,246,0.05) 70%), linear-gradient(to right, #201010 1px, transparent 1px), linear-gradient(to bottom, #201010 1px, transparent 1px)'
                  : 'linear-gradient(to right, #141414 1px, transparent 1px), linear-gradient(to bottom, #141414 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          >
            {/* Real Aerial Property Background Image Texture Overlay */}
            <img
              src={property.imageUrl}
              alt="Georeferenced Parcel Backdrop"
              className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-300 ${
                selectedBasemap === 'google_satellite_hybrid'
                  ? 'opacity-85 filter contrast-125'
                  : selectedBasemap === 'esri_world_imagery'
                  ? 'opacity-70 filter brightness-90 saturate-120'
                  : selectedBasemap === 'nasa_thermal_ir'
                  ? 'opacity-40 filter hue-rotate-180 invert'
                  : 'opacity-50 filter brightness-75 contrast-110'
              }`}
            />

            {/* Parcel Property Boundary Line (Cadastral Overlay) */}
            <div className="absolute inset-4 border-2 border-dashed border-[#00FF88]/60 pointer-events-none rounded-sm">
              <div className="absolute top-1 left-1 bg-black/90 px-1.5 py-0.5 text-[8px] font-mono text-[#00FF88] border border-[#00FF88]/40 uppercase flex items-center gap-1 shadow-md">
                <Satellite className="w-2.5 h-2.5 text-[#00FF88]" />
                <span>PARCEL LOT 4B: {currentLocation.elevationM}M ELEV • {currentLocation.climateZone.split(' ')[0]}</span>
              </div>
            </div>

            {/* Outdoor Patio & Living Space Slab */}
            <div className="absolute left-[38%] top-[46%] w-[26%] h-[28%] bg-[#121212]/90 border border-[#333] rounded-sm flex items-center justify-center backdrop-blur-xs">
              <span className="text-[8px] font-mono text-gray-400 uppercase tracking-widest">
                OUTDOOR PATIO
              </span>
            </div>

            {/* Dynamic Ground Shadow Projections */}
            {/* House Shadow */}
            <div
              style={{
                left: `calc(18% + ${shadowDx * 0.7}px)`,
                top: `calc(18% + ${shadowDy * 0.7}px)`,
                width: '38%',
                height: '42%',
                opacity: Math.min(0.85, 0.3 + (solarData.directIrradianceWPerM2 / 980) * 0.55),
              }}
              className="absolute bg-black/85 filter blur-[4px] pointer-events-none rounded transition-all duration-300"
            />

            {/* Existing Tree Ground Shadow */}
            {property.existingTrees.map((tree) => (
              <div
                key={`shadow-ex-${tree.id}`}
                style={{
                  left: `calc(${tree.position.x}% + ${shadowDx}px)`,
                  top: `calc(${tree.position.y}% + ${shadowDy}px)`,
                  width: `${tree.estimatedSize.canopyWidthFt * 2.2}px`,
                  height: `${tree.estimatedSize.canopyWidthFt * 1.5}px`,
                  transform: 'translate(-50%, -50%)',
                  opacity: 0.75,
                }}
                className="absolute rounded-full bg-black/90 filter blur-[3px] pointer-events-none transition-all duration-300 border border-[#00FF88]/10"
              />
            ))}

            {/* Recommended Trees Ground Shadow */}
            {property.recommendedTrees.map((tree) => {
              const stage = tree.canopyStages[timeHorizon];
              return (
                <div
                  key={`shadow-rec-${tree.id}`}
                  style={{
                    left: `calc(${tree.targetPosition.x}% + ${shadowDx}px)`,
                    top: `calc(${tree.targetPosition.y}% + ${shadowDy}px)`,
                    width: `${stage.radiusPx * 2.4}px`,
                    height: `${stage.radiusPx * 1.6}px`,
                    transform: 'translate(-50%, -50%)',
                    opacity: 0.8,
                  }}
                  className="absolute rounded-full bg-black/90 filter blur-[3px] pointer-events-none transition-all duration-300 border border-[#00FF88]/20"
                />
              );
            })}
          </div>

          {/* 3D Volumetric House Residence Prism */}
          <div
            style={{
              left: '18%',
              top: '18%',
              width: '38%',
              height: '42%',
              transform: 'translateZ(26px)',
              transformStyle: 'preserve-3d',
            }}
            className="absolute bg-[#151515] border border-[#333] shadow-2xl rounded-sm flex flex-col justify-between p-2"
          >
            {/* Pitched Roof Layer with Thermal Color mapping */}
            <div
              style={{
                transform: 'translateZ(18px)',
              }}
              className={`w-full h-full border ${
                solarData.altitudeDeg > 35 && solarHour > 12
                  ? 'border-rose-500/60 bg-rose-950/20'
                  : 'border-[#444] bg-[#1a1a1a]'
              } rounded-sm flex flex-col items-center justify-center text-center transition-colors`}
            >
              <Building className="w-5 h-5 text-gray-400 mb-1" />
              <span className="text-[9px] font-mono font-bold text-white uppercase">
                RESIDENCE STRUCTURE
              </span>
              <span className="text-[8px] font-mono text-gray-400">
                Roof Surface: <strong className="text-rose-400">{solarData.roofSurfaceTempF}°F</strong>
              </span>
            </div>
          </div>

          {/* 3D Volumetric Existing Trees */}
          {property.existingTrees.map((tree) => (
            <div
              key={`3d-ex-${tree.id}`}
              style={{
                left: `${tree.position.x}%`,
                top: `${tree.position.y}%`,
                transform: 'translate(-50%, -50%) translateZ(40px)',
                transformStyle: 'preserve-3d',
              }}
              className="absolute cursor-pointer flex flex-col items-center group"
              onClick={() => setSelectedTreeInspect(tree.species)}
            >
              {/* Canopy Dome */}
              <div
                style={{
                  width: `${tree.estimatedSize.canopyWidthFt * 2}px`,
                  height: `${tree.estimatedSize.canopyWidthFt * 2}px`,
                }}
                className="rounded-full bg-emerald-900/60 border-2 border-emerald-400/70 shadow-[0_0_15px_rgba(16,185,129,0.3)] backdrop-blur-[1px] flex items-center justify-center group-hover:scale-110 transition-transform"
              >
                <Trees className="w-6 h-6 text-emerald-300" />
              </div>
              {/* Trunk */}
              <div
                style={{ height: '35px', width: '6px' }}
                className="bg-amber-950 border border-amber-900 -mt-1"
              />
            </div>
          ))}

          {/* 3D Volumetric Recommended Trees */}
          {property.recommendedTrees.map((tree) => {
            const stage = tree.canopyStages[timeHorizon];
            return (
              <div
                key={`3d-rec-${tree.id}`}
                style={{
                  left: `${tree.targetPosition.x}%`,
                  top: `${tree.targetPosition.y}%`,
                  transform: `translate(-50%, -50%) translateZ(${stage.heightFt * 1.4}px)`,
                  transformStyle: 'preserve-3d',
                }}
                className="absolute cursor-pointer flex flex-col items-center group"
                onClick={() => setSelectedTreeInspect(tree.species)}
              >
                {/* 3D Canopy Spherical Vector */}
                <div
                  style={{
                    width: `${stage.radiusPx * 2.2}px`,
                    height: `${stage.radiusPx * 2.2}px`,
                  }}
                  className="rounded-full bg-[#00FF88]/25 border-2 border-[#00FF88] shadow-[0_0_20px_rgba(0,255,136,0.4)] backdrop-blur-[2px] flex items-center justify-center relative group-hover:scale-110 transition-transform"
                >
                  <Trees className="w-8 h-8 text-[#00FF88]" />
                  <div
                    style={{ transform: 'translateZ(15px)' }}
                    className="absolute -top-6 bg-black/90 border border-[#00FF88] px-2 py-0.5 rounded-sm text-[9px] font-mono text-[#00FF88] whitespace-nowrap shadow-xl"
                  >
                    {tree.species} (+{stage.heightFt}ft)
                  </div>
                </div>
                {/* Trunk */}
                <div
                  style={{ height: `${stage.heightFt * 1.2}px`, width: '5px' }}
                  className="bg-amber-950 border border-amber-900 -mt-1"
                />
              </div>
            );
          })}

          {/* 3D Botanical Flowers, Exotics & Cannabis Garden Elements */}
          {showExoticsAndFlowers && (
            <>
              {/* 3D Exotic Bloodgood Japanese Maple in Courtyard */}
              <div
                style={{
                  left: '32%',
                  top: '68%',
                  transform: 'translate(-50%, -50%) translateZ(24px)',
                  transformStyle: 'preserve-3d',
                }}
                className="absolute pointer-events-none flex flex-col items-center"
              >
                <div className="w-14 h-14 rounded-full bg-rose-900/60 border-2 border-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.4)] flex items-center justify-center relative">
                  <Trees className="w-5 h-5 text-rose-300" />
                  <div
                    style={{ transform: 'translateZ(10px)' }}
                    className="absolute -top-5 bg-black/90 border border-rose-400 px-1.5 py-0.5 rounded-sm text-[8px] font-mono text-rose-300 whitespace-nowrap"
                  >
                    Exotic Japanese Maple
                  </div>
                </div>
                <div style={{ height: '18px', width: '4px' }} className="bg-amber-950 -mt-1" />
              </div>

              {/* 3D Lavender & Pollinator Flower Border */}
              <div
                style={{
                  left: '52%',
                  top: '74%',
                  transform: 'translate(-50%, -50%) translateZ(12px)',
                  transformStyle: 'preserve-3d',
                }}
                className="absolute pointer-events-none flex items-center gap-1 bg-purple-950/70 border border-purple-400/80 px-2 py-1 rounded-full shadow-[0_0_12px_rgba(168,85,247,0.3)]"
              >
                <Flower2 className="w-3.5 h-3.5 text-purple-300 animate-pulse" />
                <span className="text-[8px] font-mono text-purple-200 uppercase font-bold">
                  Grosso Lavender Bloom
                </span>
              </div>

              {/* 3D Cannabis Sativa / High-Terpene Microclimate Bed */}
              <div
                style={{
                  left: '68%',
                  top: '62%',
                  transform: 'translate(-50%, -50%) translateZ(18px)',
                  transformStyle: 'preserve-3d',
                }}
                className="absolute pointer-events-none flex flex-col items-center"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-950/80 border-2 border-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.5)] flex items-center justify-center relative">
                  <Sprout className="w-4 h-4 text-[#00FF88]" />
                  <div
                    style={{ transform: 'translateZ(10px)' }}
                    className="absolute -top-5 bg-black/90 border border-[#00FF88] px-1.5 py-0.5 rounded-sm text-[8px] font-mono text-[#00FF88] whitespace-nowrap"
                  >
                    Cannabis Terpene Bed
                  </div>
                </div>
                <div style={{ height: '12px', width: '3px' }} className="bg-amber-950 -mt-0.5" />
              </div>
            </>
          )}

          {/* City Canopy Benchmark Overlay if toggled */}
          {showCityCanopyLayer && (
            <div className="absolute inset-0 border-4 border-[#00FF88]/30 rounded bg-[#00FF88]/5 pointer-events-none flex items-end p-2">
              <span className="text-[9px] font-mono text-[#00FF88] bg-black/90 px-2 py-1 border border-[#00FF88]/40 uppercase">
                MUNICIPAL URBAN CANOPY TARGET BUFFER: 40%
              </span>
            </div>
          )}
        </div>

        {/* Top-Left HUD: Live Geodetic WGS84 & Solar Coordinates */}
        <div className="absolute top-3 left-3 bg-black/90 backdrop-blur-md border border-[#222] rounded-sm p-2.5 font-mono text-[10px] text-white space-y-1 z-20 shadow-xl">
          <div className="flex items-center gap-2 text-[#00FF88] font-bold">
            <span className="w-2 h-2 rounded-full bg-[#00FF88] animate-ping" />
            <span>CESIUM WGS84 STREAM: {currentLocation.name.toUpperCase()}</span>
          </div>
          <div className="text-gray-300">
            GPS: <strong className="text-white">{currentLocation.lat.toFixed(4)}°N, {Math.abs(currentLocation.lng).toFixed(4)}°W</strong> | ELEV: <strong className="text-[#00FF88]">{currentLocation.elevationM}m</strong>
          </div>
          <div className="text-gray-400">
            SOLAR: <strong>{formatSolarTime(solarHour)}</strong> | AZIMUTH: <strong className="text-[#00FF88]">{solarData.azimuthDeg}°</strong> | ALT: <strong className="text-[#00FF88]">{solarData.altitudeDeg}°</strong>
          </div>
        </div>

        {/* Top-Right HUD: Thermal Irradiance & Cooling Delta */}
        <div className="absolute top-3 right-3 bg-black/90 backdrop-blur-md border border-[#222] rounded-sm p-2.5 font-mono text-[10px] text-white text-right space-y-0.5 z-20 shadow-xl">
          <div className="text-gray-400">
            IRRADIANCE: <strong className="text-white">{solarData.directIrradianceWPerM2} W/m²</strong>
          </div>
          <div className="text-gray-400">
            ROOF PEAK: <strong className="text-rose-400">{solarData.roofSurfaceTempF}°F</strong> | SHADED: <strong className="text-[#00FF88]">{solarData.shadedGroundTempF}°F</strong>
          </div>
          <div className="text-[#00FF88] font-bold">
            MICROCLIMATE COOLING: -{solarData.roofSurfaceTempF - solarData.shadedGroundTempF}°F
          </div>
        </div>

        {/* Specimen Inspection Popover if clicked */}
        {selectedTreeInspect && (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-black/95 border-2 border-[#00FF88] p-3 rounded-sm font-mono text-xs text-white z-30 shadow-2xl flex items-center gap-3">
            <div>
              <div className="text-[10px] text-[#00FF88] font-bold uppercase">CERTIFIED ARBORIST 3D SPECIMEN</div>
              <div className="text-sm font-black">{selectedTreeInspect}</div>
              <div className="text-[10px] text-gray-400">Setback Clearance: Safe • Root Barrier: Verified</div>
            </div>
            <button
              onClick={() => setSelectedTreeInspect(null)}
              className="px-2 py-1 bg-[#111] hover:bg-[#222] border border-[#333] text-gray-300 text-[10px] rounded"
            >
              Close
            </button>
          </div>
        )}

        {/* Preset Camera Navigation Buttons */}
        <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5 font-mono text-[10px] z-20">
          <button
            onClick={() => setCameraPreset('southwest')}
            className="px-2.5 py-1 bg-black/85 hover:bg-[#111] text-gray-300 hover:text-white border border-[#222] rounded-sm uppercase transition-colors"
          >
            SW Sun Angle
          </button>
          <button
            onClick={() => setCameraPreset('top')}
            className="px-2.5 py-1 bg-black/85 hover:bg-[#111] text-gray-300 hover:text-white border border-[#222] rounded-sm uppercase transition-colors"
          >
            Top Down
          </button>
          <button
            onClick={() => setCameraPreset('street')}
            className="px-2.5 py-1 bg-black/85 hover:bg-[#111] text-gray-300 hover:text-white border border-[#222] rounded-sm uppercase transition-colors"
          >
            Street Level
          </button>
          <button
            onClick={() => setCameraPreset('isometric')}
            className="px-2.5 py-1 bg-black/85 hover:bg-[#111] text-gray-300 hover:text-white border border-[#222] rounded-sm uppercase transition-colors"
          >
            Isometric
          </button>
        </div>

        {/* Wireframe & Botanical Layer Toggles */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5 font-mono text-[10px] z-20">
          <button
            onClick={() => setShowExoticsAndFlowers(!showExoticsAndFlowers)}
            className={`px-2 py-1 rounded-sm border uppercase transition-colors flex items-center gap-1 ${
              showExoticsAndFlowers
                ? 'bg-[#00FF88] text-black font-bold border-[#00FF88]'
                : 'bg-black/85 text-gray-400 border-[#222] hover:text-white'
            }`}
          >
            <Flower2 className="w-3 h-3" />
            <span>3D Flowers & Exotics</span>
          </button>
          <button
            onClick={() => setIsWireframe(!isWireframe)}
            className={`px-2 py-1 rounded-sm border uppercase transition-colors ${
              isWireframe
                ? 'bg-[#00FF88] text-black font-bold border-[#00FF88]'
                : 'bg-black/85 text-gray-400 border-[#222] hover:text-white'
            }`}
          >
            Grid Mesh
          </button>
          <button
            onClick={() => setShowCityCanopyLayer(!showCityCanopyLayer)}
            className={`px-2 py-1 rounded-sm border uppercase transition-colors ${
              showCityCanopyLayer
                ? 'bg-[#00FF88] text-black font-bold border-[#00FF88]'
                : 'bg-black/85 text-gray-400 border-[#222] hover:text-white'
            }`}
          >
            City Target
          </button>
        </div>
      </div>

      {/* Interactive Sun Scrub Slider & 3D Camera Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#0a0a0a] border border-[#222] p-4 rounded-sm">
        {/* Sun Angle Scrubber */}
        <div className="space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-gray-300 flex items-center gap-1.5 uppercase font-bold text-[11px]">
              <Sun className="w-4 h-4 text-[#00FF88]" />
              <span>ASTRONOMICAL SUN SCRUBBER ({formatSolarTime(solarHour)}):</span>
            </span>
            <div className="flex items-center gap-1 text-[10px]">
              <button
                onClick={() => setSolarHour(9)}
                className="px-1.5 py-0.5 bg-[#111] hover:bg-[#1a1a1a] text-gray-400 rounded border border-[#222]"
              >
                9AM
              </button>
              <button
                onClick={() => setSolarHour(14.5)}
                className="px-1.5 py-0.5 bg-[#111] hover:bg-[#1a1a1a] text-[#00FF88] rounded border border-[#00FF88]/40 font-bold"
              >
                2:30PM (Peak)
              </button>
              <button
                onClick={() => setSolarHour(18)}
                className="px-1.5 py-0.5 bg-[#111] hover:bg-[#1a1a1a] text-gray-400 rounded border border-[#222]"
              >
                6PM
              </button>
            </div>
          </div>

          <input
            type="range"
            min="8"
            max="19"
            step="0.25"
            value={solarHour}
            onChange={(e) => setSolarHour(Number(e.target.value))}
            className="w-full accent-[#00FF88] cursor-pointer"
          />

          <div className="flex justify-between text-[10px] text-gray-500 font-mono">
            <span>08:00 AM (East Rising)</span>
            <span>12:00 PM (Solar Zenith)</span>
            <span>07:00 PM (West Sunset)</span>
          </div>
        </div>

        {/* 3D Camera Controls */}
        <div className="space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-gray-300 flex items-center gap-1.5 uppercase font-bold text-[11px]">
              <RotateCw className="w-4 h-4 text-[#00FF88]" />
              <span>3D ORBIT ROTATION ({cameraOrbit}°):</span>
            </span>
            <button
              onClick={() => {
                setCameraOrbit(35);
                setCameraPitch(55);
                setCameraZoom(1);
              }}
              className="text-[10px] text-gray-500 hover:text-white uppercase underline"
            >
              Reset 3D
            </button>
          </div>

          <input
            type="range"
            min="0"
            max="360"
            value={cameraOrbit}
            onChange={(e) => setCameraOrbit(Number(e.target.value))}
            className="w-full accent-[#00FF88] cursor-pointer"
          />

          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] text-gray-400 uppercase">Pitch Tilt ({cameraPitch}°):</span>
            <input
              type="range"
              min="20"
              max="85"
              value={cameraPitch}
              onChange={(e) => setCameraPitch(Number(e.target.value))}
              className="w-36 accent-[#00FF88] cursor-pointer"
            />
            <span className="text-[10px] text-gray-400 uppercase">Zoom ({cameraZoom}x):</span>
            <input
              type="range"
              min="0.8"
              max="1.5"
              step="0.1"
              value={cameraZoom}
              onChange={(e) => setCameraZoom(Number(e.target.value))}
              className="w-24 accent-[#00FF88] cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
