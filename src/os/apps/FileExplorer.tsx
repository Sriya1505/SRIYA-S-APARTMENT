import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  ClipboardPaste,
  Copy,
  Download,
  Edit3,
  FileCode2,
  FileImage,
  FilePlus2,
  FileText,
  Folder,
  FolderInput,
  FolderPlus,
  HardDrive,
  Info,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useOS } from '../OSContext';
import { VfsNode } from '../osTypes';
import {
  DESKTOP_ID,
  DOCUMENTS_ID,
  DOWNLOADS_ID,
  HOME_ID,
  MUSIC_ID,
  PERSONAL_ID,
  PICTURES_ID,
  PROJECTS_ID,
  PROTECTED_FOLDER_IDS,
  ROOT_ID,
  getVfsPath,
  isImageFileName,
} from '../vfs';

const QUICK_PLACES = [
  { id: DESKTOP_ID, label: 'Desktop', icon: '🖥️' },
  { id: DOCUMENTS_ID, label: 'Documents', icon: '📄' },
  { id: DOWNLOADS_ID, label: 'Downloads', icon: '⬇️' },
  { id: PROJECTS_ID, label: 'Projects', icon: '💻' },
  { id: PICTURES_ID, label: 'Pictures', icon: '🖼️' },
  { id: MUSIC_ID, label: 'Music', icon: '🎵' },
  { id: PERSONAL_ID, label: 'Personal', icon: '💖' },
];

