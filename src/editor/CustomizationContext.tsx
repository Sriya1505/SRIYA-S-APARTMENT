import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { RoomId } from '../types/apartment';
import { saveWorldSnapshotToIndexedDB } from '../world/saveManager';
import {
  FURNITURE_CATALOG,
  FurnitureMaterial,
  getCatalogItem,
} from './catalog';
import { validateFurniturePlacement } from './CollisionValidator';
import { GRID_SIZE, snapToGrid } from './GridSystem';
import {
  LayoutHistoryStacks,
  pushHistorySnapshot,
  stepRedo,
  stepUndo,
} from './LayoutHistory';

export { GRID_SIZE };

const CUSTOM_STORAGE_KEY = 'my-dream-apartment-custom-v1';

export type RoomWallpaperId =
  | 'default'
  | 'sakura-stripes'
  | 'baby-blue-clouds'
  | 'lavender-dots'
  | 'pastel-tiles'
  | 'starry-navy'
  | 'floral-blossom'
  | 'solid-pastel';

export type RoomFloorStyleId = 'default' | 'wood' | 'tile' | 'deck' | 'garden';

export interface RoomSurfaceStyle {
  wallpaper: RoomWallpaperId;
  wallColor: string;
  floor: RoomFloorStyleId;
  curtainColor: string;
  lightingTint: string;
  brightness: number; // 60..125
}

export interface PlacedFurnitureItem {
  uid: string;
  catalogId: string;
  x: number;
  y: number;
  color: string;
  material?: FurnitureMaterial;
  scale: number; // 0.8 | 1 | 1.25
  flipX: boolean;
  rotation?: number; // 0 | 90 | 180 | 270
  /** Optional collision override configurable in Edit Room mode (defaults via isCatalogItemSolidDefault). */
  solid?: boolean;
}

export interface DevRoomConfig {
  monitorCount: 1 | 2 | 3;
  monitorWallpaper: 'pastel-pink' | 'baby-blue' | 'lavender' | 'midnight';
  deskColor: string;
  chairColor: string;
  keyboardColor: string;
  rgbColor: string;
}

export interface FurnitureCollectionRecord {
  id: string;
  items: { catalogId: string; name: string; qty: number; color: string }[];
  collectedAt: string;
}

interface PersistedCustomization {
  inventory: Record<string, number>;
  preferredColorByItem: Record<string, string>;
  placedByRoom: Partial<Record<RoomId, PlacedFurnitureItem[]>>;
  roomStyles: Partial<Record<RoomId, RoomSurfaceStyle>>;
  devRoomConfig: DevRoomConfig;
  collectionHistory: FurnitureCollectionRecord[];
}

const DEFAULT_ROOM_STYLE: RoomSurfaceStyle = {
  wallpaper: 'default',
  wallColor: '#FFEBF4',
  floor: 'default',
  curtainColor: '#FF9FCB',
  lightingTint: 'transparent',
  brightness: 100,
};

const DEFAULT_CUSTOMIZATION: PersistedCustomization = {
  inventory: {
    'cat-monstera': 2,
    'cat-pinkrug': 1,
    'cat-mushroomlamp': 1,
    'cat-painting': 1,
    'cat-plushie': 1,
    'cat-speaker': 2,
    'gym-yogamat-item': 1,
    'gym-dumbbell-item': 1,
    'gym-poster-item': 1,
  },
  preferredColorByItem: {},
  placedByRoom: {},
  roomStyles: {},
  devRoomConfig: {
    monitorCount: 3,
    monitorWallpaper: 'pastel-pink',
    deskColor: '#FFE4EF',
    chairColor: '#FF9FCB',
    keyboardColor: '#FF8FB8',
    rgbColor: '#FF6FAD',
  },
  collectionHistory: [],
};

