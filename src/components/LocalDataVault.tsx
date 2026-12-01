import React, { useState, useEffect } from 'react';
import {
  Database,
  HardDrive,
  ShieldCheck,
  Download,
  Upload,
  Trash2,
  Plus,
  FileText,
  Bookmark,
  MapPin,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Lock,
  Tag,
  RefreshCw,
  Trees,
} from 'lucide-react';
import { db, LocalFieldNote, LocalSavedScan, LocalBotanicalBookmark } from '../db/rocnDb';
import { useAppStore } from '../store/useAppStore';

export const LocalDataVault: React.FC = () => {
  const { currentProperty, refreshLocalData, saveCurrentPropertyLocally, addFieldNote } = useAppStore();
  const [activeTab, setActiveTab] = useState<'notes' | 'properties' | 'wishlist' | 'privacy'>('notes');
  const [notes, setNotes] = useState<LocalFieldNote[]>([]);
  const [properties, setProperties] = useState<LocalSavedScan[]>([]);
  const [bookmarks, setBookmarks] = useState<LocalBotanicalBookmark[]>([]);
  const [isAddingNote, setIsAddingNote] = useState<boolean>(false);
  const [noteTitle, setNoteTitle] = useState<string>('');
  const [noteContent, setNoteContent] = useState<string>('');
  const [noteTags, setNoteTags] = useState<string>('Shade Audit, Setback Inspection');
  const [dbStatusMessage, setDbStatusMessage] = useState<string>('');

  const loadData = async () => {
    try {
      const n = await db.fieldNotes.toArray();
      const p = await db.properties.toArray();
      const b = await db.botanicalBookmarks.toArray();
      setNotes(n.reverse());
      setProperties(p.reverse());
      setBookmarks(b.reverse());
    } catch (err) {
      console.warn('Failed to query Dexie:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    const tagArray = noteTags.split(',').map((t) => t.trim()).filter(Boolean);
    await addFieldNote(noteTitle, noteContent, tagArray);
    setNoteTitle('');
    setNoteContent('');
    setIsAddingNote(false);
    setDbStatusMessage('Field note committed to local IndexedDB.');
    setTimeout(() => setDbStatusMessage(''), 3000);
    await loadData();
  };

  const handleDeleteNote = async (id?: number) => {
    if (!id) return;
    await db.fieldNotes.delete(id);
    await loadData();
  };

  const handleExportBackup = async () => {
    try {
      const exportPayload = {
        app: 'ROCN Tree Intelligence',
        version: '4.5',
        exportedAt: new Date().toISOString(),
        properties: await db.properties.toArray(),
        fieldNotes: await db.fieldNotes.toArray(),
        botanicalBookmarks: await db.botanicalBookmarks.toArray(),
      };
      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rocn-tree-local-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setDbStatusMessage('Local vault successfully exported as JSON backup.');
      setTimeout(() => setDbStatusMessage(''), 4000);
    } catch (err) {
      console.error('Backup export failed:', err);
    }
  };

  const handleClearAllLocalData = async () => {
    if (window.confirm('Are you sure you want to purge all local Dexie records? This action is irreversible.')) {
      await db.fieldNotes.clear();
      await db.properties.clear();
      await db.botanicalBookmarks.clear();
      await loadData();
      setDbStatusMessage('All local IndexedDB tables purged.');
      setTimeout(() => setDbStatusMessage(''), 3000);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Vault Header Ribbon */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0a0a0a] border border-[#222] p-4 rounded-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-[#111] border border-[#00FF88]/40 flex items-center justify-center text-[#00FF88] shadow-[0_0_12px_rgba(0,255,136,0.25)] shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black font-mono text-white uppercase tracking-wider">
                DEXIE.JS OFFLINE LOCAL VAULT
              </h2>
              <span className="px-2 py-0.5 bg-[#111] text-[#00FF88] border border-[#00FF88]/50 text-[10px] font-mono font-bold uppercase rounded-sm flex items-center gap-1">
                <Lock className="w-3 h-3" />
                YOUR DATA BELONGS TO YOU
              </span>
            </div>
            <p className="text-xs text-gray-400 font-mono mt-0.5">
              100% Client-side IndexedDB persistence for property scans, arborist field notes, and botanical wishlists. Zero cloud telemetry.
            </p>
          </div>
        </div>

        {/* Export & Actions */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            onClick={handleExportBackup}
            className="px-3 py-1.5 bg-[#111] hover:bg-[#1a1a1a] text-[#00FF88] border border-[#00FF88]/40 rounded-sm uppercase font-bold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={handleClearAllLocalData}
            className="px-3 py-1.5 bg-rose-950/40 hover:bg-rose-950/70 text-rose-300 border border-rose-800/40 rounded-sm uppercase font-bold flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Purge Local DB</span>
          </button>
        </div>
      </div>

      {/* Status Notice */}
      {dbStatusMessage && (
        <div className="bg-[#111] border border-[#00FF88] p-3 rounded-sm font-mono text-xs text-[#00FF88] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{dbStatusMessage}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-[#0a0a0a] p-1 rounded-sm border border-[#222] font-mono text-xs">
        {[
          { id: 'notes', label: `Arborist Notes (${notes.length})`, icon: FileText },
          { id: 'properties', label: `Saved Property Scans (${properties.length})`, icon: HardDrive },
          { id: 'wishlist', label: `Botanical Wishlist (${bookmarks.length})`, icon: Bookmark },
          { id: 'privacy', label: 'Privacy & Architecture', icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-2 rounded-sm uppercase font-bold flex items-center gap-1.5 transition-all ${
                isSelected
                  ? 'bg-[#00FF88] text-black shadow-[0_0_8px_rgba(0,255,136,0.3)]'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: FIELD NOTES */}
      {activeTab === 'notes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-gray-300 uppercase">
              LOCAL ARBORIST & LANDSCAPE OBSERVATION LOGS
            </span>
            <button
              onClick={() => setIsAddingNote(!isAddingNote)}
              className="px-3 py-1.5 bg-[#00FF88] hover:bg-[#00e67a] text-black font-mono font-black text-xs uppercase rounded-sm flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Field Note</span>
            </button>
          </div>

          {/* Add Note Form */}
          {isAddingNote && (
            <form onSubmit={handleCreateNote} className="bg-[#0a0a0a] border border-[#222] p-4 rounded-sm space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-[#222] pb-2">
                <span className="text-white font-bold uppercase">New Arborist Observation</span>
                <span className="text-[10px] text-gray-500">Property: {currentProperty.title}</span>
              </div>
              <div>
                <label className="block text-gray-400 mb-1 uppercase text-[10px]">Note Title / Subject</label>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="e.g. West Facing Patio Canopy Audit"
                  className="w-full bg-[#111] border border-[#222] rounded-sm p-2 text-white placeholder-gray-600 focus:border-[#00FF88] focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 uppercase text-[10px]">Observation & Field Diagnostics</label>
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Record root flare depth, solar shading requirements, irrigation line proximity..."
                  rows={3}
                  className="w-full bg-[#111] border border-[#222] rounded-sm p-2 text-white placeholder-gray-600 focus:border-[#00FF88] focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 uppercase text-[10px]">Tags (Comma separated)</label>
                <input
                  type="text"
                  value={noteTags}
                  onChange={(e) => setNoteTags(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-sm p-2 text-white placeholder-gray-600 focus:border-[#00FF88] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingNote(false)}
                  className="px-3 py-1.5 bg-[#111] text-gray-400 hover:text-white rounded-sm uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#00FF88] text-black font-bold rounded-sm uppercase shadow-[0_0_8px_rgba(0,255,136,0.3)]"
                >
                  Save to IndexedDB
                </button>
              </div>
            </form>
          )}

          {/* Notes List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {notes.length === 0 ? (
              <div className="col-span-full p-8 text-center bg-[#0a0a0a] border border-[#222] rounded-sm font-mono text-xs text-gray-500">
                No local field notes saved yet. Click "Add Field Note" above to write an observation.
              </div>
            ) : (
              notes.map((note) => (
                <div key={note.id} className="bg-[#0a0a0a] border border-[#222] hover:border-[#00FF88]/40 p-4 rounded-sm space-y-2 font-mono transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase">{note.title}</h4>
                      <div className="flex items-center gap-2 text-[10px] text-gray-500 mt-0.5">
                        <Calendar className="w-3 h-3 text-[#00FF88]" />
                        <span>{new Date(note.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteNote(note.id)}
                      className="text-gray-500 hover:text-rose-400 p-1 transition-colors"
                      title="Delete Note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-gray-300 whitespace-pre-wrap leading-relaxed">{note.content}</p>

                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#1a1a1a]">
                    {note.tags.map((tag, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-[#111] border border-[#222] text-[#00FF88] text-[9px] uppercase font-bold rounded-sm">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SAVED PROPERTY SCANS */}
      {activeTab === 'properties' && (
        <div className="space-y-4 font-mono">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-300 uppercase">
              LOCALLY SAVED PARCEL SCANS ({properties.length})
            </span>
            <button
              onClick={saveCurrentPropertyLocally}
              className="px-3 py-1.5 bg-[#00FF88] hover:bg-[#00e67a] text-black font-black text-xs uppercase rounded-sm flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Snapshot Current Property</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {properties.map((prop) => (
              <div key={prop.id} className="bg-[#0a0a0a] border border-[#222] rounded-sm overflow-hidden space-y-3">
                <div className="relative aspect-[16/10]">
                  <img src={prop.thumbnailUrl} alt={prop.propertyTitle} className="w-full h-full object-cover" />
                  <div className="absolute top-2 right-2 bg-black/80 border border-[#00FF88]/50 px-2 py-0.5 text-[9px] text-[#00FF88] uppercase rounded-sm">
                    {prop.isUserUploaded ? 'User Upload' : 'Default Preset'}
                  </div>
                </div>
                <div className="p-3 space-y-1.5">
                  <h4 className="text-sm font-bold text-white uppercase">{prop.propertyTitle}</h4>
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                    <MapPin className="w-3 h-3 text-[#00FF88]" />
                    <span>{prop.location}</span>
                  </div>
                  <div className="text-[10px] text-gray-500">
                    Saved: {new Date(prop.timestamp).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: BOTANICAL WISHLIST */}
      {activeTab === 'wishlist' && (
        <div className="space-y-3 font-mono text-xs">
          <span className="text-gray-300 font-bold uppercase block">
            BOOKMARKED BOTANICAL SPECIMENS & GARDEN WISHLIST ({bookmarks.length})
          </span>
          {bookmarks.length === 0 ? (
            <div className="p-8 text-center bg-[#0a0a0a] border border-[#222] rounded-sm text-gray-500">
              No bookmarked species yet. Visit the Botanical & Exotic Catalog to bookmark trees and plants.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {bookmarks.map((bm) => (
                <div key={bm.id} className="bg-[#0a0a0a] border border-[#222] p-3 rounded-sm flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Trees className="w-4 h-4 text-[#00FF88]" />
                    <div>
                      <span className="text-white font-bold block">{bm.commonName}</span>
                      <span className="text-[10px] text-gray-500">Added: {new Date(bm.addedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <button
                    onClick={async () => {
                      if (bm.id) await db.botanicalBookmarks.delete(bm.id);
                      await loadData();
                    }}
                    className="text-gray-500 hover:text-rose-400 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PRIVACY & ARCHITECTURE */}
      {activeTab === 'privacy' && (
        <div className="bg-[#0a0a0a] border border-[#222] p-5 rounded-sm font-mono text-xs space-y-4 leading-relaxed">
          <div className="flex items-center gap-2 text-white font-bold uppercase text-sm border-b border-[#222] pb-2">
            <ShieldCheck className="w-4 h-4 text-[#00FF88]" />
            <span>ROCN DATA SOVEREIGNTY PHILOSOPHY</span>
          </div>
          <p className="text-gray-300">
            <strong>"Your Data Belongs to You."</strong> Unlike traditional cloud services that lock your property scans, arborist field evaluations, and landscape budgets behind remote accounts, ROCN Tree Intelligence operates with a local-first browser architecture.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            <div className="bg-[#050505] border border-[#1a1a1a] p-3 rounded-sm space-y-1">
              <span className="text-[#00FF88] font-bold uppercase block text-[11px]">IndexedDB Storage</span>
              <p className="text-gray-400 text-[10px]">
                High-capacity transactional browser storage handled by Dexie.js for persistent offline operation.
              </p>
            </div>
            <div className="bg-[#050505] border border-[#1a1a1a] p-3 rounded-sm space-y-1">
              <span className="text-[#00FF88] font-bold uppercase block text-[11px]">Zero Cloud Lock-in</span>
              <p className="text-gray-400 text-[10px]">
                One-click JSON export and import guarantees total data mobility across devices and machines.
              </p>
            </div>
            <div className="bg-[#050505] border border-[#1a1a1a] p-3 rounded-sm space-y-1">
              <span className="text-[#00FF88] font-bold uppercase block text-[11px]">WASM Edge Inference</span>
              <p className="text-gray-400 text-[10px]">
                Computer vision & arborist classification execute locally via WebAssembly without sending raw photos to external servers.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
