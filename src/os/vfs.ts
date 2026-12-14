import { CodeFileLang, VfsNode } from './osTypes';

const DB_NAME = 'dream-apartment-os-vfs';
const DB_VERSION = 1;
const STORE_NAME = 'nodes';

export const ROOT_ID = 'root';
export const HOME_ID = 'home';
export const DESKTOP_ID = 'desktop-dir';
export const DOCUMENTS_ID = 'notes-dir'; // Preserves existing IndexedDB documents folder ID
export const NOTES_DIR_ID = DOCUMENTS_ID;
export const DOWNLOADS_ID = 'downloads-dir';
export const PROJECTS_ID = 'projects';
export const PICTURES_ID = 'pictures-dir';
export const MUSIC_ID = 'music-dir';
export const PERSONAL_ID = 'personal-dir';

export const PROTECTED_FOLDER_IDS = new Set([
  ROOT_ID,
  HOME_ID,
  DESKTOP_ID,
  DOCUMENTS_ID,
  DOWNLOADS_ID,
  PROJECTS_ID,
  PICTURES_ID,
  MUSIC_ID,
  PERSONAL_ID,
]);

export function detectLanguageFromName(filename: string): CodeFileLang {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
  if (lower.endsWith('.css')) return 'css';
  if (lower.endsWith('.ts') || lower.endsWith('.tsx')) return 'typescript';
  if (lower.endsWith('.js') || lower.endsWith('.mjs') || lower.endsWith('.jsx')) return 'javascript';
  if (lower.endsWith('.py')) return 'python';
  if (lower.endsWith('.java')) return 'java';
  if (lower.endsWith('.cpp') || lower.endsWith('.cc') || lower.endsWith('.cxx') || lower.endsWith('.hpp')) return 'cpp';
  if (lower.endsWith('.c') || lower.endsWith('.h')) return 'c';
  if (lower.endsWith('.sql')) return 'sql';
  if (lower.endsWith('.md') || lower.endsWith('.markdown')) return 'markdown';
  if (lower.endsWith('.json')) return 'json';
  return 'text';
}

export function isImageFileName(filename: string): boolean {
  return /\.(png|jpe?g|gif|webp|svg)$/i.test(filename);
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('parentId', 'parentId', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getAllFromDb(db: IDBDatabase): Promise<VfsNode[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result as VfsNode[]);
    req.onerror = () => reject(req.error);
  });
}

