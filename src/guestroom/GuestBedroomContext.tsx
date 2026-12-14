import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const GUEST_BEDROOM_STORAGE_KEY = 'sriyas-world-guest-bedroom-v1';

export type GuestBedSheetColor = 'ivory' | 'blush' | 'cloud-blue' | 'lavender-mist';
export type GuestComforterColor = 'blush-pink' | 'lavender-silk' | 'baby-blue' | 'cream-champagne' | 'mint-pearl';
export type GuestPillowColor = 'cream' | 'rose-pink' | 'lilac' | 'sky-blue';
export type GuestCurtainColor = 'blush-sheer' | 'ivory-silk' | 'lavender-voile' | 'baby-blue';
export type GuestRugColor = 'fluffy-cream' | 'blush-plush' | 'lavender-cloud' | 'sky-velvet';
export type GuestAmbienceMode = 'off' | 'soft-chimes' | 'evening-lullaby' | 'rain-patio';
export type HostedGuestActivity = 'sitting' | 'relaxing' | 'sleeping';

export interface GuestCatalogProfile {
  id: string;
  name: string;
  title: string;
  favoriteDrink: string;
  hairColor: string;
  outfitColor: string;
  accentColor: string;
  bio: string;
}

export const OPTIONAL_GUEST_PROFILES: GuestCatalogProfile[] = [
  {
    id: 'guest-maya',
    name: 'Maya',
    title: 'Design Studio Friend',
    favoriteDrink: 'Chamomile Honey Tea',
    hairColor: '#4A314D',
    outfitColor: '#FF9FCB',
    accentColor: '#FFF0F7',
    bio: 'Loves boutique interiors, floral teas, and cozy evening reads.',
  },
  {
    id: 'guest-chloe',
    name: 'Chloe',
    title: 'Weekend Traveler',
    favoriteDrink: 'Vanilla Oat Latte',
    hairColor: '#7A543E',
    outfitColor: '#A8D8FF',
    accentColor: '#EBF6FF',
    bio: 'Appreciates crisp ivory sheets, pastel luggage racks, and calm jazz.',
  },
  {
    id: 'guest-riya',
    name: 'Riya',
    title: 'College Bestie',
    favoriteDrink: 'Iced Matcha Cream',
    hairColor: '#2B2438',
    outfitColor: '#CDBBFF',
    accentColor: '#F3EEFF',
    bio: 'Brings skincare masks, cute pyjamas, and movie-night recommendations.',
  },
  {
    id: 'guest-hana',
    name: 'Hana',
    title: 'Botanical Florist',
    favoriteDrink: 'Rose Petal Espresso',
    hairColor: '#5C3C4A',
    outfitColor: '#A9EAD0',
    accentColor: '#ECFBF4',
    bio: 'Admires fresh flowers, soft bedside lighting, and peaceful mornings.',
  },
];

export interface GuestWardrobeItem {
  id: string;
  name: string;
  color: string;
  type: 'hanging' | 'folded';
  icon: string;
}

export interface GuestLuggageItem {
  id: string;
  label: string;
  color: string;
  unpacked: boolean;
}

export interface GuestDrinkOption {
  id: string;
  name: string;
  icon: string;
  cupColor: string;
  liquidColor: string;
  description: string;
}

export const GUEST_DRINK_MENU: GuestDrinkOption[] = [
  {
    id: 'chamomile-tea',
    name: 'Chamomile Honey Tea',
    icon: '🫖',
    cupColor: '#FFF8F5',
    liquidColor: '#F4C97A',
    description: 'Soothing floral infusion served in a porcelain teacup.',
  },
  {
    id: 'vanilla-latte',
    name: 'Vanilla Oat Latte',
    icon: '☕',
    cupColor: '#FFE6F2',
    liquidColor: '#C89B7B',
    description: 'Velvety microfoam latte with warm Madagascar vanilla.',
  },
  {
    id: 'iced-matcha',
    name: 'Iced Matcha Cream',
    icon: '🍵',
    cupColor: '#E9FBF2',
    liquidColor: '#8ED6A6',
    description: 'Chilled ceremonial matcha topped with pastel cream.',
  },
  {
    id: 'rose-espresso',
    name: 'Rose Petal Espresso',
    icon: '🌹',
    cupColor: '#F3EAFF',
    liquidColor: '#7B4F43',
    description: 'Fragrant boutique espresso with subtle rose-water notes.',
  },
  {
    id: 'sparkling-water',
    name: 'Chilled Berry Water',
    icon: '💧',
    cupColor: '#E6F4FF',
    liquidColor: '#A8D8FF',
    description: 'Crisp chilled mineral water infused with fresh berries.',
  },
];

