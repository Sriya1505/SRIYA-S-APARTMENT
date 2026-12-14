import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Plus,
  Repeat,
  Search,
  Trash2,
} from 'lucide-react';
import { useOS } from '../OSContext';

const EVENTS_KEY = 'dream-os-calendar-events-v2';
const LEGACY_EVENTS_KEY = 'my-dream-apartment-events-v1';

type CalendarCategory =
  | 'College'
  | 'Interviews'
  | 'Exams'
  | 'Assignments'
  | 'Personal'
  | 'Gym'
  | 'Deadlines';

type RecurrenceRule = 'None' | 'Daily' | 'Weekly' | 'Monthly';

interface OSCalendarEvent {
  id: string;
  title: string;
  description: string;
  dateStr: string;
  startTime: string;
  endTime: string;
  category: CalendarCategory;
  recurrence: RecurrenceRule;
  reminder: boolean;
}

const CATEGORY_COLORS: Record<CalendarCategory, { bg: string; text: string; dot: string }> = {
  College: { bg: '#E6F4FF', text: '#1D4ED8', dot: '#3B82F6' },
  Interviews: { bg: '#FFE4F0', text: '#BE185D', dot: '#EC4899' },
  Exams: { bg: '#FEE2E2', text: '#B91C1C', dot: '#EF4444' },
  Assignments: { bg: '#F3E8FF', text: '#6D28D9', dot: '#8B5CF6' },
  Personal: { bg: '#FFF3D6', text: '#B45309', dot: '#F59E0B' },
  Gym: { bg: '#DCFCE7', text: '#15803D', dot: '#22C55E' },
  Deadlines: { bg: '#FFEDD5', text: '#C2410C', dot: '#F97316' },
};

const CATEGORIES: CalendarCategory[] = [
  'College',
  'Interviews',
  'Exams',
  'Assignments',
  'Personal',
  'Gym',
  'Deadlines',
];

