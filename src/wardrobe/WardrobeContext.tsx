import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import { LayeredWardrobeOutfit } from '../character/characterTypes';
import { CLOTHING_CATALOG, WardrobeCategory, getClothingItem } from './ClothingCatalog';

export const WARDROBE_STORAGE_KEY = 'sriyas-world-wardrobe-v1';

export interface CustomSavedOutfit {
  id: string;
  name: string;
  layered: LayeredWardrobeOutfit;
  createdAt: string;
  isFavorite?: boolean;
}

export interface FashionCollectionRecord {
  id: string;
  itemId: string;
  itemName: string;
  category: WardrobeCategory;
  collectedAt: string;
}

interface PersistedWardrobeState {
  ownedItemIds: string[];
  favoriteItemIds: string[];
  savedCustomOutfits: CustomSavedOutfit[];
  favoritePresetIds: string[];
  recentlyWorn: { id: string; label: string; layered: LayeredWardrobeOutfit; wornAt: string }[];
  collectionHistory: FashionCollectionRecord[];
}

// All wardrobe clothing & accessories are 100% free and available from the beginning!
const ALL_CATALOG_ITEMS = CLOTHING_CATALOG.map((i) => i.id);

const DEFAULT_WARDROBE_STATE: PersistedWardrobeState = {
  ownedItemIds: ALL_CATALOG_ITEMS,
  favoriteItemIds: [],
  savedCustomOutfits: [],
  favoritePresetIds: [],
  recentlyWorn: [],
  collectionHistory: [],
};

function loadWardrobeState(): PersistedWardrobeState {
  try {
    const raw = window.localStorage.getItem(WARDROBE_STORAGE_KEY);
    if (!raw) return DEFAULT_WARDROBE_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedWardrobeState>;
    const mergedOwned = Array.from(
      new Set([...ALL_CATALOG_ITEMS, ...(Array.isArray(parsed.ownedItemIds) ? parsed.ownedItemIds : [])])
    );
    return {
      ...DEFAULT_WARDROBE_STATE,
      ...parsed,
      ownedItemIds: mergedOwned,
      favoriteItemIds: Array.isArray(parsed.favoriteItemIds) ? parsed.favoriteItemIds : [],
      savedCustomOutfits: Array.isArray(parsed.savedCustomOutfits) ? parsed.savedCustomOutfits : [],
      favoritePresetIds: Array.isArray(parsed.favoritePresetIds) ? parsed.favoritePresetIds : [],
      recentlyWorn: Array.isArray(parsed.recentlyWorn) ? parsed.recentlyWorn : [],
      collectionHistory: Array.isArray(parsed.collectionHistory) ? parsed.collectionHistory : [],
    };
  } catch {
    return DEFAULT_WARDROBE_STATE;
  }
}

interface WardrobeContextValue {
  ownedItemIds: string[];
  favoriteItemIds: string[];
  savedCustomOutfits: CustomSavedOutfit[];
  favoritePresetIds: string[];
  recentlyWorn: { id: string; label: string; layered: LayeredWardrobeOutfit; wornAt: string }[];
  collectionHistory: FashionCollectionRecord[];
  activeCategoryShortcut: WardrobeCategory;
  setActiveCategoryShortcut: (cat: WardrobeCategory) => void;
  applyLayeredOutfitToSriya: (layered: LayeredWardrobeOutfit, label?: string) => void;
  putBagAway: () => void;
  toggleFavoriteItem: (itemId: string) => void;
  toggleFavoritePreset: (presetId: string) => void;
  saveCustomOutfitPreset: (name: string, layered: LayeredWardrobeOutfit) => void;
  deleteCustomOutfitPreset: (id: string) => void;
  addFashionItemToWardrobe: (itemId: string) => { ok: boolean; message: string };
}

const WardrobeContext = createContext<WardrobeContextValue | null>(null);

