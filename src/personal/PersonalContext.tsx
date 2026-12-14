import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import { CharacterShoeId } from '../character/characterTypes';
import { RoomId } from '../types/apartment';

const PERSONAL_STORAGE_KEY = 'sriya-personal-belongings-v1';

export type PhoneLocation =
  | 'carrying'
  | 'bedroom'
  | 'living'
  | 'developer'
  | 'study'
  | 'dining'
  | 'kitchen';

export type PhoneWallpaperId = 'pink-blue' | 'sakura' | 'starry' | 'lavender';

export type ArrivalPhase = 'walking-up' | 'at-door' | 'done';

export interface ShoeRackItem {
  id: CharacterShoeId;
  name: string;
  brand: string;
  category: 'outdoor' | 'indoor';
  description: string;
  shelfRow: 0 | 1 | 2;
}

export const SHOE_RACK_ITEMS: ShoeRackItem[] = [
  {
    id: 'nike-sneakers',
    name: 'Nike Sneakers',
    brand: 'Nike',
    category: 'outdoor',
    description: 'Classic black & white Nike low-top sneakers with iconic white Swoosh.',
    shelfRow: 0,
  },
  {
    id: 'nike-white',
    name: 'White Nike Sneakers',
    brand: 'Nike',
    category: 'outdoor',
    description: 'Crisp triple-white Nike Air sneakers with pastel baby-blue Swoosh.',
    shelfRow: 0,
  },
  {
    id: 'nike-pink',
    name: 'Pink Nike Sneakers',
    brand: 'Nike',
    category: 'outdoor',
    description: 'Pastel pink & white Nike Dunk sneakers with rose-pink Swoosh.',
    shelfRow: 1,
  },
  {
    id: 'casual-sandals',
    name: 'Casual Sandals',
    brand: 'Pastel Co.',
    category: 'outdoor',
    description: 'Comfy double-strap cream & rose everyday sandals.',
    shelfRow: 1,
  },
  {
    id: 'cute-slippers',
    name: 'Cute Slippers',
    brand: 'Cozy Home',
    category: 'indoor',
    description: 'Fluffy pastel pink bunny-ear indoor house slippers.',
    shelfRow: 2,
  },
  {
    id: 'flip-flops',
    name: 'Flip-Flops',
    brand: 'Sky Breeze',
    category: 'outdoor',
    description: 'Light baby-blue & pink pastel flip-flops.',
    shelfRow: 2,
  },
];

export const OUTDOOR_SHOE_IDS = new Set<CharacterShoeId>([
  'nike-sneakers',
  'nike-white',
  'nike-pink',
  'casual-sandals',
  'flip-flops',
  'pink-sneakers',
  'blue-sneakers',
  'white-shoes',
  'boots',
]);

export interface PhoneNote {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}

export interface PhoneReminder {
  id: string;
  text: string;
  done: boolean;
  description?: string;
  dateStr?: string;
  time?: string;
  category?: string;
}

export interface PhoneCalendarEvent {
  id: string;
  dateStr: string; // YYYY-MM-DD
  title: string;
  time: string;
  description?: string;
  category?: string;
}

export interface PhonePhoto {
  id: string;
  roomName: string;
  timeOfDay: string;
  weather: string;
  caption: string;
  takenAt: string;
  accent: string;
  imageDataUrl?: string;
}

interface PersistedPersonalState {
  hasCompletedFirstArrival: boolean;
  skipIntroEnabled: boolean;
  lastOutdoorShoe: CharacterShoeId;
  phoneLocation: PhoneLocation;
  phoneWallpaper: PhoneWallpaperId;
  phoneSoundEnabled: boolean;
  phoneNotes: PhoneNote[];
  phoneReminders: PhoneReminder[];
  phoneEvents: PhoneCalendarEvent[];
  phonePhotos: PhonePhoto[];
  // Grand Penthouse Entrance interactive state
  entranceLightsOn: boolean;
  entranceFairyLightsOn: boolean;
  hasApartmentKeys: boolean;
  consoleAccessories: string[];
  entrancePlantsWatered: boolean;
}

