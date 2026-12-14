import React, { useState } from 'react';
import { Check, Shirt, Sparkles, X } from 'lucide-react';
import { CharacterSpriteHtml } from '../../character/CharacterSprite';
import { useCharacterState } from '../../character/CharacterStateManager';
import {
  CharacterAccessoryId,
  CharacterAppearance,
  CharacterOutfitId,
  CharacterShoeId,
} from '../../character/characterTypes';

interface FitnessOutfitSelectorProps {
  onSaved: (label: string) => void;
  onClose: () => void;
}

const GYM_SETS: { id: CharacterOutfitId; label: string; desc: string; color: string }[] = [
  { id: 'gym-pink-set', label: 'Pastel Pink Matching Set', desc: 'Sports bra & high-waist leggings', color: '#FF9FCB' },
  { id: 'gym-blue-set', label: 'Baby Blue Active Set', desc: 'Athletic top & sculpted leggings', color: '#A8D8FF' },
  { id: 'gym-lavender-set', label: 'Lavender Pilates Set', desc: 'Soft lilac seamless workout fit', color: '#CDBBFF' },
  { id: 'gym-oversized-tee', label: 'Oversized Gym Tee & Shorts', desc: 'Relaxed studio T-shirt & shorts', color: '#FFE6F2' },
  { id: 'gym-cycling', label: 'Spin & Cycling Kit', desc: 'Fitted cardio top & biker shorts', color: '#75BDF5' },
  { id: 'gym-yoga', label: 'Yoga & Mobility Flow Set', desc: 'Breathable stretch set for mat work', color: '#B8F0D2' },
];

const GYM_SHOES: { id: CharacterShoeId; label: string }[] = [
  { id: 'nike-sneakers', label: 'Nike Pastel Sports Shoes' },
  { id: 'nike-white', label: 'Nike Crisp White Runners' },
  { id: 'nike-pink', label: 'Nike Blush Pink Trainers' },
  { id: 'pink-sneakers', label: 'Cloud Gym Sneakers + Socks' },
  { id: 'barefoot', label: 'Barefoot (Yoga & Stretching)' },
];

const GYM_ACCESSORIES: { id: CharacterAccessoryId; label: string }[] = [
  { id: 'gym-headband', label: 'Pastel Gym Hairband' },
  { id: 'headphones', label: 'Over-Ear Workout Headphones' },
  { id: 'hairband', label: 'Soft Ribbon Headband' },
  { id: 'none', label: 'No Extra Accessory' },
];

export const FitnessOutfitSelector: React.FC<FitnessOutfitSelectorProps> = ({
  onSaved,
  onClose,
}) => {
  const { appearance, applyAppearance } = useCharacterState();
  const [draft, setDraft] = useState<CharacterAppearance>({
    ...appearance,
    layered: undefined, // Let crisp dedicated gym outfit render cleanly on sprite!
  });

  const handleApply = () => {
    applyAppearance(draft);
    const chosen = GYM_SETS.find((s) => s.id === draft.outfit)?.label ?? 'Gym Activewear';
    onSaved(chosen);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#303B60]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden text-[#303B60]"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/80 via-[#CDBBFF]/65 to-[#A8D8FF]/75 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shirt className="w-5 h-5 text-[#303B60]" />
            <div>
              <h2 className="font-pixel text-sm">👟 QUICK GYM OUTFIT LOCKER (100% FREE)</h2>
              <p className="text-[11px] text-[#303B60]/80">
                Change into matching gym sets, sports shoes, hairbands &amp; headphones — synced with Wardrobe!
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/90">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* Live Sprite Preview */}
          <div className="md:col-span-5 rounded-3xl bg-white/95 border-2 border-[#FF9FCB]/60 p-4 flex flex-col items-center justify-between min-h-[280px]">
            <span className="font-pixel text-[9px] text-[#FF6FAD]">LIVE LOCKER MIRROR ✨</span>
            <div className="my-2">
              <CharacterSpriteHtml
                appearance={draft}
                animState="STRETCHING"
                direction="front"
                frame={0}
                scale={3.3}
              />
            </div>
            <button
              type="button"
              onClick={handleApply}
              className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#5BA4E6] text-white font-pixel text-[10px] flex items-center justify-center gap-1.5 shadow-md"
            >
              <Check className="w-4 h-4" /> WEAR GYM OUTFIT NOW ♡
            </button>
          </div>

          {/* Gym Sets, Sports Shoes & Accessories */}
          <div className="md:col-span-7 space-y-3.5">
            <div>
              <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                1. Matching Gym Outfits (Leggings, Sports Bras, Tees &amp; Shorts)
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {GYM_SETS.map((set) => (
                  <button
                    key={set.id}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, outfit: set.id }))}
                    className={`p-2 rounded-xl border-2 text-left transition ${
                      draft.outfit === set.id
                        ? 'bg-[#FFF0F7] border-[#FF6FAD]'
                        : 'bg-white border-white hover:border-[#FF9FCB]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-[#303B60]/25 shrink-0"
                        style={{ backgroundColor: set.color }}
                      />
                      <span className="font-bold text-[11px] leading-tight">{set.label}</span>
                    </div>
                    <p className="text-[9px] text-[#6A739C] mt-0.5">{set.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                2. Sports Shoes &amp; Socks
              </p>
              <div className="flex flex-wrap gap-1.5">
                {GYM_SHOES.map((sh) => (
                  <button
                    key={sh.id}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, shoes: sh.id }))}
                    className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${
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
                3. Hairbands &amp; Headphones
              </p>
              <div className="flex flex-wrap gap-1.5">
                {GYM_ACCESSORIES.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, accessory: acc.id }))}
                    className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${
                      draft.accessory === acc.id
                        ? 'bg-[#F3EBFF] border-[#8E6DE0] text-[#303B60]'
                        : 'bg-white border-gray-200 text-[#6A739C]'
                    }`}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-[10px] text-[#6A739C] flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#FF6FAD]" /> Zero coins — reflected immediately on Sriya’s sprite!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
