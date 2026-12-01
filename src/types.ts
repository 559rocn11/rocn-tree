export type TreeCondition = 'Healthy' | 'Watch' | 'Potential concern' | 'Severe concern' | 'Unknown';
export type ArboristAction = 'KEEP' | 'IMPROVE' | 'MONITOR' | 'REPLACE';

export interface TreeSize {
  heightFt: number;
  canopyWidthFt: number;
  trunkDiameterInches: number;
}

export interface TreeBenefits {
  shadeScore: number; // 0 - 100
  habitatScore: number; // 0 - 100
  carbonKgPerYear: number;
  aestheticRating: number; // 0 - 10
  coolingFahrenheitReduction: number; // e.g. 8°F
}

export interface TreeConsiderations {
  waterNeeds: 'Very Low' | 'Low' | 'Moderate' | 'High';
  maintenanceLevel: 'Low' | 'Moderate' | 'High';
  rootInvasiveness: 'Low' | 'Moderate' | 'High';
  matureSizeFt: string;
  proximityToStructureFt: number;
  utilityConflictRisk: 'None Detected' | 'Low' | 'Moderate' | 'High';
}

export interface DetectedTree {
  id: string;
  label: string; // e.g. "TREE 01"
  likelySpecies: string; // e.g. "Valley Oak"
  scientificName: string; // e.g. "Quercus lobata"
  confidence: number; // 0 - 100%
  condition: TreeCondition;
  position: { x: number; y: number }; // percentage 0-100 on image
  estimatedSize: TreeSize;
  estimatedAge: string;
  benefits: TreeBenefits;
  considerations: TreeConsiderations;
  arboristAction: ArboristAction;
  actionReason: string;
  healthNotes?: string[];
}

export interface TreeScores {
  shade: number;
  waterEfficiency: number;
  longevity: number;
  habitat: number;
  maintenance: number;
  siteCompatibility: number;
  overall: number;
}

export interface TreeAlternative {
  name: string;
  scientificName: string;
  reasonLower: string;
  overallScore: number;
}

export interface RecommendedTree {
  id: string;
  species: string;
  scientificName: string;
  category: 'Primary Shade' | 'Secondary Canopy' | 'Pollinator / Understory' | 'Perimeter Privacy' | 'Edible Orchard' | 'Ornamental Feature';
  bestFor: string;
  targetPosition: { x: number; y: number; label: string };
  matureSize: { heightFt: number; canopyWidthFt: number };
  growthRate: 'Fast (3-4 ft/yr)' | 'Moderate (1.5-2 ft/yr)' | 'Slow (1 ft/yr)';
  reasonWhy: string;
  shadeDirection: string;
  structureSeparationFt: number;
  environmentalBenefit: string;
  scores: TreeScores;
  costEstimate: {
    treeMin: number;
    treeMax: number;
    installMin: number;
    installMax: number;
  };
  alternatives: TreeAlternative[];
  canopyStages: {
    now: { radiusPx: number; heightFt: number; opacity: number };
    yr5: { radiusPx: number; heightFt: number; opacity: number };
    yr10: { radiusPx: number; heightFt: number; opacity: number };
    yr20: { radiusPx: number; heightFt: number; opacity: number };
  };
  colorTheme: string;
}

export interface GardenElement {
  id: string;
  name: string;
  category: 'vegetables' | 'herbs' | 'fruit' | 'pollinators' | 'native' | 'shade' | 'drought' | 'privacy' | 'sensory';
  position: { x: number; y: number; width: number; height: number };
  whyLocation: string;
  plantingTiming: string;
  careRequirements: string;
  waterSavingsGalPerYr?: number;
  harvestOrBloom?: string;
  speciesExamples?: string[];
}

export type OptimizationGoalId =
  | 'MAX_SHADE'
  | 'MIN_WATER'
  | 'NATIVE_ECO'
  | 'BEAUTY'
  | 'VALUE'
  | 'ENVIRONMENT'
  | 'MAX_CANOPY'
  | 'WILDLIFE'
  | 'FOOD_GARDEN'
  | 'POLLINATOR'
  | 'OUTDOOR_LIVING'
  | 'HEAT_REDUCTION'
  | 'LOW_MAINTENANCE';

export interface OptimizationGoalOption {
  id: OptimizationGoalId;
  label: string;
  icon: string;
  description: string;
  priorityWeight: number;
}

