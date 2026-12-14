import React, { useState } from 'react';
import {
  AlertTriangle,
  Copy,
  FlipHorizontal,
  Grid3X3,
  Monitor,
  MoveRight,
  Package,
  Paintbrush,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  ShoppingBag,
  Sun,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { APARTMENT_ROOMS } from '../data/apartmentData';
import { GymCustomization } from '../gym/GymCustomization';
import { RoomId } from '../types/apartment';
import {
  CatalogItemSprite,
  FURNITURE_CATALOG,
  FURNITURE_MATERIALS,
  FURNITURE_PALETTE,
  SHOP_CATEGORIES,
  ShopCategory,
  getCatalogItem,
  isCatalogItemSolidDefault,
  normalizeShopCategory,
} from './catalog';
import { RoomFloorStyleId, RoomWallpaperId, useCustomization } from './CustomizationContext';

const CUSTOMIZABLE_ROOMS: RoomId[] = [
  'living',
  'bedroom',
  'developer',
  'kitchen',
  'dining',
  'bathroom',
  'wardrobe',
  'balcony',
  'study',
  'garden',
  'gym',
  'beauty',
  'laundry',
  'theatre',
  'lounge',
  'rooftop',
  'pool',
];

export const EditModeOverlay: React.FC = () => {
  const { state, pushToast } = useApartment();
  const {
    editMode,
    setEditMode,
    freePlacementMode,
    setFreePlacementMode,
    setShopOpen,
    inventory,
    addItemToHome,
    placedByRoom,
    selectedPlacedUid,
    setSelectedPlacedUid,
    lastBlockedReason,
    placeFromInventory,
    updatePlacedItem,
    duplicatePlacedItem,
    moveItemToRoom,
    removePlacedItem,
    resetRoomLayout,
    saveAllRoomsNow,
    getRoomStyle,
    setRoomStyle,
    devRoomConfig,
    updateDevRoomConfig,
    canUndo,
    canRedo,
    undoLayout,
    redoLayout,
  } = useCustomization();

  const [tab, setTab] = useState<'inventory' | 'room' | 'dev'>('inventory');
  const [cat, setCat] = useState<'Owned' | ShopCategory>('Owned');
  const [confirmReset, setConfirmReset] = useState(false);

  if (!editMode) return null;

  const roomId = state.currentRoom;
  const roomStyle = getRoomStyle(roomId);
  const placedList = placedByRoom[roomId] ?? [];
  const selectedItem = placedList.find((p) => p.uid === selectedPlacedUid) ?? null;
  const selectedMeta = selectedItem ? getCatalogItem(selectedItem.catalogId) : null;

  const visibleCatalog =
    cat === 'Owned'
      ? FURNITURE_CATALOG.filter((i) => (inventory[i.id] ?? 0) > 0)
      : FURNITURE_CATALOG.filter((i) => normalizeShopCategory(i.category) === cat);

  return (
    <aside className="fixed top-16 left-3 bottom-16 z-40 w-[336px] max-w-[92vw] rounded-3xl glass-pastel text-[#303B60] shadow-glass-soft flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-[#FF9FCB]/60 via-[#CDBBFF]/50 to-[#A8D8FF]/60 border-b border-[#FF9FCB]/50 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="font-pixel text-[11px] text-[#303B60] truncate">
            EDIT ROOM · {APARTMENT_ROOMS[roomId].shortName.toUpperCase()}
          </div>
          <div className="text-[10px] opacity-75">
            Drag items · Click ↻ handle to rotate · Doors auto-protected
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={!canUndo}
            onClick={undoLayout}
            className="p-1.5 rounded-xl bg-white/85 hover:bg-white disabled:opacity-35"
            title="Undo"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={redoLayout}
            className="p-1.5 rounded-xl bg-white/85 hover:bg-white disabled:opacity-35"
            title="Redo"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setEditMode(false)}
            className="p-1.5 rounded-xl bg-white/85 hover:bg-white"
            title="Exit Edit Mode"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Collision / Door Clearance Feedback Banner */}
      {lastBlockedReason && (
        <div className="px-3 py-1.5 bg-[#FFE4F0] border-b border-[#FF6FAD]/40 text-[#C81E65] text-[10px] font-bold flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{lastBlockedReason}</span>
        </div>
      )}

      {/* Mode Tabs */}
      <div className="p-2 bg-white/65 border-b border-[#D9EEFF] flex items-center gap-1">
        <button
          type="button"
          onClick={() => setTab('inventory')}
          className={`flex-1 py-1.5 rounded-xl font-pixel text-[9px] flex items-center justify-center gap-1 ${
            tab === 'inventory' ? 'bg-[#FF6FAD] text-white' : 'bg-white/85'
          }`}
        >
          <Package className="w-3 h-3" />
          Inventory
        </button>
        <button
          type="button"
          onClick={() => setTab('room')}
          className={`flex-1 py-1.5 rounded-xl font-pixel text-[9px] flex items-center justify-center gap-1 ${
            tab === 'room' ? 'bg-[#75BDF5] text-white' : 'bg-white/85'
          }`}
        >
          <Paintbrush className="w-3 h-3" />
          Walls & Lights
        </button>
        {roomId === 'developer' && (
          <button
            type="button"
            onClick={() => setTab('dev')}
            className={`flex-1 py-1.5 rounded-xl font-pixel text-[9px] flex items-center justify-center gap-1 ${
              tab === 'dev' ? 'bg-[#303B60] text-white' : 'bg-white/85'
            }`}
          >
            <Monitor className="w-3 h-3" />
            Dev PC
          </button>
        )}
      </div>

      {/* Selected Placed Furniture Inspector */}
      {selectedItem && selectedMeta && (
        <div className="p-3 bg-[#FFF0F7] border-b border-[#FF9FCB]/55 space-y-2.5 text-xs max-h-64 overflow-y-auto">
          <div className="flex items-center justify-between gap-1">
            <span className="font-pixel text-[10px] text-[#FF6FAD] truncate">
              {selectedMeta.name}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const res = duplicatePlacedItem(roomId, selectedItem.uid);
                  pushToast(res.ok ? '✨' : '🛍️', res.ok ? `Duplicated ${selectedMeta.name}!` : res.reason ?? 'Need another copy');
                }}
                className="p-1 rounded-lg bg-white border border-[#D9EEFF] hover:bg-[#E6F4FF]"
                title="Duplicate (uses owned copy)"
              >
                <Copy className="w-3.5 h-3.5 text-[#75BDF5]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  removePlacedItem(roomId, selectedItem.uid);
                  pushToast('📦', `Moved ${selectedMeta.name} back to storage`);
                }}
                className="p-1 rounded-lg bg-[#FF6FAD]/15 text-[#FF6FAD] hover:bg-[#FF6FAD] hover:text-white"
                title="Return to Furniture Inventory (keeps ownership)"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Color Swatches */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {FURNITURE_PALETTE.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                onClick={() => updatePlacedItem(roomId, selectedItem.uid, { color: sw.hex })}
                title={sw.name}
                className={`w-5 h-5 rounded-full border-2 ${
                  selectedItem.color === sw.hex ? 'border-[#303B60] scale-110' : 'border-white'
                }`}
                style={{ backgroundColor: sw.hex }}
              />
            ))}
          </div>

          {/* Material / Texture */}
          <div className="flex flex-wrap gap-1">
            {FURNITURE_MATERIALS.map((mat) => (
              <button
                key={mat.id}
                type="button"
                onClick={() => updatePlacedItem(roomId, selectedItem.uid, { material: mat.id })}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                  (selectedItem.material ?? 'pastel') === mat.id
                    ? 'bg-[#303B60] text-white border-[#303B60]'
                    : 'bg-white border-[#D9EEFF]'
                }`}
              >
                {mat.label}
              </button>
            ))}
          </div>

          {/* Resize, Rotate 90°, Flip */}
          <div className="flex items-center gap-1 flex-wrap">
            {([
              { label: 'S', s: 0.8 },
              { label: 'M', s: 1 },
              { label: 'L', s: 1.25 },
            ] as const).map((sz) => (
              <button
                key={sz.label}
                type="button"
                onClick={() => updatePlacedItem(roomId, selectedItem.uid, { scale: sz.s })}
                className={`px-2 py-1 rounded-lg font-pixel text-[9px] ${
                  selectedItem.scale === sz.s ? 'bg-[#303B60] text-white' : 'bg-white'
                }`}
              >
                {sz.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                updatePlacedItem(roomId, selectedItem.uid, {
                  rotation: ((selectedItem.rotation ?? 0) + 90) % 360,
                })
              }
              className="px-2 py-1 rounded-lg bg-white border border-[#D9EEFF] flex items-center gap-1 text-[10px] font-bold"
            >
              <RotateCw className="w-3 h-3 text-[#FF6FAD]" />
              {selectedItem.rotation ?? 0}°
            </button>
            <button
              type="button"
              onClick={() =>
                updatePlacedItem(roomId, selectedItem.uid, { flipX: !selectedItem.flipX })
              }
              className="px-2 py-1 rounded-lg bg-white border border-[#D9EEFF] flex items-center gap-1 text-[10px] font-bold"
            >
              <FlipHorizontal className="w-3 h-3" />
              Flip
            </button>
            {selectedMeta.layer === 'floor' && (() => {
              const effectiveSolid =
                typeof selectedItem.solid === 'boolean'
                  ? selectedItem.solid
                  : isCatalogItemSolidDefault(selectedMeta);
              return (
                <button
                  type="button"
                  onClick={() => {
                    updatePlacedItem(roomId, selectedItem.uid, { solid: !effectiveSolid });
                    pushToast(
                      !effectiveSolid ? '🧱' : '💨',
                      `${selectedMeta.name}: ${!effectiveSolid ? 'Solid obstacle' : 'Walk-through decor'}`
                    );
                  }}
                  className={`px-2 py-1 rounded-lg border text-[10px] font-bold transition ${
                    effectiveSolid
                      ? 'bg-[#FFE4F0] border-[#FF6FAD] text-[#C81E65]'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  }`}
                  title="Toggle whether Sriya collides with or walks past this object"
                >
                  {effectiveSolid ? '🧱 Solid' : '💨 Passable'}
                </button>
              );
            })()}
          </div>

          {/* Move Between Compatible Rooms */}
          <div className="flex items-center gap-1.5 pt-1 border-t border-[#FF9FCB]/30">
            <MoveRight className="w-3.5 h-3.5 text-[#75BDF5] shrink-0" />
            <select
              value={roomId}
              onChange={(e) => {
                const dest = e.target.value as RoomId;
                const res = moveItemToRoom(roomId, dest, selectedItem.uid);
                pushToast(
                  res.ok ? '🏡' : '⚠️',
                  res.ok
                    ? `Moved ${selectedMeta.name} to ${APARTMENT_ROOMS[dest].shortName}!`
                    : res.reason ?? 'Could not move item'
                );
              }}
              className="flex-1 px-2 py-1 rounded-lg bg-white border border-[#D9EEFF] text-[10px] font-bold"
            >
              {CUSTOMIZABLE_ROOMS.map((rid) => (
                <option key={rid} value={rid}>
                  {rid === roomId ? `In ${APARTMENT_ROOMS[rid].shortName}` : `Move to ${APARTMENT_ROOMS[rid].shortName}`}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setSelectedPlacedUid(null)}
              className="px-2 py-1 rounded-lg bg-white text-[10px] font-bold"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
        {tab === 'inventory' && (
          <>
            {/* Grid Snap / Free Placement Toggle */}
            <label className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white/85 border border-[#D9EEFF] cursor-pointer">
              <span className="flex items-center gap-1.5 font-bold text-[11px]">
                <Grid3X3 className="w-3.5 h-3.5 text-[#75BDF5]" />
                Free-Place Small Decor
              </span>
              <input
                type="checkbox"
                checked={freePlacementMode}
                onChange={(e) => setFreePlacementMode(e.target.checked)}
                className="accent-[#FF6FAD] w-4 h-4"
              />
            </label>

            {/* Category Selector */}
            <div className="flex flex-wrap gap-1">
              {(['Owned', ...SHOP_CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold transition ${
                    cat === c
                      ? 'bg-[#303B60] text-[#FFF8F5]'
                      : 'bg-white/80 hover:bg-[#FFEBF4]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Category Items */}
            {visibleCatalog.length === 0 ? (
              <div className="p-4 rounded-2xl bg-white/75 text-center space-y-2">
                <p className="text-[11px] opacity-75">
                  No items stored in this filter yet. Open the Showroom to add any decor for free!
                </p>
                <button
                  type="button"
                  onClick={() => setShopOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
                >
                  Open Decor Showroom
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {visibleCatalog.map((item) => {
                  const owned = inventory[item.id] ?? 0;
                  return (
                    <div
                      key={item.id}
                      draggable={owned > 0}
                      onDragStart={(e) => e.dataTransfer.setData('text/dream-catalog-id', item.id)}
                      className={`rounded-2xl p-2 border bg-white/90 flex flex-col justify-between gap-1.5 ${
                        owned > 0 ? 'border-[#FF9FCB]' : 'border-[#D9EEFF] opacity-65'
                      }`}
                    >
                      <div className="h-14 flex items-center justify-center bg-[#F7EFFF] rounded-xl p-1">
                        <svg viewBox={`0 0 ${item.w} ${item.h}`} className="max-h-12 max-w-full">
                          <CatalogItemSprite item={item} color={item.defaultColor} />
                        </svg>
                      </div>
                      <div className="font-bold text-[10px] leading-tight truncate">{item.name}</div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-mono opacity-70">Own: {owned}</span>
                        {owned > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              const ok = placeFromInventory(roomId, item.id);
                              pushToast(
                                ok ? '✨' : '⚠️',
                                ok
                                  ? `Placed ${item.name} — drag to position!`
                                  : 'No clear space here (keep doors clear)'
                              );
                            }}
                            className="px-2 py-0.5 rounded-lg bg-[#FF6FAD] text-white font-pixel text-[8px]"
                          >
                            Place
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              addItemToHome(item.id, item.defaultColor);
                              pushToast('🏡', `Added ${item.name} to your Home Inventory ♡`);
                            }}
                            className="px-2 py-0.5 rounded-lg bg-[#A8D8FF] text-[#303B60] font-pixel text-[8px]"
                          >
                            + Add
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {tab === 'room' && (
          <div className="space-y-4">
            {roomId === 'gym' && <GymCustomization />}
            <div>
              <div className="font-pixel text-[10px] text-[#FF6FAD] mb-1.5">WALLPAPER & PATTERNS</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['default', 'Studio Pastel'],
                    ['sakura-stripes', 'Sakura Stripes'],
                    ['baby-blue-clouds', 'Baby Blue Sky'],
                    ['lavender-dots', 'Lavender Dots'],
                    ['floral-blossom', 'Floral Blossom'],
                    ['pastel-tiles', 'Pastel Tiles'],
                    ['solid-pastel', 'Custom Solid'],
                    ['starry-navy', 'Midnight Navy'],
                  ] as [RoomWallpaperId, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRoomStyle(roomId, { wallpaper: id })}
                    className={`p-2 rounded-xl border text-left font-bold text-[11px] ${
                      roomStyle.wallpaper === id
                        ? 'border-[#FF6FAD] bg-[#FFEBF4]'
                        : 'border-[#D9EEFF] bg-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {roomStyle.wallpaper === 'solid-pastel' && (
                <div className="flex items-center gap-1.5 mt-2">
                  {FURNITURE_PALETTE.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => setRoomStyle(roomId, { wallColor: sw.hex })}
                      className={`w-5 h-5 rounded-full border-2 ${
                        roomStyle.wallColor === sw.hex ? 'border-[#303B60] scale-110' : 'border-white'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                      title={sw.name}
                    />
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="font-pixel text-[10px] text-[#75BDF5] mb-1.5">FLOOR PATTERN</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['default', 'Room Default'],
                    ['wood', 'Pastel Wood'],
                    ['tile', 'Checkered Tile'],
                    ['deck', 'Rose Carpet'],
                    ['garden', 'Mint Stone'],
                  ] as [RoomFloorStyleId, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRoomStyle(roomId, { floor: id })}
                    className={`p-2 rounded-xl border text-left font-bold text-[11px] ${
                      roomStyle.floor === id
                        ? 'border-[#75BDF5] bg-[#E6F4FF]'
                        : 'border-[#D9EEFF] bg-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="font-pixel text-[10px] mb-1.5">AMBIENT LIGHTING & RGB TINT</div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Clear', val: 'transparent' },
                  { label: 'Warm Glow', val: 'rgba(255,209,140,0.18)' },
                  { label: 'Cool Blue', val: 'rgba(168,216,255,0.2)' },
                  { label: 'Pink RGB', val: 'rgba(255,111,173,0.18)' },
                  { label: 'Lavender', val: 'rgba(205,187,255,0.2)' },
                ].map((lt) => (
                  <button
                    key={lt.label}
                    type="button"
                    onClick={() => setRoomStyle(roomId, { lightingTint: lt.val })}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border ${
                      roomStyle.lightingTint === lt.val
                        ? 'border-[#FF6FAD] bg-[#FFEBF4]'
                        : 'border-[#D9EEFF] bg-white'
                    }`}
                  >
                    {lt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-2.5 rounded-2xl bg-white border border-[#D9EEFF] space-y-1.5">
              <div className="flex items-center justify-between font-pixel text-[10px]">
                <span className="flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5 text-[#FFD166]" /> ROOM BRIGHTNESS
                </span>
                <span>{roomStyle.brightness}%</span>
              </div>
              <input
                type="range"
                min={65}
                max={120}
                value={roomStyle.brightness}
                onChange={(e) => setRoomStyle(roomId, { brightness: Number(e.target.value) })}
                className="w-full accent-[#FF6FAD]"
              />
            </div>

            {/* Reset Room with Confirmation */}
            <div className="pt-2 border-t border-[#FF9FCB]/30">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full py-2 rounded-xl bg-white border border-[#FF9FCB] text-[#FF6FAD] font-bold flex items-center justify-center gap-1.5 hover:bg-[#FFE4F0]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset This Room Layout
                </button>
              ) : (
                <div className="p-2.5 rounded-xl bg-[#FFE4F0] border border-[#FF6FAD] space-y-2 text-center">
                  <p className="text-[11px] font-bold text-[#303B60]">
                    Return all placed furniture in {APARTMENT_ROOMS[roomId].shortName} to your inventory and reset wall/floor style?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetRoomLayout(roomId);
                        setConfirmReset(false);
                        pushToast('🔄', `Reset ${APARTMENT_ROOMS[roomId].shortName} — all owned furniture returned to storage!`);
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-[#FF6FAD] text-white font-pixel text-[9px]"
                    >
                      Yes, Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="flex-1 py-1.5 rounded-lg bg-white text-[#303B60] font-bold text-[11px]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'dev' && roomId === 'developer' && (
          <div className="space-y-4">
            <div>
              <div className="font-pixel text-[10px] text-[#FF6FAD] mb-1.5">
                MONITOR ARRANGEMENT ({devRoomConfig.monitorCount})
              </div>
              <div className="flex gap-1.5">
                {([1, 2, 3] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => updateDevRoomConfig({ monitorCount: cnt })}
                    className={`flex-1 py-2 rounded-xl font-pixel text-[10px] border ${
                      devRoomConfig.monitorCount === cnt
                        ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                        : 'bg-white border-[#D9EEFF]'
                    }`}
                  >
                    {cnt} {cnt === 1 ? 'Monitor' : 'Monitors'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="font-pixel text-[10px] mb-1.5">MONITOR WALLPAPER</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['pastel-pink', 'baby-blue', 'lavender', 'midnight'] as const).map((wp) => (
                  <button
                    key={wp}
                    type="button"
                    onClick={() => updateDevRoomConfig({ monitorWallpaper: wp })}
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border capitalize ${
                      devRoomConfig.monitorWallpaper === wp
                        ? 'border-[#FF6FAD] bg-[#FFEBF4]'
                        : 'border-[#D9EEFF] bg-white'
                    }`}
                  >
                    {wp.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {[
              { label: 'DESK COLOR', key: 'deskColor' as const },
              { label: 'GAMING CHAIR COLOR', key: 'chairColor' as const },
              { label: 'KEYBOARD COLOR', key: 'keyboardColor' as const },
              { label: 'RGB LIGHTING COLOR', key: 'rgbColor' as const },
            ].map((row) => (
              <div key={row.key}>
                <div className="font-pixel text-[10px] mb-1.5">{row.label}</div>
                <div className="flex gap-1.5 flex-wrap">
                  {FURNITURE_PALETTE.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => updateDevRoomConfig({ [row.key]: sw.hex })}
                      className={`w-6 h-6 rounded-full border-2 ${
                        devRoomConfig[row.key] === sw.hex
                          ? 'border-[#303B60] scale-110'
                          : 'border-white'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                      title={sw.name}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer: Save All Rooms + Decor Showroom Launcher */}
      <div className="p-2.5 bg-white/85 border-t border-[#FF9FCB]/45 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="font-pixel text-[9px] text-[#FF6FAD]">FREE DECOR ♡</div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={async () => {
                const ok = await saveAllRoomsNow();
                pushToast(ok ? '💾' : '⚠️', ok ? 'Saved all room layouts to IndexedDB!' : 'Save failed');
              }}
              className="px-2.5 py-1.5 rounded-xl bg-[#303B60] text-white font-pixel text-[9px] flex items-center gap-1"
            >
              <Save className="w-3 h-3 text-[#A8D8FF]" />
              Save All
            </button>
            <button
              type="button"
              onClick={() => setShopOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[9px] flex items-center gap-1 shadow-sm"
            >
              <ShoppingBag className="w-3 h-3" />
              Showroom
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
