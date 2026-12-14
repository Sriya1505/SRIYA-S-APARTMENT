import React, { useEffect, useState } from 'react';
import { Check, RotateCw, Save, Sparkles, X } from 'lucide-react';
import { CharacterSpriteHtml } from '../character/CharacterSprite';
import {
  APRON_OPTIONS,
  CharacterAnimState,
  CharacterAppearance,
  CharacterApronId,
  CharacterDirection,
  CharacterGlassesId,
  GLASSES_OPTIONS,
  HAIR_COLOR_PALETTES,
  HAIRSTYLE_OPTIONS,
  HairColorId,
  HairstyleId,
  LayeredWardrobeOutfit,
} from '../character/characterTypes';
import { WardrobeSlot, getClothingItem } from './ClothingCatalog';

interface CharacterOutfitPreviewProps {
  previewAppearance: CharacterAppearance;
  onChangeHairstyle: (h: HairstyleId) => void;
  onChangeHairColor: (c: HairColorId) => void;
  onChangeGlasses: (g: CharacterGlassesId) => void;
  onChangeApron: (a: CharacterApronId) => void;
  onClearSlot: (slot: WardrobeSlot) => void;
  onClearAllLayered: () => void;
  onApplyOutfit: () => void;
  onSavePreset: (name: string) => void;
}

const PREVIEW_DIRS: CharacterDirection[] = ['front', 'right', 'back', 'left'];
const PREVIEW_ANIMS: { id: CharacterAnimState; label: string }[] = [
  { id: 'IDLE', label: 'Idle' },
  { id: 'WALKING', label: 'Walk' },
  { id: 'RUNNING', label: 'Run' },
  { id: 'SITTING', label: 'Sit' },
  { id: 'YOGA', label: 'Gym' },
  { id: 'READING', label: 'Read' },
];

