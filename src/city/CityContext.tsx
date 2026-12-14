import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CharacterFacing } from '../types/apartment';
import { CITY_QUESTS } from './cityData';
import { CityCollectionRecord, CityLocationId, TransportMode } from './cityTypes';

export const CITY_STORAGE_KEY = 'sriyas-world-city-v1';

interface PersistedCityState {
  playerX: number;
  playerY: number;
  playerFacing: CharacterFacing;
  discoveredLocations: CityLocationId[];
  guidedDestination: CityLocationId | null;
  ownedTransports: TransportMode[];
  activeTransport: TransportMode;
  carryingShoppingBags: boolean;
  carryingBouquet: string | null;
  homeBouquets: string[];
  collectedBooks: string[];
  ownedCosmetics: string[];
  hasGymMembership: boolean;
  completedQuestIds: string[];
  helpedNpcIds: string[];
  collectionHistory: CityCollectionRecord[];
}

const DEFAULT_CITY_STATE: PersistedCityState = {
  playerX: 205,
  playerY: 512,
  playerFacing: 'right',
  discoveredLocations: ['apartment-gate', 'bus-west'],
  guidedDestination: null,
  ownedTransports: ['walk', 'bicycle', 'scooter'],
  activeTransport: 'walk',
  carryingShoppingBags: false,
  carryingBouquet: null,
  homeBouquets: [],
  collectedBooks: [],
  ownedCosmetics: [],
  hasGymMembership: true,
  completedQuestIds: [],
  helpedNpcIds: [],
  collectionHistory: [],
};

function loadCityState(): PersistedCityState {
  try {
    const raw = window.localStorage.getItem(CITY_STORAGE_KEY);
    if (!raw) return DEFAULT_CITY_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedCityState> & {
      purchaseHistory?: { id: string; itemName: string; storeName: string; purchasedAt?: string }[];
    };
    const migratedHistory: CityCollectionRecord[] = Array.isArray(parsed.collectionHistory)
      ? parsed.collectionHistory
      : Array.isArray(parsed.purchaseHistory)
      ? parsed.purchaseHistory.map((p) => ({
          id: p.id,
          itemName: p.itemName,
          storeName: p.storeName,
          collectedAt: p.purchasedAt ?? 'Earlier',
        }))
      : [];

    const migratedDiscovered = (
      (parsed.discoveredLocations as string[] | undefined) ?? DEFAULT_CITY_STATE.discoveredLocations
    ).filter((loc): loc is CityLocationId => loc !== 'pet-store');
    const migratedHelpedNpcs = (parsed.helpedNpcIds ?? []).filter(
      (id) => id !== 'npc-dogwalker'
    );

    return {
      ...DEFAULT_CITY_STATE,
      ...parsed,
      discoveredLocations: migratedDiscovered.length > 0 ? migratedDiscovered : DEFAULT_CITY_STATE.discoveredLocations,
      ownedTransports: ['walk', 'bicycle', 'scooter'],
      hasGymMembership: true,
      homeBouquets: parsed.homeBouquets ?? [],
      collectedBooks: parsed.collectedBooks ?? [],
      ownedCosmetics: parsed.ownedCosmetics ?? [],
      completedQuestIds: parsed.completedQuestIds ?? [],
      helpedNpcIds: migratedHelpedNpcs,
      collectionHistory: migratedHistory,
    };
  } catch {
    return DEFAULT_CITY_STATE;
  }
}

interface CityContextValue {
  playerX: number;
  playerY: number;
  playerFacing: CharacterFacing;
  setPlayerPosition: (x: number, y: number, facing?: CharacterFacing) => void;
  discoveredLocations: CityLocationId[];
  discoverLocation: (id: CityLocationId) => void;
  guidedDestination: CityLocationId | null;
  setGuidedDestination: (id: CityLocationId | null) => void;

  // Transportation (100% free)
  ownedTransports: TransportMode[];
  activeTransport: TransportMode;
  setActiveTransport: (mode: TransportMode) => void;
  selectTransport: (mode: 'bicycle' | 'scooter') => { ok: boolean; message: string };

  // Collections & Carrying (100% free)
  carryingShoppingBags: boolean;
  setCarryingShoppingBags: (v: boolean) => void;
  carryingBouquet: string | null;
  homeBouquets: string[];
  collectBouquet: (label: string) => { ok: boolean; message: string };
  placeBouquetAtHome: () => void;
  collectedBooks: string[];
  collectBook: (title: string) => { ok: boolean; message: string };
  ownedCosmetics: string[];
  collectCosmetic: (label: string) => { ok: boolean; message: string };
  hasGymMembership: boolean;

  // City Collection Log
  collectionHistory: CityCollectionRecord[];
  collectCityItem: (itemName: string, storeName: string) => { ok: boolean; message: string };

  // Quests & NPCs
  completedQuestIds: string[];
  completeCityQuest: (questId: string) => boolean;
  helpedNpcIds: string[];
  markNpcHelped: (npcId: string) => boolean;
}

const CityContext = createContext<CityContextValue | null>(null);

