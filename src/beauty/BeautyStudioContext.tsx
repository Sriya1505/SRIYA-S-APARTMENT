import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import { CharacterMakeupState, HairstyleId } from '../character/characterTypes';
import {
  DEFAULT_DYSON_STATE,
  DysonAirflowSpeed,
  DysonAttachmentId,
  DysonDeviceId,
  DysonHeatLevel,
  DysonStationState,
  HAIR_SECTIONS,
  HairSectionId,
} from './HairStylingSystem';
import {
  EMPTY_MAKEUP_STATE,
  SavedCustomMakeupLook,
  applyProductToMakeup,
} from './MakeupApplicationSystem';
import { BEAUTY_PRODUCTS, getBeautyProduct } from './MakeupInventory';

export const BEAUTY_STUDIO_STORAGE_KEY = 'sriyas-world-beauty-studio-v1';

interface PersistedBeautyStudioState {
  usesRemaining: Record<string, number>;
  completedSkincareSteps: number[];
  activePerfumeId: string;
  activeNailColor: string | null;
  activeNailSticker: string | null;
  footSpaRunning: boolean;
  uvLampCuring: boolean;
  drawerOpen: boolean;
  savedMakeupLooks: SavedCustomMakeupLook[];
  dyson: DysonStationState;
}

function buildInitialUses(): Record<string, number> {
  const map: Record<string, number> = {};
  for (const p of BEAUTY_PRODUCTS) {
    map[p.id] = p.maxUses;
  }
  return map;
}

const DEFAULT_BEAUTY_STATE: PersistedBeautyStudioState = {
  usesRemaining: buildInitialUses(),
  completedSkincareSteps: [],
  activePerfumeId: 'dior-miss-dior',
  activeNailColor: null,
  activeNailSticker: null,
  footSpaRunning: false,
  uvLampCuring: false,
  drawerOpen: false,
  savedMakeupLooks: [],
  dyson: DEFAULT_DYSON_STATE,
};

function loadBeautyStudioState(): PersistedBeautyStudioState {
  try {
    const raw = window.localStorage.getItem(BEAUTY_STUDIO_STORAGE_KEY);
    if (!raw) return DEFAULT_BEAUTY_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedBeautyStudioState>;
    return {
      ...DEFAULT_BEAUTY_STATE,
      ...parsed,
      usesRemaining: { ...buildInitialUses(), ...(parsed.usesRemaining ?? {}) },
      completedSkincareSteps: Array.isArray(parsed.completedSkincareSteps)
        ? parsed.completedSkincareSteps
        : [],
      savedMakeupLooks: Array.isArray(parsed.savedMakeupLooks) ? parsed.savedMakeupLooks : [],
      dyson: {
        ...DEFAULT_DYSON_STATE,
        ...(parsed.dyson ?? {}),
        styledSections: Array.isArray(parsed.dyson?.styledSections)
          ? parsed.dyson.styledSections
          : [],
      },
    };
  } catch {
    return DEFAULT_BEAUTY_STATE;
  }
}

export type BeautyStationTab =
  | 'vanity'
  | 'skincare'
  | 'dyson'
  | 'haircare'
  | 'perfume-jewelry'
  | 'nails';