async function putNodeToDb(db: IDBDatabase, node: VfsNode): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(node);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function deleteNodesFromDb(db: IDBDatabase, ids: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    for (const id of ids) store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Ensures clean, empty system folders exist (no hardcoded fake user files or fake commits).
 */
export async function initVfs(): Promise<VfsNode[]> {
  const db = await openDb();
  let nodes = await getAllFromDb(db);
  const now = Date.now();
  const baseFolders: VfsNode[] = [
    { id: ROOT_ID, name: '/', type: 'folder', parentId: null, createdAt: now, updatedAt: now },
    { id: HOME_ID, name: 'home', type: 'folder', parentId: ROOT_ID, createdAt: now, updatedAt: now },
    { id: DESKTOP_ID, name: 'Desktop', type: 'folder', parentId: HOME_ID, createdAt: now, updatedAt: now },
    { id: DOCUMENTS_ID, name: 'Documents', type: 'folder', parentId: HOME_ID, createdAt: now, updatedAt: now },
    { id: DOWNLOADS_ID, name: 'Downloads', type: 'folder', parentId: HOME_ID, createdAt: now, updatedAt: now },
    { id: PROJECTS_ID, name: 'Projects', type: 'folder', parentId: HOME_ID, createdAt: now, updatedAt: now },
    { id: PICTURES_ID, name: 'Pictures', type: 'folder', parentId: HOME_ID, createdAt: now, updatedAt: now },
    { id: MUSIC_ID, name: 'Music', type: 'folder', parentId: HOME_ID, createdAt: now, updatedAt: now },
    { id: PERSONAL_ID, name: 'Personal', type: 'folder', parentId: HOME_ID, createdAt: now, updatedAt: now },
  ];

  let seeded = false;
  for (const base of baseFolders) {
    if (!nodes.some((n) => n.id === base.id)) {
      await putNodeToDb(db, base);
      seeded = true;
    }
  }
  if (seeded) {
    nodes = await getAllFromDb(db);
  }
  return nodes;
}

export async function vfsCreateFolder(parentId: string, name: string): Promise<VfsNode> {
  const db = await openDb();
  const now = Date.now();
  const node: VfsNode = {
    id: `dir-${now}-${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim(),
    type: 'folder',
    parentId,
    createdAt: now,
    updatedAt: now,
  };
  await putNodeToDb(db, node);
  return node;
}

export async function vfsCreateFile(
  parentId: string,
  name: string,
  content = '',
  language?: CodeFileLang,
  mimeType?: string
): Promise<VfsNode> {
  const db = await openDb();
  const now = Date.now();
  const trimmed = name.trim();
  const node: VfsNode = {
    id: `file-${now}-${Math.random().toString(36).slice(2, 7)}`,
    name: trimmed,
    type: 'file',
    parentId,
    content,
    language: language ?? detectLanguageFromName(trimmed),
    mimeType,
    createdAt: now,
    updatedAt: now,
  };
  await putNodeToDb(db, node);
  return node;
}

export async function vfsUpdateFile(node: VfsNode, content: string): Promise<VfsNode> {
  const db = await openDb();
  const updated: VfsNode = {
    ...node,
    content,
    updatedAt: Date.now(),
  };
  await putNodeToDb(db, updated);
  return updated;
}

export async function vfsRenameNode(node: VfsNode, newName: string): Promise<VfsNode> {
  const db = await openDb();
  const trimmed = newName.trim();
  const updated: VfsNode = {
    ...node,
    name: trimmed,
    language: node.type === 'file' ? detectLanguageFromName(trimmed) : undefined,
    updatedAt: Date.now(),
  };
  await putNodeToDb(db, updated);
  return updated;
}

export async function vfsMoveNode(
  allNodes: VfsNode[],
  node: VfsNode,
  newParentId: string
): Promise<VfsNode | null> {
  if (PROTECTED_FOLDER_IDS.has(node.id) || node.id === newParentId) return null;
  // Prevent moving a folder into its own descendant
  if (node.type === 'folder') {
    const map = new Map(allNodes.map((n) => [n.id, n]));
    let cur = map.get(newParentId);
    while (cur) {
      if (cur.id === node.id) return null;
      cur = cur.parentId ? map.get(cur.parentId) : undefined;
    }
  }
  const db = await openDb();
  const updated: VfsNode = {
    ...node,
    parentId: newParentId,
    updatedAt: Date.now(),
  };
  await putNodeToDb(db, updated);
  return updated;
}

export async function vfsCopyNodeRecursive(
  allNodes: VfsNode[],
  source: VfsNode,
  destParentId: string,
  newName?: string
): Promise<VfsNode[]> {
  if (source.type === 'folder') {
    const map = new Map(allNodes.map((n) => [n.id, n]));
    let cur = map.get(destParentId);
    while (cur) {
      if (cur.id === source.id) return [];
      cur = cur.parentId ? map.get(cur.parentId) : undefined;
    }
  }
  const db = await openDb();
  const created: VfsNode[] = [];
  const now = Date.now();

  const cloneBranch = async (node: VfsNode, targetParentId: string, overrideName?: string) => {
    const baseName = overrideName ?? node.name;
    const dupExists = allNodes.some((n) => n.parentId === targetParentId && n.name === baseName);
    const finalName = dupExists && !overrideName ? `copy_${baseName}` : baseName;
    const copy: VfsNode = {
      ...node,
      id: `${node.type === 'folder' ? 'dir' : 'file'}-${now}-${Math.random().toString(36).slice(2, 7)}`,
      name: finalName,
      parentId: targetParentId,
      createdAt: now,
      updatedAt: now,
    };
    await putNodeToDb(db, copy);
    created.push(copy);
    if (node.type === 'folder') {
      const children = allNodes.filter((n) => n.parentId === node.id);
      for (const child of children) {
        await cloneBranch(child, copy.id);
      }
    }
  };

  await cloneBranch(source, destParentId, newName);
  return created;
}

export async function vfsDeleteNodeRecursive(allNodes: VfsNode[], targetId: string): Promise<string[]> {
  if (PROTECTED_FOLDER_IDS.has(targetId)) return [];
  const toDelete = new Set<string>([targetId]);
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const n of allNodes) {
      if (n.parentId && toDelete.has(n.parentId) && !toDelete.has(n.id)) {
        toDelete.add(n.id);
        expanded = true;
      }
    }
  }
  const ids = Array.from(toDelete);
  const db = await openDb();
  await deleteNodesFromDb(db, ids);
  return ids;
}

export function getVfsPath(allNodes: VfsNode[], nodeId: string): string {
  const map = new Map(allNodes.map((n) => [n.id, n]));
  const parts: string[] = [];
  let cur = map.get(nodeId);
  while (cur && cur.parentId !== null) {
    parts.unshift(cur.name);
    cur = map.get(cur.parentId);
  }
  return '/' + parts.join('/');
}

/** Resolve relative or absolute path segments from a given cwdId */
export function resolveVfsPath(allNodes: VfsNode[], cwdId: string, rawPath: string): VfsNode | null {
  const cleaned = rawPath.trim();
  if (!cleaned || cleaned === '~') return allNodes.find((n) => n.id === HOME_ID) ?? null;
  if (cleaned === '/') return allNodes.find((n) => n.id === ROOT_ID) ?? null;

  let currentId = cleaned.startsWith('/') ? ROOT_ID : cleaned.startsWith('~/') ? HOME_ID : cwdId;
  const trimmedPath = cleaned.replace(/^~\/?/, '').replace(/^\/+/, '');
  const segments = trimmedPath.split('/').filter(Boolean);

  for (const seg of segments) {
    if (seg === '.') continue;
    if (seg === '..') {
      const cur = allNodes.find((n) => n.id === currentId);
      if (cur?.parentId) currentId = cur.parentId;
      continue;
    }
    const exact = allNodes.find((n) => n.parentId === currentId && n.name === seg);
    const ci =
      exact ??
      allNodes.find(
        (n) => n.parentId === currentId && n.name.toLowerCase() === seg.toLowerCase()
      );
    if (!ci) return null;
    currentId = ci.id;
  }

  return allNodes.find((n) => n.id === currentId) ?? null;
}

export const ComputerFileSystem = {
  initVfs,
  vfsCreateFolder,
  vfsCreateFile,
  vfsUpdateFile,
  vfsRenameNode,
  vfsMoveNode,
  vfsCopyNodeRecursive,
  vfsDeleteNodeRecursive,
  getVfsPath,
  resolveVfsPath,
  detectLanguageFromName,
  isImageFileName,
};