function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function parseDateStr(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

function eventOccursOnDate(ev: OSCalendarEvent, targetDateStr: string): boolean {
  if (ev.dateStr === targetDateStr) return true;
  if (ev.recurrence === 'None') return false;
  if (targetDateStr < ev.dateStr) return false;
  const start = parseDateStr(ev.dateStr);
  const target = parseDateStr(targetDateStr);
  if (ev.recurrence === 'Daily') return true;
  if (ev.recurrence === 'Weekly') return start.getDay() === target.getDay();
  if (ev.recurrence === 'Monthly') return start.getDate() === target.getDate();
  return false;
}

function loadInitialEvents(): OSCalendarEvent[] {
  try {
    const rawV2 = window.localStorage.getItem(EVENTS_KEY);
    if (rawV2) return JSON.parse(rawV2) as OSCalendarEvent[];
    const rawLegacy = window.localStorage.getItem(LEGACY_EVENTS_KEY);
    if (rawLegacy) {
      const legacy = JSON.parse(rawLegacy) as Array<{
        id: string;
        title: string;
        dayOffset?: number;
        time?: string;
      }>;
      const today = new Date();
      return legacy.map((l) => {
        const d = new Date(today);
        d.setDate(d.getDate() + (l.dayOffset ?? 0));
        return {
          id: l.id,
          title: l.title,
          description: '',
          dateStr: toDateStr(d),
          startTime: l.time || '10:00',
          endTime: '',
          category: 'Personal',
          recurrence: 'None',
          reminder: false,
        };
      });
    }
    return [];
  } catch {
    return [];
  }
}

export const CalendarApp: React.FC = () => {
  const { pushOSNotification } = useOS();
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [viewDate, setViewDate] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(() => toDateStr(new Date()));
  const [search, setSearch] = useState('');
  const [events, setEvents] = useState<OSCalendarEvent[]>(() => loadInitialEvents());

  // Event Form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [category, setCategory] = useState<CalendarCategory>('College');
  const [recurrence, setRecurrence] = useState<RecurrenceRule>('None');
  const [reminder, setReminder] = useState(true);

  useEffect(() => {
    try {
      window.localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
    } catch {
      // ignore
    }
  }, [events]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const weekDates = useMemo(() => {
    const sel = parseDateStr(selectedDateStr);
    const sunday = new Date(sel);
    sunday.setDate(sel.getDate() - sel.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      return d;
    });
  }, [selectedDateStr]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editingId) {
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === editingId
            ? {
                ...ev,
                title: title.trim(),
                description: description.trim(),
                dateStr: selectedDateStr,
                startTime,
                endTime,
                category,
                recurrence,
                reminder,
              }
            : ev
        )
      );
      setEditingId(null);
      pushOSNotification('Calendar Updated', `${title.trim()} (${selectedDateStr})`);
    } else {
      const ev: OSCalendarEvent = {
        id: `cev-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`,
        title: title.trim(),
        description: description.trim(),
        dateStr: selectedDateStr,
        startTime,
        endTime,
        category,
        recurrence,
        reminder,
      };
      setEvents((prev) => [...prev, ev]);
      pushOSNotification('Calendar Event Saved', `${ev.title} (${selectedDateStr})`);
    }
    setTitle('');
    setDescription('');
  };

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return events;
    return events.filter((e) =>
      `${e.title} ${e.description} ${e.category}`.toLowerCase().includes(q)
    );
  }, [events, search]);

  const dayEvents = useMemo(
    () =>
      filteredEvents
        .filter((e) => eventOccursOnDate(e, selectedDateStr))
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [filteredEvents, selectedDateStr]
  );

  const navigateStep = (dir: -1 | 1) => {
    if (viewMode === 'month') {
      setViewDate(new Date(year, month + dir, 1));
    } else if (viewMode === 'week') {
      const d = parseDateStr(selectedDateStr);
      d.setDate(d.getDate() + dir * 7);
      setSelectedDateStr(toDateStr(d));
      setViewDate(d);
    } else {
      const d = parseDateStr(selectedDateStr);
      d.setDate(d.getDate() + dir);
      setSelectedDateStr(toDateStr(d));
      setViewDate(d);
    }
  };

  return (
    <div className="flex h-full bg-[#FFF8F5] text-[#303B60] text-xs">
      {/* Main Calendar View */}
      <div className="flex-1 p-3 flex flex-col border-r border-[#FF9FCB]/35 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2 font-pixel text-[11px]">
            <CalendarDays className="w-4 h-4 text-[#FF6FAD]" />
            <span>
              {viewDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {(['month', 'week', 'day'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold capitalize ${
                  viewMode === m ? 'bg-[#303B60] text-white' : 'bg-white border border-[#D9EEFF]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => navigateStep(-1)}
              className="p-1.5 rounded-lg bg-white border border-[#D9EEFF] hover:bg-[#FFEBF4]"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setViewDate(now);
                setSelectedDateStr(toDateStr(now));
              }}
              className="px-2 py-1 rounded-lg bg-white border border-[#D9EEFF] text-[10px] font-bold"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => navigateStep(1)}
              className="p-1.5 rounded-lg bg-white border border-[#D9EEFF] hover:bg-[#FFEBF4]"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Search Events */}
        <div className="relative mb-2">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-45" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events across all dates..."
            className="w-full pl-8 pr-2.5 py-1 rounded-xl bg-white border border-[#D9EEFF] text-[11px]"
          />
        </div>

        {viewMode === 'month' && (
          <>
            <div className="grid grid-cols-7 gap-1 text-center font-pixel text-[9px] text-[#75BDF5] mb-1">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 flex-1">
              {Array.from({ length: firstDay }).map((_, idx) => (
                <div key={`blank-${idx}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(
                  day
                ).padStart(2, '0')}`;
                const cellEvents = filteredEvents.filter((e) => eventOccursOnDate(e, dateStr));
                const selected = dateStr === selectedDateStr;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDateStr(dateStr)}
                    className={`rounded-xl p-1.5 flex flex-col items-center justify-between border transition ${
                      selected
                        ? 'bg-gradient-to-br from-[#FF6FAD] to-[#75BDF5] text-white border-transparent shadow-sm'
                        : 'bg-white border-[#D9EEFF] hover:border-[#FF9FCB]'
                    }`}
                  >
                    <span className="font-bold text-[11px]">{day}</span>
                    {cellEvents.length > 0 && (
                      <div className="flex gap-0.5 flex-wrap justify-center">
                        {cellEvents.slice(0, 3).map((ev) => (
                          <span
                            key={ev.id}
                            className="w-1.5 h-1.5 rounded-full"
                            style={{
                              backgroundColor: selected
                                ? '#FFFFFF'
                                : CATEGORY_COLORS[ev.category].dot,
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {viewMode === 'week' && (
          <div className="grid grid-cols-7 gap-1.5 flex-1 overflow-y-auto">
            {weekDates.map((d) => {
              const ds = toDateStr(d);
              const list = filteredEvents.filter((e) => eventOccursOnDate(e, ds));
              const selected = ds === selectedDateStr;
              return (
                <button
                  key={ds}
                  type="button"
                  onClick={() => setSelectedDateStr(ds)}
                  className={`p-2 rounded-xl border text-left flex flex-col gap-1 ${
                    selected
                      ? 'bg-[#FFEBF4] border-[#FF6FAD]'
                      : 'bg-white border-[#D9EEFF] hover:border-[#FF9FCB]'
                  }`}
                >
                  <div className="font-pixel text-[9px] text-[#75BDF5]">
                    {d.toLocaleDateString(undefined, { weekday: 'short' })}
                  </div>
                  <div className="font-bold text-sm">{d.getDate()}</div>
                  <div className="space-y-1 flex-1 overflow-y-auto">
                    {list.map((ev) => (
                      <div
                        key={ev.id}
                        className="px-1.5 py-0.5 rounded text-[9px] font-bold truncate"
                        style={{
                          backgroundColor: CATEGORY_COLORS[ev.category].bg,
                          color: CATEGORY_COLORS[ev.category].text,
                        }}
                      >
                        {ev.startTime} {ev.title}
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {viewMode === 'day' && (
          <div className="flex-1 overflow-y-auto rounded-2xl bg-white border border-[#D9EEFF] p-3 space-y-2">
            <div className="font-bold text-sm text-[#FF6FAD]">{selectedDateStr}</div>
            {dayEvents.length === 0 ? (
              <p className="opacity-55 py-10 text-center">No events scheduled for this day.</p>
            ) : (
              dayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="p-2.5 rounded-xl border flex items-start justify-between gap-2"
                  style={{
                    backgroundColor: CATEGORY_COLORS[ev.category].bg,
                    borderColor: CATEGORY_COLORS[ev.category].dot,
                  }}
                >
                  <div>
                    <div className="font-bold" style={{ color: CATEGORY_COLORS[ev.category].text }}>
                      {ev.title}
                    </div>
                    <div className="text-[10px] font-mono opacity-80">
                      {ev.startTime}
                      {ev.endTime ? ` – ${ev.endTime}` : ''} · {ev.category}
                    </div>
                    {ev.description && <p className="text-[11px] mt-1">{ev.description}</p>}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Selected Day Schedule & Event Editor */}
      <aside className="w-64 shrink-0 p-3 bg-[#FFEBF4]/45 flex flex-col gap-2.5 overflow-y-auto">
        <div>
          <div className="font-pixel text-[10px] text-[#FF6FAD]">SCHEDULE</div>
          <div className="font-mono font-bold text-xs">{selectedDateStr}</div>
        </div>

        <form onSubmit={handleSave} className="space-y-1.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Event title..."
            className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-[#D9EEFF]"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description / location..."
            className="w-full px-2.5 py-1 rounded-xl bg-white border border-[#D9EEFF] text-[11px]"
          />
          <div className="grid grid-cols-2 gap-1.5">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CalendarCategory)}
              className="px-2 py-1 rounded-xl bg-white border border-[#D9EEFF] text-[10px] font-bold"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={recurrence}
              onChange={(e) => setRecurrence(e.target.value as RecurrenceRule)}
              className="px-2 py-1 rounded-xl bg-white border border-[#D9EEFF] text-[10px] font-bold"
            >
              <option value="None">One-time</option>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="px-2 py-1 rounded-xl bg-white border border-[#D9EEFF] text-[10px]"
              title="Start time"
            />
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="px-2 py-1 rounded-xl bg-white border border-[#D9EEFF] text-[10px]"
              title="End time"
            />
          </div>
          <label className="flex items-center gap-1.5 text-[10px] font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={reminder}
              onChange={(e) => setReminder(e.target.checked)}
              className="accent-[#FF6FAD]"
            />
            Reminder alert enabled
          </label>
          <div className="flex gap-1.5">
            <button
              type="submit"
              className="flex-1 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px] flex items-center justify-center gap-1"
            >
              <Plus className="w-3 h-3" /> {editingId ? 'Save' : 'Add Event'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setTitle('');
                  setDescription('');
                }}
                className="px-2 py-1 rounded-xl bg-white text-[10px] font-bold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="flex-1 overflow-y-auto space-y-1.5">
          {dayEvents.length === 0 ? (
            <div className="text-center opacity-55 py-6 text-[11px]">
              No events scheduled on this date.
            </div>
          ) : (
            dayEvents.map((ev) => (
              <div
                key={ev.id}
                className="p-2 rounded-xl bg-white border border-[#D9EEFF] flex items-start justify-between gap-1.5"
              >
                <div className="min-w-0">
                  <div className="font-bold truncate">{ev.title}</div>
                  <div className="text-[10px] font-mono opacity-65">
                    {ev.startTime}
                    {ev.endTime ? `-${ev.endTime}` : ''} · {ev.category}
                  </div>
                  {ev.description && (
                    <div className="text-[10px] opacity-75 truncate">{ev.description}</div>
                  )}
                  <div className="flex items-center gap-2 mt-0.5 text-[9px] text-[#6A739C]">
                    {ev.recurrence !== 'None' && (
                      <span className="flex items-center gap-0.5">
                        <Repeat className="w-2.5 h-2.5" /> {ev.recurrence}
                      </span>
                    )}
                    {ev.reminder && (
                      <span className="flex items-center gap-0.5">
                        <Bell className="w-2.5 h-2.5 text-[#FF6FAD]" /> Reminder
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(ev.id);
                      setTitle(ev.title);
                      setDescription(ev.description);
                      setStartTime(ev.startTime);
                      setEndTime(ev.endTime);
                      setCategory(ev.category);
                      setRecurrence(ev.recurrence);
                      setReminder(ev.reminder);
                    }}
                    className="p-1 text-[#6A739C] hover:bg-[#F7EFFF] rounded-lg"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEvents((prev) => prev.filter((x) => x.id !== ev.id))}
                    className="p-1 text-[#FF6FAD] hover:bg-[#FFE4F0] rounded-lg"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
