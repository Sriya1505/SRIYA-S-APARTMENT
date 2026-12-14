import React, { useMemo, useState } from 'react';
import { Check, Gem, Sparkles } from 'lucide-react';
import { useCharacterState } from '../character/CharacterStateManager';
import { LayeredWardrobeOutfit } from '../character/characterTypes';
import { useApartment } from '../context/ApartmentContext';
import { CLOTHING_CATALOG, ClothingItem, WardrobeCategory } from '../wardrobe/ClothingCatalog';
import { useWardrobe } from '../wardrobe/WardrobeContext';

const JEWELRY_TABS: { cat: WardrobeCategory; label: string }[] = [
  { cat: 'Necklaces', label: '📿 Chains & Pendants' },
  { cat: 'Earrings', label: '✨ Earrings' },
  { cat: 'Rings', label: '💍 Rings' },
  { cat: 'Bracelets', label: '💫 Bracelets' },
  { cat: 'Watches', label: '⌚ Watches' },
  { cat: 'Accessories', label: '🎀 Hair Clips & More' },
];

export const JewelryOrganizer: React.FC = () => {
  const { pushToast } = useApartment();
  const { appearance, applyAppearance, playTransientAnim } = useCharacterState();
  const { applyLayeredOutfitToSriya } = useWardrobe();
  const [activeCat, setActiveCat] = useState<WardrobeCategory>('Necklaces');

  const items = useMemo(
    () => CLOTHING_CATALOG.filter((item) => item.category === activeCat),
    [activeCat]
  );

  const layered: LayeredWardrobeOutfit = appearance.layered ?? {};

  const isWearing = (item: ClothingItem): boolean => {
    switch (item.slot) {
      case 'necklace':
        return layered.necklaceId === item.id;
      case 'earrings':
        return layered.earringsId === item.id;
      case 'ring':
        return layered.ringId === item.id;
      case 'bracelet':
        return layered.braceletId === item.id;
      case 'watch':
        return layered.watchId === item.id;
      case 'accessory':
        return layered.accessoryId === item.id;
      default:
        return false;
    }
  };

  const toggleEquipJewelry = (item: ClothingItem) => {
    const wearing = isWearing(item);
    const next: LayeredWardrobeOutfit = { ...layered };
    switch (item.slot) {
      case 'necklace':
        next.necklaceId = wearing ? null : item.id;
        next.necklaceColor = wearing ? undefined : item.defaultColor;
        break;
      case 'earrings':
        next.earringsId = wearing ? null : item.id;
        next.earringsColor = wearing ? undefined : item.defaultColor;
        break;
      case 'ring':
        next.ringId = wearing ? null : item.id;
        next.ringColor = wearing ? undefined : item.defaultColor;
        break;
      case 'bracelet':
        next.braceletId = wearing ? null : item.id;
        next.braceletColor = wearing ? undefined : item.defaultColor;
        break;
      case 'watch':
        next.watchId = wearing ? null : item.id;
        next.watchColor = wearing ? undefined : item.defaultColor;
        break;
      case 'accessory':
        next.accessoryId = wearing ? null : item.id;
        next.accessoryColor = wearing ? undefined : item.defaultColor;
        break;
    }
    applyLayeredOutfitToSriya(next, wearing ? undefined : item.name);
    playTransientAnim('INTERACTING', 900);
    pushToast(
      '💎',
      wearing
        ? `Stored ${item.name} back in Jewelry Organizer`
        : `Equipped ${item.name} — synced with Wardrobe & live sprite ♡`
    );
  };

  const toggleHeartClip = () => {
    const hasClip = appearance.accessory === 'heart-clip';
    applyAppearance({
      ...appearance,
      accessory: hasClip ? 'none' : 'heart-clip',
    });
    pushToast('💗', hasClip ? 'Removed signature pink heart clip' : 'Clipped on Sriya’s pink heart hair clip ♡');
  };

  return (
    <div className="p-4 rounded-2xl bg-white border border-[#CDBBFF] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-pixel text-[11px] text-[#303B60] flex items-center gap-1.5">
            <Gem className="w-3.5 h-3.5 text-[#FF6FAD]" /> VELVET JEWELRY &amp; HAIR CLIP ORGANIZER
          </h3>
          <p className="text-[10px] text-[#6A739C] mt-0.5">
            Every necklace, earring, ring, bracelet, watch &amp; clip equips live onto Sriya and syncs with your Wardrobe!
          </p>
        </div>
        <button
          type="button"
          onClick={toggleHeartClip}
          className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border transition flex items-center gap-1 ${
            appearance.accessory === 'heart-clip'
              ? 'bg-[#FFEBF4] border-[#FF6FAD] text-[#FF6FAD]'
              : 'bg-[#FFF8F5] border-[#D9EEFF] text-[#303B60]'
          }`}
        >
          <Sparkles className="w-3 h-3" /> Heart Clip:{' '}
          {appearance.accessory === 'heart-clip' ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {JEWELRY_TABS.map((t) => (
          <button
            key={t.cat}
            type="button"
            onClick={() => setActiveCat(t.cat)}
            className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold transition ${
              activeCat === t.cat
                ? 'bg-[#FF6FAD] text-white'
                : 'bg-[#FFF8F5] border border-[#FF9FCB]/40 text-[#303B60] hover:bg-[#FFEBF4]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Synced Wardrobe Jewelry Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {items.map((item) => {
          const wearing = isWearing(item);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleEquipJewelry(item)}
              className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
                wearing
                  ? 'bg-[#EBF6FF] border-[#5BA4E6] ring-2 ring-[#A8D8FF]'
                  : 'bg-[#FFF8F5] border-[#D9EEFF] hover:border-[#FF9FCB]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-6 h-6 rounded-full border-2 border-white shadow-sm shrink-0"
                  style={{ backgroundColor: item.defaultColor }}
                />
                <div className="min-w-0">
                  <p className="font-bold text-[11px] text-[#303B60] truncate">{item.name}</p>
                  <p className="text-[9px] text-[#6A739C] truncate">{item.description}</p>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-lg text-[9px] font-bold shrink-0 flex items-center gap-0.5 ${
                  wearing ? 'bg-[#5BA4E6] text-white' : 'bg-white border border-[#FF9FCB]/50 text-[#FF6FAD]'
                }`}
              >
                {wearing ? (
                  <>
                    <Check className="w-2.5 h-2.5" /> On
                  </>
                ) : (
                  'Wear'
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
