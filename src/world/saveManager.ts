/**
 * Centralized SaveManager for SRIYA'S WORLD
 * Combines IndexedDB full versioned snapshots with localStorage preferences.
 * Supports Auto-Save, Manual Save, Backup Restore, JSON Export, and Confirmed Reset.
 */

const IDB_NAME = 'sriyas-world-save-db';
const IDB_VERSION = 1;
const STORE_NAME = 'snapshots';

export const SAVE_SCHEMA_VERSION = 1;

export const ALL_GAME_STORAGE_KEYS = [
  'my-dream-apartment-state-v2',
  'my-dream-apartment-custom-v1',
  'my-dream-apartment-chibi-v1',
  'my-dream-apartment-protagonist-v1',
  'my-dream-apartment-gym-v1',
  'sriyas-world-city-gym-v1',
  'sriyas-world-food-street-v1',
  'sriyas-world-art-boutique-v1',
  'sriyas-world-flower-boutique-v1',
  'sriyas-world-cinema-arcade-v1',
  'sriyas-world-dreamlight-mall-v1',
  'sriyas-world-blossom-supermarket-v1',
  'sriyas-world-velvet-salon-v1',
  'my-dream-apartment-kitchen-v1',
  'my-dream-apartment-events-v1',
  'sriya-personal-belongings-v1',
  'sriyas-world-core-v1',
  'sriyas-world-city-v1',
  'sriyas-world-library-v1',
  'sriyas-world-creative-studio-v1',
  'sriyas-world-creative-studio-v2',
  'sriyas-world-arcade-v1',
  'sriyas-world-beauty-studio-v1',
  'sriyas-world-dining-v1',
  'sriyas-world-laundry-v1',
  'sriyas-world-theatre-v1',
  'sriyas-world-garden-v1',
  'sriyas-world-bathroom-v1',
  'sriyas-world-rooftop-v1',
  'sriyas-world-guest-bedroom-v1',
  'sriyas-world-living-room-v1',
  'sriyas-world-wardrobe-v1',
  'sriyas-world-mobile-v1',
  'dream-os-settings-v1',
  'dream-os-notes-v1',
  'dream-os-todos-v1',
  'dream-os-stats-v1',
  'dream-os-browser-v1',
] as const;

export interface FullGameSnapshot {
  id: 'latest' | 'backup';
  schemaVersion: number;
  savedAt: string;
  entries: Record<string, string>;
}

function openSaveDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function collectAllLocalStorageEntries(): Record<string, string> {
  const entries: Record<string, string> = {};
  for (const key of ALL_GAME_STORAGE_KEYS) {
    try {
      const val = window.localStorage.getItem(key);
      if (val !== null) entries[key] = val;
    } catch {
      // ignore storage read errors
    }
  }
  return entries;
}

export async function saveSnapshotToIndexedDB(
  slot: 'latest' | 'backup' = 'latest'
): Promise<FullGameSnapshot> {
  const snapshot: FullGameSnapshot = {
    id: slot,
    schemaVersion: SAVE_SCHEMA_VERSION,
    savedAt: new Date().toISOString(),
    entries: collectAllLocalStorageEntries(),
  };

  try {
    const db = await openSaveDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(snapshot);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Graceful fallback if IndexedDB is unavailable
  }

  return snapshot;
}

export const saveWorldSnapshotToIndexedDB = saveSnapshotToIndexedDB;

export async function loadSnapshotFromIndexedDB(
  slot: 'latest' | 'backup' = 'backup'
): Promise<FullGameSnapshot | null> {
  try {
    const db = await openSaveDb();
    const result = await new Promise<FullGameSnapshot | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(slot);
      req.onsuccess = () => resolve((req.result as FullGameSnapshot | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

export function applySnapshotEntries(entries: Record<string, string>): void {
  for (const [key, val] of Object.entries(entries)) {
    try {
      window.localStorage.setItem(key, val);
    } catch {
      // ignore quota errors
    }
  }
}

export async function clearAllSavedGameData(): Promise<void> {
  for (const key of ALL_GAME_STORAGE_KEYS) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }
  try {
    const db = await openSaveDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}