export interface GuestSnackItem {
  id: string;
  name: string;
  icon: string;
  count: number;
}

export interface HostedGuestState {
  profileId: string;
  activity: HostedGuestActivity;
  servedDrinkName: string | null;
  moodNote: string;
  arrivedAt: number;
}

export interface GuestBedroomState {
  // Bed customization & condition
  bedMade: boolean;
  cushionsArranged: boolean;
  throwFolded: boolean;
  sheetColor: GuestBedSheetColor;
  comforterColor: GuestComforterColor;
  pillowColor: GuestPillowColor;
  underBedItems: string[];

  // Atmosphere & Decor
  chandelierOn: boolean;
  bedsideLampsOn: boolean;
  fairyLightsOn: boolean;
  curtainsOpen: boolean;
  curtainColor: GuestCurtainColor;
  rugColor: GuestRugColor;
  flowersFresh: boolean;
  tvOn: boolean;
  ambienceMode: GuestAmbienceMode;

  // Wardrobe & Storage
  wardrobeOpen: boolean;
  wardrobeItems: GuestWardrobeItem[];
  luggage: GuestLuggageItem[];
  shoesArranged: boolean;
  laundryHamperItems: string[];

  // Hospitality Corner
  kettleBoiled: boolean;
  preparedDrinkId: string | null;
  welcomeTrayArranged: boolean;
  fridgeSnacks: GuestSnackItem[];
  drinksServedCount: number;

  // Strictly opt-in guest hosting (ALWAYS null by default!)
  hostedGuest: HostedGuestState | null;
  hostedStaysCount: number;
}

const DEFAULT_WARDROBE_ITEMS: GuestWardrobeItem[] = [
  { id: 'gw-1', name: 'Ivory Cashmere Robe', color: '#FFF6EE', type: 'hanging', icon: '🧥' },
  { id: 'gw-2', name: 'Blush Silk Slip Dress', color: '#FFB8D6', type: 'hanging', icon: '👗' },
  { id: 'gw-3', name: 'Lavender Lounge Cardigan', color: '#CDBBFF', type: 'hanging', icon: '🧶' },
  { id: 'gw-4', name: 'Fluffy Spa Towels (Set)', color: '#E8F4FF', type: 'folded', icon: '🧺' },
  { id: 'gw-5', name: 'Cloud Cotton Pyjamas', color: '#FFE6F2', type: 'folded', icon: '👚' },
  { id: 'gw-6', name: 'Extra Satin Pillowcases', color: '#F5ECFF', type: 'folded', icon: '🛏️' },
];

const DEFAULT_LUGGAGE: GuestLuggageItem[] = [
  { id: 'lug-1', label: 'Blush Hardshell Carry-On', color: '#FF9FCB', unpacked: false },
  { id: 'lug-2', label: 'Baby-Blue Weekender Tote', color: '#A8D8FF', unpacked: false },
];

const DEFAULT_FRIDGE_SNACKS: GuestSnackItem[] = [
  { id: 'sn-macaron', name: 'Pastel Macaron Box', icon: '🧁', count: 4 },
  { id: 'sn-croissant', name: 'Butter Mini Croissants', icon: '🥐', count: 3 },
  { id: 'sn-berries', name: 'Fresh Berry Parfait', icon: '🍓', count: 3 },
  { id: 'sn-water', name: 'Chilled Spring Water', icon: '💧', count: 4 },
  { id: 'sn-chocolate', name: 'Lavender Truffles', icon: '🍫', count: 4 },
];