export interface ScoreDimension {
  name: string;
  current: number;
  optimized: number;
  unit?: string;
  deltaExplanation: string;
}

export interface PropertyPotentialScore {
  currentOverall: number;
  optimizedOverall: number;
  breakdown: {
    shade: ScoreDimension;
    canopy: ScoreDimension;
    waterEfficiency: ScoreDimension;
    ecology: ScoreDimension;
    aesthetic: ScoreDimension;
    outdoorLiving: ScoreDimension;
    maintenance: ScoreDimension;
    climateResilience: ScoreDimension;
  };
  summary: string;
}

export interface ActionPlanPhase {
  phaseNumber: number;
  title: string;
  timeframe: string;
  description: string;
  items: {
    task: string;
    category: 'Preservation' | 'Planting' | 'Site Prep' | 'Irrigation' | 'Maintenance';
    estimatedCost: string;
    priority: 'Critical' | 'High' | 'Recommended' | 'Long-term';
    notes?: string;
  }[];
}

export interface CostBreakdownItem {
  category: string;
  low: number;
  high: number;
  userCustom?: number;
  notes: string;
}

export interface PropertyScanData {
  id: string;
  title: string;
  location: string;
  zipCode: string;
  zone: string;
  imageUrl: string;
  propertyType: 'Front Yard' | 'Backyard & Living' | 'Full Estate' | 'Street Frontage' | 'Urban Corner Lot';
  summary: string;
  sunExposure: 'Full West Exposure (Extreme Heat)' | 'South-Facing High Sun' | 'Mixed Partial Shade' | 'Full Sun Basin';
  structures: string[];
  plantingZones: string[];
  utilityNotes: string[];
  existingTrees: DetectedTree[];
  recommendedTrees: RecommendedTree[];
  gardenElements: GardenElement[];
  potentialScore: PropertyPotentialScore;
  actionPlan: ActionPlanPhase[];
  costEstimates: CostBreakdownItem[];
  lawnReductionSqFt: number;
  estimatedAnnualWaterSavingsGal: number;
  coolingImpactFahrenheit: number;
}

export type ViewMode = 'scan' | 'tree-intel' | 'maximize' | 'garden' | 'ar-mode' | 'future' | 'before-after' | 'action-plan' | 'pro-report' | 'city-mode';
export type ActiveView = 'property' | 'threejs3d' | 'cesium3d' | 'gis' | 'edge_ai' | 'garden' | 'simulator' | 'ar' | 'before_after' | 'plan' | 'species_catalog' | 'universal_identifier' | 'local_vault';
export type TimeHorizon = 'now' | '5yr' | '10yr' | '20yr';

// Botanical Database & Universal Plant, Tree & Cannabis Identifier Types
export type PlantKingdomCategory = 'TREES' | 'FLOWERS_ORNAMENTALS' | 'CANNABIS_BOTANY' | 'NATIVE_PERENNIALS' | 'EDIBLES_ORCHARD' | 'EXOTIC_SPECIMENS';

export interface ComprehensiveSpecies {
  id: string;
  commonName: string;
  scientificName: string;
  category: PlantKingdomCategory;
  categoryLabel: string;
  usdaZones: string;
  idealRegions: string[];
  climateTier: 'Desert / Arid' | 'Mediterranean' | 'Temperate / Coastal' | 'Subtropical / Exotic' | 'Mountain / Cold Hardy';
  isExoticOrLuxury: boolean;
  priceTier: '$' | '$$' | '$$$' | '$$$$' | 'Ultra Luxury Collector';
  estimatedCostRange: string;
  waterNeeds: 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Precision Feeding';
  matureHeightFt: number;
  matureSpreadFt: number;
  growthRate: 'Slow' | 'Moderate' | 'Fast' | 'Rapid Explosive';
  sunRequirement: 'Full Sun (6+ hrs)' | 'Full Sun to Partial' | 'Partial Shade' | 'Deep Shade';
  rootHabit: 'Deep Taproot' | 'Fibrous Spreading' | 'Non-Invasive' | 'Container / Raised Bed Preferred';
  imageUrl: string;
  keyBenefits: string[];
  arboristNotes: string;
  therapeuticOrMedicinalNotes?: string;
  terpeneOrFragranceProfile?: string;
  flowerColorSeason?: string;
  pestResistanceScore: number; // 0-100
  shadeIrradianceBlockPercent: number; // 0-100%
  heatToleranceFahrenheit: number;
}

