import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Clock,
  Calendar,
  StickyNote,
  Calculator,
  Camera,
  Image as ImageIcon,
  Music,
  Settings,
  CloudSun,
  CheckSquare,
  ChevronLeft,
  Wifi,
  Battery,
  Plus,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  MapPin,
  BookOpen,
} from 'lucide-react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useCity } from '../city/CityContext';
import { CITY_LOCATIONS } from '../city/cityData';
import { useApartment } from '../context/ApartmentContext';
import { APARTMENT_ROOMS } from '../data/apartmentData';
import { BOOK_CATALOG } from '../library/BookCatalog';
import { useLibrary } from '../library/LibraryContext';
import { getBookPercent } from '../library/ReadingProgress';
import {
  PLACEABLE_PHONE_ROOMS,
  PhoneWallpaperId,
  isPhonePlaceableRoom,
  usePersonal,
} from './PersonalContext';

type PhoneAppId =
  | 'home'
  | 'clock'
  | 'calendar'
  | 'notes'
  | 'calculator'
  | 'camera'
  | 'gallery'
  | 'music'
  | 'settings'
  | 'weather'
  | 'reminders'
  | 'maps'
  | 'books';

const WALLPAPER_GRADIENTS: Record<PhoneWallpaperId, string> = {
  'pink-blue': 'from-[#FF9FCB] via-[#E5C6FF] to-[#8CCBFF]',
  sakura: 'from-[#FF85B8] via-[#FFC1DA] to-[#FFF0F7]',
  starry: 'from-[#1E2448] via-[#3A326E] to-[#7D5BA6]',
  lavender: 'from-[#A8D8FF] via-[#CDBBFF] to-[#FF9FCB]',
};

interface IPhoneModalProps {
  onClose: () => void;
}