const DEFAULT_CONSOLE_ACCESSORIES = [
  'Sakura Mini Perfume',
  'Pearl Hair Clip',
  'Pastel Cat-Eye Sunglasses',
  'Silk Scrunchie',
];

const DEFAULT_PERSONAL_STATE: PersistedPersonalState = {
  hasCompletedFirstArrival: false,
  skipIntroEnabled: false,
  lastOutdoorShoe: 'nike-pink',
  phoneLocation: 'bedroom', // Starts on Sriya's bedroom bedside table!
  phoneWallpaper: 'pink-blue',
  phoneSoundEnabled: true,
  phoneNotes: [],
  phoneReminders: [],
  phoneEvents: [],
  phonePhotos: [],
  entranceLightsOn: true,
  entranceFairyLightsOn: true,
  hasApartmentKeys: false,
  consoleAccessories: DEFAULT_CONSOLE_ACCESSORIES,
  entrancePlantsWatered: false,
};

function loadPersonalState(): PersistedPersonalState {
  try {
    const raw = window.localStorage.getItem(PERSONAL_STORAGE_KEY);
    if (!raw) return DEFAULT_PERSONAL_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedPersonalState>;
    return {
      ...DEFAULT_PERSONAL_STATE,
      ...parsed,
      phoneNotes: parsed.phoneNotes ?? [],
      phoneReminders: parsed.phoneReminders ?? [],
      phoneEvents: parsed.phoneEvents ?? [],
      phonePhotos: parsed.phonePhotos ?? [],
      consoleAccessories: Array.isArray(parsed.consoleAccessories)
        ? parsed.consoleAccessories
        : DEFAULT_CONSOLE_ACCESSORIES,
    };
  } catch {
    return DEFAULT_PERSONAL_STATE;
  }
}

export const PLACEABLE_PHONE_ROOMS: Record<
  Exclude<PhoneLocation, 'carrying'>,
  { label: string; x: number; y: number; prompt: string }
> = {
  bedroom: {
    label: 'Bedroom Bedside Table',
    x: 912,
    y: 506,
    prompt: 'Click to pick up Blue iPhone 15',
  },
  living: {
    label: 'Living Room Coffee Table',
    x: 662,
    y: 700,
    prompt: 'Click to pick up Blue iPhone 15',
  },
  developer: {
    label: 'Developer Desk',
    x: 840,
    y: 540,
    prompt: 'Click to pick up Blue iPhone 15',
  },
  study: {
    label: 'Study Desk',
    x: 960,
    y: 520,
    prompt: 'Click to pick up Blue iPhone 15',
  },
  dining: {
    label: 'Dining Table',
    x: 830,
    y: 610,
    prompt: 'Click to pick up Blue iPhone 15',
  },
  kitchen: {
    label: 'Kitchen Counter',
    x: 668,
    y: 454,
    prompt: 'Click to pick up Blue iPhone 15',
  },
};

export function isPhonePlaceableRoom(roomId: RoomId): roomId is Exclude<PhoneLocation, 'carrying'> {
  return roomId in PLACEABLE_PHONE_ROOMS;
}

interface PersonalContextValue {
  // Opening Welcome Screen (fresh open only, never shown during room navigation)
  welcomeOpen: boolean;
  dismissWelcome: () => void;
  replayWelcomeIntro: () => void;

  // Arrival & Entrance
  hasCompletedFirstArrival: boolean;
  skipIntroEnabled: boolean;
  arrivalPhase: ArrivalPhase;
  doorbellRinging: boolean;
  setArrivalPhase: (phase: ArrivalPhase) => void;
  markArrivalCompleted: () => void;
  setSkipIntroEnabled: (skip: boolean) => void;
  ringDoorbell: () => void;

  // Shoe Rack & Entry/Exit Footwear Routine
  currentShoe: CharacterShoeId;
  lastOutdoorShoe: CharacterShoeId;
  isWearingOutdoorShoes: boolean;
  equipShoe: (shoeId: CharacterShoeId) => void;
  switchToIndoorFootwear: (mode: 'cute-slippers' | 'barefoot') => void;
  switchToOutdoorFootwear: (preferred?: CharacterShoeId) => CharacterShoeId;
  showEntryShoePrompt: boolean;
  setShowEntryShoePrompt: (show: boolean) => void;