interface BeautyStudioContextValue {
  beauty: PersistedBeautyStudioState;
  activeTab: BeautyStationTab;
  setActiveTab: (tab: BeautyStationTab) => void;
  heldProductId: string | null;
  pickUpAndUseProduct: (productId: string, shadeId?: string) => string;
  refillProduct: (productId: string) => void;
  // Makeup
  currentMakeup: CharacterMakeupState;
  applyMakeupProduct: (productId: string, shadeId?: string) => string;
  removeAllMakeup: () => void;
  saveCustomMakeupLook: (name: string) => void;
  deleteCustomMakeupLook: (id: string) => void;
  applyCustomMakeupLook: (look: SavedCustomMakeupLook) => void;
  toggleVanityDrawer: () => void;
  // Skincare
  performSkincareProduct: (productId: string) => string;
  resetSkincareRoutine: () => void;
  // Dyson & Haircare
  pickUpDyson: (device?: DysonDeviceId) => void;
  returnDysonToCase: () => void;
  setDysonAttachment: (att: DysonAttachmentId) => void;
  toggleDysonPower: () => void;
  setDysonAirflow: (speed: DysonAirflowSpeed) => void;
  setDysonHeat: (heat: DysonHeatLevel) => void;
  setTargetHairstyle: (style: HairstyleId) => void;
  styleHairSection: (section: HairSectionId) => { styledAll: boolean; message: string };
  performHaircareProduct: (productId: string) => string;
  markHairWashedInBathroom: () => void;
  toggleHairRollers: () => void;
  // Perfume
  spritzPerfume: (perfumeId: string) => string;
  // Nails & Spa
  applyNailPolish: (hex: string | null, label: string) => void;
  setNailSticker: (sticker: string | null) => void;
  toggleUvLamp: () => void;
  toggleFootSpa: () => void;
}

const BeautyStudioContext = createContext<BeautyStudioContextValue | null>(null);