export const CityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PersistedCityState>(() => loadCityState());

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        window.localStorage.setItem(CITY_STORAGE_KEY, JSON.stringify(data));
      } catch {
        // ignore quota errors
      }
    }, 220);
    return () => window.clearTimeout(id);
  }, [data]);

  const setPlayerPosition = useCallback((x: number, y: number, facing?: CharacterFacing) => {
    setData((prev) => ({
      ...prev,
      playerX: x,
      playerY: y,
      playerFacing: facing ?? prev.playerFacing,
    }));
  }, []);

  const discoverLocation = useCallback((id: CityLocationId) => {
    setData((prev) => {
      if (prev.discoveredLocations.includes(id)) return prev;
      return { ...prev, discoveredLocations: [...prev.discoveredLocations, id] };
    });
  }, []);

  const setGuidedDestination = useCallback((id: CityLocationId | null) => {
    setData((prev) => ({ ...prev, guidedDestination: id }));
  }, []);

  const recordCollection = useCallback((itemName: string, storeName: string) => {
    setData((prev) => ({
      ...prev,
      collectionHistory: [
        {
          id: `cp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          itemName,
          storeName,
          collectedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.collectionHistory,
      ].slice(0, 50),
    }));
  }, []);

  const collectCityItem = useCallback(
    (itemName: string, storeName: string): { ok: boolean; message: string } => {
      recordCollection(itemName, storeName);
      return { ok: true, message: `Collected ${itemName} ♡` };
    },
    [recordCollection]
  );

  const setActiveTransport = useCallback((mode: TransportMode) => {
    setData((prev) => ({ ...prev, activeTransport: mode }));
  }, []);

  const selectTransport = useCallback(
    (mode: 'bicycle' | 'scooter'): { ok: boolean; message: string } => {
      setData((prev) => ({
        ...prev,
        ownedTransports: prev.ownedTransports.includes(mode)
          ? prev.ownedTransports
          : [...prev.ownedTransports, mode],
        activeTransport: mode,
      }));
      return { ok: true, message: `Riding your pastel ${mode} ♡` };
    },
    []
  );

  const setCarryingShoppingBags = useCallback((v: boolean) => {
    setData((prev) => ({ ...prev, carryingShoppingBags: v }));
  }, []);

  const collectBouquet = useCallback(
    (label: string): { ok: boolean; message: string } => {
      recordCollection(label, 'Petal & Bloom Flower Shop');
      setData((prev) => ({ ...prev, carryingBouquet: label }));
      return { ok: true, message: `Crafted & carrying ${label}! Bring it home for your vase 💐` };
    },
    [recordCollection]
  );

  const placeBouquetAtHome = useCallback(() => {
    setData((prev) => {
      if (!prev.carryingBouquet) return prev;
      return {
        ...prev,
        homeBouquets: [prev.carryingBouquet, ...prev.homeBouquets].slice(0, 10),
        carryingBouquet: null,
      };
    });
  }, []);

  const collectBook = useCallback(
    (title: string): { ok: boolean; message: string } => {
      if (data.collectedBooks.includes(title)) {
        return { ok: true, message: `"${title}" is already in your personal library!` };
      }
      recordCollection(title, 'Starlight Bookstore');
      setData((prev) => ({
        ...prev,
        collectedBooks: [title, ...prev.collectedBooks],
      }));
      return { ok: true, message: `Added "${title}" to Sriya's home library ♡` };
    },
    [data.collectedBooks, recordCollection]
  );

  const collectCosmetic = useCallback(
    (label: string): { ok: boolean; message: string } => {
      recordCollection(label, 'Dreamlight Boutique');
      setData((prev) => ({
        ...prev,
        ownedCosmetics: prev.ownedCosmetics.includes(label)
          ? prev.ownedCosmetics
          : [...prev.ownedCosmetics, label],
      }));
      return { ok: true, message: `Added ${label} to your collection ♡` };
    },
    [recordCollection]
  );

  const completeCityQuest = useCallback(
    (questId: string): boolean => {
      if (data.completedQuestIds.includes(questId)) return false;
      const def = CITY_QUESTS.find((q) => q.id === questId);
      if (!def) return false;
      setData((prev) =>
        prev.completedQuestIds.includes(questId)
          ? prev
          : { ...prev, completedQuestIds: [...prev.completedQuestIds, questId] }
      );
      return true;
    },
    [data.completedQuestIds]
  );

  const markNpcHelped = useCallback(
    (npcId: string): boolean => {
      if (data.helpedNpcIds.includes(npcId)) return false;
      setData((prev) => ({ ...prev, helpedNpcIds: [...prev.helpedNpcIds, npcId] }));
      return true;
    },
    [data.helpedNpcIds]
  );

  return (
    <CityContext.Provider
      value={{
        playerX: data.playerX,
        playerY: data.playerY,
        playerFacing: data.playerFacing,
        setPlayerPosition,
        discoveredLocations: data.discoveredLocations,
        discoverLocation,
        guidedDestination: data.guidedDestination,
        setGuidedDestination,
        ownedTransports: data.ownedTransports,
        activeTransport: data.activeTransport,
        setActiveTransport,
        selectTransport,
        carryingShoppingBags: data.carryingShoppingBags,
        setCarryingShoppingBags,
        carryingBouquet: data.carryingBouquet,
        homeBouquets: data.homeBouquets,
        collectBouquet,
        placeBouquetAtHome,
        collectedBooks: data.collectedBooks,
        collectBook,
        ownedCosmetics: data.ownedCosmetics,
        collectCosmetic,
        hasGymMembership: data.hasGymMembership,
        collectionHistory: data.collectionHistory,
        collectCityItem,
        completedQuestIds: data.completedQuestIds,
        completeCityQuest,
        helpedNpcIds: data.helpedNpcIds,
        markNpcHelped,
      }}
    >
      {children}
    </CityContext.Provider>
  );
};

export function useCity() {
  const ctx = useContext(CityContext);
  if (!ctx) throw new Error('useCity must be used within CityProvider');
  return ctx;
}
