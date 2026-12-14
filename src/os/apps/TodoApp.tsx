import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Clock, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useOS } from '../OSContext';
import { OSTodoCategory, OSTodoItem } from '../osTypes';

const CATEGORIES: { id: OSTodoCategory; label: string }[] = [
  { id: 'College', label: '🎓 College' },
  { id: 'Coding', label: '💻 Coding' },
  { id: 'Interviews', label: '💼 Interviews' },
  { id: 'Projects', label: '🚀 Projects' },
  { id: 'Personal', label: '💖 Personal' },
  { id: 'Fitness', label: '🧘‍♀️ Fitness' },
];

export const TodoApp: React.FC = () => {
  const { todos, addTodo, updateTodo, toggleTodo, deleteTodo } = useOS();
  const [text, setText] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState<OSTodoCategory>('Coding');
  const [priority, setPriority] = useState<OSTodoItem['priority']>('medium');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'overdue' | 'today'>('all');
  const [search, setSearch] = useState('');

  const todayISO = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return todos.filter((t) => {
      if (q && !`${t.text} ${t.description || ''} ${t.category}`.toLowerCase().includes(q)) {
        return false;
      }
      if (filter === 'pending') return !t.done;
      if (filter === 'completed') return t.done;
      if (filter === 'overdue') return !t.done && Boolean(t.dueDate) && t.dueDate! < todayISO;
      if (filter === 'today') return t.dueDate === todayISO;
      return true;
    });
  }, [todos, search, filter, todayISO]);

  const completedCount = todos.filter((t) => t.done).length;
  const pct = todos.length > 0 ? Math.round((completedCount / todos.length) * 100) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    if (editingId) {
      updateTodo(editingId, {
        text: text.trim(),
        description: description.trim(),
        dueDate,
        category,
        priority,
      });
      setEditingId(null);
    } else {
      addTodo(text, category, priority, { description, dueDate });
    }
    setText('');
    setDescription('');
    setDueDate('');
  };

  return (
    <div className="flex flex-col h-full bg-[#FFF8F5] text-[#303B60] text-xs">
      <form
        onSubmit={handleSubmit}
        className="p-3 bg-gradient-to-r from-[#FFEBF4] to-[#E6F4FF] border-b border-[#FF9FCB]/40 space-y-2"
      >
        <div className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a personal task..."
            className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-[#D9EEFF] focus:outline-none focus:border-[#FF6FAD]"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> {editingId ? 'Save' : 'Add'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setText('');
                setDescription('');
                setDueDate('');
              }}
              className="px-2 py-1 rounded-xl bg-white text-[10px] font-bold"
            >
              Cancel
            </button>
          )}
        </div>

        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description..."
          className="w-full px-3 py-1 rounded-xl bg-white/90 border border-[#D9EEFF] text-[11px]"
        />

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as OSTodoCategory)}
            className="px-2 py-1 rounded-lg bg-white border border-[#D9EEFF] text-[11px] font-bold"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as OSTodoItem['priority'])}
            className="px-2 py-1 rounded-lg bg-white border border-[#D9EEFF] text-[11px] font-bold"
          >
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="px-2 py-1 rounded-lg bg-white border border-[#D9EEFF] text-[11px]"
            title="Due date"
          />
        </div>
      </form>

      {/* Search & Filter Row */}
      <div className="px-3 py-2 bg-white border-b border-[#EFE6F7] flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[130px]">
          <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 opacity-45" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-7 pr-2 py-1 rounded-lg bg-[#FFF8F5] border border-[#E6DAF6] text-[11px]"
          />
        </div>
        <div className="flex gap-1">
          {(['all', 'pending', 'completed', 'overdue', 'today'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-2 py-1 rounded-lg capitalize font-bold text-[10px] ${
                filter === f ? 'bg-[#303B60] text-white' : 'bg-[#F7EFFF]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {visible.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-60 text-center gap-1 py-8">
            <div className="font-pixel text-[11px]">
              {todos.length === 0 ? 'No tasks yet ♡' : 'No matching tasks'}
            </div>
            <p className="text-[11px]">
              {todos.length === 0
                ? 'Starts completely clean — add your first College, Coding, or Interview task above!'
                : 'Try clearing your filter or search query.'}
            </p>
          </div>
        ) : (
          visible.map((t) => {
            const overdue = !t.done && Boolean(t.dueDate) && t.dueDate! < todayISO;
            return (
              <div
                key={t.id}
                className={`px-3 py-2 rounded-xl border bg-white flex items-start justify-between gap-2 ${
                  overdue
                    ? 'border-[#FF6FAD] bg-[#FFF4F8]'
                    : t.done
                    ? 'border-[#5CC99F]/50 opacity-70'
                    : 'border-[#D9EEFF]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleTodo(t.id)}
                  className="flex items-start gap-2.5 flex-1 text-left"
                >
                  {t.done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#5CC99F] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#FF9FCB] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className={`font-semibold ${t.done ? 'line-through' : ''}`}>{t.text}</div>
                    {t.description && (
                      <div className="text-[11px] opacity-70">{t.description}</div>
                    )}
                    <div className="text-[10px] opacity-65 flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span>{t.category}</span>
                      <span>· {t.priority}</span>
                      {t.dueDate && (
                        <span className="flex items-center gap-0.5">
                          · <Clock className="w-2.5 h-2.5" /> {t.dueDate}
                        </span>
                      )}
                      {overdue && (
                        <span className="px-1.5 py-0.2 rounded bg-[#E11D48] text-white font-bold text-[9px]">
                          Overdue
                        </span>
                      )}
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(t.id);
                      setText(t.text);
                      setDescription(t.description || '');
                      setDueDate(t.dueDate || '');
                      setCategory(t.category);
                      setPriority(t.priority);
                    }}
                    className="p-1 rounded-lg text-[#6A739C] hover:bg-[#F7EFFF]"
                    title="Edit task"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTodo(t.id)}
                    className="p-1 rounded-lg text-[#FF6FAD] hover:bg-[#FFE4F0]"
                    title="Delete task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Progress Footer */}
      <div className="px-3 py-2 bg-[#F7EFFF] border-t border-[#CDBBFF]/40 text-[10px] space-y-1">
        <div className="flex justify-between font-bold">
          <span>{todos.length - completedCount} pending</span>
          <span>
            {completedCount}/{todos.length} completed ({pct}%)
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-white overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#FF6FAD] to-[#5CC99F] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
};
