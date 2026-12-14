import {
  FullGameSnapshot,
  SAVE_SCHEMA_VERSION,
  applySnapshotEntries,
  collectAllLocalStorageEntries,
  saveSnapshotToIndexedDB,
} from '../world/saveManager';

const LAST_SYNC_KEY = 'sriyas-world-last-sync-iso';
const VFS_DB_NAME = 'dream-apartment-os-vfs';
const VFS_STORE_NAME = 'nodes';

export interface CrossDeviceSaveBundle {
  schemaVersion: number;
  savedAt: string; // ISO 8601 timestamp
  deviceLabel: string;
  entries: Record<string, string>;
  vfsNodes: unknown[];
}

export type SaveConflictStatus =
  | { status: 'no-conflict'; winner: 'remote' | 'local' | 'equal' }
  | {
      status: 'conflict-remote-older';
      localSavedAt: string;
      remoteSavedAt: string;
    };

/** Reads all IndexedDB virtual computer files so PC work syncs across devices too */
async function exportVfsNodes(): Promise<unknown[]> {
  try {
    return await new Promise<unknown[]>((resolve) => {
      const req = window.indexedDB.open(VFS_DB_NAME, 1);
      req.onerror = () => resolve([]);
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(VFS_STORE_NAME)) {
          db.close();
          resolve([]);
          return;
        }
        const tx = db.transaction(VFS_STORE_NAME, 'readonly');
        const getReq = tx.objectStore(VFS_STORE_NAME).getAll();
        getReq.onsuccess = () => {
          db.close();
          resolve(Array.isArray(getReq.result) ? getReq.result : []);
        };
        getReq.onerror = () => {
          db.close();
          resolve([]);
        };
      };
    });
  } catch {
    return [];
  }
}

async function importVfsNodes(nodes: unknown[]): Promise<void> {
  if (!Array.isArray(nodes) || nodes.length === 0) return;
  try {
    await new Promise<void>((resolve) => {
      const req = window.indexedDB.open(VFS_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(VFS_STORE_NAME)) {
          const store = db.createObjectStore(VFS_STORE_NAME, { keyPath: 'id' });
          store.createIndex('parentId', 'parentId', { unique: false });
        }
      };
      req.onerror = () => resolve();
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(VFS_STORE_NAME, 'readwrite');
        const store = tx.objectStore(VFS_STORE_NAME);
        for (const node of nodes) {
          store.put(node);
        }
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          resolve();
        };
      };
    });
  } catch {
    // ignore
  }
}

export async function createFullSyncBundle(): Promise<CrossDeviceSaveBundle> {
  const savedAt = new Date().toISOString();
  const entries = collectAllLocalStorageEntries();
  const vfsNodes = await exportVfsNodes();
  await saveSnapshotToIndexedDB('latest');
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    savedAt,
    deviceLabel: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'Mobile Phone' : 'Desktop Browser',
    entries,
    vfsNodes,
  };
}

export function getLastSyncedTimestamp(): string | null {
  try {
    return window.localStorage.getItem(LAST_SYNC_KEY);
  } catch {
    return null;
  }
}

export function recordSyncedTimestamp(iso = new Date().toISOString()): string {
  try {
    window.localStorage.setItem(LAST_SYNC_KEY, iso);
  } catch {
    // ignore
  }
  return iso;
}

/** Never blindly overwrite a newer local save with older incoming data */
export function evaluateSaveConflict(
  localSavedAt: string | null,
  remoteBundle: CrossDeviceSaveBundle
): SaveConflictStatus {
  if (!localSavedAt) return { status: 'no-conflict', winner: 'remote' };
  const localMs = Date.parse(localSavedAt);
  const remoteMs = Date.parse(remoteBundle.savedAt);
  if (Number.isNaN(localMs) || Number.isNaN(remoteMs)) {
    return { status: 'no-conflict', winner: 'remote' };
  }
  if (remoteMs < localMs - 1000) {
    return {
      status: 'conflict-remote-older',
      localSavedAt,
      remoteSavedAt: remoteBundle.savedAt,
    };
  }
  return { status: 'no-conflict', winner: remoteMs > localMs ? 'remote' : 'equal' };
}

export async function applySyncBundle(bundle: CrossDeviceSaveBundle): Promise<void> {
  // Always take a local backup snapshot first before applying incoming save
  await saveSnapshotToIndexedDB('backup');
  applySnapshotEntries(bundle.entries);
  await importVfsNodes(bundle.vfsNodes);
  await saveSnapshotToIndexedDB('latest');
  recordSyncedTimestamp(bundle.savedAt);
}

/**
 * Optional Secure Cloud Backend Sync Adapter.
 * Uses `VITE_SYNC_API_URL` with HttpOnly session cookies (`credentials: 'include'`) —
 * NEVER stores passwords or auth tokens in localStorage!
 */
export const CLOUD_SYNC_API_URL: string =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SYNC_API_URL ?? '';

export function isCloudSyncBackendConfigured(): boolean {
  return Boolean(CLOUD_SYNC_API_URL.trim());
}

export async function cloudSignInSession(email: string, password: string): Promise<{ ok: boolean; message: string }> {
  if (!isCloudSyncBackendConfigured()) {
    return {
      ok: false,
      message:
        'Cloud Sync backend is not configured yet (set VITE_SYNC_API_URL). Use Encrypted Save Export/Import below or deploy server/cloud-sync-api.example.ts.',
    };
  }
  try {
    const res = await fetch(`${CLOUD_SYNC_API_URL}/auth/login`, {
      method: 'POST',
      credentials: 'include', // HttpOnly secure session cookie — never stored in localStorage!
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) return { ok: false, message: `Authentication failed (${res.status}).` };
    return { ok: true, message: 'Signed in securely with HttpOnly session!' };
  } catch {
    return { ok: false, message: 'Could not reach Cloud Sync server.' };
  }
}

export async function cloudUploadSave(): Promise<{ ok: boolean; message: string; savedAt?: string }> {
  if (!isCloudSyncBackendConfigured()) {
    return { ok: false, message: 'Cloud Sync server URL (VITE_SYNC_API_URL) not configured.' };
  }
  const bundle = await createFullSyncBundle();
  try {
    const res = await fetch(`${CLOUD_SYNC_API_URL}/saves/latest`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bundle),
    });
    if (!res.ok) return { ok: false, message: `Cloud upload failed (${res.status}).` };
    recordSyncedTimestamp(bundle.savedAt);
    return { ok: true, message: 'Synced to cloud successfully!', savedAt: bundle.savedAt };
  } catch {
    return { ok: false, message: 'Network error while uploading cloud save.' };
  }
}

export async function cloudFetchSave(): Promise<{
  ok: boolean;
  bundle?: CrossDeviceSaveBundle;
  message: string;
}> {
  if (!isCloudSyncBackendConfigured()) {
    return { ok: false, message: 'Cloud Sync server URL (VITE_SYNC_API_URL) not configured.' };
  }
  try {
    const res = await fetch(`${CLOUD_SYNC_API_URL}/saves/latest`, {
      method: 'GET',
      credentials: 'include',
    });
    if (!res.ok) return { ok: false, message: `Cloud fetch failed (${res.status}).` };
    const bundle = (await res.json()) as CrossDeviceSaveBundle;
    return { ok: true, bundle, message: 'Fetched cloud save.' };
  } catch {
    return { ok: false, message: 'Network error while fetching cloud save.' };
  }
}

export type { FullGameSnapshot };