export const DEFAULT_GUEST_BEDROOM_STATE: GuestBedroomState = {
  bedMade: true,
  cushionsArranged: true,
  throwFolded: true,
  sheetColor: 'ivory',
  comforterColor: 'blush-pink',
  pillowColor: 'cream',
  underBedItems: ['Spare Quilted Duvet', 'Guest Slippers (2 pairs)', 'Lavender Linen Sachets'],

  chandelierOn: true,
  bedsideLampsOn: true,
  fairyLightsOn: true,
  curtainsOpen: true,
  curtainColor: 'blush-sheer',
  rugColor: 'fluffy-cream',
  flowersFresh: true,
  tvOn: false,
  ambienceMode: 'off',

  wardrobeOpen: false,
  wardrobeItems: DEFAULT_WARDROBE_ITEMS,
  luggage: DEFAULT_LUGGAGE,
  shoesArranged: true,
  laundryHamperItems: ['Guest Linen Bathrobe', 'Ivory Cotton Pillowcase'],

  kettleBoiled: false,
  preparedDrinkId: 'chamomile-tea',
  welcomeTrayArranged: true,
  fridgeSnacks: DEFAULT_FRIDGE_SNACKS,
  drinksServedCount: 0,

  hostedGuest: null,
  hostedStaysCount: 0,
};

export const SHEET_SWATCHES: Record<GuestBedSheetColor, { label: string; hex: string; border: string }> = {
  ivory: { label: 'Crisp Ivory', hex: '#FFFBF7', border: '#EEDFD8' },
  blush: { label: 'Soft Blush', hex: '#FFF0F6', border: '#F6CFE0' },
  'cloud-blue': { label: 'Cloud Blue', hex: '#EFF7FF', border: '#C9E2FA' },
  'lavender-mist': { label: 'Lavender Mist', hex: '#F6F1FF', border: '#DECFFE' },
};

export const COMFORTER_SWATCHES: Record<
  GuestComforterColor,
  { label: string; main: string; fold: string; shadow: string }
> = {
  'blush-pink': { label: 'Blush Pink', main: '#FFAED2', fold: '#FFD3E7', shadow: '#E27FAE' },
  'lavender-silk': { label: 'Lavender Silk', main: '#CDBBFF', fold: '#E7DEFF', shadow: '#A58EE5' },
  'baby-blue': { label: 'Baby Blue', main: '#A8D8FF', fold: '#D7EEFF', shadow: '#7DB5E8' },
  'cream-champagne': { label: 'Cream Champagne', main: '#F6E7D8', fold: '#FFF7EE', shadow: '#D8C0AA' },
  'mint-pearl': { label: 'Mint Pearl', main: '#B6EBD6', fold: '#DCF7EC', shadow: '#84C9AF' },
};

export const PILLOW_SWATCHES: Record<GuestPillowColor, { label: string; main: string; trim: string }> = {
  cream: { label: 'Pearl Cream', main: '#FFF9F3', trim: '#EED9CC' },
  'rose-pink': { label: 'Rose Pink', main: '#FFD4E6', trim: '#F29CC2' },
  lilac: { label: 'Soft Lilac', main: '#E4D8FF', trim: '#BDA6F7' },
  'sky-blue': { label: 'Sky Blue', main: '#D4ECFF', trim: '#98C9F7' },
};

export const CURTAIN_SWATCHES: Record<GuestCurtainColor, { label: string; main: string; fold: string }> = {
  'blush-sheer': { label: 'Blush Sheer', main: '#FFDCEB', fold: '#F6B8D3' },
  'ivory-silk': { label: 'Ivory Silk', main: '#FFF8F0', fold: '#EAD9C8' },
  'lavender-voile': { label: 'Lavender Voile', main: '#E7DCFF', fold: '#CBB6FA' },
  'baby-blue': { label: 'Baby Blue', main: '#D8EEFF', fold: '#AED5FA' },
};

export const RUG_SWATCHES: Record<GuestRugColor, { label: string; outer: string; inner: string; border: string }> = {
  'fluffy-cream': { label: 'Fluffy Cream', outer: '#FFF7EE', inner: '#FFFDF9', border: '#EED8CB' },
  'blush-plush': { label: 'Blush Plush', outer: '#FFE1EE', inner: '#FFF3F8', border: '#F5B5D2' },
  'lavender-cloud': { label: 'Lavender Cloud', outer: '#EAE0FF', inner: '#F7F3FF', border: '#CDBBFF' },
  'sky-velvet': { label: 'Sky Velvet', outer: '#DFF0FF', inner: '#F2F9FF', border: '#AED6FA' },
};

