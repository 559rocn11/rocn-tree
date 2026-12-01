import React, { useState } from 'react';
import {
  Globe2,
  Layers,
  Eye,
  Sliders,
  Flame,
  Droplets,
  Zap,
  Trees,
  CheckCircle2,
  AlertTriangle,
  Crosshair,
  Info,
  MapPin,
} from 'lucide-react';
import { GISLayerConfig, GISLayerId, GISPixelProbe, PropertyScanData } from '../types';

interface QGISLayerViewerProps {
  property: PropertyScanData;
}

const DEFAULT_LAYERS: GISLayerConfig[] = [
  {
    id: 'ndvi',
    name: 'NDVI Spectral Vegetation Index',
    category: 'Spectral',
    description: 'Near-infrared multispectral canopy vigor index (0.15 bare soil to 0.85 dense foliage).',
    colorScale: ['#7c2d12', '#ca8a04', '#16a34a', '#00FF88'],
    unit: 'NDVI (0–1)',
    active: true,
    opacity: 0.8,
  },
  {
    id: 'solar_heat',
    name: 'Solar Heat Irradiance Heatmap',
    category: 'Thermal',
    description: 'Surface solar radiation absorption modeling (650–1,250 kWh/m²/yr).',
    colorScale: ['#1e1b4b', '#4338ca', '#e11d48', '#f59e0b'],
    unit: 'kWh/m²',
    active: false,
    opacity: 0.75,
  },
  {
    id: 'root_buffer',
    name: 'Critical Root Zone (CRZ) Buffers',
    category: 'Biophysical',
    description: '1.5x tree canopy drip-line foundation setback rings & root compaction zones.',
    colorScale: ['#00FF88', '#eab308', '#ef4444'],
    unit: 'CRZ Radius (ft)',
    active: true,
    opacity: 0.85,
  },
  {
    id: 'utilities',
    name: 'Utility Easement & 811 Corridors',
    category: 'Infrastructure',
    description: 'Underground waterline and overhead electrical safe wire-zone clearance envelopes.',
    colorScale: ['#38bdf8', '#fbbf24', '#f87171'],
    unit: 'Setback (ft)',
    active: false,
    opacity: 0.8,
  },
  {
    id: 'hydrology',
    name: 'Hydrology & Infiltration Contours',
    category: 'Microclimate',
    description: 'Slope grade %, rainwater retention swales, and deep root infiltration zones.',
    colorScale: ['#0284c7', '#06b6d4', '#10b981'],
    unit: 'Infiltration (in/hr)',
    active: false,
    opacity: 0.7,
  },
  {
    id: 'heat_island',
    name: 'Urban Heat Island Mitigation',
    category: 'Microclimate',
    description: 'Neighborhood-scale ambient cooling vector and microclimate thermal relief.',
    colorScale: ['#00FF88', '#22c55e', '#3b82f6'],
    unit: 'Cooling Delta (°F)',
    active: false,
    opacity: 0.75,
  },
];