export const CharacterOutfitPreview: React.FC<CharacterOutfitPreviewProps> = ({
  previewAppearance,
  onChangeHairstyle,
  onChangeHairColor,
  onChangeGlasses,
  onChangeApron,
  onClearSlot,
  onClearAllLayered,
  onApplyOutfit,
  onSavePreset,
}) => {
  const [dirIdx, setDirIdx] = useState(0);
  const [anim, setAnim] = useState<CharacterAnimState>('IDLE');
  const [frame, setFrame] = useState(0);
  const [saveName, setSaveName] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => setFrame((f) => (f + 1) % 6), 190);
    return () => window.clearInterval(id);
  }, []);

  const layered: LayeredWardrobeOutfit = previewAppearance.layered ?? {};
  const activeChips: { slot: WardrobeSlot; label: string }[] = [
    layered.dressId ? { slot: 'dress', label: getClothingItem(layered.dressId)?.name ?? 'Dress' } : null,
    layered.topId ? { slot: 'top', label: getClothingItem(layered.topId)?.name ?? 'Top' } : null,
    layered.bottomId ? { slot: 'bottom', label: getClothingItem(layered.bottomId)?.name ?? 'Bottom' } : null,
    layered.outerwearId ? { slot: 'outerwear', label: getClothingItem(layered.outerwearId)?.name ?? 'Outerwear' } : null,
    layered.shoeId ? { slot: 'shoe', label: getClothingItem(layered.shoeId)?.name ?? 'Shoes' } : null,
    layered.bagId ? { slot: 'bag', label: getClothingItem(layered.bagId)?.name ?? 'Bag' } : null,
    layered.watchId ? { slot: 'watch', label: getClothingItem(layered.watchId)?.name ?? 'Watch' } : null,
    layered.necklaceId ? { slot: 'necklace', label: getClothingItem(layered.necklaceId)?.name ?? 'Necklace' } : null,
    layered.earringsId ? { slot: 'earrings', label: getClothingItem(layered.earringsId)?.name ?? 'Earrings' } : null,
    layered.ringId ? { slot: 'ring', label: getClothingItem(layered.ringId)?.name ?? 'Ring' } : null,
    layered.braceletId ? { slot: 'bracelet', label: getClothingItem(layered.braceletId)?.name ?? 'Bracelet' } : null,
    layered.accessoryId ? { slot: 'accessory', label: getClothingItem(layered.accessoryId)?.name ?? 'Accessory' } : null,
  ].filter((x): x is { slot: WardrobeSlot; label: string } => Boolean(x));

  return (
    <div className="rounded-3xl p-4 bg-gradient-to-b from-[#FFF0F7] via-[#F7EFFF] to-[#E6F4FF] border-2 border-[#FF9FCB]/70 text-[#303B60] flex flex-col gap-3 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="font-pixel text-[10px] text-[#FF6FAD] flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" /> LIVE STYLING MIRROR
        </span>
        <button
          type="button"
          onClick={() => setDirIdx((i) => (i + 1) % PREVIEW_DIRS.length)}
          className="px-2 py-1 rounded-xl bg-white border border-[#D9EEFF] text-[10px] font-bold flex items-center gap-1 hover:bg-[#FFEBF4]"
        >
          <RotateCw className="w-3 h-3 text-[#75BDF5]" /> {PREVIEW_DIRS[dirIdx]}
        </button>
      </div>

      {/* Illuminated Vanity Mirror Character Pedestal */}
      <div className="relative h-64 rounded-3xl bg-gradient-to-b from-[#FFFFFF] via-[#FFF6FA] to-[#E6F4FF] border-2 border-white shadow-inner flex flex-col items-center justify-center overflow-hidden">
        <div className="absolute bottom-5 w-36 h-7 rounded-full bg-[#FF9FCB]/35 blur-sm" />
        <CharacterSpriteHtml
          appearance={previewAppearance}
          animState={anim}
          direction={PREVIEW_DIRS[dirIdx]}
          frame={frame}
          scale={3.6}
        />
        <div className="absolute bottom-2 inset-x-2 flex justify-center gap-1 flex-wrap">
          {PREVIEW_ANIMS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAnim(a.id)}
              className={`px-2 py-0.5 rounded-lg text-[9px] font-bold transition ${
                anim === a.id
                  ? 'bg-[#303B60] text-white'
                  : 'bg-white/85 text-[#303B60] border border-[#D9EEFF]'
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Hairstyle & Hair Color Controls */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-1">
          <select
            value={previewAppearance.hairstyle}
            onChange={(e) => onChangeHairstyle(e.target.value as HairstyleId)}
            className="flex-1 px-2 py-1 rounded-xl bg-white border border-[#D9EEFF] text-[11px] font-bold"
          >
            {HAIRSTYLE_OPTIONS.map((h) => (
              <option key={h.id} value={h.id}>
                Hair: {h.label}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-1">
            {(Object.keys(HAIR_COLOR_PALETTES) as HairColorId[]).map((cid) => (
              <button
                key={cid}
                type="button"
                onClick={() => onChangeHairColor(cid)}
                title={cid}
                className={`w-5 h-5 rounded-full border-2 ${
                  previewAppearance.hairColor === cid ? 'border-[#FF6FAD] scale-110' : 'border-white'
                }`}
                style={{ backgroundColor: HAIR_COLOR_PALETTES[cid].main }}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-1">
          <select
            value={previewAppearance.glasses ?? 'dark-brown-rect'}
            onChange={(e) => onChangeGlasses(e.target.value as CharacterGlassesId)}
            className="flex-1 px-2 py-1 rounded-xl bg-white border border-[#D9EEFF] text-[11px] font-bold"
            aria-label="Select Sriya's spectacles"
          >
            {GLASSES_OPTIONS.map((g) => (
              <option key={g.id} value={g.id}>
                👓 {g.label}
              </option>
            ))}
          </select>
          {(previewAppearance.glasses ?? 'dark-brown-rect') !== 'none' && (
            <button
              type="button"
              onClick={() => onChangeGlasses('none')}
              className="px-2 py-1 rounded-xl bg-white border border-[#FF9FCB] text-[10px] font-bold text-[#FF6FAD] hover:bg-[#FFF0F7]"
              title="Remove glasses"
            >
              Remove
            </button>
          )}
        </div>
        <div className="flex items-center justify-between gap-1">
          <select
            value={previewAppearance.apron ?? 'none'}
            onChange={(e) => onChangeApron(e.target.value as CharacterApronId)}
            className="flex-1 px-2 py-1 rounded-xl bg-white border border-[#D9EEFF] text-[11px] font-bold"
            aria-label="Select Sriya's cooking apron"
          >
            {APRON_OPTIONS.map((a) => (
              <option key={a.id} value={a.id}>
                👩‍🍳 {a.label}
              </option>
            ))}
          </select>
          {(previewAppearance.apron ?? 'none') !== 'none' && (
            <button
              type="button"
              onClick={() => onChangeApron('none')}
              className="px-2 py-1 rounded-xl bg-white border border-[#FF9FCB] text-[10px] font-bold text-[#FF6FAD] hover:bg-[#FFF0F7]"
              title="Remove cooking apron"
            >
              Remove
            </button>
          )}
        </div>
      </div>

      {/* Currently Equipped Layer Pills */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-bold opacity-75">
          <span>WORN LAYERS ({activeChips.length})</span>
          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={onClearAllLayered}
              className="text-[#FF6FAD] hover:underline"
            >
              Reset Base
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
          {activeChips.length === 0 ? (
            <span className="text-[10px] opacity-55">
              Select any garment, shoe, bag, watch, or jewelry to style Sriya!
            </span>
          ) : (
            activeChips.map((ch) => (
              <span
                key={ch.slot}
                className="px-2 py-0.5 rounded-lg bg-white border border-[#FF9FCB]/50 text-[10px] font-semibold inline-flex items-center gap-1"
              >
                <span className="truncate max-w-[100px]">{ch.label}</span>
                <button
                  type="button"
                  onClick={() => onClearSlot(ch.slot)}
                  className="text-[#FF6FAD] hover:text-[#303B60]"
                  title={`Remove ${ch.slot}`}
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </span>
            ))
          )}
        </div>
      </div>

      {/* Save Custom Outfit + Apply Outfit */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!saveName.trim()) return;
          onSavePreset(saveName.trim());
          setSaveName('');
        }}
        className="flex gap-1.5"
      >
        <input
          type="text"
          value={saveName}
          onChange={(e) => setSaveName(e.target.value)}
          placeholder="Name & save outfit..."
          className="flex-1 px-2.5 py-1.5 rounded-xl bg-white border border-[#D9EEFF] text-xs focus:outline-none focus:border-[#FF6FAD]"
        />
        <button
          type="submit"
          className="px-2.5 py-1.5 rounded-xl bg-white border border-[#CDBBFF] font-bold text-[11px] flex items-center gap-1 hover:bg-[#F7EFFF]"
        >
          <Save className="w-3.5 h-3.5 text-[#75BDF5]" /> Save
        </button>
      </form>

      <button
        type="button"
        onClick={onApplyOutfit}
        className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] flex items-center justify-center gap-1.5 shadow-md hover:brightness-105 transition"
      >
        <Check className="w-4 h-4" />
        Apply Outfit to Sriya ♡
      </button>
    </div>
  );
};
