import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  BookHeart,
  CalendarDays,
  Check,
  Heart,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { usePersonal } from '../personal/PersonalContext';
import { JOURNAL_STICKERS, WASHI_TAPE_COLORS, WeeklyPlanItem } from './CreativeInventory';
import { useCreativeStudio } from './CreativeStudioContext';

interface JournalingCornerProps {
  onClose: () => void;
}

const DAYS: WeeklyPlanItem['day'][] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const JournalingCorner: React.FC<JournalingCornerProps> = ({ onClose }) => {
  const { pushToast, recordActivity } = useApartment();
  const {
    phoneReminders,
    addPhoneReminder,
    togglePhoneReminder,
    deletePhoneReminder,
    phoneEvents,
    addPhoneEvent,
    deletePhoneEvent,
  } = usePersonal();
  const {
    studio,
    addJournalEntry,
    deleteJournalEntry,
    addMemoryItem,
    deleteMemoryItem,
    addWeeklyPlanItem,
    toggleWeeklyPlanItem,
    deleteWeeklyPlanItem,
  } = useCreativeStudio();

  const [tab, setTab] = useState<'journal' | 'planner' | 'scrapbook' | 'phone-sync'>('journal');

  const [jTitle, setJTitle] = useState('');
  const [jBody, setJBody] = useState('');
  const [jMood, setJMood] = useState('🌸');
  const [jWashi, setJWashi] = useState(WASHI_TAPE_COLORS[0]);
  const [jStickers, setJStickers] = useState<string[]>(['✨']);

  const [planDay, setPlanDay] = useState<WeeklyPlanItem['day']>('Mon');
  const [planText, setPlanText] = useState('');

  const [memTitle, setMemTitle] = useState('');
  const [memNote, setMemNote] = useState('');
  const [memTag, setMemTag] = useState('Cozy Day');

  const [remText, setRemText] = useState('');
  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [evTime, setEvTime] = useState('16:00');

  const toggleSticker = (st: string) => {
    setJStickers((prev) =>
      prev.includes(st) ? prev.filter((x) => x !== st) : [...prev, st].slice(0, 4)
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFEBF4] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-[#303B60]"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/75 via-[#FFE4F0] to-[#A8D8FF]/70 border-b border-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BookHeart className="w-5 h-5 text-[#FF6FAD]" />
            <div>
              <h2 className="font-pixel text-xs sm:text-sm">JOURNALING, SCRAPBOOK &amp; PLANNER</h2>
              <p className="text-[11px] opacity-80">
                Pink journal, washi tapes, stickers, weekly planner &amp; live sync with Sriya&apos;s Blue iPhone 15 ♡
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/85">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-2 bg-white/80 border-b border-[#FF9FCB]/30 flex flex-wrap gap-1.5 text-xs">
          {(
            [
              ['journal', `📔 Pink Journal (${studio.journalEntries.length})`],
              ['planner', `🗓️ Weekly Planner (${studio.weeklyPlan.length})`],
              ['scrapbook', `💌 Memory Box (${studio.memoryBox.length})`],
              ['phone-sync', `📱 Phone Calendar & Reminders (${phoneReminders.length + phoneEvents.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 rounded-xl font-bold ${
                tab === id ? 'bg-[#FF6FAD] text-white' : 'bg-white border border-[#D9EEFF]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1 text-xs space-y-4">
          {tab === 'journal' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!jTitle.trim() && !jBody.trim()) return;
                  addJournalEntry({
                    dateStr: new Date().toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
                    title: jTitle.trim() || 'Dear Journal ♡',
                    body: jBody.trim(),
                    moodEmoji: jMood,
                    washiColor: jWashi,
                    stickers: jStickers,
                  });
                  setJTitle('');
                  setJBody('');
                  recordActivity('Wrote in Pink Studio Journal');
                  pushToast('📔', 'Saved entry in Sriya’s Pink Journal ♡');
                }}
                className="md:col-span-6 p-4 rounded-2xl bg-white border-2 border-[#FF9FCB]/50 space-y-3"
              >
                <div className="h-2.5 rounded-full" style={{ backgroundColor: jWashi }} />
                <input
                  type="text"
                  value={jTitle}
                  onChange={(e) => setJTitle(e.target.value)}
                  placeholder="Entry title..."
                  className="w-full px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#FF9FCB]/40 font-bold"
                />
                <textarea
                  value={jBody}
                  onChange={(e) => setJBody(e.target.value)}
                  rows={5}
                  placeholder="Write your thoughts, reflections, or creative dreams..."
                  className="w-full p-3 rounded-xl bg-[#FFF8F5] border border-[#FF9FCB]/40 resize-none leading-relaxed"
                />
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold text-[#6A739C]">Washi Tape:</span>
                  {WASHI_TAPE_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setJWashi(hex)}
                      style={{ backgroundColor: hex }}
                      className={`w-6 h-3 rounded ${
                        jWashi === hex ? 'ring-2 ring-[#303B60]' : ''
                      }`}
                    />
                  ))}
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-[#6A739C]">Stickers (pick up to 4):</span>
                  <div className="flex flex-wrap gap-1">
                    {JOURNAL_STICKERS.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setJMood(st);
                          toggleSticker(st);
                        }}
                        className={`px-2 py-1 rounded-lg border text-sm ${
                          jStickers.includes(st)
                            ? 'bg-[#FFEBF4] border-[#FF6FAD]'
                            : 'bg-white border-[#D9EEFF]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] text-white font-bold shadow"
                >
                  Save Journal Entry ♡
                </button>
              </form>

              <div className="md:col-span-6 space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {studio.journalEntries.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-white/85 text-center text-[#6A739C]">
                    Your Pink Journal is fresh and open — write your first page on the left!
                  </div>
                ) : (
                  studio.journalEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-3.5 rounded-2xl bg-white border border-[#FF9FCB]/45 space-y-1.5"
                    >
                      <div className="h-1.5 rounded-full" style={{ backgroundColor: entry.washiColor }} />
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold">
                          {entry.moodEmoji} {entry.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => deleteJournalEntry(entry.id)}
                          className="text-rose-500 hover:text-rose-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[10px] text-[#6A739C]">
                        {entry.dateStr} · {entry.updatedAt} {entry.stickers.join(' ')}
                      </p>
                      <p className="text-[11px] text-[#303B60] whitespace-pre-wrap">{entry.body}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'planner' && (
            <div className="space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!planText.trim()) return;
                  addWeeklyPlanItem(planDay, planText);
                  setPlanText('');
                  pushToast('🗓️', `Added plan to ${planDay}!`);
                }}
                className="flex flex-wrap gap-2 p-3 rounded-2xl bg-white border border-[#A8D8FF]/60"
              >
                <select
                  value={planDay}
                  onChange={(e) => setPlanDay(e.target.value as WeeklyPlanItem['day'])}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF] font-bold"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={planText}
                  onChange={(e) => setPlanText(e.target.value)}
                  placeholder="Plan a study block, painting session, or errand..."
                  className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                {DAYS.map((day) => {
                  const items = studio.weeklyPlan.filter((w) => w.day === day);
                  return (
                    <div key={day} className="p-3 rounded-2xl bg-white border border-[#D9EEFF] space-y-2">
                      <p className="font-pixel text-[10px] text-[#FF6FAD]">{day.toUpperCase()}</p>
                      {items.length === 0 ? (
                        <p className="text-[10px] text-[#6A739C] italic">Open day ✨</p>
                      ) : (
                        items.map((it) => (
                          <div key={it.id} className="flex items-center justify-between gap-1 text-[11px]">
                            <button
                              type="button"
                              onClick={() => toggleWeeklyPlanItem(it.id)}
                              className="flex items-center gap-1.5 text-left flex-1"
                            >
                              <span
                                className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                                  it.done ? 'bg-[#7CE0B8] border-[#7CE0B8] text-white' : 'border-[#FF9FCB]'
                                }`}
                              >
                                {it.done && <Check className="w-2.5 h-2.5" />}
                              </span>
                              <span className={it.done ? 'line-through opacity-55' : ''}>{it.text}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteWeeklyPlanItem(it.id)}
                              className="text-rose-400 hover:text-rose-600"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'scrapbook' && (
            <div className="space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!memTitle.trim() && !memNote.trim()) return;
                  addMemoryItem({
                    title: memTitle.trim() || 'Sweet Memory',
                    note: memNote.trim(),
                    tag: memTag,
                    color: WASHI_TAPE_COLORS[studio.memoryBox.length % WASHI_TAPE_COLORS.length],
                    dateStr: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
                  });
                  setMemTitle('');
                  setMemNote('');
                  pushToast('💌', 'Tucked memory safely into Sriya’s Memory Box ♡');
                }}
                className="p-3.5 rounded-2xl bg-white border border-[#FF9FCB]/50 grid grid-cols-1 sm:grid-cols-12 gap-2"
              >
                <input
                  type="text"
                  value={memTitle}
                  onChange={(e) => setMemTitle(e.target.value)}
                  placeholder="Memory title..."
                  className="sm:col-span-4 px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
                />
                <input
                  type="text"
                  value={memNote}
                  onChange={(e) => setMemNote(e.target.value)}
                  placeholder="What made today special?"
                  className="sm:col-span-5 px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
                />
                <select
                  value={memTag}
                  onChange={(e) => setMemTag(e.target.value)}
                  className="sm:col-span-2 px-2 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF] font-bold"
                >
                  <option>Cozy Day</option>
                  <option>Milestone</option>
                  <option>Art &amp; Books</option>
                  <option>Friends</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-1 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold flex items-center justify-center"
                >
                  <Heart className="w-3.5 h-3.5" />
                </button>
              </form>

              {studio.memoryBox.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white/85 text-center text-[#6A739C]">
                  Your Scrapbook Memory Box is empty — save your favorite studio moments here!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {studio.memoryBox.map((m) => (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-2xl bg-white border-2 space-y-1.5 shadow-sm"
                      style={{ borderColor: m.color }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#FFF0F7] text-[#FF6FAD]">
                          <Sparkles className="w-2.5 h-2.5 inline mr-0.5" />
                          {m.tag}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteMemoryItem(m.id)}
                          className="text-rose-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="font-bold">{m.title}</p>
                      <p className="text-[11px] text-[#54608C]">{m.note}</p>
                      <p className="text-[9px] text-[#6A739C]">{m.dateStr}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'phone-sync' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-[#A8D8FF] space-y-3">
                <p className="font-pixel text-[10px] text-[#5BA4E6] flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5" /> SYNCED WITH BLUE IPHONE 15 REMINDERS
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!remText.trim()) return;
                    addPhoneReminder(remText.trim());
                    setRemText('');
                    pushToast('📱', 'Reminder synced to Sriya’s Blue iPhone 15!');
                  }}
                  className="flex gap-1.5"
                >
                  <input
                    type="text"
                    value={remText}
                    onChange={(e) => setRemText(e.target.value)}
                    placeholder="Add reminder (syncs to iPhone)..."
                    className="flex-1 px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#D9EEFF]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-xl bg-[#75BDF5] text-white font-bold"
                  >
                    Add
                  </button>
                </form>
                <div className="space-y-1.5 max-h-52 overflow-y-auto">
                  {phoneReminders.length === 0 ? (
                    <p className="text-[#6A739C] text-[11px]">No reminders yet.</p>
                  ) : (
                    phoneReminders.map((r) => (
                      <div key={r.id} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#F7FBFF]">
                        <button
                          type="button"
                          onClick={() => togglePhoneReminder(r.id)}
                          className="flex items-center gap-2 text-left flex-1"
                        >
                          <span>{r.done ? '✅' : '⭕'}</span>
                          <span className={r.done ? 'line-through opacity-55' : ''}>{r.text}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePhoneReminder(r.id)}
                          className="text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#FF9FCB]/60 space-y-3">
                <p className="font-pixel text-[10px] text-[#FF6FAD] flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5" /> SYNCED WITH BLUE IPHONE 15 CALENDAR
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!evTitle.trim()) return;
                    addPhoneEvent(evDate, evTitle.trim(), evTime);
                    setEvTitle('');
                    pushToast('📅', 'Event synced to Sriya’s Blue iPhone 15 Calendar!');
                  }}
                  className="space-y-2"
                >
                  <input
                    type="text"
                    value={evTitle}
                    onChange={(e) => setEvTitle(e.target.value)}
                    placeholder="Event title (e.g. Watercolor Night)..."
                    className="w-full px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#FF9FCB]/40"
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="date"
                      value={evDate}
                      onChange={(e) => setEvDate(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#FF9FCB]/40"
                    />
                    <input
                      type="time"
                      value={evTime}
                      onChange={(e) => setEvTime(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#FF9FCB]/40"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold"
                    >
                      Save
                    </button>
                  </div>
                </form>
                <div className="space-y-1.5 max-h-44 overflow-y-auto">
                  {phoneEvents.length === 0 ? (
                    <p className="text-[#6A739C] text-[11px]">No calendar events scheduled yet.</p>
                  ) : (
                    phoneEvents.map((ev) => (
                      <div key={ev.id} className="p-2 rounded-xl bg-[#FFF0F7] flex justify-between">
                        <div>
                          <p className="font-bold">{ev.title}</p>
                          <p className="text-[10px] text-[#6A739C]">
                            {ev.dateStr} · {ev.time}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deletePhoneEvent(ev.id)}
                          className="text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
