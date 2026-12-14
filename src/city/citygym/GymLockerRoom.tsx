import React, { useState } from 'react';
import { Check, Droplets, Lock, Shirt, Sparkles, X } from 'lucide-react';
import { CharacterSpriteHtml } from '../../character/CharacterSprite';
import { useCharacterState } from '../../character/CharacterStateManager';
import {
  CharacterAccessoryId,
  CharacterAppearance,
  CharacterOutfitId,
  CharacterShoeId,
  HairstyleId,
} from '../../character/characterTypes';
import { GymLockerGear } from './WorkoutController';

interface GymLockerRoomProps {
  lockerGear: GymLockerGear;
  onUpdateGear: (gear: GymLockerGear) => void;
  onOpenHydration: () => void;
  onGrabTowel: (towelColor: string) => void;
  onSaved: (label: string) => void;
  onClose: () => void;
}

const GYM_TOP_OPTIONS: {
  id: string;
  label: string;
  category: 'Sports Bra' | 'Gym Tee' | 'Active Top';
  outfitId: CharacterOutfitId;
  color: string;
}[] = [
  { id: 'bra-pink', label: 'Blush Sports Bra', category: 'Sports Bra', outfitId: 'gym-pink-set', color: '#FF9FCB' },
  { id: 'bra-blue', label: 'Baby Blue Sports Bra', category: 'Sports Bra', outfitId: 'gym-blue-set', color: '#A8D8FF' },
  { id: 'bra-lav', label: 'Lavender Pilates Bra', category: 'Sports Bra', outfitId: 'gym-lavender-set', color: '#CDBBFF' },
  { id: 'tee-oversized', label: 'Oversized Studio Tee', category: 'Gym Tee', outfitId: 'gym-oversized-tee', color: '#FFE6F2' },
  { id: 'tee-crop-mint', label: 'Mint Yoga Flow Top', category: 'Gym Tee', outfitId: 'gym-yoga', color: '#B8F0D2' },
  { id: 'top-spin', label: 'Aero Spin Jersey', category: 'Active Top', outfitId: 'gym-cycling', color: '#75BDF5' },
];

const GYM_BOTTOM_OPTIONS: {
  id: string;
  label: string;
  kind: 'Leggings' | 'Shorts';
  color: string;
}[] = [
  { id: 'leg-navy', label: 'Midnight Navy Leggings', kind: 'Leggings', color: '#303B60' },
  { id: 'leg-pink', label: 'Blush Sculpt Leggings', kind: 'Leggings', color: '#F48FB1' },
  { id: 'leg-lav', label: 'Soft Lavender Leggings', kind: 'Leggings', color: '#9E86E8' },
  { id: 'short-biker', label: 'Sky Blue Biker Shorts', kind: 'Shorts', color: '#5BA4E6' },
  { id: 'short-run', label: 'Cream Running Shorts', kind: 'Shorts', color: '#F6E6E0' },
];

const GYM_SHOES: { id: CharacterShoeId; label: string }[] = [
  { id: 'nike-pink', label: 'Blush Pink Runners' },
  { id: 'nike-white', label: 'Crisp White Trainers' },
  { id: 'nike-sneakers', label: 'Classic Sport Sneakers' },
  { id: 'pink-sneakers', label: 'Cloud Cushion Trainers' },
  { id: 'barefoot', label: 'Barefoot (Yoga/Pilates)' },
];

const GYM_SOCKS: { id: GymLockerGear['socksStyle']; label: string }[] = [
  { id: 'white-crew', label: 'White Crew Socks' },
  { id: 'pink-ankle', label: 'Pastel Pink Ankle Socks' },
  { id: 'lavender-grip', label: 'Lavender Pilates Grip Socks' },
  { id: 'none', label: 'No Socks' },
];

const GYM_HAIR_STYLES: { id: HairstyleId; label: string }[] = [
  { id: 'high-ponytail', label: 'High Ponytail' },
  { id: 'messy-bun', label: 'Sporty Bun' },
  { id: 'long-straight', label: 'Long Straight' },
  { id: 'twin-tails', label: 'Twin Braids/Tails' },
];

const GYM_ACCESSORIES: { id: CharacterAccessoryId; label: string }[] = [
  { id: 'gym-headband', label: 'Pastel Gym Headband' },
  { id: 'headphones', label: 'Workout Headphones' },
  { id: 'hairband', label: 'Soft Ribbon Band' },
  { id: 'pink-bow', label: 'Pastel Bow Clip' },
  { id: 'none', label: 'None' },
];