  // Blue iPhone 15 State & Apps
  phoneLocation: PhoneLocation;
  isCarryingPhone: boolean;
  pickUpPhone: () => void;
  placePhoneInRoom: (roomId: RoomId) => boolean;
  phoneWallpaper: PhoneWallpaperId;
  setPhoneWallpaper: (wp: PhoneWallpaperId) => void;
  phoneSoundEnabled: boolean;
  setPhoneSoundEnabled: (v: boolean) => void;
  phoneNotes: PhoneNote[];
  addPhoneNote: (title: string, body: string) => void;
  deletePhoneNote: (id: string) => void;
  phoneReminders: PhoneReminder[];
  addPhoneReminder: (
    text: string,
    extra?: { description?: string; dateStr?: string; time?: string; category?: string }
  ) => void;
  updatePhoneReminder: (id: string, patch: Partial<Omit<PhoneReminder, 'id'>>) => void;
  togglePhoneReminder: (id: string) => void;
  deletePhoneReminder: (id: string) => void;
  phoneEvents: PhoneCalendarEvent[];
  addPhoneEvent: (
    dateStr: string,
    title: string,
    time: string,
    extra?: { description?: string; category?: string }
  ) => void;
  updatePhoneEvent: (id: string, patch: Partial<Omit<PhoneCalendarEvent, 'id'>>) => void;
  deletePhoneEvent: (id: string) => void;
  phonePhotos: PhonePhoto[];
  snapApartmentPhoto: (photo: Omit<PhonePhoto, 'id' | 'takenAt'>) => void;
  deletePhonePhoto: (id: string) => void;

  // Grand Penthouse Entrance Controls
  entranceLightsOn: boolean;
  entranceFairyLightsOn: boolean;
  hasApartmentKeys: boolean;
  consoleAccessories: string[];
  entrancePlantsWatered: boolean;
  toggleEntranceLights: () => void;
  toggleEntranceFairyLights: () => void;
  toggleApartmentKeys: () => void;
  toggleConsoleAccessory: (label: string) => void;
  waterEntrancePlants: () => void;
}

const PersonalContext = createContext<PersonalContextValue | null>(null);

