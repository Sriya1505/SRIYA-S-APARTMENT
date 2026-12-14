import React, { useEffect, useMemo, useState } from 'react';
import { Download, FilePlus2, FileText, Replace, Save, Search, Trash2, X } from 'lucide-react';
import { useOS } from '../OSContext';
import { DOCUMENTS_ID } from '../vfs';

export const TextEditorApp: React.FC = () => {
  const {
    vfsNodes,
    activeTextFileId,
    setActiveTextFileId,
    createFile,
    saveFile,
    deleteNode,
  } = useOS();

  const textFiles = useMemo(
    () =>
      vfsNodes
        .filter((n) => n.type === 'file' && !n.mimeType?.startsWith('image/'))
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [vfsNodes]
  );

  const [openTabIds, setOpenTabIds] = useState<string[]>([]);
  const activeFile = textFiles.find((f) => f.id === activeTextFileId) ?? textFiles[0] ?? null;

  useEffect(() => {
    if (activeFile) {
      setOpenTabIds((prev) => (prev.includes(activeFile.id) ? prev : [...prev, activeFile.id]));
    }
  }, [activeFile?.id]);

  const [content, setContent] = useState('');
  const [dirty, setDirty] = useState(false);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [findOpen, setFindOpen] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');

  useEffect(() => {
    setContent(activeFile?.content ?? '');
    setDirty(false);
  }, [activeFile?.id]);

  // Autosave text document to IndexedDB
  useEffect(() => {
    if (!activeFile || !dirty) return;
    const t = window.setTimeout(async () => {
      await saveFile(activeFile.id, content, true);
      setDirty(false);
    }, 1000);
    return () => window.clearTimeout(t);
  }, [activeFile, content, dirty, saveFile]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = newName.trim();
    if (!raw) return;
    const name = raw.includes('.') ? raw : `${raw}.txt`;
    const created = await createFile(DOCUMENTS_ID, name, '', 'text');
    if (created) {
      setActiveTextFileId(created.id);
      setNewName('');
      setCreating(false);
    }
  };

  const handleDownload = () => {
    if (!activeFile) return;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReplaceAll = () => {
    if (!findQuery) return;
    setContent((prev) => prev.split(findQuery).join(replaceQuery));
    setDirty(true);
  };

  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const chars = content.length;

  const openTabs = openTabIds
    .map((id) => textFiles.find((f) => f.id === id))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));

  return (
    <div className="flex h-full bg-[#FFF8F5] text-[#303B60] text-xs">
      <aside className="w-48 shrink-0 bg-[#E6F4FF]/50 border-r border-[#A8D8FF]/50 flex flex-col">
        <div className="p-2.5 border-b border-[#A8D8FF]/40 flex items-center justify-between">
          <span className="font-pixel text-[10px] text-[#303B60]">DOCUMENTS</span>
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className="p-1 rounded-lg bg-[#75BDF5]/25 hover:bg-[#75BDF5]/40 text-[#303B60]"
            title="New document"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {creating && (
          <form onSubmit={handleCreate} className="p-2 border-b border-[#A8D8FF]/40 space-y-1.5">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="notes.md or essay.txt"
              autoFocus
              className="w-full px-2 py-1 rounded-lg bg-white border border-[#75BDF5] text-xs"
            />
            <button
              type="submit"
              className="w-full py-1 rounded-lg bg-[#75BDF5] text-white font-pixel text-[9px]"
            >
              Create
            </button>
          </form>
        )}

        <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
          {textFiles.length === 0 ? (
            <div className="p-3 text-center opacity-55 text-[11px]">
              No documents yet. Click + to create a `.txt` or `.md` file.
            </div>
          ) : (
            textFiles.map((f) => (
              <div
                key={f.id}
                onClick={() => setActiveTextFileId(f.id)}
                className={`group flex items-center justify-between px-2 py-1.5 rounded-xl cursor-pointer ${
                  activeFile?.id === f.id
                    ? 'bg-white shadow-sm border border-[#75BDF5]'
                    : 'hover:bg-white/60'
                }`}
              >
                <div className="flex items-center gap-1.5 truncate">
                  <FileText className="w-3.5 h-3.5 text-[#75BDF5] shrink-0" />
                  <span className="truncate font-medium">{f.name}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNode(f.id);
                    setOpenTabIds((prev) => prev.filter((id) => id !== f.id));
                  }}
                  className="opacity-0 group-hover:opacity-100 text-[#FF6FAD]"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Multi-Document Tab Strip */}
        {openTabs.length > 0 && (
          <div className="px-2 pt-1.5 bg-[#F2F8FF] border-b border-[#D9EEFF] flex items-center gap-1 overflow-x-auto">
            {openTabs.map((tab) => (
              <div
                key={tab.id}
                onClick={() => setActiveTextFileId(tab.id)}
                className={`px-2.5 py-1 rounded-t-xl text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  activeFile?.id === tab.id
                    ? 'bg-white border border-b-0 border-[#A8D8FF] text-[#303B60]'
                    : 'bg-[#E6F4FF]/70 opacity-70 hover:opacity-100'
                }`}
              >
                <span className="truncate max-w-[120px]">{tab.name}</span>
                {activeFile?.id === tab.id && dirty && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF6FAD]" />
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const next = openTabIds.filter((id) => id !== tab.id);
                    setOpenTabIds(next);
                    if (activeFile?.id === tab.id) {
                      setActiveTextFileId(next[next.length - 1] ?? null);
                    }
                  }}
                  className="hover:text-[#FF6FAD]"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {activeFile ? (
          <>
            <div className="px-3 py-2 bg-white border-b border-[#D9EEFF] flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold truncate">
                {activeFile.name} {dirty ? '•' : ''}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] opacity-60">
                  {words} words · {chars} chars
                </span>
                <button
                  type="button"
                  onClick={() => setFindOpen((v) => !v)}
                  className="px-2 py-1 rounded-lg bg-[#F7EFFF] font-bold flex items-center gap-1 text-[10px]"
                >
                  <Search className="w-3 h-3" /> Find
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await saveFile(activeFile.id, content, false);
                    setDirty(false);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#FFEBF4] text-[#FF6FAD] font-bold flex items-center gap-1 text-[10px]"
                >
                  <Save className="w-3 h-3" /> Save
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-2.5 py-1 rounded-lg bg-[#E6F4FF] text-[#303B60] font-bold flex items-center gap-1 text-[10px]"
                >
                  <Download className="w-3 h-3" /> Export
                </button>
              </div>
            </div>

            {findOpen && (
              <div className="px-3 py-1.5 bg-[#FFF0F7] border-b border-[#FF9FCB]/40 flex flex-wrap items-center gap-1.5">
                <input
                  type="text"
                  value={findQuery}
                  onChange={(e) => setFindQuery(e.target.value)}
                  placeholder="Find text..."
                  className="px-2 py-1 rounded-lg bg-white border border-[#CDBBFF] text-[11px]"
                />
                <input
                  type="text"
                  value={replaceQuery}
                  onChange={(e) => setReplaceQuery(e.target.value)}
                  placeholder="Replace with..."
                  className="px-2 py-1 rounded-lg bg-white border border-[#CDBBFF] text-[11px]"
                />
                <button
                  type="button"
                  onClick={handleReplaceAll}
                  className="px-2.5 py-1 rounded-lg bg-[#FF6FAD] text-white font-bold text-[10px] flex items-center gap-1"
                >
                  <Replace className="w-3 h-3" /> Replace All
                </button>
              </div>
            )}

            <textarea
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setDirty(true);
              }}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
                  e.preventDefault();
                  void saveFile(activeFile.id, content, false);
                  setDirty(false);
                }
              }}
              placeholder="Start typing your document... (Ctrl+S to save)"
              className="flex-1 p-4 bg-[#FFF8F5] text-sm leading-relaxed focus:outline-none resize-none"
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center opacity-60 gap-2">
            <FileText className="w-10 h-10 text-[#75BDF5]" />
            <div className="font-pixel text-xs">Pastel Text Editor</div>
            <p className="text-xs max-w-xs">
              Create or select any `.txt` or `.md` document from your IndexedDB virtual filesystem.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
