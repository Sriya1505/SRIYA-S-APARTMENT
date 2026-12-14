import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, RotateCw, ShoppingBag, Sparkles, X } from 'lucide-react';
import { CharacterSpriteHtml } from '../../character/CharacterSprite';
import {
  CharacterAppearance,
  CharacterDirection,
  LayeredWardrobeOutfit,
} from '../../character/characterTypes';
import { CLOTHING_CATALOG, ClothingItem } from '../../wardrobe/ClothingCatalog';
import { MallProductItem } from './StoreInventory';

interface ChangingRoomProps {
  appearance: CharacterAppearance;
  initialItem?: ClothingItem | null;
  storeMode: 'fashion' | 'shoes';
  onConfirmWear: (layered: LayeredWardrobeOutfit, label: string) => void;
  onAddItemsToBag: (items: MallProductItem[]) => void;
  onClose: () => void;
}

const DIRECTIONS: CharacterDirection[] = ['front', 'right', 'back', 'left'];

export const ChangingRoom: React.FC<ChangingRoomProps> = ({
  appearance,
  initialItem = null,
  storeMode,
  onConfirmWear,
  onAddItemsToBag,
  onClose,
}) => {
  const [dirIdx, setDirIdx] = useState(0);
  const [curtainsOpen, setCurtainsOpen] = useState(true);
  const [tab, setTab] = useState<'Dresses' | 'Tops' | 'Bottoms' | 'Outerwear' | 'Ethnicwear' | 'Shoes'>(
    storeMode === 'shoes'
      ? 'Shoes'
      : initialItem?.category === 'Shoes'
      ? 'Shoes'
      : initialItem?.category === 'Tops'
      ? 'Tops'
      : initialItem?.category === 'Bottoms'
      ? 'Bottoms'
      : initialItem?.category === 'Outerwear'
      ? 'Outerwear'
      : initialItem?.category === 'Ethnicwear'
      ? 'Ethnicwear'
      : 'Dresses'
  );

  const [draftLayered, setDraftLayered] = useState<LayeredWardrobeOutfit>(() => {
    const base: LayeredWardrobeOutfit = { ...(appearance.layered ?? {}) };
    if (initialItem) {
      if (initialItem.slot === 'dress') {
        base.dressId = initialItem.id;
        base.dressColor = initialItem.defaultColor;
      } else if (initialItem.slot === 'top') {
        base.dressId = null;
        base.topId = initialItem.id;
        base.topColor = initialItem.defaultColor;
      } else if (initialItem.slot === 'bottom') {
        base.dressId = null;
        base.bottomId = initialItem.id;
        base.bottomColor = initialItem.defaultColor;
      } else if (initialItem.slot === 'outerwear') {
        base.outerwearId = initialItem.id;
        base.outerwearColor = initialItem.defaultColor;
      } else if (initialItem.slot === 'shoe') {
        base.shoeId = initialItem.id;
        base.shoeColor = initialItem.defaultColor;
      }
    }
    return base;
  });

  const [triedItems, setTriedItems] = useState<ClothingItem[]>(() =>
    initialItem ? [initialItem] : []
  );

  const options = useMemo(
    () => CLOTHING_CATALOG.filter((c) => c.category === tab),
    [tab]
  );

  const tryItem = (item: ClothingItem) => {
    // Brief cute curtain swoosh when switching outfits!
    setCurtainsOpen(false);
    window.setTimeout(() => {
      setDraftLayered((prev) => {
        const next: LayeredWardrobeOutfit = { ...prev };
        if (item.slot === 'dress') {
          next.dressId = item.id;
          next.dressColor = item.defaultColor;
        } else if (item.slot === 'top') {
          next.dressId = null;
          next.topId = item.id;
          next.topColor = item.defaultColor;
        } else if (item.slot === 'bottom') {
          next.dressId = null;
          next.bottomId = item.id;
          next.bottomColor = item.defaultColor;
        } else if (item.slot === 'outerwear') {
          next.outerwearId = next.outerwearId === item.id ? null : item.id;
          next.outerwearColor = item.defaultColor;
        } else if (item.slot === 'shoe') {
          next.shoeId = item.id;
          next.shoeColor = item.defaultColor;
        }
        return next;
      });
      setTriedItems((prev) =>
        prev.some((x) => x.id === item.id) ? prev : [item, ...prev].slice(0, 6)
      );
      setCurtainsOpen(true);
    }, 180);
  };

  const draftAppearance: CharacterAppearance = useMemo(
    () => ({ ...appearance, accessory: 'none', layered: draftLayered }),
    [appearance, draftLayered]
  );

  const handleBagTried = () => {
    if (triedItems.length === 0) return;
    const mapped: MallProductItem[] = triedItems.map((c) => ({
      id: `mall-${c.slot === 'shoe' ? 'shoe' : 'cloth'}-${c.id}`,
      storeId: c.slot === 'shoe' ? 'shoes' : 'fashion',
      name: c.name,
      subtitle: `${c.category} · ${c.occasions[0] ?? 'Casual'}`,
      category: c.category,
      emoji: c.slot === 'shoe' ? '👟' : '👗',
      colorHex: c.defaultColor,
      description: c.description,
      clothingRef: c,
    }));
    onAddItemsToBag(mapped);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-[#303B60]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/80 via-[#FFE6F2] to-[#CDBBFF]/75 border-b border-white flex items-center justify-between">
          <div>
            <p className="font-pixel text-[9px] text-[#303B60]/80">
              {storeMode === 'shoes' ? 'CLOUD STEP FITTING LOUNGE' : 'PASTEL COUTURE CHANGING ROOM'}
            </p>
            <h2 className="font-pixel text-sm text-[#303B60]">
              ✨ Try On Outfits &amp; Shoes Live
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/90 text-[#303B60]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Illuminated Fitting Room Mirror + Animated Velvet Curtains */}
          <div className="md:col-span-5 rounded-3xl bg-gradient-to-b from-[#FFF3F8] to-[#EBF6FF] border-2 border-[#E8C58E] p-4 flex flex-col items-center justify-between relative overflow-hidden min-h-[330px]">
            {/* Animated Pastel Pink Velvet Curtains */}
            <motion.div
              animate={{ width: curtainsOpen ? '12%' : '50%' }}
              transition={{ duration: 0.22 }}
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] border-r-2 border-[#E8C58E] z-10 pointer-events-none"
            />
            <motion.div
              animate={{ width: curtainsOpen ? '12%' : '50%' }}
              transition={{ duration: 0.22 }}
              className="absolute inset-y-0 right-0 bg-gradient-to-l from-[#FF6FAD] to-[#FF9FCB] border-l-2 border-[#E8C58E] z-10 pointer-events-none"
            />

            <span className="font-pixel text-[9px] text-[#FF6FAD] z-20 bg-white/90 px-3 py-1 rounded-full shadow-sm">
              FULL-LENGTH VANITY MIRROR ✨
            </span>

            <div className="my-2 flex flex-col items-center">
              <CharacterSpriteHtml
                appearance={draftAppearance}
                animState="IDLE"
                direction={DIRECTIONS[dirIdx]}
                frame={0}
                scale={3.5}
              />
              <button
                type="button"
                onClick={() => setDirIdx((i) => (i + 1) % DIRECTIONS.length)}
                className="mt-2 px-3 py-1 rounded-full bg-white/95 border border-[#CDBBFF] text-[10px] font-bold flex items-center gap-1 shadow-sm z-20"
              >
                <RotateCw className="w-3 h-3 text-[#8E6DE0]" /> Turn ({DIRECTIONS[dirIdx].toUpperCase()})
              </button>
            </div>

            <div className="w-full space-y-2 z-20">
              <button
                type="button"
                onClick={() =>
                  onConfirmWear(
                    draftLayered,
                    triedItems[0]?.name ?? 'Boutique Mall Outfit'
                  )
                }
                className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#9B7EDE] text-white font-pixel text-[10px] shadow-md flex items-center justify-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" /> WEAR THIS OUTFIT NOW ♡
              </button>
              <button
                type="button"
                onClick={handleBagTried}
                disabled={triedItems.length === 0}
                className="w-full py-2 rounded-2xl bg-white border-2 border-[#FF9FCB] text-[#303B60] font-pixel text-[9px] flex items-center justify-center gap-1 disabled:opacity-50"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#FF6FAD]" /> Add Tried ({triedItems.length}) to Bag
              </button>
            </div>
          </div>

          {/* Rack Selection Panel */}
          <div className="md:col-span-7 flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['Dresses', 'Tops', 'Bottoms', 'Outerwear', 'Ethnicwear', 'Shoes'] as const).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`px-3 py-1.5 rounded-xl font-pixel text-[9px] border transition ${
                      tab === t
                        ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                        : 'bg-white text-[#303B60] border-[#FFE0EE]'
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto max-h-[300px] pr-1">
              {options.map((item) => {
                const isEquipped =
                  draftLayered.dressId === item.id ||
                  draftLayered.topId === item.id ||
                  draftLayered.bottomId === item.id ||
                  draftLayered.outerwearId === item.id ||
                  draftLayered.shoeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => tryItem(item)}
                    className={`p-2.5 rounded-2xl border-2 text-left transition ${
                      isEquipped
                        ? 'bg-[#FFF0F7] border-[#FF6FAD] shadow-sm'
                        : 'bg-white/95 border-white hover:border-[#FF9FCB]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="w-5 h-5 rounded-full border border-[#303B60]/25"
                        style={{ backgroundColor: item.defaultColor }}
                      />
                      {isEquipped && <Sparkles className="w-3.5 h-3.5 text-[#FF6FAD]" />}
                    </div>
                    <p className="mt-1.5 font-bold text-[11px] leading-tight">{item.name}</p>
                    <p className="text-[9px] text-[#6A739C] mt-0.5">{item.occasions[0] ?? 'Casual'} · Free</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