export interface UniversalPlantScanResult {
  id: string;
  timestamp: string;
  queryType: 'LEAF_SCAN' | 'FLOWER_BLOOM' | 'TRUNK_BARK' | 'BUD_CANOPY' | 'WHOLE_PLANT';
  uploadedImage: string;
  matchedSpecies: ComprehensiveSpecies;
  confidenceScore: number; // 0-100%
  secondaryMatches: { species: string; scientific: string; confidence: number; category: string }[];
  healthDiagnostic: {
    status: 'PRISTINE_OPTIMAL' | 'NUTRIENT_DEFICIENCY' | 'HEAT_DROUGHT_STRESS' | 'PEST_PATHOGEN_DETECTED' | 'OVERWATERING_ROOT_ISSUES';
    vitalityPercentage: number;
    detectedIssues: string[];
    immediateArboristAction: string;
    recommendedSoilAmendments: string[];
    lightAndWaterAdjustment: string;
  };
  botanicalMetrics: {
    leafChlorophyllIndex: number;
    trichomeOrBloomMaturity?: string;
    canopyVigorIndex: number;
    recommendedPruningSeason: string;
  };
}

// GIS Spatial Analysis Types (QGIS Engine)
export type GISLayerId = 'ndvi' | 'solar_heat' | 'root_buffer' | 'utilities' | 'hydrology' | 'heat_island';

export interface GISLayerConfig {
  id: GISLayerId;
  name: string;
  category: 'Spectral' | 'Thermal' | 'Biophysical' | 'Infrastructure' | 'Microclimate';
  description: string;
  colorScale: string[];
  unit: string;
  active: boolean;
  opacity: number;
}

export interface GISPixelProbe {
  x: number;
  y: number;
  ndvi: number; // 0.0 - 1.0
  surfaceTempF: number;
  solarIrradianceW: number;
  rootRisk: 'Zero' | 'Low' | 'Moderate' | 'High Setback Conflict';
  utilityClearanceFt: number;
  soilMoisturePercent: number;
  elevationFt: number;
}

// CesiumJS 3D Spatial & Solar Engine Types
export interface SolarPosition {
  hour24: number; // e.g. 14.5 for 2:30 PM
  azimuthDeg: number; // 0-360 deg
  altitudeDeg: number; // 0-90 deg
  directIrradianceWPerM2: number;
  shadowLengthRatio: number;
  ambientLux: number;
  roofSurfaceTempF: number;
  shadedGroundTempF: number;
}

export interface Cesium3DBuilding {
  id: string;
  name: string;
  footprintPolygon: { x: number; y: number }[];
  heightFt: number;
  roofType: 'Gable' | 'Hip' | 'Flat';
  heatExposureLevel: 'Extreme' | 'Moderate' | 'Protected';
}

// Transformers.js In-Browser Edge AI Types
export interface EdgeAIModelStats {
  modelName: string;
  runtime: 'WASM + WebGPU' | 'WebAssembly (WASM)' | 'WebGL Fallback';
  inferenceLatencyMs: number;
  memoryUsageMB: number;
  edgeBackendStatus: 'Ready / Cached' | 'Downloading Weights' | 'Compiling Tensors';
}

export interface EdgeAIScanResult {
  topSpecies: string;
  scientificName: string;
  confidence: number;
  alternatives: { species: string; confidence: number }[];
  vitalityScore: number;
  diseaseDiagnosis: string;
  leafTissueAnalysis: string;
  edgeExecutionLatencyMs: number;
}

// MediaPipe AR & Computer Vision Types
export type HandGesture = 'NONE' | 'PINCH_SELECT' | 'OPEN_PALM_ROTATE' | 'POINT_MEASURE' | 'FIST_DROP';

export interface MediaPipeLandmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface ARCalipersMeasurement {
  startPoint: { x: number; y: number } | null;
  endPoint: { x: number; y: number } | null;
  measuredDistanceFt: number;
  measurementType: 'DBH_TRUNK' | 'CANOPY_HEIGHT' | 'STRUCTURE_SETBACK';
}

// Onboarding Step Definition
export interface OnboardingStep {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  iconName: string;
  highlights: string[];
  targetView?: ActiveView;
  metricDemo?: { label: string; value: string; detail: string };
}
