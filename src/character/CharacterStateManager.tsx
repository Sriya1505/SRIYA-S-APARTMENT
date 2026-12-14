import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  CharacterAccessoryId,
  CharacterAnimState,
  CharacterAppearance,
  CharacterApronId,
  CharacterGlassesId,
  CharacterOutfitId,
  CharacterShoeId,
  DEFAULT_APPEARANCE,
  HairColorId,
  HairstyleId,
  SavedCharacterLook,
} from './characterTypes';

const PROTAGONIST_STORAGE_KEY = 'my-dream-apartment-protagonist-v1';

interface PersistedCharacterData {
  appearance: CharacterAppearance;
  savedOutfits: SavedCharacterLook[];
}

function loadProtagonistData(): PersistedCharacterData {
  try {
    const raw = window.localStorage.getItem(PROTAGONIST_STORAGE_KEY);
    if (!raw) {
      return { appearance: DEFAULT_APPEARANCE, savedOutfits: [] };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedCharacterData>;
    return {
      appearance: { ...DEFAULT_APPEARANCE, ...(parsed.appearance ?? {}) },
      savedOutfits: Array.isArray(parsed.savedOutfits) ? parsed.savedOutfits : [],
    };
  } catch {
    return { appearance: DEFAULT_APPEARANCE, savedOutfits: [] };
  }
}

interface CharacterStateContextValue {
  appearance: CharacterAppearance;
  savedOutfits: SavedCharacterLook[];
  overrideAnim: CharacterAnimState | null;
  setHairstyle: (h: HairstyleId) => void;
  setHairColor: (c: HairColorId) => void;
  setOutfit: (o: CharacterOutfitId) => void;
  setAccessory: (a: CharacterAccessoryId) => void;
  setShoes: (s: CharacterShoeId) => void;
  setGlasses: (g: CharacterGlassesId) => void;
  setApron: (a: CharacterApronId) => void;
  applyAppearance: (a: CharacterAppearance) => void;
  saveCurrentOutfit: (name: string) => void;
  deleteSavedOutfit: (id: string) => void;
  resetAppearance: () => void;
  playTransientAnim: (anim: CharacterAnimState, durationMs?: number) => void;
  setLockedAnim: (anim: CharacterAnimState | null) => void;
}

const CharacterStateContext = createContext<CharacterStateContextValue | null>(null);

export const CharacterStateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [data, setData] = useState<PersistedCharacterData>(() => loadProtagonistData());
  const [transientAnim, setTransientAnim] = useState<CharacterAnimState | null>(null);
  const [lockedAnim, setLockedAnim] = useState<CharacterAnimState | null>(null);
  const animTimerRef = useRef<number | null>(null);
  const overrideAnim = transientAnim ?? lockedAnim;

  useEffect(() => {
    try {
      window.localStorage.setItem(PROTAGONIST_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  }, [data]);

  const setHairstyle = useCallback((hairstyle: HairstyleId) => {
    setData((prev) => ({ ...prev, appearance: { ...prev.appearance, hairstyle } }));
  }, []);

  const setHairColor = useCallback((hairColor: HairColorId) => {
    setData((prev) => ({ ...prev, appearance: { ...prev.appearance, hairColor } }));
  }, []);

  const setOutfit = useCallback((outfit: CharacterOutfitId) => {
    setData((prev) => ({ ...prev, appearance: { ...prev.appearance, outfit } }));
  }, []);

  const setAccessory = useCallback((accessory: CharacterAccessoryId) => {
    setData((prev) => ({ ...prev, appearance: { ...prev.appearance, accessory } }));
  }, []);

  const setShoes = useCallback((shoes: CharacterShoeId) => {
    setData((prev) => ({ ...prev, appearance: { ...prev.appearance, shoes } }));
  }, []);

  const setGlasses = useCallback((glasses: CharacterGlassesId) => {
    setData((prev) => ({ ...prev, appearance: { ...prev.appearance, glasses } }));
  }, []);

  const setApron = useCallback((apron: CharacterApronId) => {
    setData((prev) => ({ ...prev, appearance: { ...prev.appearance, apron } }));
  }, []);

  const applyAppearance = useCallback((appearance: CharacterAppearance) => {
    setData((prev) => ({ ...prev, appearance: { ...appearance } }));
  }, []);

  const saveCurrentOutfit = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setData((prev) => ({
      ...prev,
      savedOutfits: [
        {
          id: `look-${Date.now()}`,
          name: trimmed,
          appearance: { ...prev.appearance },
        },
        ...prev.savedOutfits,
      ],
    }));
  }, []);

  const deleteSavedOutfit = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      savedOutfits: prev.savedOutfits.filter((o) => o.id !== id),
    }));
  }, []);

  const resetAppearance = useCallback(() => {
    setData((prev) => ({ ...prev, appearance: { ...DEFAULT_APPEARANCE } }));
  }, []);

  const playTransientAnim = useCallback((anim: CharacterAnimState, durationMs = 1300) => {
    setTransientAnim(anim);
    if (animTimerRef.current !== null) window.clearTimeout(animTimerRef.current);
    animTimerRef.current = window.setTimeout(() => {
      setTransientAnim(null);
    }, durationMs);
  }, []);

  return (
    <CharacterStateContext.Provider
      value={{
        appearance: data.appearance,
        savedOutfits: data.savedOutfits,
        overrideAnim,
        setHairstyle,
        setHairColor,
        setOutfit,
        setAccessory,
        setShoes,
        setGlasses,
        setApron,
        applyAppearance,
        saveCurrentOutfit,
        deleteSavedOutfit,
        resetAppearance,
        playTransientAnim,
        setLockedAnim,
      }}
    >
      {children}
    </CharacterStateContext.Provider>
  );
};

export function useCharacterState() {
  const ctx = useContext(CharacterStateContext);
  if (!ctx) throw new Error('useCharacterState must be used within CharacterStateProvider');
  return ctx;
}