export const PersonalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { appearance, applyAppearance, playTransientAnim } = useCharacterState();
  const [data, setData] = useState<PersistedPersonalState>(() => loadPersonalState());
  const [welcomeOpen, setWelcomeOpen] = useState(true);
  const [arrivalPhase, setArrivalPhase] = useState<ArrivalPhase>('walking-up');
  const [doorbellRinging, setDoorbellRinging] = useState(false);
  const [showEntryShoePrompt, setShowEntryShoePrompt] = useState(false);

  const dismissWelcome = useCallback(() => {
    setWelcomeOpen(false);
    setArrivalPhase('walking-up');
  }, []);

  const replayWelcomeIntro = useCallback(() => {
    setWelcomeOpen(true);
    setArrivalPhase('walking-up');
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(PERSONAL_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  }, [data]);

  const markArrivalCompleted = useCallback(() => {
    setArrivalPhase('done');
    setData((prev) => ({ ...prev, hasCompletedFirstArrival: true }));
  }, []);

  const setSkipIntroEnabled = useCallback((skip: boolean) => {
    setData((prev) => ({ ...prev, skipIntroEnabled: skip }));
  }, []);

  const ringDoorbell = useCallback(() => {
    setDoorbellRinging(true);
    playTransientAnim('INTERACTING', 900);
    window.setTimeout(() => setDoorbellRinging(false), 1800);
  }, [playTransientAnim]);

  const currentShoe = appearance.shoes;
  const isWearingOutdoorShoes = OUTDOOR_SHOE_IDS.has(currentShoe);

  const equipShoe = useCallback(
    (shoeId: CharacterShoeId) => {
      playTransientAnim('CHANGING_SHOES', 1100);
      applyAppearance({ ...appearance, shoes: shoeId });
      if (OUTDOOR_SHOE_IDS.has(shoeId)) {
        setData((prev) => ({ ...prev, lastOutdoorShoe: shoeId }));
      }
      setShowEntryShoePrompt(false);
    },
    [appearance, applyAppearance, playTransientAnim]
  );

  const switchToIndoorFootwear = useCallback(
    (mode: 'cute-slippers' | 'barefoot') => {
      playTransientAnim('CHANGING_SHOES', 1200);
      applyAppearance({ ...appearance, shoes: mode });
      setShowEntryShoePrompt(false);
    },
    [appearance, applyAppearance, playTransientAnim]
  );

  const switchToOutdoorFootwear = useCallback(
    (preferred?: CharacterShoeId): CharacterShoeId => {
      const target = preferred ?? data.lastOutdoorShoe ?? 'nike-pink';
      playTransientAnim('CHANGING_SHOES', 1200);
      applyAppearance({ ...appearance, shoes: target });
      setData((prev) => ({ ...prev, lastOutdoorShoe: target }));
      return target;
    },
    [appearance, applyAppearance, data.lastOutdoorShoe, playTransientAnim]
  );

  const pickUpPhone = useCallback(() => {
    playTransientAnim('INTERACTING', 800);
    setData((prev) => ({ ...prev, phoneLocation: 'carrying' }));
  }, [playTransientAnim]);

  const placePhoneInRoom = useCallback(
    (roomId: RoomId): boolean => {
      if (!isPhonePlaceableRoom(roomId)) return false;
      playTransientAnim('INTERACTING', 800);
      setData((prev) => ({ ...prev, phoneLocation: roomId }));
      return true;
    },
    [playTransientAnim]
  );

  const setPhoneWallpaper = useCallback((wp: PhoneWallpaperId) => {
    setData((prev) => ({ ...prev, phoneWallpaper: wp }));
  }, []);

  const setPhoneSoundEnabled = useCallback((v: boolean) => {
    setData((prev) => ({ ...prev, phoneSoundEnabled: v }));
  }, []);

  const addPhoneNote = useCallback((title: string, body: string) => {
    const t = title.trim();
    const b = body.trim();
    if (!t && !b) return;
    setData((prev) => ({
      ...prev,
      phoneNotes: [
        {
          id: `pnote-${Date.now()}`,
          title: t || 'Untitled Note',
          body: b,
          updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.phoneNotes,
      ],
    }));
  }, []);

  const deletePhoneNote = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      phoneNotes: prev.phoneNotes.filter((n) => n.id !== id),
    }));
  }, []);

  const addPhoneReminder = useCallback(
    (
      text: string,
      extra?: { description?: string; dateStr?: string; time?: string; category?: string }
    ) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setData((prev) => ({
        ...prev,
        phoneReminders: [
          {
            id: `prem-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            text: trimmed,
            done: false,
            description: extra?.description?.trim() || undefined,
            dateStr: extra?.dateStr || undefined,
            time: extra?.time || undefined,
            category: extra?.category || 'General',
          },
          ...prev.phoneReminders,
        ],
      }));
    },
    []
  );

  const updatePhoneReminder = useCallback(
    (id: string, patch: Partial<Omit<PhoneReminder, 'id'>>) => {
      setData((prev) => ({
        ...prev,
        phoneReminders: prev.phoneReminders.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      }));
    },
    []
  );

  const togglePhoneReminder = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      phoneReminders: prev.phoneReminders.map((r) =>
        r.id === id ? { ...r, done: !r.done } : r
      ),
    }));
  }, []);

  const deletePhoneReminder = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      phoneReminders: prev.phoneReminders.filter((r) => r.id !== id),
    }));
  }, []);

  const addPhoneEvent = useCallback(
    (
      dateStr: string,
      title: string,
      time: string,
      extra?: { description?: string; category?: string }
    ) => {
      const t = title.trim();
      if (!t) return;
      setData((prev) => ({
        ...prev,
        phoneEvents: [
          {
            id: `pevt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            dateStr,
            title: t,
            time: time || '10:00',
            description: extra?.description?.trim() || undefined,
            category: extra?.category || 'Personal',
          },
          ...prev.phoneEvents,
        ],
      }));
    },
    []
  );

  const updatePhoneEvent = useCallback(
    (id: string, patch: Partial<Omit<PhoneCalendarEvent, 'id'>>) => {
      setData((prev) => ({
        ...prev,
        phoneEvents: prev.phoneEvents.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      }));
    },
    []
  );

  const deletePhoneEvent = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      phoneEvents: prev.phoneEvents.filter((e) => e.id !== id),
    }));
  }, []);

  const snapApartmentPhoto = useCallback((photo: Omit<PhonePhoto, 'id' | 'takenAt'>) => {
    setData((prev) => ({
      ...prev,
      phonePhotos: [
        {
          ...photo,
          id: `photo-${Date.now()}`,
          takenAt: new Date().toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
        ...prev.phonePhotos,
      ].slice(0, 24),
    }));
  }, []);

  const deletePhonePhoto = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      phonePhotos: prev.phonePhotos.filter((p) => p.id !== id),
    }));
  }, []);

  const toggleEntranceLights = useCallback(() => {
    setData((prev) => ({ ...prev, entranceLightsOn: !prev.entranceLightsOn }));
  }, []);

  const toggleEntranceFairyLights = useCallback(() => {
    setData((prev) => ({ ...prev, entranceFairyLightsOn: !prev.entranceFairyLightsOn }));
  }, []);

  const toggleApartmentKeys = useCallback(() => {
    setData((prev) => ({ ...prev, hasApartmentKeys: !prev.hasApartmentKeys }));
  }, []);

  const toggleConsoleAccessory = useCallback((label: string) => {
    setData((prev) => {
      const exists = prev.consoleAccessories.includes(label);
      return {
        ...prev,
        consoleAccessories: exists
          ? prev.consoleAccessories.filter((item) => item !== label)
          : [...prev.consoleAccessories, label],
      };
    });
  }, []);

  const waterEntrancePlants = useCallback(() => {
    setData((prev) => ({ ...prev, entrancePlantsWatered: true }));
  }, []);

  return (
    <PersonalContext.Provider
      value={{
        welcomeOpen,
        dismissWelcome,
        replayWelcomeIntro,
        hasCompletedFirstArrival: data.hasCompletedFirstArrival,
        skipIntroEnabled: data.skipIntroEnabled,
        arrivalPhase,
        doorbellRinging,
        setArrivalPhase,
        markArrivalCompleted,
        setSkipIntroEnabled,
        ringDoorbell,
        currentShoe,
        lastOutdoorShoe: data.lastOutdoorShoe,
        isWearingOutdoorShoes,
        equipShoe,
        switchToIndoorFootwear,
        switchToOutdoorFootwear,
        showEntryShoePrompt,
        setShowEntryShoePrompt,
        phoneLocation: data.phoneLocation,
        isCarryingPhone: data.phoneLocation === 'carrying',
        pickUpPhone,
        placePhoneInRoom,
        phoneWallpaper: data.phoneWallpaper,
        setPhoneWallpaper,
        phoneSoundEnabled: data.phoneSoundEnabled,
        setPhoneSoundEnabled,
        phoneNotes: data.phoneNotes,
        addPhoneNote,
        deletePhoneNote,
        phoneReminders: data.phoneReminders,
        addPhoneReminder,
        updatePhoneReminder,
        togglePhoneReminder,
        deletePhoneReminder,
        phoneEvents: data.phoneEvents,
        addPhoneEvent,
        updatePhoneEvent,
        deletePhoneEvent,
        phonePhotos: data.phonePhotos,
        snapApartmentPhoto,
        deletePhonePhoto,
        entranceLightsOn: data.entranceLightsOn,
        entranceFairyLightsOn: data.entranceFairyLightsOn,
        hasApartmentKeys: data.hasApartmentKeys,
        consoleAccessories: data.consoleAccessories,
        entrancePlantsWatered: data.entrancePlantsWatered,
        toggleEntranceLights,
        toggleEntranceFairyLights,
        toggleApartmentKeys,
        toggleConsoleAccessory,
        waterEntrancePlants,
      }}
    >
      {children}
    </PersonalContext.Provider>
  );
};

export function usePersonal() {
  const ctx = useContext(PersonalContext);
  if (!ctx) throw new Error('usePersonal must be used within PersonalProvider');
  return ctx;
}
