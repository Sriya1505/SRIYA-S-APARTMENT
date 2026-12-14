import React, { useMemo, useState } from 'react';
import { Download, FileText, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { useOS } from '../OSContext';

const NOTE_CATEGORIES = ['Study', 'Coding', 'Personal', 'Ideas', 'Books'];

export const NotesApp: React.FC = () => {
  const { notes, createNote, updateNote, deleteNote } = useOS();
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...notes]
      .filter((n) => {
        if (catFilter !== 'All' && (n.category || 'Study') !== catFilter) return false;
        if (q && !`${n.title} ${n.body} ${n.category || ''}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      });
  }, [notes, query, catFilter]);

  const activeNote = notes.find((n) => n.id === selectedId) ?? filtered[0] ?? null;

  const handleNew = () => {
    const created = createNote(catFilter === 'All' ? 'Study' : catFilter);
    setSelectedId(created.id);
  };

  const insertFormat = (snippet: string) => {
    if (!activeNote) return;
    const sep = activeNote.body && !activeNote.body.endsWith('\n') ? '\n' : '';
    updateNote(activeNote.id, { body: `${activeNote.body}${sep}${snippet}` });
  };

  const exportNote = (ext: 'txt' | 'md') => {
    if (!activeNote) return;
    const content = ext === 'md' ? `# ${activeNote.title}\n\n${activeNote.body}` : `${activeNote.title}\n\n${activeNote.body}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(activeNote.title || 'note').replace(/[^a-z0-9-_]+/gi, '_')}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-full bg-[#FFF8F5] text-[#303B60] text-xs">
      {/* Left Note List */}
      <aside className="w-56 shrink-0 border-r border-[#FF9FCB]/40 bg-[#FFEBF4]/55 flex flex-col">
        <div className="p-2.5 border-b border-[#FF9FCB]/30 space-y-2">
          <button
            type="button"
            onClick={handleNew}
            className="w-full py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            New Note
          </button>
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes..."
              className="w-full pl-7 pr-2 py-1 rounded-lg bg-white border border-[#D9EEFF] text-[11px] focus:outline-none focus:border-[#FF6FAD]"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {(['All', ...NOTE_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                  catFilter === cat ? 'bg-[#303B60] text-white' : 'bg-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
          {filtered.length === 0 ? (
            <div className="p-3 text-center opacity-55 text-[11px]">
              No notes yet. Click &quot;New Note&quot; to start writing.
            </div>
          ) : (
            filtered.map((n) => (
              <div
                key={n.id}
                onClick={() => setSelectedId(n.id)}
                className={`group p-2 rounded-xl cursor-pointer flex items-start justify-between gap-1.5 ${
                  activeNote?.id === n.id
                    ? 'bg-white border border-[#FF6FAD] shadow-sm'
                    : 'hover:bg-white/70'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-bold truncate flex items-center gap-1">
                    {n.pinned && <Pin className="w-3 h-3 text-[#FF6FAD] shrink-0" />}
                    <span className="truncate">{n.title || 'Untitled Note'}</span>
                  </div>
                  <div className="text-[10px] opacity-60 truncate">
                    {n.body || 'Empty note...'}
                  </div>
                  <div className="text-[9px] opacity-45 mt-0.5">{n.category || 'Study'}</div>
                </div>
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    deleteNote(n.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-[#FF6FAD] hover:bg-[#FFE4F0] rounded"
                  title="Delete note"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Editor Area */}
      {activeNote ? (
        <div className="flex-1 flex flex-col p-3.5 gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="text"
              value={activeNote.title}
              onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
              placeholder="Note title..."
              className="flex-1 min-w-[140px] font-bold text-base bg-transparent focus:outline-none border-b border-[#D9EEFF] pb-1"
            />
            <select
              value={activeNote.category || 'Study'}
              onChange={(e) => updateNote(activeNote.id, { category: e.target.value })}
              className="px-2 py-1 rounded-lg bg-[#F7EFFF] text-[10px] font-bold"
            >
              {NOTE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => updateNote(activeNote.id, { pinned: !activeNote.pinned })}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                activeNote.pinned ? 'bg-[#FF6FAD] text-white' : 'bg-[#F7EFFF]'
              }`}
            >
              <Pin className="w-3 h-3" /> {activeNote.pinned ? 'Pinned' : 'Pin'}
            </button>
            <button
              type="button"
              onClick={() => exportNote('md')}
              className="px-2 py-1 rounded-lg bg-[#E6F4FF] text-[10px] font-bold flex items-center gap-1"
              title="Export as Markdown (.md)"
            >
              <Download className="w-3 h-3" /> .md
            </button>
            <button
              type="button"
              onClick={() => exportNote('txt')}
              className="px-2 py-1 rounded-lg bg-[#FFEBF4] text-[10px] font-bold flex items-center gap-1"
              title="Export as Text (.txt)"
            >
              <Download className="w-3 h-3" /> .txt
            </button>
          </div>

          {/* Formatting Toolbar */}
          <div className="flex flex-wrap items-center gap-1.5 pb-1.5 border-b border-[#EFE6F7]">
            <button
              type="button"
              onClick={() => insertFormat('# Heading')}
              className="px-2 py-0.5 rounded bg-[#F7EFFF] font-bold text-[10px]"
            >
              # Heading
            </button>
            <button
              type="button"
              onClick={() => insertFormat('• Bullet point')}
              className="px-2 py-0.5 rounded bg-[#F7EFFF] font-bold text-[10px]"
            >
              • Bullet
            </button>
            <button
              type="button"
              onClick={() => insertFormat('☐ Checklist item')}
              className="px-2 py-0.5 rounded bg-[#F7EFFF] font-bold text-[10px]"
            >
              ☐ Checklist
            </button>
            <span className="ml-auto text-[10px] font-mono text-[#5CC99F]">
              Autosaved {new Date(activeNote.updatedAt).toLocaleTimeString()}
            </span>
          </div>

          <textarea
            value={activeNote.body}
            onChange={(e) => updateNote(activeNote.id, { body: e.target.value })}
            placeholder="Write your notes, lecture summaries, or ideas..."
            className="flex-1 w-full bg-transparent text-sm leading-relaxed focus:outline-none resize-none"
          />

          <div className="flex justify-between text-[10px] opacity-55 border-t border-[#EFE6F7] pt-1">
            <span>
              Created: {new Date(activeNote.createdAt ?? activeNote.updatedAt).toLocaleString()}
            </span>
            <span>Modified: {new Date(activeNote.updatedAt).toLocaleString()}</span>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center opacity-65 gap-2">
          <FileText className="w-10 h-10 text-[#FF9FCB]" />
          <div className="font-pixel text-xs">No Note Selected</div>
          <p className="text-xs max-w-xs">
            Create your first personal note. Everything autosaves automatically.
          </p>
        </div>
      )}
    </div>
  );
};
