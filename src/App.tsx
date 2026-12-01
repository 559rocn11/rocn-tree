import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { LandingHero } from './components/LandingHero';
import { PropertyViewer } from './components/PropertyViewer';
import { PropertyPotentialBar, OptimizationModal } from './components/OptimizationModal';
import { TreeList } from './components/TreeList';
import { TreeCardModal } from './components/TreeCardModal';
import { GardenOptimizer } from './components/GardenOptimizer';
import { FutureCanopySimulator } from './components/FutureCanopySimulator';
import { ARViewer } from './components/ARViewer';
import { Cesium3DViewer } from './components/Cesium3DViewer';
import { ThreeCanvas3D } from './components/ThreeCanvas3D';
import { QGISLayerViewer } from './components/QGISLayerViewer';
import { EdgeAIClassifier } from './components/EdgeAIClassifier';
import { SpeciesCatalog } from './components/SpeciesCatalog';
import { UniversalIdentifier } from './components/UniversalIdentifier';
import { BeforeAfterSlider } from './components/BeforeAfterSlider';
import { ActionPlanCost } from './components/ActionPlanCost';
import { LocalDataVault } from './components/LocalDataVault';
import { ScanModal } from './components/ScanModal';
import { OnboardingModal } from './components/OnboardingModal';
import { SAMPLE_PROPERTIES } from './data/sampleProperties';
import { initializeLocalDb } from './db/rocnDb';
import { useAppStore } from './store/useAppStore';
import {
  ActiveView,
  PropertyScanData,
  TimeHorizon,
  DetectedTree,
  RecommendedTree,
  GardenElement,
  OptimizationGoalId,
  ComprehensiveSpecies,
} from './types';
import {
  Sparkles,
  ShieldCheck,
  Camera,
  Info,
  Trees,
  Layers,
  Sun,
  Globe2,
  Cpu,
  Compass,
  CalendarCheck,
  ScanLine,
  Box,
  Database,
  SplitSquareVertical,
  X,
} from 'lucide-react';