export const BeautyStudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { appearance, applyAppearance, playTransientAnim } = useCharacterState();
  const [beauty, setBeauty] = useState<PersistedBeautyStudioState>(() => loadBeautyStudioState());
  const [activeTab, setActiveTab] = useState<BeautyStationTab>('vanity');
  const [heldProductId, setHeldProductId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(BEAUTY_STUDIO_STORAGE_KEY, JSON.stringify(beauty));
    } catch {
      // ignore storage quota errors
    }
  }, [beauty]);

  const currentMakeup: CharacterMakeupState = appearance.makeup ?? EMPTY_MAKEUP_STATE;

  const consumeAndHold = useCallback((productId: string) => {
    const prod = getBeautyProduct(productId);
    if (!prod) return;
    setHeldProductId(productId);
    if (!prod.reusable) {
      setBeauty((prev) => ({
        ...prev,
        usesRemaining: {
          ...prev.usesRemaining,
          [productId]: Math.max(0, (prev.usesRemaining[productId] ?? prod.maxUses) - 1),
        },
      }));
    }
    // Product returns neatly to its original storage shelf/drawer after use!
    window.setTimeout(() => {
      setHeldProductId((curr) => (curr === productId ? null : curr));
    }, 1700);
  }, []);

  const refillProduct = useCallback((productId: string) => {
    const prod = getBeautyProduct(productId);
    if (!prod) return;
    setBeauty((prev) => ({
      ...prev,
      usesRemaining: {
        ...prev.usesRemaining,
        [productId]: prod.maxUses,
      },
    }));
  }, []);

  const applyMakeupProduct = useCallback(
    (productId: string, shadeId?: string): string => {
      const prod = getBeautyProduct(productId);
      if (!prod) return 'Product not found.';
      consumeAndHold(productId);
      const { next, feedback } = applyProductToMakeup(currentMakeup, prod, shadeId);
      applyAppearance({
        ...appearance,
        makeup: next,
      });
      playTransientAnim('APPLYING_MAKEUP', 1500);
      return feedback;
    },
    [appearance, applyAppearance, consumeAndHold, currentMakeup, playTransientAnim]
  );

  const removeAllMakeup = useCallback(() => {
    applyAppearance({
      ...appearance,
      makeup: {
        ...EMPTY_MAKEUP_STATE,
        nailColor: appearance.makeup?.nailColor ?? null,
      },
    });
    playTransientAnim('APPLYING_SKINCARE', 1300);
  }, [appearance, applyAppearance, playTransientAnim]);

  const saveCustomMakeupLook = useCallback(
    (name: string) => {
      const clean = name.trim();
      if (!clean) return;
      const entry: SavedCustomMakeupLook = {
        id: `mlook-${Date.now()}`,
        name: clean,
        createdAt: new Date().toLocaleDateString(),
        makeup: { ...currentMakeup },
      };
      setBeauty((prev) => ({
        ...prev,
        savedMakeupLooks: [entry, ...prev.savedMakeupLooks].slice(0, 12),
      }));
    },
    [currentMakeup]
  );

  const deleteCustomMakeupLook = useCallback((id: string) => {
    setBeauty((prev) => ({
      ...prev,
      savedMakeupLooks: prev.savedMakeupLooks.filter((l) => l.id !== id),
    }));
  }, []);

  const applyCustomMakeupLook = useCallback(
    (look: SavedCustomMakeupLook) => {
      applyAppearance({
        ...appearance,
        makeup: {
          ...look.makeup,
          nailColor: appearance.makeup?.nailColor ?? look.makeup.nailColor ?? null,
        },
      });
      playTransientAnim('APPLYING_MAKEUP', 1500);
    },
    [appearance, applyAppearance, playTransientAnim]
  );

  const toggleVanityDrawer = useCallback(() => {
    setBeauty((prev) => ({ ...prev, drawerOpen: !prev.drawerOpen }));
    playTransientAnim('INTERACTING', 800);
  }, [playTransientAnim]);

  const performSkincareProduct = useCallback(
    (productId: string): string => {
      const prod = getBeautyProduct(productId);
      if (!prod) return 'Skincare item not found.';
      consumeAndHold(productId);
      playTransientAnim('APPLYING_SKINCARE', 1500);
      if (prod.skincareStep) {
        setBeauty((prev) => ({
          ...prev,
          completedSkincareSteps: prev.completedSkincareSteps.includes(prod.skincareStep!)
            ? prev.completedSkincareSteps
            : [...prev.completedSkincareSteps, prod.skincareStep!].sort((a, b) => a - b),
        }));
      }
      return `Applied ${prod.name} — returned neatly to ${prod.storageZone} ✨`;
    },
    [consumeAndHold, playTransientAnim]
  );

  const resetSkincareRoutine = useCallback(() => {
    setBeauty((prev) => ({ ...prev, completedSkincareSteps: [] }));
  }, []);

  const pickUpDyson = useCallback(
    (device?: DysonDeviceId) => {
      setBeauty((prev) => ({
        ...prev,
        dyson: {
          ...prev.dyson,
          inCase: false,
          activeDevice: device ?? prev.dyson.activeDevice,
        },
      }));
      playTransientAnim('INTERACTING', 900);
    },
    [playTransientAnim]
  );

  const returnDysonToCase = useCallback(() => {
    setBeauty((prev) => ({
      ...prev,
      dyson: {
        ...prev.dyson,
        inCase: true,
        powerOn: false,
      },
    }));
    playTransientAnim('INTERACTING', 900);
  }, [playTransientAnim]);

  const setDysonAttachment = useCallback(
    (att: DysonAttachmentId) => {
      setBeauty((prev) => ({
        ...prev,
        dyson: {
          ...prev.dyson,
          inCase: false,
          attachment: att,
          styledSections: [],
        },
      }));
      playTransientAnim('INTERACTING', 700);
    },
    [playTransientAnim]
  );

  const toggleDysonPower = useCallback(() => {
    setBeauty((prev) => ({
      ...prev,
      dyson: {
        ...prev.dyson,
        inCase: false,
        powerOn: !prev.dyson.powerOn,
      },
    }));
  }, []);

  const setDysonAirflow = useCallback((speed: DysonAirflowSpeed) => {
    setBeauty((prev) => ({ ...prev, dyson: { ...prev.dyson, airflow: speed } }));
  }, []);

  const setDysonHeat = useCallback((heat: DysonHeatLevel) => {
    setBeauty((prev) => ({ ...prev, dyson: { ...prev.dyson, heat } }));
  }, []);

  const setTargetHairstyle = useCallback((style: HairstyleId) => {
    setBeauty((prev) => ({
      ...prev,
      dyson: {
        ...prev.dyson,
        targetHairstyle: style,
        styledSections: [],
      },
    }));
  }, []);

  const styleHairSection = useCallback(
    (section: HairSectionId): { styledAll: boolean; message: string } => {
      if (beauty.dyson.inCase) {
        return { styledAll: false, message: 'Pick up the Dyson Airwrap from its storage case first!' };
      }
      if (!beauty.dyson.powerOn) {
        return { styledAll: false, message: 'Switch Dyson power ON before styling this hair section!' };
      }
      playTransientAnim('DYSON_STYLING', 1600);

      const already = beauty.dyson.styledSections.includes(section);
      const nextSections = already
        ? beauty.dyson.styledSections
        : [...beauty.dyson.styledSections, section];
      const styledAll = nextSections.length >= HAIR_SECTIONS.length;

      setBeauty((prev) => ({
        ...prev,
        dyson: {
          ...prev.dyson,
          styledSections: nextSections,
          rollersIn: false,
        },
      }));

      // Visibly update Sriya's actual sprite hairstyle once styled (or on 2+ sections for instant feedback!)
      if (styledAll || nextSections.length >= 2) {
        applyAppearance({
          ...appearance,
          hairstyle: beauty.dyson.targetHairstyle,
        });
      }

      const secLabel = HAIR_SECTIONS.find((s) => s.id === section)?.label ?? section;
      return {
        styledAll,
        message: styledAll
          ? `Finished styling all 4 sections! Sriya's hair is now styled with Dyson ✨`
          : `Styled ${secLabel} (${nextSections.length}/${HAIR_SECTIONS.length} sections) 💨`,
      };
    },
    [appearance, applyAppearance, beauty.dyson, playTransientAnim]
  );

  const performHaircareProduct = useCallback(
    (productId: string): string => {
      const prod = getBeautyProduct(productId);
      if (!prod) return 'Haircare item not found.';
      consumeAndHold(productId);
      if (prod.haircareStep === 'brush') {
        playTransientAnim('BRUSHING_HAIR', 1500);
        setBeauty((prev) => ({ ...prev, dyson: { ...prev.dyson, hairBrushed: true } }));
      } else if (prod.haircareStep === 'protect') {
        playTransientAnim('SPRAYING_PERFUME', 1300);
        setBeauty((prev) => ({ ...prev, dyson: { ...prev.dyson, heatProtectantApplied: true } }));
      } else if (prod.haircareStep === 'condition' || prod.haircareStep === 'mask') {
        playTransientAnim('APPLYING_SKINCARE', 1400);
        setBeauty((prev) => ({ ...prev, dyson: { ...prev.dyson, hairConditioned: true } }));
      } else if (prod.haircareStep === 'wash') {
        playTransientAnim('WASHING', 1500);
        setBeauty((prev) => ({ ...prev, dyson: { ...prev.dyson, hairWashedInBathroom: true } }));
      } else {
        playTransientAnim('BRUSHING_HAIR', 1300);
      }
      return `Used ${prod.name} — returned to ${prod.storageZone} ✨`;
    },
    [consumeAndHold, playTransientAnim]
  );

  const markHairWashedInBathroom = useCallback(() => {
    setBeauty((prev) => ({
      ...prev,
      dyson: {
        ...prev.dyson,
        hairWashedInBathroom: true,
        hairConditioned: true,
      },
    }));
  }, []);

  const toggleHairRollers = useCallback(() => {
    setBeauty((prev) => ({
      ...prev,
      dyson: { ...prev.dyson, rollersIn: !prev.dyson.rollersIn },
    }));
    playTransientAnim('INTERACTING', 900);
  }, [playTransientAnim]);

  const spritzPerfume = useCallback(
    (perfumeId: string): string => {
      const prod = getBeautyProduct(perfumeId);
      if (!prod) return 'Perfume not found.';
      consumeAndHold(perfumeId);
      setBeauty((prev) => ({ ...prev, activePerfumeId: perfumeId }));
      playTransientAnim('SPRAYING_PERFUME', 1500);
      return `Spritzed ${prod.name} — returned to Luxury Perfume Display 🌸`;
    },
    [consumeAndHold, playTransientAnim]
  );

  const applyNailPolish = useCallback(
    (hex: string | null, _label: string) => {
      consumeAndHold(hex ? 'nail-polish-collection' : 'nail-remover');
      setBeauty((prev) => ({
        ...prev,
        activeNailColor: hex,
        activeNailSticker: hex ? prev.activeNailSticker : null,
      }));
      applyAppearance({
        ...appearance,
        makeup: {
          ...(appearance.makeup ?? EMPTY_MAKEUP_STATE),
          nailColor: hex,
        },
      });
      playTransientAnim('MANICURE', 1500);
    },
    [appearance, applyAppearance, consumeAndHold, playTransientAnim]
  );

  const setNailSticker = useCallback(
    (sticker: string | null) => {
      setBeauty((prev) => ({ ...prev, activeNailSticker: sticker }));
      playTransientAnim('MANICURE', 1200);
    },
    [playTransientAnim]
  );

  const toggleUvLamp = useCallback(() => {
    setBeauty((prev) => ({ ...prev, uvLampCuring: !prev.uvLampCuring }));
    playTransientAnim('MANICURE', 1200);
  }, [playTransientAnim]);

  const toggleFootSpa = useCallback(() => {
    setBeauty((prev) => ({ ...prev, footSpaRunning: !prev.footSpaRunning }));
  }, []);

  const pickUpAndUseProduct = useCallback(
    (productId: string, shadeId?: string): string => {
      const prod = getBeautyProduct(productId);
      if (!prod) return 'Product not found.';
      if (prod.category === 'skincare') return performSkincareProduct(productId);
      if (prod.category === 'haircare') return performHaircareProduct(productId);
      if (prod.category === 'perfume') return spritzPerfume(productId);
      if (prod.category === 'nail-care') {
        consumeAndHold(productId);
        playTransientAnim('MANICURE', 1300);
        return `Used ${prod.name} at the Nail & Self-Care Corner 💅`;
      }
      return applyMakeupProduct(productId, shadeId);
    },
    [
      applyMakeupProduct,
      consumeAndHold,
      performHaircareProduct,
      performSkincareProduct,
      playTransientAnim,
      spritzPerfume,
    ]
  );

  return (
    <BeautyStudioContext.Provider
      value={{
        beauty,
        activeTab,
        setActiveTab,
        heldProductId,
        pickUpAndUseProduct,
        refillProduct,
        currentMakeup,
        applyMakeupProduct,
        removeAllMakeup,
        saveCustomMakeupLook,
        deleteCustomMakeupLook,
        applyCustomMakeupLook,
        toggleVanityDrawer,
        performSkincareProduct,
        resetSkincareRoutine,
        pickUpDyson,
        returnDysonToCase,
        setDysonAttachment,
        toggleDysonPower,
        setDysonAirflow,
        setDysonHeat,
        setTargetHairstyle,
        styleHairSection,
        performHaircareProduct,
        markHairWashedInBathroom,
        toggleHairRollers,
        spritzPerfume,
        applyNailPolish,
        setNailSticker,
        toggleUvLamp,
        toggleFootSpa,
      }}
    >
      {children}
    </BeautyStudioContext.Provider>
  );
};

export function useBeautyStudio(): BeautyStudioContextValue {
  const ctx = useContext(BeautyStudioContext);
  if (!ctx) throw new Error('useBeautyStudio must be used inside BeautyStudioProvider');
  return ctx;
}
