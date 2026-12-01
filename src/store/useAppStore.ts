import { create } from 'zustand';
import { PropertyScanData, TimeHorizon, ActiveView, ComprehensiveSpecies } from '../types';
import { SAMPLE_PROPERTIES } from '../data/sampleProperties';
import { db, LocalFieldNote, LocalSavedScan } from '../db/rocnDb';

export interface AppState {
  // Navigation & View
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;

  // Property State
  currentProperty: PropertyScanData;
  setCurrentProperty: (property: PropertyScanData) => void;
  timeHorizon: TimeHorizon;
  setTimeHorizon: (horizon: TimeHorizon) => void;

  // Regional & Hardiness Zone Filter
  selectedRegion: string;
  setSelectedRegion: (region: string) => void;
  selectedZone: string;
  setSelectedZone: (zone: string) => void;

  // Modals & Banners
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  isScanModalOpen: boolean;
  setIsScanModalOpen: (open: boolean) => void;
  isOptimizeModalOpen: boolean;
  setIsOptimizeModalOpen: (open: boolean) => void;
  showWelcomeBanner: boolean;
  setShowWelcomeBanner: (show: boolean) => void;

  // 3D Spatial Rendering Mode
  threeDMode: 'threejs' | 'cesium' | 'wireframe';
  setThreeDMode: (mode: 'threejs' | 'cesium' | 'wireframe') => void;

  // Local Dexie Database Records
  localProperties: LocalSavedScan[];
  localNotes: LocalFieldNote[];
  savedBookmarks: string[]; // species IDs
  refreshLocalData: () => Promise<void>;
  saveCurrentPropertyLocally: () => Promise<void>;
  addFieldNote: (title: string, content: string, tags: string[]) => Promise<void>;
  toggleBookmarkSpecies: (speciesId: string) => Promise<void>;

  // Before & After comparison state
  beforeAfterViewMode: 'split' | 'before_only' | 'after_only';
  setBeforeAfterViewMode: (mode: 'split' | 'before_only' | 'after_only') => void;
  sliderPosition: number; // 0 - 100
  setSliderPosition: (pos: number) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  activeView: 'property',
  setActiveView: (view) => set({ activeView: view }),

  currentProperty: SAMPLE_PROPERTIES[0],
  setCurrentProperty: (property) => set({ currentProperty: property }),
  timeHorizon: '10yr',
  setTimeHorizon: (horizon) => set({ timeHorizon: horizon }),

  selectedRegion: 'California Central Valley',
  setSelectedRegion: (region) => set({ selectedRegion: region }),
  selectedZone: '9b',
  setSelectedZone: (zone) => set({ selectedZone: zone }),

  isOnboardingOpen: false,
  setIsOnboardingOpen: (open) => set({ isOnboardingOpen: open }),
  isScanModalOpen: false,
  setIsScanModalOpen: (open) => set({ isScanModalOpen: open }),
  isOptimizeModalOpen: false,
  setIsOptimizeModalOpen: (open) => set({ isOptimizeModalOpen: open }),
  showWelcomeBanner: true,
  setShowWelcomeBanner: (show) => set({ showWelcomeBanner: show }),

  threeDMode: 'threejs',
  setThreeDMode: (mode) => set({ threeDMode: mode }),

  localProperties: [],
  localNotes: [],
  savedBookmarks: [],

  refreshLocalData: async () => {
    try {
      const props = await db.properties.toArray();
      const notes = await db.fieldNotes.toArray();
      const bookmarks = await db.botanicalBookmarks.toArray();
      set({
        localProperties: props,
        localNotes: notes,
        savedBookmarks: bookmarks.map((b) => b.speciesId),
      });
    } catch (err) {
      console.warn('Failed to read from Dexie:', err);
    }
  },

  saveCurrentPropertyLocally: async () => {
    const current = get().currentProperty;
    try {
      await db.properties.add({
        timestamp: new Date().toISOString(),
        propertyTitle: current.title,
        location: current.location,
        propertyData: current,
        thumbnailUrl: current.imageUrl,
        isUserUploaded: true,
      });
      await get().refreshLocalData();
    } catch (err) {
      console.error('Failed to save to local IndexedDB:', err);
    }
  },

  addFieldNote: async (title, content, tags) => {
    const current = get().currentProperty;
    try {
      await db.fieldNotes.add({
        propertyId: current.id,
        timestamp: new Date().toISOString(),
        title,
        content,
        tags,
      });
      await get().refreshLocalData();
    } catch (err) {
      console.error('Failed to add field note:', err);
    }
  },

  toggleBookmarkSpecies: async (speciesId) => {
    try {
      const existing = await db.botanicalBookmarks.where('speciesId').equals(speciesId).first();
      if (existing && existing.id) {
        await db.botanicalBookmarks.delete(existing.id);
      } else {
        await db.botanicalBookmarks.add({
          speciesId,
          commonName: speciesId,
          scientificName: '',
          category: 'Bookmarked',
          addedAt: new Date().toISOString(),
          inWishlist: true,
        });
      }
      await get().refreshLocalData();
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
    }
  },

  beforeAfterViewMode: 'split',
  setBeforeAfterViewMode: (mode) => set({ beforeAfterViewMode: mode }),
  sliderPosition: 50,
  setSliderPosition: (pos) => set({ sliderPosition: pos }),
}));