const WATER_BOTTLES: {
  id: GymLockerGear['bottleId'];
  label: string;
  color: string;
}[] = [
  { id: 'pink-hydro', label: 'Blush Pink Hydro Bottle', color: '#FF9FCB' },
  { id: 'blue-insulated', label: 'Baby Blue Insulated Flask', color: '#75BDF5' },
  { id: 'lavender-glass', label: 'Lavender Glass Bottle', color: '#CDBBFF' },
  { id: 'mint-shaker', label: 'Mint Protein Shaker', color: '#7CE0B8' },
];

const GYM_BAGS: {
  id: GymLockerGear['bagId'];
  label: string;
  color: string;
}[] = [
  { id: 'pink-duffel', label: 'Pastel Pink Gym Duffel', color: '#FF9FCB' },
  { id: 'quilted-tote', label: 'Cream Quilted Gym Tote', color: '#FFF0E6' },
  { id: 'mini-backpack', label: 'Baby Blue Sport Backpack', color: '#A8D8FF' },
  { id: 'lavender-gym-bag', label: 'Lavender Studio Bag', color: '#CDBBFF' },
];

const TOWEL_COLORS = [
  { label: 'Blush Pink', hex: '#FFE6F2' },
  { label: 'Baby Blue', hex: '#D9EEFF' },
  { label: 'Lavender', hex: '#EFE6FF' },
  { label: 'Cream', hex: '#FFF8F0' },
];