export function App() {
  // Navigation & View state
  const [activeView, setActiveView] = useState<ActiveView>('property');
  const [timeHorizon, setTimeHorizon] = useState<TimeHorizon>('now');

  // Properties state
  const [properties, setProperties] = useState<PropertyScanData[]>(SAMPLE_PROPERTIES);
  const [currentProperty, setCurrentProperty] = useState<PropertyScanData>(SAMPLE_PROPERTIES[0]);

  // Modals state
  const [isScanModalOpen, setIsScanModalOpen] = useState<boolean>(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [isMaximizeModalOpen, setIsMaximizeModalOpen] = useState<boolean>(false);
  const [selectedExistingTree, setSelectedExistingTree] = useState<DetectedTree | null>(null);
  const [selectedRecommendedTree, setSelectedRecommendedTree] = useState<RecommendedTree | null>(null);
  const [selectedGardenElement, setSelectedGardenElement] = useState<GardenElement | null>(null);
  const [selectedGoals, setSelectedGoals] = useState<OptimizationGoalId[]>([
    'MAX_SHADE',
    'MIN_WATER',
    'NATIVE_ECO',
    'HEAT_REDUCTION',
  ]);
  const [isOptimized, setIsOptimized] = useState<boolean>(false);

  // Initialize Dexie.js local database
  useEffect(() => {
    initializeLocalDb(SAMPLE_PROPERTIES[0]);
  }, []);

  // Handle property switch
  const handleSelectProperty = (prop: PropertyScanData) => {
    setCurrentProperty(prop);
    setTimeHorizon('now');
  };

  // Handle scan complete
  const handleScanComplete = (newProp: PropertyScanData) => {
    setProperties([newProp, ...properties]);
    setCurrentProperty(newProp);
    setActiveView('property');
  };

  // Handle optimization application
  const handleApplyOptimization = (goals: OptimizationGoalId[], isPerfectMode: boolean) => {
    setSelectedGoals(goals);
    setIsOptimized(true);

    // Boost potential score based on goals selected
    const boostedScore = isPerfectMode ? 96 : Math.min(95, currentProperty.potentialScore.currentOverall + goals.length * 4);
    const updatedProperty: PropertyScanData = {
      ...currentProperty,
      potentialScore: {
        ...currentProperty.potentialScore,
        optimizedOverall: boostedScore,
        summary: isPerfectMode
          ? 'Perfect Property Plan: Fully articulated shade canopy, native xeriscape, and maximum microclimate cooling while preserving all existing healthy trees.'
          : `Custom optimized for ${goals.length} arborist objectives: +${boostedScore - currentProperty.potentialScore.currentOverall} point overall index gain.`,
      },
    };

    setCurrentProperty(updatedProperty);
    setProperties(properties.map((p) => (p.id === updatedProperty.id ? updatedProperty : p)));
  };

  // Handle dynamic repositioning of recommended trees
  const handleUpdateRecommendedPosition = (treeId: string, newPos: { x: number; y: number }) => {
    const updatedTrees = currentProperty.recommendedTrees.map((tree) =>
      tree.id === treeId ? { ...tree, targetPosition: newPos } : tree
    );
    const updatedProperty = { ...currentProperty, recommendedTrees: updatedTrees };
    setCurrentProperty(updatedProperty);
  };

  // Onboarding banner state
  const [showWelcomeBanner, setShowWelcomeBanner] = useState<boolean>(true);

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] flex flex-col font-sans selection:bg-[#00FF88] selection:text-black pb-16 md:pb-0">
      {/* Global Navigation Header */}
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenScanModal={() => setIsScanModalOpen(true)}
        onOpenOnboarding={() => setIsOnboardingOpen(true)}
        currentLocation={currentProperty.location}
        potentialScore={currentProperty.potentialScore.optimizedOverall}
      />

      {/* Opening Onboarding & Real Data Mode Banner */}
      {showWelcomeBanner && (
        <div className="bg-[#0c0c0c] border-b border-[#222] px-3 sm:px-6 py-2 text-xs font-mono">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00FF88] animate-pulse" />
              <span className="text-gray-300">
                <strong className="text-white font-bold">SYSTEM ACTIVE:</strong> Cesium 3D + Google 3D Tiles, QGIS GIS Switchboard, MediaPipe AR HUD, & AI Botanical Vision.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsOnboardingOpen(true)}
                className="px-2.5 py-1 bg-[#111] hover:bg-[#1a1a1a] text-[#00FF88] border border-[#00FF88]/40 rounded-sm uppercase font-bold text-[10px] flex items-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-3 h-3" />
                <span>Start Interactive Guide</span>
              </button>

              <button
                onClick={() => setIsScanModalOpen(true)}
                className="px-2.5 py-1 bg-[#00FF88] hover:bg-[#00e67a] text-black rounded-sm uppercase font-black text-[10px] flex items-center gap-1.5 transition-all shadow-[0_0_8px_rgba(0,255,136,0.3)]"
              >
                <Camera className="w-3 h-3" />
                <span>Live Property Scan</span>
              </button>

              <button
                onClick={() => setShowWelcomeBanner(false)}
                className="text-gray-500 hover:text-gray-300 p-1"
                title="Dismiss banner"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-6 sm:space-y-8">
        {/* Landing Hero (shown predominantly on Property View) */}
        {activeView === 'property' && (
          <LandingHero
            onScanClick={() => setIsScanModalOpen(true)}
            onSelectSample={handleSelectProperty}
            sampleProperties={properties}
            currentPropertyId={currentProperty.id}
          />
        )}

        {/* PROPERTY VIEW */}
        {activeView === 'property' && (
          <div className="space-y-6 sm:space-y-8">
            {/* Interactive Property Canvas Viewer */}
            <PropertyViewer
              property={currentProperty}
              timeHorizon={timeHorizon}
              onChangeTimeHorizon={setTimeHorizon}
              onSelectExistingTree={(t) => setSelectedExistingTree(t)}
              onSelectRecommendedTree={(t) => setSelectedRecommendedTree(t)}
              onSelectGardenElement={(g) => setSelectedGardenElement(g)}
              onOpenMaximizeModal={() => setIsMaximizeModalOpen(true)}
              isOptimized={isOptimized}
              onUpdateRecommendedPosition={handleUpdateRecommendedPosition}
            />

            {/* ROCN Property Potential Index Bar */}
            <PropertyPotentialBar
              potentialScore={currentProperty.potentialScore}
              onOpenModal={() => setIsMaximizeModalOpen(true)}
            />

            {/* Tree Intelligence List Cards (Existing & Recommended) */}
            <TreeList
              existingTrees={currentProperty.existingTrees}
              recommendedTrees={currentProperty.recommendedTrees}
              onSelectExistingTree={(t) => setSelectedExistingTree(t)}
              onSelectRecommendedTree={(t) => setSelectedRecommendedTree(t)}
              onOpenMaximizeModal={() => setIsMaximizeModalOpen(true)}
            />
          </div>
        )}

        {/* UNIVERSAL BOTANICAL, ARBORIST & CANNABIS IDENTIFIER */}
        {activeView === 'universal_identifier' && (
          <UniversalIdentifier
            onAddDetectedToProperty={(species) => {
              setActiveView('property');
            }}
          />
        )}

        {/* COMPREHENSIVE BOTANICAL & EXOTIC SPECIES CATALOG */}
        {activeView === 'species_catalog' && (
          <SpeciesCatalog
            currentRegion={currentProperty.zone}
            onSelectForPlacement={(species) => {
              setActiveView('property');
            }}
          />
        )}

        {/* THREE.JS 3D VOLUMETRIC CANOPY ENGINE */}
        {activeView === 'threejs3d' && (
          <ThreeCanvas3D
            property={currentProperty}
            timeHorizon={timeHorizon}
            onChangeTimeHorizon={setTimeHorizon}
          />
        )}

        {/* CESIUM 3D GEOSPATIAL & SUN RAYCASTER */}
        {activeView === 'cesium3d' && (
          <Cesium3DViewer
            property={currentProperty}
            timeHorizon={timeHorizon}
            onChangeTimeHorizon={setTimeHorizon}
          />
        )}

        {/* QGIS MULTI-LAYER SPATIAL MAP */}
        {activeView === 'gis' && (
          <QGISLayerViewer property={currentProperty} />
        )}

        {/* TRANSFORMERS.JS IN-BROWSER EDGE AI */}
        {activeView === 'edge_ai' && (
          <EdgeAIClassifier property={currentProperty} />
        )}

        {/* DEXIE.JS OFFLINE LOCAL VAULT (YOUR DATA BELONGS TO YOU) */}
        {activeView === 'local_vault' && (
          <LocalDataVault />
        )}

        {/* GARDEN OPTIMIZER VIEW */}
        {activeView === 'garden' && (
          <GardenOptimizer
            property={currentProperty}
            onSelectGardenElement={(elem) => {
              setSelectedGardenElement(elem);
              setActiveView('property');
            }}
          />
        )}

        {/* 20-YEAR FUTURE CANOPY SIMULATOR */}
        {activeView === 'simulator' && (
          <FutureCanopySimulator
            property={currentProperty}
            timeHorizon={timeHorizon}
            onChangeTimeHorizon={setTimeHorizon}
          />
        )}

        {/* AR VIEW */}
        {activeView === 'ar' && (
          <ARViewer
            property={currentProperty}
            timeHorizon={timeHorizon}
            onChangeTimeHorizon={setTimeHorizon}
          />
        )}

        {/* BEFORE / AFTER SLIDER */}
        {activeView === 'before_after' && (
          <BeforeAfterSlider property={currentProperty} />
        )}

        {/* ACTION PLAN & BUDGET ROADMAP */}
        {activeView === 'plan' && (
          <ActionPlanCost property={currentProperty} />
        )}
      </main>

      {/* Mobile Floating Bottom Navigation Dock */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0a0a0a]/95 backdrop-blur-lg border-t border-[#222] px-2 py-1.5 flex items-center justify-around font-mono text-[10px]">
        {[
          { id: 'property', label: 'Canvas', icon: Layers },
          { id: 'threejs3d', label: '3D Mesh', icon: Box },
          { id: 'universal_identifier', label: 'Plant ID', icon: ScanLine },
          { id: 'species_catalog', label: 'Species', icon: Trees },
          { id: 'local_vault', label: 'Vault', icon: Database },
          { id: 'before_after', label: 'Compare', icon: SplitSquareVertical },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id as ActiveView)}
              className={`flex flex-col items-center justify-center py-1 px-1.5 rounded-sm transition-colors ${
                isActive ? 'text-[#00FF88] font-bold' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 mb-0.5 ${isActive ? 'text-[#00FF88]' : 'text-gray-500'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Certified Arborist Safety Disclaimer Footer */}
      <footer className="border-t border-[#1a1a1a] bg-[#050505] py-8 text-center text-xs text-gray-500 font-mono space-y-2">
        <div className="flex items-center justify-center gap-1.5 text-gray-400">
          <ShieldCheck className="w-4 h-4 text-[#00FF88]" />
          <span>ROCN TREE AI SYSTEM — PRECISION ARBORIST & LANDSCAPE OPTIMIZATION</span>
        </div>
        <p className="max-w-3xl mx-auto px-4 text-[11px] text-gray-600 leading-relaxed">
          Disclaimer: ROCN TREE provides computer-vision-assisted property planning models. Visual AI scans do not constitute a certified arborist hazard inspection, structural safety report, legal boundary survey, or underground utility verification. Always call 811 before digging.
        </p>
        <p>
          <a href="/privacy-policy.html" className="text-[#00FF88] underline">Privacy Policy</a>
        </p>
      </footer>

      {/* ONBOARDING MODAL */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onNavigateToView={setActiveView}
      />

      {/* SCAN MODAL */}
      <ScanModal
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
        onScanComplete={handleScanComplete}
      />

      {/* MAXIMIZE POTENTIAL MODAL */}
      <OptimizationModal
        isOpen={isMaximizeModalOpen}
        onClose={() => setIsMaximizeModalOpen(false)}
        onApplyOptimization={handleApplyOptimization}
        currentGoals={selectedGoals}
        potentialScore={currentProperty.potentialScore}
      />

      {/* TREE DETAIL INSPECTION MODAL */}
      <TreeCardModal
        existingTree={selectedExistingTree}
        recommendedTree={selectedRecommendedTree}
        onClose={() => {
          setSelectedExistingTree(null);
          setSelectedRecommendedTree(null);
        }}
      />
    </div>
  );
}
export default App;