export const WardrobeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { appearance, applyAppearance } = useCharacterState();

  const [state, setState] = useState<PersistedWardrobeState>(() => loadWardrobeState());
  const [activeCategoryShortcut, setActiveCategoryShortcut] = useState<WardrobeCategory>('Tops');

  useEffect(() => {
    try {
      window.localStorage.setItem(WARDROBE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const applyLayeredOutfitToSriya = useCallback(
    (layered: LayeredWardrobeOutfit, label?: string) => {
      applyAppearance({
        ...appearance,
        accessory: 'none', // Prevent legacy accessory doubling when using layered accessories
        layered: { ...layered },
      });
      if (label) {
        setState((prev) => ({
          ...prev,
          recentlyWorn: [
            {
              id: `rw-${Date.now()}`,
              label,
              layered: { ...layered },
              wornAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
            ...prev.recentlyWorn.filter((r) => r.label !== label).slice(0, 9),
          ],
        }));
      }
    },
    [appearance, applyAppearance]
  );

  const putBagAway = useCallback(() => {
    const nextLayered: LayeredWardrobeOutfit = {
      ...(appearance.layered ?? {}),
      bagId: null,
      bagColor: undefined,
    };
    applyAppearance({ ...appearance, layered: nextLayered });
  }, [appearance, applyAppearance]);

  const toggleFavoriteItem = useCallback((itemId: string) => {
    setState((prev) => {
      const has = prev.favoriteItemIds.includes(itemId);
      return {
        ...prev,
        favoriteItemIds: has
          ? prev.favoriteItemIds.filter((id) => id !== itemId)
          : [itemId, ...prev.favoriteItemIds],
      };
    });
  }, []);

  const toggleFavoritePreset = useCallback((presetId: string) => {
    setState((prev) => {
      const has = prev.favoritePresetIds.includes(presetId);
      return {
        ...prev,
        favoritePresetIds: has
          ? prev.favoritePresetIds.filter((id) => id !== presetId)
          : [presetId, ...prev.favoritePresetIds],
      };
    });
  }, []);

  const saveCustomOutfitPreset = useCallback((name: string, layered: LayeredWardrobeOutfit) => {
    const clean = name.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      savedCustomOutfits: [
        {
          id: `custom-${Date.now()}`,
          name: clean,
          layered: { ...layered },
          createdAt: new Date().toLocaleDateString(),
          isFavorite: true,
        },
        ...prev.savedCustomOutfits,
      ],
    }));
  }, []);

  const deleteCustomOutfitPreset = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      savedCustomOutfits: prev.savedCustomOutfits.filter((o) => o.id !== id),
    }));
  }, []);

  // Adds any fashion item or accessory to Sriya's Wardrobe completely free!
  const addFashionItemToWardrobe = useCallback(
    (itemId: string): { ok: boolean; message: string } => {
      const item = getClothingItem(itemId);
      if (!item) return { ok: false, message: 'Fashion item not found.' };

      const rec: FashionCollectionRecord = {
        id: `fash-${Date.now()}`,
        itemId: item.id,
        itemName: item.name,
        category: item.category,
        collectedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setState((prev) => ({
        ...prev,
        ownedItemIds: prev.ownedItemIds.includes(itemId)
          ? prev.ownedItemIds
          : [itemId, ...prev.ownedItemIds],
        collectionHistory: [rec, ...prev.collectionHistory.slice(0, 39)],
      }));

      return {
        ok: true,
        message: `Added ${item.name} to Sriya's Wardrobe ♡`,
      };
    },
    []
  );

  return (
    <WardrobeContext.Provider
      value={{
        ownedItemIds: state.ownedItemIds,
        favoriteItemIds: state.favoriteItemIds,
        savedCustomOutfits: state.savedCustomOutfits,
        favoritePresetIds: state.favoritePresetIds,
        recentlyWorn: state.recentlyWorn,
        collectionHistory: state.collectionHistory,
        activeCategoryShortcut,
        setActiveCategoryShortcut,
        applyLayeredOutfitToSriya,
        putBagAway,
        toggleFavoriteItem,
        toggleFavoritePreset,
        saveCustomOutfitPreset,
        deleteCustomOutfitPreset,
        addFashionItemToWardrobe,
      }}
    >
      {children}
    </WardrobeContext.Provider>
  );
};

export function useWardrobe() {
  const ctx = useContext(WardrobeContext);
  if (!ctx) throw new Error('useWardrobe must be used within WardrobeProvider');
  return ctx;
}