function loadGuestBedroomState(): GuestBedroomState {
  if (typeof window === 'undefined') return DEFAULT_GUEST_BEDROOM_STATE;
  try {
    const raw = window.localStorage.getItem(GUEST_BEDROOM_STORAGE_KEY);
    if (!raw) return DEFAULT_GUEST_BEDROOM_STATE;
    const parsed = JSON.parse(raw) as Partial<GuestBedroomState>;
    return {
      ...DEFAULT_GUEST_BEDROOM_STATE,
      ...parsed,
      wardrobeItems:
        Array.isArray(parsed.wardrobeItems) && parsed.wardrobeItems.length > 0
          ? parsed.wardrobeItems
          : DEFAULT_WARDROBE_ITEMS,
      luggage:
        Array.isArray(parsed.luggage) && parsed.luggage.length > 0
          ? parsed.luggage
          : DEFAULT_LUGGAGE,
      fridgeSnacks:
        Array.isArray(parsed.fridgeSnacks) && parsed.fridgeSnacks.length > 0
          ? parsed.fridgeSnacks
          : DEFAULT_FRIDGE_SNACKS,
      underBedItems: Array.isArray(parsed.underBedItems)
        ? parsed.underBedItems
        : DEFAULT_GUEST_BEDROOM_STATE.underBedItems,
      laundryHamperItems: Array.isArray(parsed.laundryHamperItems)
        ? parsed.laundryHamperItems
        : DEFAULT_GUEST_BEDROOM_STATE.laundryHamperItems,
    };
  } catch {
    return DEFAULT_GUEST_BEDROOM_STATE;
  }
}

export interface GuestRoomPrepChecklist {
  bedReady: boolean;
  cushionsReady: boolean;
  flowersReady: boolean;
  refreshmentsReady: boolean;
  lightingReady: boolean;
  completedCount: number;
  totalCount: number;
}

interface GuestBedroomContextValue {
  guestState: GuestBedroomState;
  prepChecklist: GuestRoomPrepChecklist;
  activeGuestProfile: GuestCatalogProfile | null;

  // Bed controls
  makeBed: () => void;
  rumpleBed: () => void;
  toggleCushionsArranged: () => void;
  toggleThrowFolded: () => void;
  setSheetColor: (color: GuestBedSheetColor) => void;
  setComforterColor: (color: GuestComforterColor) => void;
  setPillowColor: (color: GuestPillowColor) => void;
  addUnderBedItem: (label: string) => void;

  // Decor & atmosphere
  toggleChandelier: () => void;
  toggleBedsideLamps: () => void;
  toggleFairyLights: () => void;
  toggleCurtains: () => void;
  toggleTv: () => void;
  setCurtainColor: (color: GuestCurtainColor) => void;
  setRugColor: (color: GuestRugColor) => void;
  refreshFlowers: () => void;
  setAmbienceMode: (mode: GuestAmbienceMode) => void;

  // Wardrobe & luggage
  toggleWardrobeOpen: () => void;
  addWardrobeGarment: (name: string, color: string, type: 'hanging' | 'folded') => void;
  toggleWardrobeItemType: (itemId: string) => void;
  toggleLuggageUnpacked: (luggageId: string) => void;
  arrangeGuestShoes: () => void;
  addToGuestLaundryHamper: (itemName: string) => void;
  clearGuestLaundryHamper: () => string[];

  // Hospitality station
  boilKettle: () => void;
  brewGuestDrink: (drinkId: string) => GuestDrinkOption;
  arrangeWelcomeTray: () => void;
  takeOrRestockSnack: (snackId: string, action: 'take' | 'restock') => void;
  restockAllSnacks: () => void;
  serveRefreshmentToGuest: () => { ok: boolean; message: string };

  // Opt-in guest hosting
  prepareFullGuestRoom: () => void;
  inviteGuest: (profileId: string) => { ok: boolean; message: string };
  setGuestActivity: (activity: HostedGuestActivity) => void;
  dismissGuest: () => void;
}

const GuestBedroomContext = createContext<GuestBedroomContextValue | null>(null);