export const QGISLayerViewer: React.FC<QGISLayerViewerProps> = ({ property }) => {
  const [layers, setLayers] = useState<GISLayerConfig[]>(DEFAULT_LAYERS);
  const [probePos, setProbePos] = useState<{ x: number; y: number }>({ x: 55, y: 60 });
  const [isCrosshairActive, setIsCrosshairActive] = useState<boolean>(true);

  // Toggle layer visibility
  const toggleLayer = (id: GISLayerId) => {
    setLayers(
      layers.map((l) => (l.id === id ? { ...l, active: !l.active } : l))
    );
  };

  // Change layer opacity
  const setLayerOpacity = (id: GISLayerId, opacity: number) => {
    setLayers(
      layers.map((l) => (l.id === id ? { ...l, opacity } : l))
    );
  };

  // Compute live probe attributes dynamically based on probe coordinates
  const pixelProbeData: GISPixelProbe = {
    x: probePos.x,
    y: probePos.y,
    ndvi: Number((0.28 + (probePos.x / 100) * 0.52).toFixed(2)),
    surfaceTempF: Math.round(118 - (probePos.y / 100) * 22),
    solarIrradianceW: Math.round(920 - (probePos.x / 100) * 180),
    rootRisk: probePos.x < 35 ? 'Moderate' : probePos.x > 70 ? 'Low' : 'Zero',
    utilityClearanceFt: Math.round(18 + (probePos.y / 100) * 14),
    soilMoisturePercent: Math.round(18 + (probePos.x / 100) * 24),
    elevationFt: Number((312.4 + (probePos.y / 100) * 1.8).toFixed(1)),
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
    setProbePos({ x: Math.round(x), y: Math.round(y) });
  };

  return (
    <div className="space-y-4 font-sans">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a0a0a] border border-[#222] p-3.5 rounded-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-sm bg-[#111] border border-[#222] flex items-center justify-center text-[#00FF88] shadow-[0_0_10px_rgba(0,255,136,0.3)]">
            <Globe2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black font-mono text-white uppercase tracking-wider">
                QGIS SPATIAL INTELLIGENCE & MULTI-LAYER MAP
              </h2>
              <span className="px-1.5 py-0.5 bg-[#111] text-[#00FF88] border border-[#00FF88]/40 text-[9px] font-mono font-bold uppercase rounded-sm">
                VECTOR GIS v4
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-mono">
              Multi-spectral NDVI vegetation index, root buffer radiuses, thermal heatmaps, and 811 utility corridors.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCrosshairActive(!isCrosshairActive)}
            className={`px-3 py-1 text-xs font-mono font-bold rounded-sm border uppercase transition-all flex items-center gap-1.5 ${
              isCrosshairActive
                ? 'bg-[#00FF88] text-black border-[#00FF88] shadow-[0_0_10px_rgba(0,255,136,0.3)]'
                : 'bg-[#111] text-gray-400 border-[#222] hover:text-white'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>Crosshair Probe {isCrosshairActive ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: GIS Map Canvas + Layer Switchboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Map Viewport (2 cols on desktop) */}
        <div className="lg:col-span-2 space-y-3">
          <div
            onClick={handleMapClick}
            className="relative w-full aspect-[16/10] bg-[#050505] rounded-sm overflow-hidden border border-[#222] shadow-2xl cursor-crosshair select-none"
          >
            {/* Base Aerial Map Background */}
            <img
              src={property.imageUrl}
              alt={property.title}
              className="w-full h-full object-cover filter brightness-75 contrast-110"
            />

            {/* GIS Layer: NDVI Spectral Vegetation Overlay */}
            {layers.find((l) => l.id === 'ndvi')?.active && (
              <div
                style={{ opacity: layers.find((l) => l.id === 'ndvi')?.opacity }}
                className="absolute inset-0 pointer-events-none mix-blend-screen bg-gradient-to-tr from-emerald-950/40 via-green-600/30 to-[#00FF88]/40"
              >
                {/* Simulated high-NDVI vegetation clusters */}
                <div className="absolute left-[70%] top-[25%] w-36 h-36 rounded-full bg-[#00FF88]/40 blur-xl" />
                <div className="absolute left-[20%] top-[40%] w-24 h-24 rounded-full bg-yellow-500/30 blur-lg" />
              </div>
            )}

            {/* GIS Layer: Solar Thermal Heatmap */}
            {layers.find((l) => l.id === 'solar_heat')?.active && (
              <div
                style={{ opacity: layers.find((l) => l.id === 'solar_heat')?.opacity }}
                className="absolute inset-0 pointer-events-none mix-blend-color-dodge bg-gradient-to-bl from-rose-600/40 via-amber-500/30 to-transparent"
              >
                {/* Hot unshaded west wall hotspot */}
                <div className="absolute left-[25%] top-[20%] w-48 h-40 bg-rose-600/50 rounded-full blur-2xl" />
              </div>
            )}

            {/* GIS Layer: Critical Root Zone Buffers (CRZ) */}
            {layers.find((l) => l.id === 'root_buffer')?.active && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {/* Existing Heritage Oak Root Buffer */}
                <circle
                  cx="78%"
                  cy="34%"
                  r="18%"
                  fill="rgba(0, 255, 136, 0.12)"
                  stroke="#00FF88"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <text x="78%" y="34%" fill="#00FF88" fontSize="10" fontFamily="monospace" textAnchor="middle">
                  HERITAGE OAK CRZ (35FT)
                </text>

                {/* Recommended Valley Oak Target Buffer */}
                <circle
                  cx="32%"
                  cy="68%"
                  r="14%"
                  fill="rgba(0, 255, 136, 0.15)"
                  stroke="#00FF88"
                  strokeWidth="2"
                />
                <text x="32%" y="68%" fill="#00FF88" fontSize="9" fontFamily="monospace" textAnchor="middle">
                  PROPOSED SHADE CRZ
                </text>
              </svg>
            )}

            {/* GIS Layer: Utility Easement Corridors */}
            {layers.find((l) => l.id === 'utilities')?.active && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {/* Overhead line buffer */}
                <line x1="5%" y1="92%" x2="95%" y2="92%" stroke="#38bdf8" strokeWidth="3" strokeDasharray="6 4" />
                <text x="50%" y="89%" fill="#38bdf8" fontSize="10" fontFamily="monospace" textAnchor="middle">
                  OVERHEAD WIRE ZONE CLEARANCE CORRIDOR (18FT SETBACK)
                </text>

                {/* Waterline underground buffer */}
                <line x1="12%" y1="10%" x2="12%" y2="90%" stroke="#fbbf24" strokeWidth="2" strokeDasharray="3 3" />
                <text x="14%" y="45%" fill="#fbbf24" fontSize="9" fontFamily="monospace" transform="rotate(90, 14, 45)">
                  UNDERGROUND WATER MAIN (CALL 811)
                </text>
              </svg>
            )}

            {/* Crosshair Probe Indicator */}
            {isCrosshairActive && (
              <div
                style={{
                  left: `${probePos.x}%`,
                  top: `${probePos.y}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              >
                <div className="relative w-8 h-8 flex items-center justify-center">
                  <div className="w-8 h-0.5 bg-[#00FF88] absolute" />
                  <div className="h-8 w-0.5 bg-[#00FF88] absolute" />
                  <div className="w-4 h-4 rounded-full border border-[#00FF88] absolute animate-ping" />
                  <div className="absolute -top-7 left-3 bg-black/90 border border-[#00FF88] text-[#00FF88] px-2 py-0.5 rounded-sm text-[9px] font-mono whitespace-nowrap shadow-xl">
                    PROBE [{probePos.x}%, {probePos.y}%]
                  </div>
                </div>
              </div>
            )}

            {/* Bottom HUD Coordinates */}
            <div className="absolute bottom-2 left-2 bg-black/85 backdrop-blur-md border border-[#222] px-2.5 py-1 rounded-sm text-[9px] font-mono text-gray-400">
              EPSG:4326 | WGS84 COORDINATES: 36.8412°N, 119.7891°W | GSD: 0.15m/px
            </div>
          </div>

          {/* Interactive Probe Attribute Table */}
          <div className="bg-[#0a0a0a] border border-[#222] p-3.5 rounded-sm font-mono text-xs space-y-2">
            <div className="flex items-center justify-between border-b border-[#222] pb-2">
              <span className="text-gray-300 font-bold uppercase flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5 text-[#00FF88]" />
                <span>GIS ATTRIBUTE PROBE READOUT</span>
              </span>
              <span className="text-[10px] text-gray-500">
                CLICK MAP TO REPOSITION TARGET COORDINATE
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div className="bg-[#050505] p-2 rounded-sm border border-[#222]">
                <span className="text-gray-500 uppercase block text-[9px]">NDVI VIGOR INDEX</span>
                <span className="text-white font-bold text-xs">{pixelProbeData.ndvi}</span>
                <span className="text-[9px] text-[#00FF88] block">Healthy Foliage</span>
              </div>

              <div className="bg-[#050505] p-2 rounded-sm border border-[#222]">
                <span className="text-gray-500 uppercase block text-[9px]">SURFACE THERMAL</span>
                <span className="text-white font-bold text-xs">{pixelProbeData.surfaceTempF}°F</span>
                <span className="text-[9px] text-rose-400 block">High Solar Gain</span>
              </div>

              <div className="bg-[#050505] p-2 rounded-sm border border-[#222]">
                <span className="text-gray-500 uppercase block text-[9px]">SOLAR IRRADIANCE</span>
                <span className="text-white font-bold text-xs">{pixelProbeData.solarIrradianceW} W/m²</span>
                <span className="text-[9px] text-yellow-400 block">Peak Summer</span>
              </div>

              <div className="bg-[#050505] p-2 rounded-sm border border-[#222]">
                <span className="text-gray-500 uppercase block text-[9px]">ROOT SETBACK RISK</span>
                <span className="text-white font-bold text-xs">{pixelProbeData.rootRisk}</span>
                <span className="text-[9px] text-[#00FF88] block">Safe Clearance</span>
              </div>
            </div>
          </div>
        </div>

        {/* GIS Layer Switchboard (1 col) */}
        <div className="bg-[#0a0a0a] border border-[#222] p-4 rounded-sm space-y-4 font-mono">
          <div className="flex items-center justify-between border-b border-[#222] pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#00FF88]" />
              <h3 className="text-xs font-black text-white uppercase tracking-wider">
                GIS LAYER SWITCHBOARD
              </h3>
            </div>
            <span className="text-[10px] text-gray-500">
              {layers.filter((l) => l.active).length}/{layers.length} ON
            </span>
          </div>

          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
            {layers.map((layer) => (
              <div
                key={layer.id}
                className={`p-3 rounded-sm border transition-all space-y-2 ${
                  layer.active
                    ? 'bg-[#050505] border-[#00FF88]/40 shadow-sm'
                    : 'bg-[#050505] border-[#222] opacity-70 hover:opacity-100'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    onClick={() => toggleLayer(layer.id)}
                    className="flex items-start gap-2 text-left"
                  >
                    <div
                      className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        layer.active
                          ? 'bg-[#00FF88] border-[#00FF88] text-black'
                          : 'border-gray-600 bg-[#111]'
                      }`}
                    >
                      {layer.active && <CheckCircle2 className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white uppercase">{layer.name}</div>
                      <span className="text-[9px] text-gray-400 font-bold block">{layer.category} Layer</span>
                    </div>
                  </button>
                </div>

                <p className="text-[10px] text-gray-400 leading-snug font-sans">{layer.description}</p>

                {/* Opacity Control Slider if Active */}
                {layer.active && (
                  <div className="space-y-1 pt-1 border-t border-[#1a1a1a]">
                    <div className="flex items-center justify-between text-[9px] text-gray-500">
                      <span>LAYER OPACITY</span>
                      <span>{Math.round(layer.opacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.2"
                      max="1.0"
                      step="0.05"
                      value={layer.opacity}
                      onChange={(e) => setLayerOpacity(layer.id, Number(e.target.value))}
                      className="w-full accent-[#00FF88] cursor-pointer"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#222] text-[10px] text-gray-500 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#00FF88] shrink-0" />
            <span>Layers integrate multi-spectral NDVI, thermal GIS, and local utility GIS shapefiles.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