export const GymLockerRoom: React.FC<GymLockerRoomProps> = ({
  lockerGear,
  onUpdateGear,
  onOpenHydration,
  onGrabTowel,
  onSaved,
  onClose,
}) => {
  const { appearance, applyAppearance } = useCharacterState();
  const [tab, setTab] = useState<'outfit' | 'gear' | 'locker'>('outfit');
  const [selectedTop, setSelectedTop] = useState(() => {
    return GYM_TOP_OPTIONS.find((t) => t.outfitId === appearance.outfit) ?? GYM_TOP_OPTIONS[0];
  });
  const [selectedBottom, setSelectedBottom] = useState(GYM_BOTTOM_OPTIONS[0]);
  const [draft, setDraft] = useState<CharacterAppearance>({
    ...appearance,
    outfit: selectedTop.outfitId,
    layered: {
      topId: selectedTop.id,
      topColor: selectedTop.color,
      bottomId: selectedBottom.id,
      bottomColor: selectedBottom.color,
      bagId: lockerGear.bagId,
      bagColor: GYM_BAGS.find((b) => b.id === lockerGear.bagId)?.color ?? '#FF9FCB',
    },
  });
  const [gearDraft, setGearDraft] = useState<GymLockerGear>(lockerGear);

  const selectTop = (top: (typeof GYM_TOP_OPTIONS)[number]) => {
    setSelectedTop(top);
    setDraft((prev) => ({
      ...prev,
      outfit: top.outfitId,
      layered: {
        ...prev.layered,
        topId: top.id,
        topColor: top.color,
      },
    }));
  };

  const selectBottom = (bot: (typeof GYM_BOTTOM_OPTIONS)[number]) => {
    setSelectedBottom(bot);
    setDraft((prev) => ({
      ...prev,
      layered: {
        ...prev.layered,
        bottomId: bot.id,
        bottomColor: bot.color,
      },
    }));
  };

  const handleApply = () => {
    applyAppearance(draft);
    onUpdateGear(gearDraft);
    onSaved(`${selectedTop.label} + ${selectedBottom.label}`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E254D]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-[#303B60]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/80 via-[#CDBBFF]/70 to-[#A8D8FF]/80 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Shirt className="w-5 h-5 text-[#1E254D]" />
            <div>
              <h2 className="font-pixel text-xs sm:text-sm">
                🔐 CAMEL CREW GYM · LOCKER ROOM &amp; CHANGING SUITE
              </h2>
              <p className="text-[11px] text-[#1E254D]/80">
                Locker #{gearDraft.lockerNumber} · Changing benches, vanity mirrors, towel bar &amp; live sprite styling
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close locker room"
            className="p-2 rounded-xl bg-white/90 hover:bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="px-5 py-2.5 bg-white/70 border-b border-white flex flex-wrap items-center gap-2">
          {[
            { id: 'outfit' as const, label: 'Sports Bras, Tees & Leggings' },
            { id: 'gear' as const, label: 'Shoes, Socks, Bottles & Bags' },
            { id: 'locker' as const, label: 'Locker Room & Towels' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl font-pixel text-[8.5px] transition ${
                tab === t.id
                  ? 'bg-[#8E6DE0] text-white shadow-sm'
                  : 'bg-white border border-[#E8E0FF] text-[#303B60]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Live Illuminated Vanity Mirror */}
          <div className="md:col-span-4 rounded-3xl bg-white border-2 border-[#FF9FCB]/60 p-4 flex flex-col items-center gap-3 shadow-sm">
            <div className="w-full flex items-center justify-between text-[9px] font-pixel text-[#FF6FAD]">
              <span>VANITY MIRROR ✨</span>
              <span className="text-[#5BA4E6]">LOCKER #{gearDraft.lockerNumber}</span>
            </div>

            <div className="w-full py-3 rounded-2xl bg-gradient-to-b from-[#EBF6FF] via-[#FFF8F5] to-[#FFE6F2] border border-[#D9EEFF] flex flex-col items-center justify-center relative">
              <CharacterSpriteHtml
                appearance={draft}
                animState="STRETCHING"
                direction="front"
                frame={0}
                scale={3.1}
              />
              {/* Bottle & Bag badges */}
              <div className="mt-2 flex flex-wrap justify-center gap-1.5 px-2">
                <span className="px-2 py-0.5 rounded-full bg-white/90 border border-[#D9EEFF] text-[9px] font-bold flex items-center gap-1">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: gearDraft.bottleColor }}
                  />
                  {gearDraft.bottleLabel.split(' ')[0]} Bottle
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/90 border border-[#FFE0EE] text-[9px] font-bold">
                  👜 {gearDraft.bagLabel.split(' ').slice(-2).join(' ')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleApply}
              className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#5BA4E6] text-white font-pixel text-[9.5px] flex items-center justify-center gap-1.5 shadow-md hover:opacity-95 transition"
            >
              <Check className="w-4 h-4" /> WEAR GYM OUTFIT NOW ♡
            </button>
          </div>

          {/* Right Panel Tabs */}
          <div className="md:col-span-8 space-y-4">
            {tab === 'outfit' && (
              <>
                <div>
                  <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                    1. Sports Bras &amp; Gym T-Shirts
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {GYM_TOP_OPTIONS.map((top) => (
                      <button
                        key={top.id}
                        type="button"
                        onClick={() => selectTop(top)}
                        className={`p-2.5 rounded-2xl border-2 text-left transition ${
                          selectedTop.id === top.id
                            ? 'bg-[#FFF0F7] border-[#FF6FAD]'
                            : 'bg-white border-white hover:border-[#FF9FCB]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-[#303B60]/20 shrink-0"
                            style={{ backgroundColor: top.color }}
                          />
                          <span className="text-[11px] font-bold leading-tight">{top.label}</span>
                        </div>
                        <p className="text-[9px] text-[#6A739C] mt-0.5">{top.category}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                    2. Leggings &amp; Athletic Shorts
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {GYM_BOTTOM_OPTIONS.map((bot) => (
                      <button
                        key={bot.id}
                        type="button"
                        onClick={() => selectBottom(bot)}
                        className={`p-2.5 rounded-2xl border-2 text-left transition ${
                          selectedBottom.id === bot.id
                            ? 'bg-[#EBF6FF] border-[#5BA4E6]'
                            : 'bg-white border-white hover:border-[#A8D8FF]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-[#303B60]/20 shrink-0"
                            style={{ backgroundColor: bot.color }}
                          />
                          <span className="text-[11px] font-bold leading-tight">{bot.label}</span>
                        </div>
                        <p className="text-[9px] text-[#6A739C] mt-0.5">{bot.kind}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                      3. Hair Style for Training
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {GYM_HAIR_STYLES.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => setDraft((p) => ({ ...p, hairstyle: hs.id }))}
                          className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${
                            draft.hairstyle === hs.id
                              ? 'bg-[#F3EBFF] border-[#8E6DE0] text-[#303B60]'
                              : 'bg-white border-gray-200 text-[#6A739C]'
                          }`}
                        >
                          {hs.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                      4. Hair Accessories &amp; Headphones
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {GYM_ACCESSORIES.map((acc) => (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => setDraft((p) => ({ ...p, accessory: acc.id }))}
                          className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${
                            draft.accessory === acc.id
                              ? 'bg-[#FFF0F7] border-[#FF6FAD] text-[#303B60]'
                              : 'bg-white border-gray-200 text-[#6A739C]'
                          }`}
                        >
                          {acc.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {tab === 'gear' && (
              <>
                <div>
                  <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                    Sports Shoes
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {GYM_SHOES.map((sh) => (
                      <button
                        key={sh.id}
                        type="button"
                        onClick={() => setDraft((p) => ({ ...p, shoes: sh.id }))}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border ${
                          draft.shoes === sh.id
                            ? 'bg-[#EBF6FF] border-[#5BA4E6] text-[#303B60]'
                            : 'bg-white border-gray-200 text-[#6A739C]'
                        }`}
                      >
                        {sh.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                    Workout Socks
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {GYM_SOCKS.map((sk) => (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => setGearDraft((g) => ({ ...g, socksStyle: sk.id }))}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border ${
                          gearDraft.socksStyle === sk.id
                            ? 'bg-[#FFF0F7] border-[#FF6FAD] text-[#303B60]'
                            : 'bg-white border-gray-200 text-[#6A739C]'
                        }`}
                      >
                        {sk.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                    Water Bottle
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {WATER_BOTTLES.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() =>
                          setGearDraft((g) => ({
                            ...g,
                            bottleId: b.id,
                            bottleColor: b.color,
                            bottleLabel: b.label,
                          }))
                        }
                        className={`p-2.5 rounded-2xl border-2 text-left flex items-center gap-2 ${
                          gearDraft.bottleId === b.id
                            ? 'bg-[#EBF6FF] border-[#5BA4E6]'
                            : 'bg-white border-white hover:border-[#A8D8FF]'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-[#303B60]/20 shrink-0"
                          style={{ backgroundColor: b.color }}
                        />
                        <span className="text-[11px] font-bold">{b.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                    Gym Bag
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {GYM_BAGS.map((bag) => (
                      <button
                        key={bag.id}
                        type="button"
                        onClick={() => {
                          setGearDraft((g) => ({
                            ...g,
                            bagId: bag.id,
                            bagLabel: bag.label,
                          }));
                          setDraft((p) => ({
                            ...p,
                            layered: {
                              ...p.layered,
                              bagId: bag.id,
                              bagColor: bag.color,
                            },
                          }));
                        }}
                        className={`p-2.5 rounded-2xl border-2 text-left flex items-center gap-2 ${
                          gearDraft.bagId === bag.id
                            ? 'bg-[#F3EBFF] border-[#8E6DE0]'
                            : 'bg-white border-white hover:border-[#CDBBFF]'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-[#303B60]/20 shrink-0"
                          style={{ backgroundColor: bag.color }}
                        />
                        <span className="text-[11px] font-bold">{bag.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tab === 'locker' && (
              <div className="space-y-3.5">
                {/* Personal Locker Selector */}
                <div className="p-4 rounded-2xl bg-white border border-[#FFE0EE] space-y-2.5">
                  <p className="font-pixel text-[9px] text-[#FF6FAD] flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" /> PERSONAL PASTEL LOCKERS &amp; CHANGING BENCHES
                  </p>
                  <div className="grid grid-cols-5 gap-2">
                    {[11, 12, 14, 15, 18].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setGearDraft((g) => ({ ...g, lockerNumber: num }))}
                        className={`py-3 rounded-xl font-pixel text-[9px] border-2 transition ${
                          gearDraft.lockerNumber === num
                            ? 'bg-[#FF9FCB] text-white border-[#FF6FAD]'
                            : 'bg-[#FFF8F5] text-[#303B60] border-[#FFE0EE]'
                        }`}
                      >
                        #{num}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-[#6A739C]">
                    Stored in Locker #{gearDraft.lockerNumber}: {gearDraft.bagLabel} · {gearDraft.bottleLabel}
                  </p>
                </div>

                {/* Towel Cabinet & Locker Water Refill */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-white border border-[#D9EEFF] space-y-2">
                    <p className="font-pixel text-[9px] text-[#8E6DE0]">FRESH TOWEL STORAGE</p>
                    <div className="flex flex-wrap gap-1.5">
                      {TOWEL_COLORS.map((tw) => (
                        <button
                          key={tw.label}
                          type="button"
                          onClick={() => {
                            setGearDraft((g) => ({ ...g, towelColor: tw.hex }));
                            onGrabTowel(tw.label);
                          }}
                          className="px-2.5 py-1.5 rounded-xl border border-[#303B60]/15 text-[10px] font-bold flex items-center gap-1.5"
                          style={{ backgroundColor: tw.hex }}
                        >
                          {tw.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-[#D9EEFF] flex flex-col justify-between gap-2">
                    <div>
                      <p className="font-pixel text-[9px] text-[#5BA4E6]">LOCKER WATER STATION</p>
                      <p className="text-[11px] text-[#6A739C] mt-1">
                        Refill your {gearDraft.bottleLabel} and log servings in the Hydration Tracker.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenHydration();
                      }}
                      className="py-2 rounded-xl bg-[#5BA4E6] text-white font-pixel text-[8.5px] flex items-center justify-center gap-1.5"
                    >
                      <Droplets className="w-3.5 h-3.5" /> Open Water Station
                    </button>
                  </div>
                </div>
              </div>
            )}

            <p className="text-[10px] text-[#6A739C] flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#FF6FAD]" /> Changing outfits updates Sriya&apos;s live sprite immediately and persists across refreshes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