function loadCustomization(): PersistedCustomization {
  try {
    const raw = window.localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOMIZATION;
    const parsed = JSON.parse(raw) as Partial<PersistedCustomization> & {
      purchaseHistory?: {
        id: string;
        items: { catalogId: string; name: string; qty: number; color: string }[];
        purchasedAt?: string;
        collectedAt?: string;
      }[];
    };
    const migratedHistory: FurnitureCollectionRecord[] = Array.isArray(parsed.collectionHistory)
      ? parsed.collectionHistory
      : Array.isArray(parsed.purchaseHistory)
      ? parsed.purchaseHistory.map((r) => ({
          id: r.id,
          items: (r.items ?? []).map((it) => ({
            catalogId: it.catalogId,
            name: it.name,
            qty: it.qty,
            color: it.color,
          })),
          collectedAt: r.collectedAt ?? r.purchasedAt ?? '',
        }))
      : [];
    // Safely migrate any custom furniture or wall/floor style saved under legacy 'pet-room' into 'lounge'
    const rawPlaced = { ...((parsed.placedByRoom ?? {}) as Record<string, PlacedFurnitureItem[]>) };
    if (rawPlaced['pet-room']) {
      rawPlaced.lounge = [...(rawPlaced.lounge ?? []), ...rawPlaced['pet-room']];
      delete rawPlaced['pet-room'];
    }
    const rawStyles = { ...((parsed.roomStyles ?? {}) as Record<string, RoomSurfaceStyle>) };
    if (rawStyles['pet-room']) {
      rawStyles.lounge = rawStyles.lounge ?? rawStyles['pet-room'];
      delete rawStyles['pet-room'];
    }
    return {
      inventory: { ...DEFAULT_CUSTOMIZATION.inventory, ...(parsed.inventory ?? {}) },
      preferredColorByItem: parsed.preferredColorByItem ?? {},
      placedByRoom: rawPlaced as Partial<Record<RoomId, PlacedFurnitureItem[]>>,
      roomStyles: rawStyles as Partial<Record<RoomId, RoomSurfaceStyle>>,
      devRoomConfig: {
        ...DEFAULT_CUSTOMIZATION.devRoomConfig,
        ...(parsed.devRoomConfig ?? {}),
      },
      collectionHistory: migratedHistory,
    };
  } catch {
    return DEFAULT_CUSTOMIZATION;
  }
}

export interface CartCheckoutLine {
  catalogId: string;
  qty: number;
  color: string;
}

interface CustomizationContextValue {
  editMode: boolean;
  setEditMode: React.Dispatch<React.SetStateAction<boolean>>;
  freePlacementMode: boolean;
  setFreePlacementMode: React.Dispatch<React.SetStateAction<boolean>>;
  shopOpen: boolean;
  setShopOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedPlacedUid: string | null;
  setSelectedPlacedUid: (uid: string | null) => void;
  lastBlockedReason: string | null;
  setLastBlockedReason: (reason: string | null) => void;
  inventory: Record<string, number>;
  placedByRoom: Partial<Record<RoomId, PlacedFurnitureItem[]>>;
  roomStyles: Partial<Record<RoomId, RoomSurfaceStyle>>;
  devRoomConfig: DevRoomConfig;
  collectionHistory: FurnitureCollectionRecord[];
  getRoomStyle: (roomId: RoomId) => RoomSurfaceStyle;
  setRoomStyle: (roomId: RoomId, patch: Partial<RoomSurfaceStyle>) => void;
  updateDevRoomConfig: (patch: Partial<DevRoomConfig>) => void;
  placeFromInventory: (roomId: RoomId, catalogId: string, x?: number, y?: number) => boolean;
  movePlacedItem: (roomId: RoomId, uid: string, x: number, y: number) => { ok: boolean; reason?: string };
  updatePlacedItem: (
    roomId: RoomId,
    uid: string,
    patch: Partial<
      Pick<PlacedFurnitureItem, 'color' | 'material' | 'scale' | 'flipX' | 'rotation' | 'solid'>
    >
  ) => void;
  duplicatePlacedItem: (roomId: RoomId, uid: string) => { ok: boolean; reason?: string };
  moveItemToRoom: (fromRoomId: RoomId, toRoomId: RoomId, uid: string) => { ok: boolean; reason?: string };
  removePlacedItem: (roomId: RoomId, uid: string) => void;
  resetRoomLayout: (roomId: RoomId) => void;
  saveAllRoomsNow: () => Promise<boolean>;
  addItemToHome: (catalogId: string, color?: string) => { ok: boolean; reason?: string };
  collectCartItems: (
    lines: CartCheckoutLine[]
  ) => { ok: boolean; reason?: string; record?: FurnitureCollectionRecord };
  removeFromInventory: (catalogId: string) => { ok: boolean; reason?: string };
  canUndo: boolean;
  canRedo: boolean;
  undoLayout: () => void;
  redoLayout: () => void;
}

