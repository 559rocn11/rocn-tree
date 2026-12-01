import Dexie, { Table } from 'dexie';
import { PropertyScanData, DetectedTree, RecommendedTree, UniversalPlantScanResult } from '../types';

export interface LocalFieldNote {
  id?: number;
  propertyId: string;
  timestamp: string;
  title: string;
  content: string;
  tags: string[];
  gpsCoordinates?: { lat: number; lng: number };
  photoUrl?: string;
}

export interface LocalSavedScan {
  id?: number;
  timestamp: string;
  propertyTitle: string;
  location: string;
  propertyData: PropertyScanData;
  thumbnailUrl: string;
  isUserUploaded: boolean;
}

export interface LocalBotanicalBookmark {
  id?: number;
  speciesId: string;
  commonName: string;
  scientificName: string;
  category: string;
  notes?: string;
  addedAt: string;
  inWishlist: boolean;
}

export interface LocalUserSettings {
  id?: number;
  userEmail: string;
  preferredRegion: string;
  usdaHardinessZone: string;
  measurementUnit: 'imperial' | 'metric';
  enableLocalTensorCache: boolean;
  offlineModeOnly: boolean;
  theme: 'dark-cyber' | 'dark-emerald';
}

export class RocnDatabase extends Dexie {
  properties!: Table<LocalSavedScan, number>;
  fieldNotes!: Table<LocalFieldNote, number>;
  botanicalBookmarks!: Table<LocalBotanicalBookmark, number>;
  plantVisionScans!: Table<UniversalPlantScanResult, string>;
  userSettings!: Table<LocalUserSettings, number>;

  constructor() {
    super('RocnTreeLocalDB');
    this.version(1).stores({
      properties: '++id, timestamp, propertyTitle, location, isUserUploaded',
      fieldNotes: '++id, propertyId, timestamp, title',
      botanicalBookmarks: '++id, speciesId, commonName, category, inWishlist',
      plantVisionScans: 'id, timestamp, queryType',
      userSettings: '++id, userEmail, preferredRegion',
    });
  }
}

export const db = new RocnDatabase();

// Initial database seed helper
export async function initializeLocalDb(defaultProperty: PropertyScanData) {
  try {
    const count = await db.properties.count();
    if (count === 0) {
      await db.properties.add({
        timestamp: new Date().toISOString(),
        propertyTitle: defaultProperty.title,
        location: defaultProperty.location,
        propertyData: defaultProperty,
        thumbnailUrl: defaultProperty.imageUrl,
        isUserUploaded: false,
      });

      await db.fieldNotes.add({
        propertyId: defaultProperty.id,
        timestamp: new Date().toISOString(),
        title: 'Initial Arborist Assessment',
        content: 'Scorched West-facing patio requires immediate canopy deflection. Valley Oak anchor will yield 85% heat reduction once mature.',
        tags: ['Shade Audit', 'West Patio', 'Valley Oak'],
        gpsCoordinates: { lat: 36.7468, lng: -119.7726 },
      });

      await db.userSettings.add({
        userEmail: '559rocn@gmail.com',
        preferredRegion: 'Central Valley, California',
        usdaHardinessZone: '9b',
        measurementUnit: 'imperial',
        enableLocalTensorCache: true,
        offlineModeOnly: false,
        theme: 'dark-cyber',
      });
    }
  } catch (error) {
    console.warn('Dexie DB init fallback (private browsing or quota limit):', error);
  }
}