export const FileExplorer: React.FC = () => {
  const {
    vfsNodes,
    createFolder,
    createFile,
    renameNode,
    moveNode,
    copyNode,
    deleteNode,
    openFileInEditor,
    openFileInTextEditor,
    openImageInViewer,
  } = useOS();

  const [cwdId, setCwdId] = useState(HOME_ID);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'type' | 'modified'>('name');
  const [newName, setNewName] = useState('');
  const [createMode, setCreateMode] = useState<'file' | 'folder' | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [movingId, setMovingId] = useState<string | null>(null);
  const [clipboardNode, setClipboardNode] = useState<VfsNode | null>(null);
  const [propsNode, setPropsNode] = useState<VfsNode | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const currentFolder = vfsNodes.find((n) => n.id === cwdId);

  const breadcrumbs = useMemo(() => {
    const map = new Map(vfsNodes.map((n) => [n.id, n]));
    const chain: VfsNode[] = [];
    let cur = map.get(cwdId);
    while (cur) {
      chain.unshift(cur);
      cur = cur.parentId ? map.get(cur.parentId) : undefined;
    }
    return chain;
  }, [vfsNodes, cwdId]);

  const allFolders = useMemo(
    () =>
      vfsNodes
        .filter((n) => n.type === 'folder' && n.id !== ROOT_ID)
        .sort((a, b) => getVfsPath(vfsNodes, a.id).localeCompare(getVfsPath(vfsNodes, b.id))),
    [vfsNodes]
  );

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? vfsNodes.filter((n) => n.id !== ROOT_ID && n.name.toLowerCase().includes(q))
      : vfsNodes.filter((n) => n.parentId === cwdId);
    return [...list].sort((a, b) => {
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
      if (sortBy === 'modified') return b.updatedAt - a.updatedAt;
      if (sortBy === 'type') {
        const extA = a.name.split('.').pop() || '';
        const extB = b.name.split('.').pop() || '';
        return extA.localeCompare(extB) || a.name.localeCompare(b.name);
      }
      return a.name.localeCompare(b.name);
    });
  }, [vfsNodes, cwdId, search, sortBy]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !createMode) return;
    if (createMode === 'folder') {
      await createFolder(cwdId, newName);
    } else {
      await createFile(cwdId, newName, '');
    }
    setNewName('');
    setCreateMode(null);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    for (const file of Array.from(files)) {
      if (file.type.startsWith('image/') || isImageFileName(file.name)) {
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result ?? ''));
          reader.readAsDataURL(file);
        });
        await createFile(cwdId, file.name, dataUrl, 'text', file.type || 'image/png');
      } else {
        const text = await file.text();
        await createFile(cwdId, file.name, text);
      }
    }
    e.target.value = '';
  };

  const handleDownload = (name: string, content: string, mimeType?: string) => {
    if (mimeType?.startsWith('image/') && content.startsWith('data:')) {
      const a = document.createElement('a');
      a.href = content;
      a.download = name;
      a.click();
      return;
    }
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openFileSmart = (node: VfsNode) => {
    if (node.type === 'folder') {
      setCwdId(node.id);
      return;
    }
    if (node.mimeType?.startsWith('image/') || isImageFileName(node.name)) {
      openImageInViewer(node.id);
    } else if (node.name.endsWith('.txt') || node.name.endsWith('.md')) {
      openFileInTextEditor(node.id);
    } else {
      openFileInEditor(node.id);
    }
  };

  return (
    <div className="flex h-full bg-[#FFF8F5] text-[#303B60] text-xs relative">
      {/* Left Quick-Access Sidebar */}
      <aside className="w-40 shrink-0 bg-[#FFEBF4]/60 border-r border-[#FF9FCB]/40 p-2 flex flex-col gap-1 overflow-y-auto">
        <div className="px-2 py-1 rounded-lg bg-[#303B60] text-white font-pixel text-[8px] flex items-center gap-1 mb-1">
          <HardDrive className="w-3 h-3 text-[#A8D8FF]" /> VIRTUAL DISK
        </div>
        <button
          type="button"
          onClick={() => {
            setCwdId(HOME_ID);
            setSearch('');
          }}
          className={`px-2.5 py-1.5 rounded-xl text-left font-bold flex items-center gap-2 transition ${
            cwdId === HOME_ID && !search ? 'bg-white shadow-sm text-[#FF6FAD]' : 'hover:bg-white/70'
          }`}
        >
          <span>🏠</span>
          <span>Home</span>
        </button>
        {QUICK_PLACES.map((pl) => (
          <button
            key={pl.id}
            type="button"
            onClick={() => {
              setCwdId(pl.id);
              setSearch('');
            }}
            className={`px-2.5 py-1.5 rounded-xl text-left font-semibold flex items-center gap-2 transition ${
              cwdId === pl.id && !search ? 'bg-white shadow-sm text-[#FF6FAD]' : 'hover:bg-white/70'
            }`}
          >
            <span>{pl.icon}</span>
            <span className="truncate">{pl.label}</span>
          </button>
        ))}
      </aside>

      {/* Main Right Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Toolbar */}
        <div className="p-2.5 bg-gradient-to-r from-[#FFEBF4] to-[#E6F4FF] border-b border-[#FF9FCB]/40 flex flex-wrap items-center justify-between gap-2">
          {/* Clickable Breadcrumbs */}
          <div className="flex items-center gap-1 min-w-0 flex-wrap">
            <button
              type="button"
              disabled={!currentFolder?.parentId}
              onClick={() => currentFolder?.parentId && setCwdId(currentFolder.parentId)}
              className="p-1.5 rounded-lg bg-white border border-[#CDBBFF] disabled:opacity-40 hover:bg-[#FF9FCB]/20"
              title="Up one folder"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-center gap-0.5 px-2 py-1 rounded-lg bg-white border border-[#D9EEFF] font-mono text-[11px] flex-wrap">
              {breadcrumbs.map((b, i) => (
                <React.Fragment key={b.id}>
                  {i > 0 && <span className="opacity-40">/</span>}
                  <button
                    type="button"
                    onClick={() => {
                      setCwdId(b.id);
                      setSearch('');
                    }}
                    className="hover:text-[#FF6FAD] font-semibold"
                  >
                    {b.id === ROOT_ID ? 'root' : b.name}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 opacity-50" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="pl-7 pr-2 py-1 rounded-lg bg-white border border-[#D9EEFF] text-[11px] w-28 focus:outline-none focus:border-[#FF6FAD]"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'name' | 'type' | 'modified')}
              className="px-2 py-1 rounded-lg bg-white border border-[#D9EEFF] text-[10px] font-bold"
              title="Sort files"
            >
              <option value="name">Sort: Name</option>
              <option value="type">Sort: Type</option>
              <option value="modified">Sort: Modified</option>
            </select>
            <button
              type="button"
              onClick={() => setCreateMode('folder')}
              className="px-2 py-1 rounded-lg bg-white border border-[#CDBBFF] hover:bg-[#CDBBFF]/25 flex items-center gap-1 font-semibold"
            >
              <FolderPlus className="w-3.5 h-3.5 text-[#75BDF5]" /> Folder
            </button>
            <button
              type="button"
              onClick={() => setCreateMode('file')}
              className="px-2 py-1 rounded-lg bg-white border border-[#FF9FCB] hover:bg-[#FF9FCB]/25 flex items-center gap-1 font-semibold"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-[#FF6FAD]" /> File
            </button>
            {clipboardNode && (
              <button
                type="button"
                onClick={async () => {
                  await copyNode(clipboardNode.id, cwdId);
                }}
                className="px-2 py-1 rounded-lg bg-[#7CE0B8] text-[#114B36] flex items-center gap-1 font-bold"
                title={`Paste copy of ${clipboardNode.name} here`}
              >
                <ClipboardPaste className="w-3.5 h-3.5" /> Paste
              </button>
            )}
            <button
              type="button"
              onClick={() => uploadInputRef.current?.click()}
              className="px-2 py-1 rounded-lg bg-[#303B60] text-white flex items-center gap-1 font-semibold hover:brightness-110"
            >
              <Upload className="w-3.5 h-3.5" /> Upload
            </button>
            <input
              ref={uploadInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleUpload}
            />
          </div>
        </div>

        {/* Inline Create Bar */}
        {createMode && (
          <form
            onSubmit={handleCreateSubmit}
            className="px-3 py-2 bg-[#F7EFFF] border-b border-[#CDBBFF]/50 flex items-center gap-2"
          >
            <span className="font-pixel text-[10px] text-[#FF6FAD]">
              NEW {createMode.toUpperCase()}:
            </span>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={createMode === 'folder' ? 'my-folder' : 'index.html or main.py'}
              autoFocus
              className="flex-1 px-2.5 py-1 rounded-lg bg-white border border-[#FF9FCB] text-xs focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-1 rounded-lg bg-[#FF6FAD] text-white font-pixel text-[10px]"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setCreateMode(null)}
              className="px-2 py-1 text-xs opacity-70"
            >
              Cancel
            </button>
          </form>
        )}

        {/* File List */}
        <div className="flex-1 overflow-y-auto p-3">
          {visibleItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-60 text-center gap-2">
              <Folder className="w-10 h-10 text-[#CDBBFF]" />
              <div className="font-pixel text-[11px]">This folder is empty</div>
              <p className="text-[11px]">
                Create a folder, create a file, or upload files/images from your computer.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {visibleItems.map((node) => {
                const isProtected = PROTECTED_FOLDER_IDS.has(node.id);
                const isImg = node.mimeType?.startsWith('image/') || isImageFileName(node.name);
                return (
                  <div
                    key={node.id}
                    className="flex flex-col gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#D9EEFF] hover:border-[#FF9FCB] transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer"
                        onClick={() => openFileSmart(node)}
                      >
                        {node.type === 'folder' ? (
                          <Folder className="w-4 h-4 text-[#75BDF5] fill-[#A8D8FF]/50 shrink-0" />
                        ) : isImg ? (
                          <FileImage className="w-4 h-4 text-[#9C83F0] shrink-0" />
                        ) : node.name.endsWith('.txt') || node.name.endsWith('.md') ? (
                          <FileText className="w-4 h-4 text-[#5CC99F] shrink-0" />
                        ) : (
                          <FileCode2 className="w-4 h-4 text-[#FF6FAD] shrink-0" />
                        )}

                        {renamingId === node.id ? (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              await renameNode(node.id, renameText);
                              setRenamingId(null);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-1 flex-1"
                          >
                            <input
                              type="text"
                              value={renameText}
                              onChange={(e) => setRenameText(e.target.value)}
                              autoFocus
                              className="px-2 py-0.5 rounded bg-[#F7EFFF] border border-[#FF6FAD] text-xs flex-1"
                            />
                            <button
                              type="submit"
                              className="px-2 py-0.5 rounded bg-[#FF6FAD] text-white text-[10px]"
                            >
                              Save
                            </button>
                          </form>
                        ) : (
                          <div className="min-w-0">
                            <div className="font-mono font-semibold truncate">{node.name}</div>
                            <div className="text-[10px] opacity-55">
                              {node.type === 'folder'
                                ? 'Folder'
                                : `${(node.content ?? '').length} bytes · ${new Date(
                                    node.updatedAt
                                  ).toLocaleTimeString()}`}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPropsNode(node)}
                          className="p-1.5 rounded-lg hover:bg-[#F7EFFF] text-[#6A739C]"
                          title="Properties"
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setClipboardNode(node)}
                          className="p-1.5 rounded-lg hover:bg-[#E6F4FF] text-[#303B60]"
                          title="Copy item"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        {node.type === 'file' && (
                          <button
                            type="button"
                            onClick={() =>
                              handleDownload(node.name, node.content ?? '', node.mimeType)
                            }
                            className="p-1.5 rounded-lg hover:bg-[#D9EEFF] text-[#303B60]"
                            title="Download file"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {!isProtected && (
                          <>
                            <button
                              type="button"
                              onClick={() => setMovingId(movingId === node.id ? null : node.id)}
                              className="p-1.5 rounded-lg hover:bg-[#E6F4FF] text-[#303B60]"
                              title="Move to folder"
                            >
                              <FolderInput className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRenamingId(node.id);
                                setRenameText(node.name);
                              }}
                              className="p-1.5 rounded-lg hover:bg-[#F7EFFF] text-[#303B60]"
                              title="Rename"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteNode(node.id)}
                              className="p-1.5 rounded-lg hover:bg-[#FFE4F0] text-[#FF6FAD]"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Move Destination Picker */}
                    {movingId === node.id && (
                      <div className="flex items-center gap-2 pt-1.5 border-t border-[#D9EEFF]">
                        <span className="text-[10px] font-bold text-[#75BDF5]">Move to:</span>
                        <select
                          defaultValue={node.parentId ?? HOME_ID}
                          onChange={async (e) => {
                            await moveNode(node.id, e.target.value);
                            setMovingId(null);
                          }}
                          className="flex-1 px-2 py-0.5 rounded-lg bg-[#F7EFFF] border border-[#CDBBFF] text-[11px]"
                        >
                          {allFolders.map((dir) => (
                            <option key={dir.id} value={dir.id}>
                              {getVfsPath(vfsNodes, dir.id)}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => setMovingId(null)}
                          className="text-[10px] opacity-65"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-3 py-1.5 bg-[#F7EFFF] border-t border-[#CDBBFF]/40 text-[10px] opacity-75 flex justify-between">
          <span>
            Virtual Disk (IndexedDB){clipboardNode ? ` · Clipboard: ${clipboardNode.name}` : ''}
          </span>
          <span>{visibleItems.length} item(s)</span>
        </div>
      </div>

      {/* Properties Modal */}
      {propsNode && (
        <div
          className="absolute inset-0 z-20 bg-[#303B60]/40 flex items-center justify-center p-4"
          onClick={() => setPropsNode(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 rounded-2xl bg-white border-2 border-[#CDBBFF] shadow-xl p-4 space-y-2 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[10px] text-[#FF6FAD]">PROPERTIES</span>
              <button type="button" onClick={() => setPropsNode(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1 text-[11px]">
              <div>
                <strong>Name:</strong> {propsNode.name}
              </div>
              <div>
                <strong>Type:</strong> {propsNode.type}
                {propsNode.language ? ` (${propsNode.language})` : ''}
              </div>
              <div>
                <strong>Path:</strong> <span className="font-mono">{getVfsPath(vfsNodes, propsNode.id)}</span>
              </div>
              {propsNode.type === 'file' && (
                <div>
                  <strong>Size:</strong> {(propsNode.content ?? '').length} bytes
                </div>
              )}
              <div>
                <strong>Created:</strong> {new Date(propsNode.createdAt).toLocaleString()}
              </div>
              <div>
                <strong>Modified:</strong> {new Date(propsNode.updatedAt).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