export const IPhoneModal: React.FC<IPhoneModalProps> = ({ onClose }) => {
  const {
    state,
    isMusicPlaying,
    currentTrack,
    volume,
    togglePlayMusic,
    selectTrack,
    changeVolume,
    setTimeOfDay,
    toggleWeather,
    pushToast,
  } = useApartment();
  const { appearance, playTransientAnim } = useCharacterState();
  const { discoveredLocations, guidedDestination, setGuidedDestination } = useCity();
  const { ownedBookIds, wishlistBookIds, progressByBook } = useLibrary();

  const {
    isCarryingPhone,
    pickUpPhone,
    placePhoneInRoom,
    phoneWallpaper,
    setPhoneWallpaper,
    phoneSoundEnabled,
    setPhoneSoundEnabled,
    skipIntroEnabled,
    setSkipIntroEnabled,
    phoneNotes,
    addPhoneNote,
    deletePhoneNote,
    phoneReminders,
    addPhoneReminder,
    togglePhoneReminder,
    deletePhoneReminder,
    phoneEvents,
    addPhoneEvent,
    deletePhoneEvent,
    phonePhotos,
    snapApartmentPhoto,
    deletePhonePhoto,
  } = usePersonal();

  const [activeApp, setActiveApp] = useState<PhoneAppId>('home');
  const [now, setNow] = useState(() => new Date());

  // Stopwatch & Timer state (Clock app)
  const [swMs, setSwMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);

  // Notes app inputs
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  // Reminders app input
  const [remText, setRemText] = useState('');

  // Calendar app inputs
  const todayIso = now.toISOString().slice(0, 10);
  const [evtDate, setEvtDate] = useState(todayIso);
  const [evtTitle, setEvtTitle] = useState('');
  const [evtTime, setEvtTime] = useState('14:00');

  // Calculator state
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcPrev, setCalcPrev] = useState<number | null>(null);
  const [calcOp, setCalcOp] = useState<string | null>(null);
  const [calcFresh, setCalcFresh] = useState(false);

  // Camera shutter flash
  const [shutterFlash, setShutterFlash] = useState(false);
  const [photoCaption, setPhotoCaption] = useState('');

  useEffect(() => {
    playTransientAnim('USING_PHONE', 1600);
    const t = window.setInterval(() => setNow(new Date()), 1000);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [playTransientAnim, onClose]);

  useEffect(() => {
    if (!swRunning) return;
    const t = window.setInterval(() => setSwMs((m) => m + 100), 100);
    return () => window.clearInterval(t);
  }, [swRunning]);

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  const room = APARTMENT_ROOMS[state.currentRoom];
  const canPlaceHere = isPhonePlaceableRoom(state.currentRoom);

  const handleCalcDigit = (d: string) => {
    if (calcFresh || calcDisplay === '0') {
      setCalcDisplay(d === '.' ? '0.' : d);
      setCalcFresh(false);
    } else {
      if (d === '.' && calcDisplay.includes('.')) return;
      setCalcDisplay(calcDisplay + d);
    }
  };

  const handleCalcOp = (op: string) => {
    const val = parseFloat(calcDisplay);
    if (calcPrev !== null && calcOp && !calcFresh) {
      const res = computeCalc(calcPrev, val, calcOp);
      setCalcDisplay(String(Number(res.toFixed(6))));
      setCalcPrev(res);
    } else {
      setCalcPrev(val);
    }
    setCalcOp(op);
    setCalcFresh(true);
  };

  const computeCalc = (a: number, b: number, op: string) => {
    switch (op) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '×':
        return a * b;
      case '÷':
        return b === 0 ? 0 : a / b;
      default:
        return b;
    }
  };

  const handleCalcEquals = () => {
    if (calcPrev === null || !calcOp) return;
    const res = computeCalc(calcPrev, parseFloat(calcDisplay), calcOp);
    setCalcDisplay(String(Number(res.toFixed(6))));
    setCalcPrev(null);
    setCalcOp(null);
    setCalcFresh(true);
  };

  const handleSnapPhoto = () => {
    setShutterFlash(true);
    snapApartmentPhoto({
      roomName: room.name,
      timeOfDay: state.timeOfDay,
      weather: state.weather,
      caption: photoCaption.trim() || `Cozy moment in ${room.shortName}`,
      accent: room.accent,
    });
    setPhotoCaption('');
    pushToast('📸', `Photo saved to Sriya's iPhone Gallery!`);
    window.setTimeout(() => setShutterFlash(false), 260);
  };

  const APPS: { id: PhoneAppId; label: string; icon: React.ReactNode; bg: string }[] = [
    { id: 'clock', label: 'Clock', icon: <Clock className="w-5 h-5" />, bg: 'bg-[#303B60] text-white' },
    { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-5 h-5" />, bg: 'bg-[#FF6FAD] text-white' },
    { id: 'notes', label: 'Notes', icon: <StickyNote className="w-5 h-5" />, bg: 'bg-[#FFD166] text-[#303B60]' },
    { id: 'calculator', label: 'Calc', icon: <Calculator className="w-5 h-5" />, bg: 'bg-[#75BDF5] text-white' },
    { id: 'camera', label: 'Camera', icon: <Camera className="w-5 h-5" />, bg: 'bg-[#525B76] text-white' },
    { id: 'gallery', label: 'Gallery', icon: <ImageIcon className="w-5 h-5" />, bg: 'bg-gradient-to-br from-[#FF9FCB] to-[#A8D8FF] text-white' },
    { id: 'music', label: 'Music', icon: <Music className="w-5 h-5" />, bg: 'bg-[#FF5D8F] text-white' },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" />, bg: 'bg-[#8E9AAF] text-white' },
    { id: 'weather', label: 'Weather', icon: <CloudSun className="w-5 h-5" />, bg: 'bg-[#5BA4E6] text-white' },
    { id: 'reminders', label: 'Tasks', icon: <CheckSquare className="w-5 h-5" />, bg: 'bg-[#CDBBFF] text-[#303B60]' },
    { id: 'maps', label: 'City Map', icon: <MapPin className="w-5 h-5" />, bg: 'bg-[#58C482] text-white' },
    { id: 'books', label: 'Books', icon: <BookOpen className="w-5 h-5" />, bg: 'bg-[#FF6FAD] text-white' },
  ];

  const wpGrad = WALLPAPER_GRADIENTS[phoneWallpaper];
  const isDarkWp = phoneWallpaper === 'starry';

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 18, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-label="Sriya's Blue iPhone 15"
      className="fixed bottom-4 right-4 z-50"
    >
      {/* Blue iPhone 15 Compact Floating Handset */}
      <div className="relative w-[312px] max-w-[calc(100vw-2rem)] h-[576px] max-h-[calc(100vh-5.5rem)] rounded-[42px] p-[9px] bg-gradient-to-b from-[#93C5FD] via-[#60A5FA] to-[#3B82F6] shadow-[0_14px_36px_rgba(30,58,138,0.28)] ring-2 ring-[#DBEAFE]">
        {/* Side hardware buttons */}
        <div className="absolute -left-[3px] top-24 w-[3px] h-6 bg-[#60A5FA] rounded-l" />
        <div className="absolute -left-[3px] top-34 w-[3px] h-10 bg-[#60A5FA] rounded-l" />
        <div className="absolute -left-[3px] top-48 w-[3px] h-10 bg-[#60A5FA] rounded-l" />
        <div className="absolute -right-[3px] top-38 w-[3px] h-14 bg-[#60A5FA] rounded-r" />

        {/* Inner Glass Screen */}
        <div
          className={`relative w-full h-full rounded-[34px] overflow-hidden flex flex-col bg-gradient-to-br ${wpGrad}`}
        >
          {/* Status Bar + Dynamic Island */}
          <div className="px-4 pt-2.5 pb-1.5 flex items-center justify-between text-[10px] font-bold z-20 text-[#1E293B]">
            <span className={isDarkWp && activeApp === 'home' ? 'text-white' : ''}>
              {timeStr}
            </span>

            {/* Dynamic Island Pill */}
            <div className="w-[84px] h-[20px] rounded-full bg-[#0F172A] flex items-center justify-between px-2.5 shadow-inner">
              <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]/80" />
              {isMusicPlaying && (
                <span className="text-[8px] text-[#FF9FCB] font-bold animate-pulse">♪</span>
              )}
              <span className="w-2 h-2 rounded-full bg-[#1E293B] ring-1 ring-[#334155]" />
            </div>

            <div
              className={`flex items-center gap-1.5 ${
                isDarkWp && activeApp === 'home' ? 'text-white' : ''
              }`}
            >
              <Wifi className="w-3 h-3" />
              <Battery className="w-3.5 h-3.5" />
            </div>
          </div>

          {activeApp === 'home' ? (
            /* ================= HOME SCREEN ================= */
            <div className="flex-1 flex flex-col justify-between px-3.5 py-2.5 min-h-0">
              {/* Cute Pastel Header Widget with In-Phone Close Button */}
              <div className="p-2.5 rounded-2xl bg-white/80 text-[#303B60] shadow-sm flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-pixel text-[9px] text-[#FF6FAD] truncate">SRIYA&apos;S IPHONE 15</p>
                  <p className="text-xs font-bold mt-0.5 truncate">
                    {room.icon} {room.name}
                  </p>
                  <p className="text-[10px] opacity-75">
                    {isCarryingPhone ? 'Carrying in hand' : 'Placed in apartment'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close iPhone"
                  className="w-7 h-7 rounded-full bg-[#FFE6F2] hover:bg-[#FFD1E6] text-[#303B60] flex items-center justify-center shrink-0 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* App Icons Grid */}
              <div className="grid grid-cols-4 gap-2.5 my-auto py-2">
                {APPS.map((app) => (
                  <button
                    key={app.id}
                    onClick={() => setActiveApp(app.id)}
                    className="flex flex-col items-center gap-1 group"
                  >
                    <div
                      className={`w-12 h-12 p-2.5 rounded-2xl shadow-sm flex items-center justify-center group-hover:scale-105 transition ${app.bg}`}
                    >
                      {app.icon}
                    </div>
                    <span
                      className={`text-[10px] font-bold ${
                        isDarkWp ? 'text-white' : 'text-[#303B60]'
                      }`}
                    >
                      {app.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Carry / Place on Desk Action Pill */}
              <div className="p-2 rounded-2xl bg-white/80 flex items-center justify-between gap-2 text-[10px]">
                {!isCarryingPhone ? (
                  <button
                    onClick={() => {
                      pickUpPhone();
                      pushToast('📱', 'Sriya picked up her Blue iPhone 15!');
                    }}
                    className="w-full py-1.5 rounded-xl bg-[#3B82F6] text-white font-bold"
                  >
                    Pick Up &amp; Carry Phone
                  </button>
                ) : canPlaceHere ? (
                  <button
                    onClick={() => {
                      const ok = placePhoneInRoom(state.currentRoom);
                      if (ok) {
                        const spot = PLACEABLE_PHONE_ROOMS[state.currentRoom as keyof typeof PLACEABLE_PHONE_ROOMS];
                        pushToast('📱', `Placed Blue iPhone 15 on ${spot.label}!`);
                        onClose();
                      }
                    }}
                    className="w-full py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold flex items-center justify-center gap-1"
                  >
                    <MapPin className="w-3 h-3" /> Place on{' '}
                    {PLACEABLE_PHONE_ROOMS[state.currentRoom as keyof typeof PLACEABLE_PHONE_ROOMS].label}
                  </button>
                ) : (
                  <span className="w-full text-center font-semibold text-[#303B60] py-1">
                    Carrying Blue iPhone 15 · Open from iPhone 15 button
                  </span>
                )}
              </div>
            </div>
          ) : (
            /* ================= ACTIVE APP CONTAINER ================= */
            <div className="flex-1 flex flex-col bg-[#FFF8F5]/95 rounded-t-3xl overflow-hidden text-[#303B60] min-h-0">
              {/* App Top Nav */}
              <div className="px-3.5 py-2 bg-white border-b border-[#FF9FCB]/30 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setActiveApp('home')}
                  className="flex items-center gap-1 text-xs font-bold text-[#3B82F6]"
                >
                  <ChevronLeft className="w-4 h-4" /> Home
                </button>
                <span className="font-pixel text-[10px] uppercase text-[#303B60]">
                  {activeApp}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close iPhone"
                  className="w-6 h-6 rounded-full bg-[#FFE6F2] hover:bg-[#FFD1E6] text-[#303B60] flex items-center justify-center transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

                <div className="flex-1 overflow-y-auto p-3.5 text-xs space-y-3">
                  {/* 1. CLOCK */}
                  {activeApp === 'clock' && (
                    <div className="space-y-4 text-center">
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FFE6F2] to-[#D9EEFF]">
                        <p className="text-[10px] font-bold uppercase text-[#6A739C]">Local Time</p>
                        <p className="text-3xl font-bold mt-1">{now.toLocaleTimeString()}</p>
                        <p className="text-[11px] text-[#54608C] mt-0.5">{dateStr}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-[#A8D8FF] space-y-2.5">
                        <p className="font-pixel text-[10px] text-[#FF6FAD]">STOPWATCH</p>
                        <p className="text-2xl font-mono font-bold">
                          {(swMs / 1000).toFixed(1)}s
                        </p>
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => setSwRunning((v) => !v)}
                            className="px-4 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold flex items-center gap-1"
                          >
                            {swRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                            {swRunning ? 'Pause' : 'Start'}
                          </button>
                          <button
                            onClick={() => {
                              setSwRunning(false);
                              setSwMs(0);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#F7EFFF] font-bold flex items-center gap-1"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Reset
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 2. CALENDAR */}
                  {activeApp === 'calendar' && (
                    <div className="space-y-3">
                      <div className="p-3 rounded-2xl bg-gradient-to-r from-[#FFE6F2] to-[#D9EEFF] text-center">
                        <p className="font-bold text-sm">{dateStr}</p>
                      </div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          addPhoneEvent(evtDate, evtTitle, evtTime);
                          setEvtTitle('');
                        }}
                        className="p-3 rounded-2xl bg-white border border-[#FF9FCB]/40 space-y-2"
                      >
                        <input
                          type="text"
                          value={evtTitle}
                          onChange={(e) => setEvtTitle(e.target.value)}
                          placeholder="New event title..."
                          className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
                          required
                        />
                        <div className="flex gap-1.5">
                          <input
                            type="date"
                            value={evtDate}
                            onChange={(e) => setEvtDate(e.target.value)}
                            className="flex-1 px-2 py-1 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF] text-[11px]"
                          />
                          <input
                            type="time"
                            value={evtTime}
                            onChange={(e) => setEvtTime(e.target.value)}
                            className="w-24 px-2 py-1 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF] text-[11px]"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold"
                        >
                          + Add Event
                        </button>
                      </form>
                      <div className="space-y-1.5">
                        {phoneEvents.length === 0 ? (
                          <p className="text-center text-[11px] text-[#6A739C] py-4">
                            No calendar events yet. Add one above!
                          </p>
                        ) : (
                          phoneEvents.map((ev) => (
                            <div
                              key={ev.id}
                              className="p-2.5 rounded-xl bg-white border border-[#A8D8FF]/50 flex items-center justify-between"
                            >
                              <div>
                                <p className="font-bold">{ev.title}</p>
                                <p className="text-[10px] text-[#6A739C]">
                                  {ev.dateStr} · {ev.time}
                                </p>
                              </div>
                              <button
                                onClick={() => deletePhoneEvent(ev.id)}
                                className="text-rose-500 p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {/* 3. NOTES */}
                  {activeApp === 'notes' && (
                    <div className="space-y-3">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          addPhoneNote(noteTitle, noteBody);
                          setNoteTitle('');
                          setNoteBody('');
                        }}
                        className="p-3 rounded-2xl bg-white border border-[#FFD166] space-y-2"
                      >
                        <input
                          type="text"
                          value={noteTitle}
                          onChange={(e) => setNoteTitle(e.target.value)}
                          placeholder="Note title..."
                          className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFFDF5] border border-[#FFE599] font-bold"
                        />
                        <textarea
                          rows={2}
                          value={noteBody}
                          onChange={(e) => setNoteBody(e.target.value)}
                          placeholder="Write a personal note..."
                          className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFFDF5] border border-[#FFE599]"
                        />
                        <button
                          type="submit"
                          className="w-full py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold flex items-center justify-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> Save Note
                        </button>
                      </form>
                      {phoneNotes.length === 0 ? (
                        <p className="text-center text-[11px] text-[#6A739C] py-4">
                          No notes yet. Tap Save Note to create one!
                        </p>
                      ) : (
                        phoneNotes.map((n) => (
                          <div
                            key={n.id}
                            className="p-3 rounded-2xl bg-white border border-[#FFE599] space-y-1"
                          >
                            <div className="flex justify-between items-center">
                              <p className="font-bold">{n.title}</p>
                              <button
                                onClick={() => deletePhoneNote(n.id)}
                                className="text-rose-500"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-[11px] text-[#54608C] whitespace-pre-wrap">{n.body}</p>
                            <p className="text-[9px] text-[#94A3B8]">{n.updatedAt}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* 4. CALCULATOR */}
                  {activeApp === 'calculator' && (
                    <div className="space-y-2.5">
                      <div className="p-4 rounded-2xl bg-[#303B60] text-right text-white font-mono text-2xl font-bold overflow-hidden">
                        {calcDisplay}
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {['C', '÷', '×', '⌫', '7', '8', '9', '-', '4', '5', '6', '+', '1', '2', '3', '=', '0', '.'].map(
                          (btn) => (
                            <button
                              key={btn}
                              onClick={() => {
                                if (btn === 'C') {
                                  setCalcDisplay('0');
                                  setCalcPrev(null);
                                  setCalcOp(null);
                                } else if (btn === '⌫') {
                                  setCalcDisplay((d) => (d.length > 1 ? d.slice(0, -1) : '0'));
                                } else if (btn === '=') {
                                  handleCalcEquals();
                                } else if (['+', '-', '×', '÷'].includes(btn)) {
                                  handleCalcOp(btn);
                                } else {
                                  handleCalcDigit(btn);
                                }
                              }}
                              className={`py-3 rounded-2xl font-bold text-sm shadow-sm ${
                                btn === '0' ? 'col-span-2' : ''
                              } ${
                                ['+', '-', '×', '÷', '='].includes(btn)
                                  ? 'bg-[#FF6FAD] text-white'
                                  : btn === 'C' || btn === '⌫'
                                  ? 'bg-[#D9EEFF] text-[#303B60]'
                                  : 'bg-white text-[#303B60]'
                              }`}
                            >
                              {btn}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {/* 5. CAMERA */}
                  {activeApp === 'camera' && (
                    <div className="space-y-3 text-center">
                      <div
                        className={`relative h-56 rounded-2xl overflow-hidden border-2 border-[#303B60] flex flex-col items-center justify-center p-4 transition ${
                          shutterFlash
                            ? 'bg-white'
                            : 'bg-gradient-to-br from-[#FFE6F2] via-[#EBF6FF] to-[#F7EFFF]'
                        }`}
                      >
                        <span className="text-4xl">{room.icon}</span>
                        <p className="font-pixel text-[11px] mt-2">{room.name}</p>
                        <p className="text-[10px] text-[#54608C] mt-0.5">
                          Sriya · {state.timeOfDay} · {state.weather}
                        </p>
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/50 text-white text-[9px] font-mono">
                          1x · HD
                        </span>
                      </div>
                      <input
                        type="text"
                        value={photoCaption}
                        onChange={(e) => setPhotoCaption(e.target.value)}
                        placeholder="Add caption (optional)..."
                        className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#CDBBFF]"
                      />
                      <button
                        onClick={handleSnapPhoto}
                        className="w-16 h-16 mx-auto rounded-full bg-white border-4 border-[#FF6FAD] shadow-lg flex items-center justify-center hover:scale-105 transition"
                        title="Snap Photo"
                      >
                        <span className="w-11 h-11 rounded-full bg-[#FF9FCB]" />
                      </button>
                    </div>
                  )}

                  {/* 6. GALLERY */}
                  {activeApp === 'gallery' && (
                    <div className="space-y-2.5">
                      {phonePhotos.length === 0 ? (
                        <div className="p-6 text-center rounded-2xl bg-white border border-[#FF9FCB]/30">
                          <p className="text-2xl mb-1">📷</p>
                          <p className="font-bold">Gallery is Empty</p>
                          <p className="text-[11px] text-[#6A739C] mt-1">
                            Open the Camera app to capture memories of Sriya&apos;s apartment!
                          </p>
                        </div>
                      ) : (
                        phonePhotos.map((ph) => (
                          <div
                            key={ph.id}
                            className="p-2.5 rounded-2xl bg-white border border-[#A8D8FF]/60 space-y-2"
                          >
                            {ph.imageDataUrl && (
                              <img
                                src={ph.imageDataUrl}
                                alt={ph.caption}
                                className="w-full h-36 object-cover rounded-xl border border-[#FF9FCB]/40 bg-[#FFF8F5]"
                              />
                            )}
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-bold truncate">{ph.caption}</p>
                                <p className="text-[10px] text-[#6A739C]">
                                  {ph.roomName} · {ph.timeOfDay} · {ph.takenAt}
                                </p>
                              </div>
                              <button
                                onClick={() => deletePhonePhoto(ph.id)}
                                className="text-rose-500 p-1 shrink-0"
                                title="Delete photo"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* 7. MUSIC */}
                  {activeApp === 'music' && (
                    <div className="space-y-3">
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FF9FCB] to-[#A8D8FF] text-white text-center space-y-2">
                        <p className="font-pixel text-[10px]">APARTMENT LO-FI</p>
                        <p className="font-bold text-sm uppercase">{currentTrack} Track</p>
                        <button
                          onClick={togglePlayMusic}
                          className="px-5 py-2 rounded-full bg-white text-[#303B60] font-bold inline-flex items-center gap-1.5 shadow"
                        >
                          {isMusicPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          {isMusicPlaying ? 'Pause' : 'Play'}
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(['lofi', 'rain', 'chimes'] as const).map((tr) => (
                          <button
                            key={tr}
                            onClick={() => selectTrack(tr)}
                            className={`py-2 rounded-xl font-bold uppercase text-[10px] ${
                              currentTrack === tr
                                ? 'bg-[#FF6FAD] text-white'
                                : 'bg-white border border-[#CDBBFF]'
                            }`}
                          >
                            {tr}
                          </button>
                        ))}
                      </div>
                      <div className="p-3 rounded-2xl bg-white border border-[#A8D8FF]/50">
                        <label className="block text-[10px] font-bold mb-1">
                          Volume: {Math.round(volume * 100)}%
                        </label>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={volume}
                          onChange={(e) => changeVolume(Number(e.target.value))}
                          className="w-full accent-[#FF6FAD]"
                        />
                      </div>
                    </div>
                  )}

                  {/* 8. SETTINGS */}
                  {activeApp === 'settings' && (
                    <div className="space-y-3">
                      <div className="p-3 rounded-2xl bg-white border border-[#A8D8FF]/50 space-y-2">
                        <p className="font-bold text-[11px]">Pastel Wallpaper</p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(
                            [
                              ['pink-blue', 'Pink & Blue'],
                              ['sakura', 'Sakura Pink'],
                              ['lavender', 'Lavender Sky'],
                              ['starry', 'Starry Night'],
                            ] as const
                          ).map(([id, label]) => (
                            <button
                              key={id}
                              onClick={() => setPhoneWallpaper(id)}
                              className={`py-1.5 px-2 rounded-xl text-[10px] font-bold border ${
                                phoneWallpaper === id
                                  ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                                  : 'bg-[#FFF8F5] border-[#CDBBFF]'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <label className="p-3 rounded-2xl bg-white border border-[#A8D8FF]/50 flex items-center justify-between">
                        <span className="font-bold text-[11px]">Skip Entrance Intro</span>
                        <input
                          type="checkbox"
                          checked={skipIntroEnabled}
                          onChange={(e) => setSkipIntroEnabled(e.target.checked)}
                        />
                      </label>

                      <label className="p-3 rounded-2xl bg-white border border-[#A8D8FF]/50 flex items-center justify-between">
                        <span className="font-bold text-[11px]">Phone Chime Sounds</span>
                        <input
                          type="checkbox"
                          checked={phoneSoundEnabled}
                          onChange={(e) => setPhoneSoundEnabled(e.target.checked)}
                        />
                      </label>

                      <div className="p-3 rounded-2xl bg-[#F7EFFF] text-[10px] space-y-0.5">
                        <p className="font-bold">Owner: Sriya ♡</p>
                        <p>Model: iPhone 15 · Blue (128GB)</p>
                        <p>Current Outfit: {appearance.outfit}</p>
                        <p>Current Footwear: {appearance.shoes}</p>
                      </div>
                    </div>
                  )}

                  {/* 9. WEATHER */}
                  {activeApp === 'weather' && (
                    <div className="space-y-3 text-center">
                      <div className="p-5 rounded-2xl bg-gradient-to-br from-[#75BDF5] to-[#FF9FCB] text-white space-y-1">
                        <p className="text-xs font-bold">Sriya&apos;s Apartment</p>
                        <p className="text-4xl font-bold">
                          {state.weather === 'rain' ? '21°' : state.timeOfDay === 'night' ? '19°' : '24°'}
                        </p>
                        <p className="text-xs font-semibold capitalize">
                          {state.timeOfDay} · {state.weather === 'rain' ? 'Cozy Pastel Rain 🌧️' : 'Clear Dreamy Sky ☀️'}
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(['morning', 'evening', 'night'] as const).map((t) => (
                          <button
                            key={t}
                            onClick={() => setTimeOfDay(t)}
                            className={`py-2 rounded-xl text-[10px] font-bold capitalize ${
                              state.timeOfDay === t
                                ? 'bg-[#303B60] text-white'
                                : 'bg-white border border-[#A8D8FF]'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={toggleWeather}
                        className="w-full py-2 rounded-xl bg-[#75BDF5] text-white font-bold"
                      >
                        Toggle Rain / Clear Sky
                      </button>
                    </div>
                  )}

                  {/* 11. CITY MAPS APP */}
                  {activeApp === 'maps' && (
                    <div className="space-y-2.5">
                      <div className="p-3 rounded-2xl bg-gradient-to-r from-[#D9EEFF] to-[#FFE6F2] text-center">
                        <p className="font-bold">Pastel Blossom City Maps</p>
                        <p className="text-[10px] text-[#54608C]">
                          Discovered {discoveredLocations.length}/{CITY_LOCATIONS.length} locations
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        {CITY_LOCATIONS.filter((l) => l.category !== 'transit').map((loc) => {
                          const disc = discoveredLocations.includes(loc.id);
                          const guided = guidedDestination === loc.id;
                          return (
                            <button
                              key={loc.id}
                              onClick={() => {
                                setGuidedDestination(loc.id);
                                pushToast('🗺️', `iPhone Maps guiding Sriya to ${loc.shortName}!`);
                              }}
                              className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between ${
                                guided
                                  ? 'bg-[#FFF0F7] border-[#FF6FAD]'
                                  : 'bg-white border-[#A8D8FF]/55'
                              }`}
                            >
                              <span>
                                {loc.icon} <strong>{disc ? loc.shortName : 'Undiscovered'}</strong>
                              </span>
                              <span className="text-[10px] font-bold text-[#3B82F6]">
                                {guided ? 'Guiding ★' : 'Guide'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 10. REMINDERS */}
                  {activeApp === 'reminders' && (
                    <div className="space-y-2.5">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          addPhoneReminder(remText);
                          setRemText('');
                        }}
                        className="flex gap-1.5"
                      >
                        <input
                          type="text"
                          value={remText}
                          onChange={(e) => setRemText(e.target.value)}
                          placeholder="Add a reminder..."
                          className="flex-1 px-2.5 py-1.5 rounded-xl bg-white border border-[#CDBBFF]"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </form>
                      {phoneReminders.length === 0 ? (
                        <p className="text-center text-[11px] text-[#6A739C] py-4">
                          No reminders yet!
                        </p>
                      ) : (
                        phoneReminders.map((r) => (
                          <div
                            key={r.id}
                            className="p-2.5 rounded-xl bg-white border border-[#CDBBFF]/60 flex items-center justify-between gap-2"
                          >
                            <button
                              onClick={() => togglePhoneReminder(r.id)}
                              className={`text-left flex-1 font-semibold ${
                                r.done ? 'line-through opacity-50' : ''
                              }`}
                            >
                              {r.done ? '☑ ' : '☐ '}
                              {r.text}
                            </button>
                            <button
                              onClick={() => deletePhoneReminder(r.id)}
                              className="text-rose-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* 12. SYNCED PERSONAL LIBRARY READING LIST */}
                  {activeApp === 'books' && (
                    <div className="space-y-2.5 text-[#303B60]">
                      <div className="p-2.5 rounded-xl bg-gradient-to-r from-[#FFEBF4] to-[#E6F4FF] border border-[#FF9FCB]/50">
                        <div className="font-bold text-xs">Sriya&apos;s Reading List 📚</div>
                        <div className="text-[10px] opacity-75">
                          {ownedBookIds.length} in Library · {wishlistBookIds.length} on Wishlist
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold text-[#FF6FAD] uppercase">
                          Currently Reading &amp; TBR
                        </div>
                        {BOOK_CATALOG.filter(
                          (b) =>
                            progressByBook[b.id]?.status === 'currently-reading' ||
                            progressByBook[b.id]?.status === 'want-to-read'
                        ).length === 0 ? (
                          <p className="text-[11px] opacity-65 py-2">
                            Mark books as Currently Reading or Want to Read in your Personal Library to sync them here!
                          </p>
                        ) : (
                          BOOK_CATALOG.filter(
                            (b) =>
                              progressByBook[b.id]?.status === 'currently-reading' ||
                              progressByBook[b.id]?.status === 'want-to-read'
                          ).map((b) => {
                            const pct = getBookPercent(b, progressByBook[b.id]);
                            return (
                              <div
                                key={b.id}
                                className="p-2 rounded-xl bg-white border border-[#D9EEFF] flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="font-bold text-[11px] truncate">{b.title}</div>
                                  <div className="text-[9px] opacity-65">
                                    {b.author} · {pct}%
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    addPhoneReminder(`Read ${b.title}`);
                                    pushToast('🔔', `Added reading reminder for "${b.title}"!`);
                                  }}
                                  className="px-2 py-1 rounded-lg bg-[#FFEBF4] text-[#FF6FAD] text-[9px] font-bold shrink-0"
                                >
                                  + Remind
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {wishlistBookIds.length > 0 && (
                        <div className="space-y-1.5 pt-1 border-t border-[#D9EEFF]">
                          <div className="text-[10px] font-bold text-[#75BDF5] uppercase">
                            Bookstore Wishlist ({wishlistBookIds.length})
                          </div>
                          {BOOK_CATALOG.filter((b) => wishlistBookIds.includes(b.id)).map((b) => (
                            <div
                              key={b.id}
                              className="p-2 rounded-xl bg-white/90 border border-[#CDBBFF]/60 flex items-center justify-between text-[11px]"
                            >
                              <span className="truncate font-semibold">{b.title}</span>
                              <span className="text-[10px] text-[#FF6FAD] font-bold shrink-0">
                                FREE ♡
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

          {/* Home Indicator Bar */}
          <div className="py-2 flex justify-center bg-transparent">
            <button
              type="button"
              onClick={() => setActiveApp('home')}
              className="w-24 h-1.5 rounded-full bg-[#303B60]/45 hover:bg-[#303B60]/75 transition"
              title="Home"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
