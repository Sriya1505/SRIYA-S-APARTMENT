import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Plus } from 'lucide-react';
import { DevEvent, ThemeMode } from '../../types/workspace';
import { ModalShell } from './ModalShell';

interface CalendarModalProps {
  theme: ThemeMode;
  events: DevEvent[];
  onAddEvent: (title: string, dayOffset: number, time: string) => void;
  onClose: () => void;
}

export const CalendarModal: React.FC<CalendarModalProps> = ({
  theme,
  events,
  onAddEvent,
  onClose,
}) => {
  const isNight = theme === 'night';
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const todayDate = today.getDate();

  const monthName = today.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const firstDayWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const [title, setTitle] = useState('');
  const [time, setTime] = useState('15:00');
  const [dayOffset, setDayOffset] = useState(1);

  const eventDates = new Set(
    events.map((ev) => {
      const d = new Date(today);
      d.setDate(todayDate + ev.dayOffset);
      return d.getMonth() === month ? d.getDate() : -1;
    })
  );

  const formatOffsetDate = (offset: number) => {
    const d = new Date(today);
    d.setDate(todayDate + offset);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddEvent(title.trim(), dayOffset, time);
    setTitle('');
  };

  return (
    <ModalShell
      title="Studio Schedule & Events"
      subtitle={`Current Month: ${monthName}`}
      icon={<CalendarIcon className="w-5 h-5" />}
      theme={theme}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Live Month Grid */}
        <div
          className={`rounded-2xl p-4 ${
            isNight
              ? 'bg-[#28214D]/90 border border-[#C8B6FF]/20'
              : 'bg-white/90 border border-[#FFD1E3]'
          }`}
        >
          <div className="font-pixel text-xs text-center mb-3 text-[#FF6FAE]">
            {monthName}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold opacity-65 mb-2">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
            {Array.from({ length: firstDayWeekday }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const isToday = day === todayDate;
              const hasEvent = eventDates.has(day);
              return (
                <div
                  key={day}
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center font-semibold relative ${
                    isToday
                      ? 'bg-gradient-to-br from-[#FF6FAE] to-[#75BDF5] text-white shadow-sm'
                      : hasEvent
                      ? isNight
                        ? 'bg-[#FF8FB8]/25 text-[#FFD1E3]'
                        : 'bg-[#FFD1E3]/60 text-[#394568]'
                      : isNight
                      ? 'hover:bg-white/5'
                      : 'hover:bg-[#F7EFFF]'
                  }`}
                >
                  <span>{day}</span>
                  {hasEvent && !isToday && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF6FAE] absolute bottom-1" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Events List + Quick Add */}
        <div className="flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <h3 className="font-pixel text-xs">Upcoming Studio Events</h3>
            {events.map((ev) => (
              <div
                key={ev.id}
                className={`rounded-2xl p-3 flex items-center justify-between gap-3 ${
                  isNight
                    ? 'bg-[#28214D]/90 border border-[#C8B6FF]/20'
                    : 'bg-white/90 border border-[#A8D8FF]/70'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">{ev.title}</div>
                  <div className="text-xs opacity-70 flex items-center gap-2 mt-0.5">
                    <span>{formatOffsetDate(ev.dayOffset)}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#75BDF5]" />
                      {ev.time}
                    </span>
                  </div>
                </div>
                <span
                  className="px-2.5 py-1 rounded-lg text-[10px] font-pixel shrink-0 text-white"
                  style={{
                    backgroundColor:
                      ev.accent === 'pink'
                        ? '#FF8FB8'
                        : ev.accent === 'blue'
                        ? '#75BDF5'
                        : '#C8B6FF',
                  }}
                >
                  {ev.category}
                </span>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCreate}
            className={`rounded-2xl p-3 space-y-2 ${
              isNight
                ? 'bg-[#251E47] border border-[#C8B6FF]/20'
                : 'bg-[#FFF4F9] border border-[#FFD1E3]'
            }`}
          >
            <div className="text-[11px] font-pixel text-[#FF6FAE]">Add Quick Event</div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Deploy Portfolio v3"
              className={`w-full px-3 py-1.5 rounded-xl text-xs focus:outline-none ${
                isNight ? 'bg-[#1A1536] text-white' : 'bg-white text-[#394568]'
              }`}
            />
            <div className="flex gap-2">
              <select
                value={dayOffset}
                onChange={(e) => setDayOffset(Number(e.target.value))}
                className={`flex-1 px-2.5 py-1.5 rounded-xl text-xs ${
                  isNight ? 'bg-[#1A1536] text-white' : 'bg-white text-[#394568]'
                }`}
              >
                <option value={0}>Today</option>
                <option value={1}>Tomorrow</option>
                <option value={3}>In 3 days</option>
                <option value={7}>Next week</option>
              </select>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={`px-2.5 py-1.5 rounded-xl text-xs ${
                  isNight ? 'bg-[#1A1536] text-white' : 'bg-white text-[#394568]'
                }`}
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl text-xs font-pixel bg-gradient-to-r from-[#FF6FAE] to-[#75BDF5] text-white flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </form>
        </div>
      </div>
    </ModalShell>
  );
};
