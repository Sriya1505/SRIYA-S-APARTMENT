import React, { useMemo, useState } from 'react';
import {
  Heart,
  Search,
  Shirt,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useCharacterState } from '../character/CharacterStateManager';
import {
  APRON_OPTIONS,
  CharacterAppearance,
  CharacterApronId,
  CharacterGlassesId,
  GLASSES_OPTIONS,
  HairColorId,
  HairstyleId,
  LayeredWardrobeOutfit,
} from '../character/characterTypes';
import { useApartment } from '../context/ApartmentContext';
import { ModalShell } from '../components/modals/ModalShell';
import { CharacterOutfitPreview } from './CharacterOutfitPreview';
import {
  CLOTHING_CATALOG,
  ClothingItem,
  FASHION_COLORS,
  WARDROBE_CATEGORIES,
  WardrobeCategory,
  WardrobeOccasion,
  WardrobeSlot,
} from './ClothingCatalog';
import { FashionShop } from './FashionShop';
import { GarmentThumbnail } from './GarmentThumbnail';
import { READY_OUTFIT_PRESETS } from './OutfitPresets';
import { useWardrobe } from './WardrobeContext';

interface WardrobeInterfaceProps {
  onClose: () => void;
}

const OCCASIONS: ('All' | WardrobeOccasion)[] = [
  'All',
  'Casual',
  'Outdoor',
  'Gym',
  'Nightwear',
  'Formal',
  'Party',
  'Traditional',
];

