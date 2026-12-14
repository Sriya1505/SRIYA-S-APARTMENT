import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Check, Shirt, ShoppingBag, Sparkles, X } from 'lucide-react';
import { applyProductToMakeup, EMPTY_MAKEUP_STATE } from '../../beauty/MakeupApplicationSystem';
import { CharacterSpriteHtml } from '../../character/CharacterSprite';
import { CharacterAppearance, LayeredWardrobeOutfit } from '../../character/characterTypes';
import { MallProductItem } from './StoreInventory';

interface ProductPreviewProps {
  product: MallProductItem;
  appearance: CharacterAppearance;
  onAddToBag: (product: MallProductItem, options?: { color?: string; shadeId?: string }) => void;
  onTryInChangingRoom?: (product: MallProductItem) => void;
  onWearOrApplyNow?: (product: MallProductItem, shadeId?: string) => void;
  onOpenLibraryPreview?: (bookId: string) => void;
  onClose: () => void;
}

const DECOR_SWATCHES = ['#FF9FCB', '#A8D8FF', '#CDBBFF', '#FFF8F5', '#B8F0D2', '#E8C39E'];

export const ProductPreview: React.FC<ProductPreviewProps> = ({
  product,
  appearance,
  onAddToBag,
  onTryInChangingRoom,
  onWearOrApplyNow,
  onOpenLibraryPreview,
  onClose,
}) => {
  const [selectedColor, setSelectedColor] = useState<string>(product.colorHex);
  const [selectedShadeId, setSelectedShadeId] = useState<string | undefined>(
    product.beautyRef?.shades?.[0]?.id
  );
  const [justAdded, setJustAdded] = useState(false);

  // Build live Sriya character preview for Clothing, Shoes, or Makeup!
  const previewAppearance = useMemo<CharacterAppearance>(() => {
    if (product.clothingRef) {
      const c = product.clothingRef;
      const baseLayered: LayeredWardrobeOutfit = { ...(appearance.layered ?? {}) };
      if (c.slot === 'dress') {
        baseLayered.dressId = c.id;
        baseLayered.dressColor = c.defaultColor;
      } else if (c.slot === 'top') {
        baseLayered.dressId = null;
        baseLayered.topId = c.id;
        baseLayered.topColor = c.defaultColor;
      } else if (c.slot === 'bottom') {
        baseLayered.dressId = null;
        baseLayered.bottomId = c.id;
        baseLayered.bottomColor = c.defaultColor;
      } else if (c.slot === 'outerwear') {
        baseLayered.outerwearId = c.id;
        baseLayered.outerwearColor = c.defaultColor;
      } else if (c.slot === 'shoe') {
        baseLayered.shoeId = c.id;
        baseLayered.shoeColor = c.defaultColor;
      }
      return { ...appearance, layered: baseLayered };
    }
    if (product.beautyRef && product.beautyRef.makeupSlot) {
      const shade = product.beautyRef.shades?.find((s) => s.id === selectedShadeId);
      const { next: nextMakeup } = applyProductToMakeup(
        appearance.makeup ?? EMPTY_MAKEUP_STATE,
        product.beautyRef,
        shade?.hex
      );
      return { ...appearance, makeup: nextMakeup };
    }
    return appearance;
  }, [appearance, product, selectedShadeId]);

  const showSpritePreview = Boolean(product.clothingRef || product.beautyRef);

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
        className="w-full max-w-2xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden text-[#303B60]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/75 via-[#CDBBFF]/55 to-[#A8D8FF]/70 border-b border-white flex items-center justify-between">
          <div>
            <p className="font-pixel text-[9px] text-[#303B60]/80">{product.subtitle}</p>
            <h3 className="font-pixel text-sm text-[#303B60]">{product.name}</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-white/95 text-[10px] font-bold text-[#FF6FAD]">
              FREE ♡
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/90 text-[#303B60]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
          {/* Visual Preview Box */}
          <div className="sm:col-span-5 rounded-3xl bg-white/95 border-2 border-[#FF9FCB]/50 p-4 flex flex-col items-center justify-center min-h-[220px] shadow-inner">
            {showSpritePreview ? (
              <>
                <CharacterSpriteHtml
                  appearance={previewAppearance}
                  animState={product.beautyRef ? 'APPLYING_MAKEUP' : 'IDLE'}
                  direction="front"
                  frame={0}
                  scale={3}
                />
                <span className="mt-2 text-[10px] font-bold text-[#FF6FAD]">
                  Live Preview on Sriya ✨
                </span>
              </>
            ) : product.bookRef ? (
              <div
                className="w-32 h-44 rounded-xl border-2 border-[#303B60] shadow-lg p-3 flex flex-col justify-between text-center"
                style={{
                  backgroundColor: product.bookRef.coverPalette.bg,
                  color: product.bookRef.coverPalette.text,
                }}
              >
                <span className="text-[9px] font-bold opacity-85">{product.bookRef.series}</span>
                <p className="font-pixel text-[10px] leading-snug">{product.bookRef.title}</p>
                <span className="text-[9px] opacity-85">{product.bookRef.author}</span>
              </div>
            ) : (
              <div
                className="w-32 h-32 rounded-3xl flex items-center justify-center text-6xl border-2 border-white shadow-md"
                style={{ backgroundColor: `${selectedColor}55` }}
              >
                {product.emoji}
              </div>
            )}
          </div>

          {/* Details & Controls */}
          <div className="sm:col-span-7 space-y-3">
            <p className="text-xs leading-relaxed text-[#4C5578]">{product.description}</p>

            {product.electronicSpec && (
              <div className="px-3 py-2 rounded-2xl bg-[#EBF6FF] border border-[#A8D8FF] text-[11px] font-bold text-[#303B60]">
                ⚡ {product.electronicSpec.specs}
              </div>
            )}

            {/* Makeup Shade Selector */}
            {product.beautyRef?.shades && product.beautyRef.shades.length > 0 && (
              <div>
                <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                  Choose Shade to Preview
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {product.beautyRef.shades.map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => setSelectedShadeId(sh.id)}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border flex items-center gap-1.5 ${
                        selectedShadeId === sh.id
                          ? 'bg-[#FFF0F7] border-[#FF6FAD] text-[#303B60]'
                          : 'bg-white border-gray-200 text-[#6A739C]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-[#303B60]/30"
                        style={{ backgroundColor: sh.hex }}
                      />
                      {sh.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Home Decor Color Selector */}
            {product.furnitureRef && (
              <div>
                <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                  Select Pastel Finish
                </p>
                <div className="flex flex-wrap gap-2">
                  {DECOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setSelectedColor(hex)}
                      className={`w-7 h-7 rounded-full border-2 transition ${
                        selectedColor === hex ? 'border-[#303B60] scale-110' : 'border-white'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={() => {
                  onAddToBag(product, { color: selectedColor, shadeId: selectedShadeId });
                  setJustAdded(true);
                  window.setTimeout(() => setJustAdded(false), 1200);
                }}
                className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#9B7EDE] text-white font-pixel text-[11px] shadow-md flex items-center justify-center gap-1.5"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" /> ADDED TO SHOPPING BAG ♡
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" /> ADD TO SHOPPING BAG (FREE) ♡
                  </>
                )}
              </button>

              <div className="flex flex-wrap gap-2">
                {product.clothingRef && onTryInChangingRoom && (
                  <button
                    type="button"
                    onClick={() => onTryInChangingRoom(product)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#FFF0F7] border border-[#FF9FCB] text-[#303B60] font-bold text-xs flex items-center justify-center gap-1"
                  >
                    <Shirt className="w-3.5 h-3.5 text-[#FF6FAD]" /> Try in Changing Room
                  </button>
                )}

                {(product.clothingRef || product.beautyRef) && onWearOrApplyNow && (
                  <button
                    type="button"
                    onClick={() => onWearOrApplyNow(product, selectedShadeId)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#EBF6FF] border border-[#75BDF5] text-[#303B60] font-bold text-xs flex items-center justify-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#5BA4E6]" />
                    {product.beautyRef ? 'Apply Look Now' : 'Wear Now'}
                  </button>
                )}

                {product.bookRef && onOpenLibraryPreview && (
                  <button
                    type="button"
                    onClick={() => onOpenLibraryPreview(product.bookRef!.id)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#F3EBFF] border border-[#CDBBFF] text-[#303B60] font-bold text-xs flex items-center justify-center gap-1"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#8E6DE0]" /> Read &amp; Inspect Book
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