const CustomizationContext = createContext<CustomizationContextValue | null>(null);

export const CustomizationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PersistedCustomization>(() => loadCustomization());
  const [history, setHistory] = useState<LayoutHistoryStacks<PersistedCustomization>>({
    undo: [],
    redo: [],
  });
  const [editMode, setEditMode] = useState(false);
  const [freePlacementMode, setFreePlacementMode] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [selectedPlacedUid, setSelectedPlacedUid] = useState<string | null>(null);
  const [lastBlockedReason, setLastBlockedReason] = useState<string | null>(null);

  const pushHistory = useCallback((snapshot: PersistedCustomization) => {
    setHistory((prev) => pushHistorySnapshot(prev, snapshot));
  }, []);

  const undoLayout = useCallback(() => {
    setHistory((prev) => {
      const res = stepUndo(prev, data);
      if (res.nextState) setData(res.nextState);
      return res.stacks;
    });
  }, [data]);

  const redoLayout = useCallback(() => {
    setHistory((prev) => {
      const res = stepRedo(prev, data);
      if (res.nextState) setData(res.nextState);
      return res.stacks;
    });
  }, [data]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  }, [data]);

  const getRoomStyle = useCallback(
    (roomId: RoomId): RoomSurfaceStyle => ({
      ...DEFAULT_ROOM_STYLE,
      ...(data.roomStyles[roomId] ?? {}),
    }),
    [data.roomStyles]
  );

  const setRoomStyle = useCallback(
    (roomId: RoomId, patch: Partial<RoomSurfaceStyle>) => {
      pushHistory(data);
      setData((prev) => ({
        ...prev,
        roomStyles: {
          ...prev.roomStyles,
          [roomId]: {
            ...DEFAULT_ROOM_STYLE,
            ...(prev.roomStyles[roomId] ?? {}),
            ...patch,
          },
        },
      }));
    },
    [data, pushHistory]
  );

  const updateDevRoomConfig = useCallback((patch: Partial<DevRoomConfig>) => {
    setData((prev) => ({
      ...prev,
      devRoomConfig: { ...prev.devRoomConfig, ...patch },
    }));
  }, []);

  const findOpenSpot = (
    roomId: RoomId,
    catalogId: string,
    rawX?: number,
    rawY?: number,
    scale = 1,
    rotation = 0
  ): { x: number; y: number } | null => {
    const meta = getCatalogItem(catalogId);
    if (!meta) return null;
    const allowFree = freePlacementMode && Boolean(meta.allowFreePlacement);
    const defaultX = snapToGrid(rawX ?? 620, allowFree);
    const defaultY = snapToGrid(
      rawY ?? (meta.layer === 'wall' ? 180 : meta.layer === 'rug' ? 700 : 660),
      allowFree
    );
    const existing = data.placedByRoom[roomId] ?? [];

    if (validateFurniturePlacement(roomId, catalogId, defaultX, defaultY, scale, rotation, existing).valid) {
      return { x: defaultX, y: defaultY };
    }

    for (let step = 1; step <= 10; step++) {
      const candidates = [
        [defaultX + step * 50, defaultY],
        [defaultX - step * 50, defaultY],
        [defaultX, defaultY + step * 36],
        [defaultX, defaultY - step * 36],
        [defaultX + step * 50, defaultY + step * 30],
        [defaultX - step * 50, defaultY - step * 30],
      ];
      for (const [cx, cy] of candidates) {
        const sx = snapToGrid(cx, allowFree);
        const sy = snapToGrid(cy, allowFree);
        if (validateFurniturePlacement(roomId, catalogId, sx, sy, scale, rotation, existing).valid) {
          return { x: sx, y: sy };
        }
      }
    }
    return null;
  };

  const placeFromInventory = useCallback(
    (roomId: RoomId, catalogId: string, rawX?: number, rawY?: number): boolean => {
      const count = data.inventory[catalogId] ?? 0;
      const meta = getCatalogItem(catalogId);
      if (count <= 0 || !meta) return false;

      const spot = findOpenSpot(roomId, catalogId, rawX, rawY, 1, 0);
      if (!spot) {
        setLastBlockedReason('No clear space in this room (avoid doors & overlap)');
        return false;
      }

      const uid = `placed-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const placed: PlacedFurnitureItem = {
        uid,
        catalogId,
        x: spot.x,
        y: spot.y,
        color: data.preferredColorByItem[catalogId] ?? meta.defaultColor,
        material: 'pastel',
        scale: 1,
        flipX: false,
        rotation: 0,
      };

      pushHistory(data);
      setData((prev) => ({
        ...prev,
        inventory: {
          ...prev.inventory,
          [catalogId]: Math.max(0, (prev.inventory[catalogId] ?? 1) - 1),
        },
        placedByRoom: {
          ...prev.placedByRoom,
          [roomId]: [...(prev.placedByRoom[roomId] ?? []), placed],
        },
      }));
      setSelectedPlacedUid(uid);
      setLastBlockedReason(null);
      return true;
    },
    [data, freePlacementMode, pushHistory]
  );

  const movePlacedItem = useCallback(
    (roomId: RoomId, uid: string, x: number, y: number): { ok: boolean; reason?: string } => {
      const list = data.placedByRoom[roomId] ?? [];
      const target = list.find((p) => p.uid === uid);
      if (!target) return { ok: false, reason: 'Item not found' };
      const meta = getCatalogItem(target.catalogId);
      const allowFree = freePlacementMode && Boolean(meta?.allowFreePlacement);
      const sx = snapToGrid(x, allowFree);
      const sy = snapToGrid(y, allowFree);
      const check = validateFurniturePlacement(
        roomId,
        target.catalogId,
        sx,
        sy,
        target.scale,
        target.rotation ?? 0,
        list,
        uid
      );
      if (!check.valid) {
        setLastBlockedReason(check.reason ?? 'Placement blocked');
        return { ok: false, reason: check.reason };
      }
      setLastBlockedReason(null);
      setData((prev) => ({
        ...prev,
        placedByRoom: {
          ...prev.placedByRoom,
          [roomId]: (prev.placedByRoom[roomId] ?? []).map((p) =>
            p.uid === uid ? { ...p, x: sx, y: sy } : p
          ),
        },
      }));
      return { ok: true };
    },
    [data.placedByRoom, freePlacementMode]
  );

  const updatePlacedItem = useCallback(
    (
      roomId: RoomId,
      uid: string,
      patch: Partial<
        Pick<PlacedFurnitureItem, 'color' | 'material' | 'scale' | 'flipX' | 'rotation' | 'solid'>
      >
    ) => {
      pushHistory(data);
      setData((prev) => ({
        ...prev,
        placedByRoom: {
          ...prev.placedByRoom,
          [roomId]: (prev.placedByRoom[roomId] ?? []).map((p) =>
            p.uid === uid ? { ...p, ...patch } : p
          ),
        },
      }));
    },
    [data, pushHistory]
  );

  const duplicatePlacedItem = useCallback(
    (roomId: RoomId, uid: string): { ok: boolean; reason?: string } => {
      const list = data.placedByRoom[roomId] ?? [];
      const target = list.find((p) => p.uid === uid);
      if (!target) return { ok: false, reason: 'Select an item first' };
      const spot = findOpenSpot(
        roomId,
        target.catalogId,
        target.x + 60,
        target.y,
        target.scale,
        target.rotation ?? 0
      );
      if (!spot) return { ok: false, reason: 'No open space nearby to duplicate' };

      const newUid = `placed-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      pushHistory(data);
      setData((prev) => ({
        ...prev,
        placedByRoom: {
          ...prev.placedByRoom,
          [roomId]: [
            ...(prev.placedByRoom[roomId] ?? []),
            { ...target, uid: newUid, x: spot.x, y: spot.y },
          ],
        },
      }));
      setSelectedPlacedUid(newUid);
      return { ok: true };
    },
    [data, freePlacementMode, pushHistory]
  );

  const moveItemToRoom = useCallback(
    (fromRoomId: RoomId, toRoomId: RoomId, uid: string): { ok: boolean; reason?: string } => {
      if (fromRoomId === toRoomId) return { ok: false, reason: 'Item is already in this room' };
      const list = data.placedByRoom[fromRoomId] ?? [];
      const target = list.find((p) => p.uid === uid);
      if (!target) return { ok: false, reason: 'Item not found' };

      const spot = findOpenSpot(
        toRoomId,
        target.catalogId,
        620,
        undefined,
        target.scale,
        target.rotation ?? 0
      );
      if (!spot) return { ok: false, reason: 'Target room has no clear space for this item' };

      pushHistory(data);
      setData((prev) => ({
        ...prev,
        placedByRoom: {
          ...prev.placedByRoom,
          [fromRoomId]: (prev.placedByRoom[fromRoomId] ?? []).filter((p) => p.uid !== uid),
          [toRoomId]: [
            ...(prev.placedByRoom[toRoomId] ?? []),
            { ...target, x: spot.x, y: spot.y },
          ],
        },
      }));
      setSelectedPlacedUid(null);
      return { ok: true };
    },
    [data, freePlacementMode, pushHistory]
  );

  const removePlacedItem = useCallback(
    (roomId: RoomId, uid: string) => {
      pushHistory(data);
      setData((prev) => {
        const list = prev.placedByRoom[roomId] ?? [];
        const target = list.find((p) => p.uid === uid);
        if (!target) return prev;
        return {
          ...prev,
          inventory: {
            ...prev.inventory,
            [target.catalogId]: (prev.inventory[target.catalogId] ?? 0) + 1,
          },
          placedByRoom: {
            ...prev.placedByRoom,
            [roomId]: list.filter((p) => p.uid !== uid),
          },
        };
      });
      setSelectedPlacedUid((cur) => (cur === uid ? null : cur));
    },
    [data, pushHistory]
  );

  const resetRoomLayout = useCallback(
    (roomId: RoomId) => {
      pushHistory(data);
      setData((prev) => {
        const currentPlaced = prev.placedByRoom[roomId] ?? [];
        const nextInv = { ...prev.inventory };
        for (const p of currentPlaced) {
          nextInv[p.catalogId] = (nextInv[p.catalogId] ?? 0) + 1;
        }
        const nextStyles = { ...prev.roomStyles };
        delete nextStyles[roomId];
        return {
          ...prev,
          inventory: nextInv,
          placedByRoom: { ...prev.placedByRoom, [roomId]: [] },
          roomStyles: nextStyles,
        };
      });
      setSelectedPlacedUid(null);
    },
    [data, pushHistory]
  );

  const saveAllRoomsNow = useCallback(async (): Promise<boolean> => {
    try {
      window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(data));
      await saveWorldSnapshotToIndexedDB();
      return true;
    } catch {
      return false;
    }
  }, [data]);

  const addItemToHome = useCallback(
    (catalogId: string, color?: string): { ok: boolean; reason?: string } => {
      const meta = FURNITURE_CATALOG.find((c) => c.id === catalogId);
      if (!meta) return { ok: false, reason: 'Item not found' };
      const chosenColor = color ?? meta.defaultColor;
      const record: FurnitureCollectionRecord = {
        id: `fc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        items: [{ catalogId: meta.id, name: meta.name, qty: 1, color: chosenColor }],
        collectedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setData((prev) => ({
        ...prev,
        inventory: {
          ...prev.inventory,
          [catalogId]: (prev.inventory[catalogId] ?? 0) + 1,
        },
        preferredColorByItem: {
          ...prev.preferredColorByItem,
          [catalogId]: chosenColor,
        },
        collectionHistory: [record, ...prev.collectionHistory.slice(0, 39)],
      }));
      return { ok: true };
    },
    []
  );

  const collectCartItems = useCallback(
    (
      lines: CartCheckoutLine[]
    ): { ok: boolean; reason?: string; record?: FurnitureCollectionRecord } => {
      if (lines.length === 0) return { ok: false, reason: 'Your collection basket is empty' };
      const resolvedItems: FurnitureCollectionRecord['items'] = [];

      for (const line of lines) {
        if (line.qty <= 0) continue;
        const meta = FURNITURE_CATALOG.find((c) => c.id === line.catalogId);
        if (!meta) return { ok: false, reason: `Unknown item ${line.catalogId}` };
        resolvedItems.push({
          catalogId: meta.id,
          name: meta.name,
          qty: line.qty,
          color: line.color || meta.defaultColor,
        });
      }

      if (resolvedItems.length === 0) return { ok: false, reason: 'Your collection basket is empty' };

      const record: FurnitureCollectionRecord = {
        id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        items: resolvedItems,
        collectedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setData((prev) => {
        const nextInv = { ...prev.inventory };
        const nextPref = { ...prev.preferredColorByItem };
        for (const it of resolvedItems) {
          nextInv[it.catalogId] = (nextInv[it.catalogId] ?? 0) + it.qty;
          nextPref[it.catalogId] = it.color;
        }
        return {
          ...prev,
          inventory: nextInv,
          preferredColorByItem: nextPref,
          collectionHistory: [record, ...prev.collectionHistory.slice(0, 39)],
        };
      });

      return { ok: true, record };
    },
    []
  );

  const removeFromInventory = useCallback(
    (catalogId: string): { ok: boolean; reason?: string } => {
      const count = data.inventory[catalogId] ?? 0;
      if (count <= 0) return { ok: false, reason: 'No item in storage to remove' };
      setData((prev) => ({
        ...prev,
        inventory: {
          ...prev.inventory,
          [catalogId]: Math.max(0, (prev.inventory[catalogId] ?? 1) - 1),
        },
      }));
      return { ok: true };
    },
    [data.inventory]
  );

  return (
    <CustomizationContext.Provider
      value={{
        editMode,
        setEditMode,
        freePlacementMode,
        setFreePlacementMode,
        shopOpen,
        setShopOpen,
        selectedPlacedUid,
        setSelectedPlacedUid,
        lastBlockedReason,
        setLastBlockedReason,
        inventory: data.inventory,
        placedByRoom: data.placedByRoom,
        roomStyles: data.roomStyles,
        devRoomConfig: data.devRoomConfig,
        collectionHistory: data.collectionHistory,
        getRoomStyle,
        setRoomStyle,
        updateDevRoomConfig,
        placeFromInventory,
        movePlacedItem,
        updatePlacedItem,
        duplicatePlacedItem,
        moveItemToRoom,
        removePlacedItem,
        resetRoomLayout,
        saveAllRoomsNow,
        addItemToHome,
        collectCartItems,
        removeFromInventory,
        canUndo: history.undo.length > 0,
        canRedo: history.redo.length > 0,
        undoLayout,
        redoLayout,
      }}
    >
      {children}
    </CustomizationContext.Provider>
  );
};

export function useCustomization() {
  const ctx = useContext(CustomizationContext);
  if (!ctx) throw new Error('useCustomization must be used within CustomizationProvider');
  return ctx;
}