export const WardrobeInterface: React.FC<WardrobeInterfaceProps> = ({ onClose }) => {
  const { state, pushToast } = useApartment();
  const { appearance, applyAppearance } = useCharacterState();
  const {
    ownedItemIds,
    favoriteItemIds,
    savedCustomOutfits,
    favoritePresetIds,
    recentlyWorn,
    activeCategoryShortcut,
    setActiveCategoryShortcut,
    applyLayeredOutfitToSriya,
    toggleFavoriteItem,
    toggleFavoritePreset,
    saveCustomOutfitPreset,
    deleteCustomOutfitPreset,
  } = useWardrobe();

  const [mode, setMode] = useState<'closet' | 'presets' | 'shop'>('closet');
  const [search, setSearch] = useState('');
  const [occasionFilter, setOccasionFilter] = useState<'All' | WardrobeOccasion>('All');
  const [colorFilter, setColorFilter] = useState<string>('All');
  const [collectionTab, setCollectionTab] = useState<'owned' | 'favorites' | 'new'>('owned');

  // Local draft appearance so Sriya can mix, match & preview freely before hitting Apply!
  const [draftAppearance, setDraftAppearance] = useState<CharacterAppearance>(() => ({
    ...appearance,
    layered: { ...(appearance.layered ?? {}) },
  }));

  const ownedSet = useMemo(() => new Set(ownedItemIds), [ownedItemIds]);

  const setDraftSlot = (item: ClothingItem, color: string) => {
    setDraftAppearance((prev) => {
      const next: LayeredWardrobeOutfit = { ...(prev.layered ?? {}) };
      if (item.slot === 'dress') {
        next.dressId = item.id;
        next.dressColor = color;
        next.topId = null;
        next.bottomId = null;
      } else if (item.slot === 'top') {
        next.topId = item.id;
        next.topColor = color;
        next.dressId = null;
      } else if (item.slot === 'bottom') {
        next.bottomId = item.id;
        next.bottomColor = color;
        next.dressId = null;
      } else if (item.slot === 'outerwear') {
        next.outerwearId = item.id;
        next.outerwearColor = color;
      } else if (item.slot === 'shoe') {
        next.shoeId = item.id;
        next.shoeColor = color;
      } else if (item.slot === 'bag') {
        next.bagId = item.id;
        next.bagColor = color;
      } else if (item.slot === 'watch') {
        next.watchId = item.id;
        next.watchColor = color;
      } else if (item.slot === 'necklace') {
        next.necklaceId = item.id;
        next.necklaceColor = color;
      } else if (item.slot === 'earrings') {
        next.earringsId = item.id;
        next.earringsColor = color;
      } else if (item.slot === 'ring') {
        next.ringId = item.id;
        next.ringColor = color;
      } else if (item.slot === 'bracelet') {
        next.braceletId = item.id;
        next.braceletColor = color;
      } else if (item.slot === 'accessory') {
        next.accessoryId = item.id;
        next.accessoryColor = color;
      }
      return { ...prev, accessory: 'none', layered: next };
    });
  };

  const clearDraftSlot = (slot: WardrobeSlot) => {
    setDraftAppearance((prev) => {
      const next: LayeredWardrobeOutfit = { ...(prev.layered ?? {}) };
      if (slot === 'dress') { next.dressId = null; next.dressColor = undefined; }
      if (slot === 'top') { next.topId = null; next.topColor = undefined; }
      if (slot === 'bottom') { next.bottomId = null; next.bottomColor = undefined; }
      if (slot === 'outerwear') { next.outerwearId = null; next.outerwearColor = undefined; }
      if (slot === 'shoe') { next.shoeId = null; next.shoeColor = undefined; }
      if (slot === 'bag') { next.bagId = null; next.bagColor = undefined; }
      if (slot === 'watch') { next.watchId = null; next.watchColor = undefined; }
      if (slot === 'necklace') { next.necklaceId = null; next.necklaceColor = undefined; }
      if (slot === 'earrings') { next.earringsId = null; next.earringsColor = undefined; }
      if (slot === 'ring') { next.ringId = null; next.ringColor = undefined; }
      if (slot === 'bracelet') { next.braceletId = null; next.braceletColor = undefined; }
      if (slot === 'accessory') { next.accessoryId = null; next.accessoryColor = undefined; }
      return { ...prev, layered: next };
    });
  };

  const filteredClosetItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CLOTHING_CATALOG.filter((item) => {
      if (collectionTab === 'owned' && !ownedSet.has(item.id)) return false;
      if (collectionTab === 'favorites' && !favoriteItemIds.includes(item.id)) return false;
      if (collectionTab === 'new' && !item.isNewArrival) return false;
      if (item.category !== activeCategoryShortcut && !q && collectionTab === 'owned') return false;
      if (occasionFilter !== 'All' && !item.occasions.includes(occasionFilter)) return false;
      if (colorFilter !== 'All' && !item.availableColors.includes(colorFilter)) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [
    collectionTab,
    ownedSet,
    favoriteItemIds,
    activeCategoryShortcut,
    occasionFilter,
    colorFilter,
    search,
  ]);

  // Contextual optional outfit suggestion (never forced!)
  const suggestedPreset = useMemo(() => {
    if (state.currentRoom === 'gym') return READY_OUTFIT_PRESETS.find((p) => p.id === 'preset-gym-girl');
    if (state.currentRoom === 'bedroom') return READY_OUTFIT_PRESETS.find((p) => p.id === 'preset-cozy-pajamas');
    if (state.currentRoom === 'developer') return READY_OUTFIT_PRESETS.find((p) => p.id === 'preset-office-formal');
    if (state.currentRoom === 'city') return READY_OUTFIT_PRESETS.find((p) => p.id === 'preset-shopping-day');
    return READY_OUTFIT_PRESETS[0];
  }, [state.currentRoom]);

  const handleApplyToSriya = () => {
    applyAppearance(draftAppearance);
    if (draftAppearance.layered) {
      applyLayeredOutfitToSriya(draftAppearance.layered, 'Custom Styled Look');
    }
    pushToast('✨', "Updated Sriya's outfit across the entire world!");
  };

  return (
    <ModalShell
      title="Sriya's Luxury Walk-In Wardrobe & Boutique"
      subtitle="All Fashion Categories Free · Live Layered Character Styling · Unlimited Outfits & Accessories"
      icon={<Shirt className="w-5 h-5" />}
      theme={state.timeOfDay === 'night' ? 'night' : 'day'}
      onClose={onClose}
      maxWidthClass="max-w-7xl"
    >
      {/* Top Boutique Navigation + Optional Contextual Outfit Suggestion */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setMode('closet')}
            className={`px-3.5 py-2 rounded-xl font-pixel text-[9px] flex items-center gap-1.5 ${
              mode === 'closet'
                ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white shadow-sm'
                : 'bg-white text-[#303B60] border border-[#D9EEFF]'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" /> Dressing Room ({ownedItemIds.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('presets')}
            className={`px-3.5 py-2 rounded-xl font-pixel text-[9px] flex items-center gap-1.5 ${
              mode === 'presets'
                ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white shadow-sm'
                : 'bg-white text-[#303B60] border border-[#D9EEFF]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> 15 Presets &amp; Saved Looks
          </button>
          <button
            type="button"
            onClick={() => setMode('shop')}
            className={`px-3.5 py-2 rounded-xl font-pixel text-[9px] flex items-center gap-1.5 ${
              mode === 'shop'
                ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white shadow-sm'
                : 'bg-white text-[#303B60] border border-[#D9EEFF]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Fashion Shop
          </button>
        </div>

        {suggestedPreset && (
          <button
            type="button"
            onClick={() => {
              setDraftAppearance((prev) => ({
                ...prev,
                accessory: 'none',
                layered: { ...suggestedPreset.layered },
              }));
              pushToast(suggestedPreset.emoji, `Previewing "${suggestedPreset.name}" — click Apply Outfit to wear!`);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#FFF0F7] border border-[#FF9FCB] text-[#303B60] text-[11px] font-bold hover:bg-[#FFE4F0]"
          >
            💡 Optional Idea: Try {suggestedPreset.emoji} {suggestedPreset.name}
          </button>
        )}
      </div>

      {/* Main Split: Live Animated Preview Mirror + Active Boutique Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Live Center-Left Styling Mirror */}
        <div className="lg:col-span-4">
          <CharacterOutfitPreview
            previewAppearance={draftAppearance}
            onChangeHairstyle={(h: HairstyleId) =>
              setDraftAppearance((p) => ({ ...p, hairstyle: h }))
            }
            onChangeHairColor={(c: HairColorId) =>
              setDraftAppearance((p) => ({ ...p, hairColor: c }))
            }
            onChangeGlasses={(g: CharacterGlassesId) =>
              setDraftAppearance((p) => ({ ...p, glasses: g }))
            }
            onChangeApron={(a: CharacterApronId) =>
              setDraftAppearance((p) => ({ ...p, apron: a }))
            }
            onClearSlot={clearDraftSlot}
            onClearAllLayered={() =>
              setDraftAppearance((p) => ({ ...p, layered: {} }))
            }
            onApplyOutfit={handleApplyToSriya}
            onSavePreset={(name) => {
              saveCustomOutfitPreset(name, draftAppearance.layered ?? {});
              pushToast('💖', `Saved custom outfit "${name}"!`);
            }}
          />
        </div>

        {/* Right 8-Column Interactive Wardrobe Content */}
        <div className="lg:col-span-8 text-[#303B60]">
          {mode === 'closet' && (
            <div className="space-y-3">
              {/* 16 Fashion Categories (horizontally scrollable on mobile, wrapping on desktop) */}
              <div className="flex flex-nowrap sm:flex-wrap gap-1 overflow-x-auto pb-1">
                {WARDROBE_CATEGORIES.map((c: WardrobeCategory) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setActiveCategoryShortcut(c);
                      setCollectionTab('owned');
                    }}
                    className={`px-2.5 py-1.5 sm:px-2 sm:py-1 rounded-lg text-[10px] font-bold shrink-0 transition ${
                      activeCategoryShortcut === c && collectionTab === 'owned'
                        ? 'bg-[#FF6FAD] text-white shadow-sm'
                        : 'bg-white border border-[#D9EEFF] hover:bg-[#FFEBF4]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              {/* Search, Occasion, Color & Owned/Favorites/New Filters */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[150px]">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search tops, sarees, heels, watches..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white border border-[#D9EEFF] text-xs focus:outline-none focus:border-[#FF6FAD]"
                  />
                </div>
                <select
                  value={occasionFilter}
                  onChange={(e) => setOccasionFilter(e.target.value as 'All' | WardrobeOccasion)}
                  className="px-2 py-1.5 rounded-xl bg-white border border-[#D9EEFF] text-[11px] font-semibold"
                >
                  {OCCASIONS.map((o) => (
                    <option key={o} value={o}>
                      {o === 'All' ? 'All Occasions' : o}
                    </option>
                  ))}
                </select>
                <select
                  value={colorFilter}
                  onChange={(e) => setColorFilter(e.target.value)}
                  className="px-2 py-1.5 rounded-xl bg-white border border-[#D9EEFF] text-[11px] font-semibold"
                >
                  <option value="All">All Colors</option>
                  {FASHION_COLORS.map((fc) => (
                    <option key={fc.hex} value={fc.hex}>
                      {fc.name}
                    </option>
                  ))}
                </select>
                <div className="flex gap-1">
                  {(
                    [
                      ['owned', 'Owned'],
                      ['favorites', '♥ Favs'],
                      ['new', 'New'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCollectionTab(id)}
                      className={`px-2 py-1 rounded-xl text-[10px] font-bold ${
                        collectionTab === id ? 'bg-[#303B60] text-white' : 'bg-white border border-[#D9EEFF]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dedicated Spectacles & Eyewear Selector inside Accessories */}
              {(activeCategoryShortcut === 'Accessories' ||
                search.toLowerCase().includes('glass') ||
                search.toLowerCase().includes('spectacle')) && (
                <div className="p-3 rounded-2xl bg-gradient-to-r from-[#FFF0F7] via-[#F7EFFF] to-[#E8F5FF] border-2 border-[#FF9FCB]/60 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[9px] text-[#303B60]">
                      👓 SRIYA&apos;S SPECTACLES (ACCESSORIES)
                    </span>
                    <span className="text-[10px] font-semibold opacity-70">
                      Change frame or remove anytime
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {GLASSES_OPTIONS.map((g) => {
                      const active = (draftAppearance.glasses ?? 'dark-brown-rect') === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => {
                            setDraftAppearance((p) => ({ ...p, glasses: g.id }));
                          }}
                          className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition ${
                            active
                              ? 'bg-[#303B60] text-white shadow-sm'
                              : 'bg-white border border-[#D9EEFF] text-[#303B60] hover:border-[#FF9FCB]'
                          }`}
                        >
                          {g.id !== 'none' ? (
                            <span
                              className="w-3 h-2 rounded-[2px] border-2 inline-block"
                              style={{ borderColor: g.frameColor, backgroundColor: '#DFF4FF' }}
                            />
                          ) : (
                            <span>✕</span>
                          )}
                          <span>{g.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Dedicated Cooking Outfits & Layered Aprons Section */}
              {(activeCategoryShortcut === 'Cooking Outfits' ||
                search.toLowerCase().includes('apron') ||
                search.toLowerCase().includes('cook')) && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF0F7] via-[#FFEBF4] to-[#E8F5FF] border-2 border-[#FF9FCB]/70 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[9px] text-[#303B60]">
                      👩‍🍳 COOKING OUTFITS · LAYERED PASTEL APRONS
                    </span>
                    <span className="text-[10px] font-semibold opacity-75">
                      Worn OVER your current clothes!
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {APRON_OPTIONS.map((a) => {
                      const active = (draftAppearance.apron ?? 'none') === a.id;
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setDraftAppearance((p) => ({ ...p, apron: a.id }))}
                          className={`p-2 rounded-xl text-left flex items-center gap-2 border-2 transition ${
                            active
                              ? 'bg-[#303B60] text-white border-[#FF6FAD] shadow-sm'
                              : 'bg-white border-[#D9EEFF] text-[#303B60] hover:border-[#FF9FCB]'
                          }`}
                        >
                          {a.id !== 'none' ? (
                            <span
                              className="w-7 h-7 rounded-lg border-2 border-white shadow-sm flex items-center justify-center shrink-0"
                              style={{ backgroundColor: a.baseColor, color: a.trimColor }}
                            >
                              {a.pattern === 'floral' ? '✿' : '♡'}
                            </span>
                          ) : (
                            <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center font-bold shrink-0">
                              ✕
                            </span>
                          )}
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold truncate">{a.label}</div>
                            <div className="text-[9px] opacity-75 truncate">{a.description}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Wardrobe Item Grid */}
              {activeCategoryShortcut === 'Cooking Outfits' ? null : filteredClosetItems.length === 0 ? (
                <div className="p-8 rounded-3xl bg-white/85 border-2 border-dashed border-[#CDBBFF] text-center space-y-2">
                  <div className="font-pixel text-xs">No matching items in this filter</div>
                  <p className="text-xs opacity-65">
                    Try clearing filters or visit the Fashion Shop to add new pieces!
                  </p>
                  <button
                    type="button"
                    onClick={() => setMode('shop')}
                    className="px-4 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
                  >
                    Open Fashion Shop
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[50vh] overflow-y-auto pr-1">
                  {filteredClosetItems.map((item) => {
                    const isOwned = ownedSet.has(item.id);
                    const isFav = favoriteItemIds.includes(item.id);
                    const l = draftAppearance.layered ?? {};
                    const isSelected =
                      l.topId === item.id ||
                      l.bottomId === item.id ||
                      l.dressId === item.id ||
                      l.outerwearId === item.id ||
                      l.shoeId === item.id ||
                      l.bagId === item.id ||
                      l.watchId === item.id ||
                      l.necklaceId === item.id ||
                      l.earringsId === item.id ||
                      l.ringId === item.id ||
                      l.braceletId === item.id ||
                      l.accessoryId === item.id;

                    return (
                      <div
                        key={item.id}
                        onClick={() => setDraftSlot(item, item.defaultColor)}
                        className={`p-2.5 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between gap-2 ${
                          isSelected
                            ? 'border-[#FF6FAD] bg-[#FFF0F7] shadow-sm'
                            : 'border-[#D9EEFF] bg-white hover:border-[#FF9FCB]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <div className="w-12 h-12 rounded-xl bg-[#F7EFFF] flex items-center justify-center">
                            <GarmentThumbnail item={item} />
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavoriteItem(item.id);
                            }}
                            className={`p-1 rounded-lg ${
                              isFav ? 'text-[#FF6FAD]' : 'text-[#303B60]/30 hover:text-[#FF6FAD]'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                          </button>
                        </div>

                        <div>
                          <div className="font-bold text-[11px] leading-tight truncate">{item.name}</div>
                          <div className="text-[9px] opacity-60 truncate">
                            {item.occasions.join(' · ')}
                          </div>
                        </div>

                        {/* Interactive Color Swatches */}
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1 flex-wrap">
                            {item.availableColors.slice(0, 5).map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDraftSlot(item, hex);
                                }}
                                className="w-3.5 h-3.5 rounded-full border border-[#303B60]/30 hover:scale-125 transition"
                                style={{ backgroundColor: hex }}
                                title="Wear in this color"
                              />
                            ))}
                          </div>
                          {!isOwned && (
                            <span className="text-[9px] font-pixel text-[#FF6FAD]">FREE ♡</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {mode === 'presets' && (
            <div className="space-y-4 max-h-[58vh] overflow-y-auto pr-1">
              {/* Custom Saved Outfits */}
              {savedCustomOutfits.length > 0 && (
                <div>
                  <div className="font-pixel text-[10px] text-[#FF6FAD] mb-2">
                    MY SAVED CUSTOM OUTFITS ({savedCustomOutfits.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {savedCustomOutfits.map((look) => (
                      <div
                        key={look.id}
                        className="p-3 rounded-2xl bg-[#FFF0F7] border border-[#FF9FCB] flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-xs truncate">💖 {look.name}</div>
                          <div className="text-[10px] opacity-65">Saved {look.createdAt}</div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setDraftAppearance((prev) => ({
                                ...prev,
                                accessory: 'none',
                                layered: { ...look.layered },
                              }));
                              applyLayeredOutfitToSriya(look.layered, look.name);
                              pushToast('👗', `Wearing "${look.name}"!`);
                            }}
                            className="px-2.5 py-1 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
                          >
                            Wear
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCustomOutfitPreset(look.id)}
                            className="p-1 text-[#FF6FAD]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 15 Ready-Made Outfit Presets */}
              <div>
                <div className="font-pixel text-[10px] text-[#75BDF5] mb-2">
                  15 READY-MADE OUTFIT COLLECTIONS
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {READY_OUTFIT_PRESETS.map((preset) => {
                    const isFav = favoritePresetIds.includes(preset.id);
                    return (
                      <div
                        key={preset.id}
                        className="p-3 rounded-2xl bg-white border border-[#D9EEFF] hover:border-[#FF9FCB] flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-xs">
                              {preset.emoji} {preset.name}
                            </div>
                            <div className="text-[10px] text-[#75BDF5] font-semibold">
                              {preset.occasion}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleFavoritePreset(preset.id)}
                            className={isFav ? 'text-[#FF6FAD]' : 'text-[#303B60]/30'}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                        <p className="text-[10px] opacity-75">{preset.description}</p>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setDraftAppearance((prev) => ({
                                ...prev,
                                accessory: 'none',
                                layered: { ...preset.layered },
                              }))
                            }
                            className="flex-1 py-1 rounded-xl bg-[#F7EFFF] font-bold text-[10px]"
                          >
                            Try On
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDraftAppearance((prev) => ({
                                ...prev,
                                accessory: 'none',
                                layered: { ...preset.layered },
                              }));
                              applyLayeredOutfitToSriya(preset.layered, preset.name);
                              pushToast(preset.emoji, `Sriya is now wearing ${preset.name}!`);
                            }}
                            className="flex-1 py-1 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[9px]"
                          >
                            Wear Now
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recently Worn */}
              {recentlyWorn.length > 0 && (
                <div>
                  <div className="font-pixel text-[10px] text-[#303B60] mb-1.5">RECENTLY WORN</div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentlyWorn.map((rw) => (
                      <button
                        key={rw.id}
                        type="button"
                        onClick={() => {
                          setDraftAppearance((p) => ({ ...p, layered: { ...rw.layered } }));
                          applyLayeredOutfitToSriya(rw.layered, rw.label);
                        }}
                        className="px-2.5 py-1 rounded-xl bg-white border border-[#CDBBFF] text-[10px] font-bold hover:bg-[#FFEBF4]"
                      >
                        {rw.label} ({rw.wornAt})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {mode === 'shop' && <FashionShop onTryOnItem={(item, col) => setDraftSlot(item, col)} />}
        </div>
      </div>
    </ModalShell>
  );
};