export const GuestBedroomProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [guestState, setGuestState] = useState<GuestBedroomState>(() => loadGuestBedroomState());

  useEffect(() => {
    try {
      window.localStorage.setItem(GUEST_BEDROOM_STORAGE_KEY, JSON.stringify(guestState));
    } catch {
      // ignore quota errors
    }
  }, [guestState]);

  const activeGuestProfile = useMemo(() => {
    if (!guestState.hostedGuest) return null;
    return OPTIONAL_GUEST_PROFILES.find((p) => p.id === guestState.hostedGuest?.profileId) ?? null;
  }, [guestState.hostedGuest]);

  const prepChecklist = useMemo<GuestRoomPrepChecklist>(() => {
    const bedReady = guestState.bedMade;
    const cushionsReady = guestState.cushionsArranged && guestState.throwFolded;
    const flowersReady = guestState.flowersFresh;
    const refreshmentsReady = guestState.welcomeTrayArranged && guestState.preparedDrinkId !== null;
    const lightingReady = guestState.bedsideLampsOn || guestState.chandelierOn;
    const checks = [bedReady, cushionsReady, flowersReady, refreshmentsReady, lightingReady];
    return {
      bedReady,
      cushionsReady,
      flowersReady,
      refreshmentsReady,
      lightingReady,
      completedCount: checks.filter(Boolean).length,
      totalCount: checks.length,
    };
  }, [guestState]);

  const makeBed = useCallback(() => {
    setGuestState((prev) => ({
      ...prev,
      bedMade: true,
      cushionsArranged: true,
      throwFolded: true,
    }));
  }, []);

  const rumpleBed = useCallback(() => {
    setGuestState((prev) => ({
      ...prev,
      bedMade: false,
      throwFolded: false,
    }));
  }, []);

  const toggleCushionsArranged = useCallback(() => {
    setGuestState((prev) => ({ ...prev, cushionsArranged: !prev.cushionsArranged }));
  }, []);

  const toggleThrowFolded = useCallback(() => {
    setGuestState((prev) => ({ ...prev, throwFolded: !prev.throwFolded }));
  }, []);

  const setSheetColor = useCallback((sheetColor: GuestBedSheetColor) => {
    setGuestState((prev) => ({ ...prev, sheetColor }));
  }, []);

  const setComforterColor = useCallback((comforterColor: GuestComforterColor) => {
    setGuestState((prev) => ({ ...prev, comforterColor }));
  }, []);

  const setPillowColor = useCallback((pillowColor: GuestPillowColor) => {
    setGuestState((prev) => ({ ...prev, pillowColor }));
  }, []);

  const addUnderBedItem = useCallback((label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    setGuestState((prev) => ({
      ...prev,
      underBedItems: prev.underBedItems.includes(trimmed)
        ? prev.underBedItems
        : [...prev.underBedItems, trimmed],
    }));
  }, []);

  const toggleChandelier = useCallback(() => {
    setGuestState((prev) => ({ ...prev, chandelierOn: !prev.chandelierOn }));
  }, []);

  const toggleBedsideLamps = useCallback(() => {
    setGuestState((prev) => ({ ...prev, bedsideLampsOn: !prev.bedsideLampsOn }));
  }, []);

  const toggleFairyLights = useCallback(() => {
    setGuestState((prev) => ({ ...prev, fairyLightsOn: !prev.fairyLightsOn }));
  }, []);

  const toggleCurtains = useCallback(() => {
    setGuestState((prev) => ({ ...prev, curtainsOpen: !prev.curtainsOpen }));
  }, []);

  const toggleTv = useCallback(() => {
    setGuestState((prev) => ({ ...prev, tvOn: !prev.tvOn }));
  }, []);

  const setCurtainColor = useCallback((curtainColor: GuestCurtainColor) => {
    setGuestState((prev) => ({ ...prev, curtainColor }));
  }, []);

  const setRugColor = useCallback((rugColor: GuestRugColor) => {
    setGuestState((prev) => ({ ...prev, rugColor }));
  }, []);

  const refreshFlowers = useCallback(() => {
    setGuestState((prev) => ({ ...prev, flowersFresh: true }));
  }, []);

  const setAmbienceMode = useCallback((ambienceMode: GuestAmbienceMode) => {
    setGuestState((prev) => ({ ...prev, ambienceMode }));
  }, []);

  const toggleWardrobeOpen = useCallback(() => {
    setGuestState((prev) => ({ ...prev, wardrobeOpen: !prev.wardrobeOpen }));
  }, []);

  const addWardrobeGarment = useCallback(
    (name: string, color: string, type: 'hanging' | 'folded') => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setGuestState((prev) => ({
        ...prev,
        wardrobeOpen: true,
        wardrobeItems: [
          ...prev.wardrobeItems,
          {
            id: `gw-${Date.now()}`,
            name: trimmed,
            color,
            type,
            icon: type === 'hanging' ? '👗' : '🧺',
          },
        ],
      }));
    },
    []
  );

  const toggleWardrobeItemType = useCallback((itemId: string) => {
    setGuestState((prev) => ({
      ...prev,
      wardrobeItems: prev.wardrobeItems.map((it) =>
        it.id === itemId
          ? { ...it, type: it.type === 'hanging' ? 'folded' : 'hanging' }
          : it
      ),
    }));
  }, []);

  const toggleLuggageUnpacked = useCallback((luggageId: string) => {
    setGuestState((prev) => ({
      ...prev,
      luggage: prev.luggage.map((l) =>
        l.id === luggageId ? { ...l, unpacked: !l.unpacked } : l
      ),
    }));
  }, []);

  const arrangeGuestShoes = useCallback(() => {
    setGuestState((prev) => ({ ...prev, shoesArranged: true }));
  }, []);

  const addToGuestLaundryHamper = useCallback((itemName: string) => {
    setGuestState((prev) => ({
      ...prev,
      laundryHamperItems: [...prev.laundryHamperItems, itemName],
    }));
  }, []);

  const clearGuestLaundryHamper = useCallback(() => {
    let removed: string[] = [];
    setGuestState((prev) => {
      removed = [...prev.laundryHamperItems];
      return { ...prev, laundryHamperItems: [] };
    });
    return removed;
  }, []);

  const boilKettle = useCallback(() => {
    setGuestState((prev) => ({ ...prev, kettleBoiled: true }));
  }, []);

  const brewGuestDrink = useCallback((drinkId: string) => {
    const found = GUEST_DRINK_MENU.find((d) => d.id === drinkId) ?? GUEST_DRINK_MENU[0];
    setGuestState((prev) => ({
      ...prev,
      kettleBoiled: true,
      preparedDrinkId: found.id,
      welcomeTrayArranged: true,
    }));
    return found;
  }, []);

  const arrangeWelcomeTray = useCallback(() => {
    setGuestState((prev) => ({
      ...prev,
      welcomeTrayArranged: true,
      flowersFresh: true,
    }));
  }, []);

  const takeOrRestockSnack = useCallback((snackId: string, action: 'take' | 'restock') => {
    setGuestState((prev) => ({
      ...prev,
      fridgeSnacks: prev.fridgeSnacks.map((s) =>
        s.id === snackId
          ? {
              ...s,
              count: action === 'take' ? Math.max(0, s.count - 1) : Math.min(8, s.count + 2),
            }
          : s
      ),
    }));
  }, []);

  const restockAllSnacks = useCallback(() => {
    setGuestState((prev) => ({
      ...prev,
      fridgeSnacks: prev.fridgeSnacks.map((s) => ({ ...s, count: Math.max(4, s.count) })),
    }));
  }, []);

  const serveRefreshmentToGuest = useCallback(() => {
    const drink =
      GUEST_DRINK_MENU.find((d) => d.id === guestState.preparedDrinkId) ?? GUEST_DRINK_MENU[0];
    if (!guestState.hostedGuest) {
      setGuestState((prev) => ({
        ...prev,
        welcomeTrayArranged: true,
        drinksServedCount: prev.drinksServedCount + 1,
      }));
      return {
        ok: true,
        message: `Arranged ${drink.name} neatly on the boutique welcome tray!`,
      };
    }
    const guest = OPTIONAL_GUEST_PROFILES.find((p) => p.id === guestState.hostedGuest?.profileId);
    setGuestState((prev) => ({
      ...prev,
      drinksServedCount: prev.drinksServedCount + 1,
      hostedGuest: prev.hostedGuest
        ? {
            ...prev.hostedGuest,
            activity: 'relaxing',
            servedDrinkName: drink.name,
            moodNote: `Sipping ${drink.name} — feeling so pampered!`,
          }
        : null,
    }));
    return {
      ok: true,
      message: `Served ${drink.name} to ${guest?.name ?? 'your guest'}!`,
    };
  }, [guestState.hostedGuest, guestState.preparedDrinkId]);

  const prepareFullGuestRoom = useCallback(() => {
    setGuestState((prev) => ({
      ...prev,
      bedMade: true,
      cushionsArranged: true,
      throwFolded: true,
      flowersFresh: true,
      welcomeTrayArranged: true,
      kettleBoiled: true,
      preparedDrinkId: prev.preparedDrinkId ?? 'chamomile-tea',
      bedsideLampsOn: true,
      chandelierOn: true,
      shoesArranged: true,
    }));
  }, []);

  const inviteGuest = useCallback((profileId: string) => {
    const profile = OPTIONAL_GUEST_PROFILES.find((p) => p.id === profileId);
    if (!profile) return { ok: false, message: 'Guest profile not found.' };
    setGuestState((prev) => ({
      ...prev,
      hostedGuest: {
        profileId: profile.id,
        activity: 'sitting',
        servedDrinkName: null,
        moodNote: `Loving the boutique suite! Would love some ${profile.favoriteDrink}.`,
        arrivedAt: Date.now(),
      },
      hostedStaysCount: prev.hostedStaysCount + 1,
    }));
    return { ok: true, message: `${profile.name} arrived in the Guest Bedroom!` };
  }, []);

  const setGuestActivity = useCallback((activity: HostedGuestActivity) => {
    setGuestState((prev) => {
      if (!prev.hostedGuest) return prev;
      const note =
        activity === 'sitting'
          ? 'Reading in the pastel reading chair 📖'
          : activity === 'relaxing'
          ? 'Enjoying refreshments by the hospitality table 🫖'
          : 'Sleeping peacefully in the king-size guest bed 💤';
      return {
        ...prev,
        bedMade: activity === 'sleeping' ? false : prev.bedMade,
        hostedGuest: {
          ...prev.hostedGuest,
          activity,
          moodNote: note,
        },
      };
    });
  }, []);

  const dismissGuest = useCallback(() => {
    setGuestState((prev) => ({
      ...prev,
      hostedGuest: null,
    }));
  }, []);

  const value = useMemo<GuestBedroomContextValue>(
    () => ({
      guestState,
      prepChecklist,
      activeGuestProfile,
      makeBed,
      rumpleBed,
      toggleCushionsArranged,
      toggleThrowFolded,
      setSheetColor,
      setComforterColor,
      setPillowColor,
      addUnderBedItem,
      toggleChandelier,
      toggleBedsideLamps,
      toggleFairyLights,
      toggleCurtains,
      toggleTv,
      setCurtainColor,
      setRugColor,
      refreshFlowers,
      setAmbienceMode,
      toggleWardrobeOpen,
      addWardrobeGarment,
      toggleWardrobeItemType,
      toggleLuggageUnpacked,
      arrangeGuestShoes,
      addToGuestLaundryHamper,
      clearGuestLaundryHamper,
      boilKettle,
      brewGuestDrink,
      arrangeWelcomeTray,
      takeOrRestockSnack,
      restockAllSnacks,
      serveRefreshmentToGuest,
      prepareFullGuestRoom,
      inviteGuest,
      setGuestActivity,
      dismissGuest,
    }),
    [
      guestState,
      prepChecklist,
      activeGuestProfile,
      makeBed,
      rumpleBed,
      toggleCushionsArranged,
      toggleThrowFolded,
      setSheetColor,
      setComforterColor,
      setPillowColor,
      addUnderBedItem,
      toggleChandelier,
      toggleBedsideLamps,
      toggleFairyLights,
      toggleCurtains,
      toggleTv,
      setCurtainColor,
      setRugColor,
      refreshFlowers,
      setAmbienceMode,
      toggleWardrobeOpen,
      addWardrobeGarment,
      toggleWardrobeItemType,
      toggleLuggageUnpacked,
      arrangeGuestShoes,
      addToGuestLaundryHamper,
      clearGuestLaundryHamper,
      boilKettle,
      brewGuestDrink,
      arrangeWelcomeTray,
      takeOrRestockSnack,
      restockAllSnacks,
      serveRefreshmentToGuest,
      prepareFullGuestRoom,
      inviteGuest,
      setGuestActivity,
      dismissGuest,
    ]
  );

  return <GuestBedroomContext.Provider value={value}>{children}</GuestBedroomContext.Provider>;
};

export function useGuestBedroom(): GuestBedroomContextValue {
  const ctx = useContext(GuestBedroomContext);
  if (!ctx) throw new Error('useGuestBedroom must be used inside GuestBedroomProvider');
  return ctx;
}
