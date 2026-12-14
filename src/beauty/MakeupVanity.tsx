import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Eraser, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { CharacterSpriteHtml } from '../character/CharacterSprite';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { BeautyProductIcon } from './BeautyProduct';
import { useBeautyStudio } from './BeautyStudioContext';
import {
  MAKEUP_LOOK_GUIDES,
  countActiveMakeupSteps,
} from './MakeupApplicationSystem';
import {
  BEAUTY_PRODUCTS,
  BeautyCategory,
  BeautyProductDef,
  getBeautyProduct,
} from './MakeupInventory';

type VanitySubTab =
  | 'lip-products'
  | 'foundation-concealer'
  | 'blush-highlighter'
  | 'eye-makeup'
  | 'prep-tools'
  | 'looks';

const SUB_TABS: { id: VanitySubTab; label: string }[] = [
  { id: 'lip-products', label: '💄 Lips' },
  { id: 'foundation-concealer', label: '🧴 Base' },
  { id: 'blush-highlighter', label: '🌸 Blush & Glow' },
  { id: 'eye-makeup', label: '👁️ Eyes' },
  { id: 'prep-tools', label: '🖌️ Prep & Tools' },
  { id: 'looks', label: '✨ Look Guides' },
];

export const MakeupVanity: React.FC = () => {
  const { pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const {
    beauty,
    heldProductId,
    currentMakeup,
    applyMakeupProduct,
    removeAllMakeup,
    refillProduct,
    saveCustomMakeupLook,
    deleteCustomMakeupLook,
    applyCustomMakeupLook,
    toggleVanityDrawer,
  } = useBeautyStudio();

  const [subTab, setSubTab] = useState<VanitySubTab>('lip-products');
  const [selectedProductId, setSelectedProductId] = useState<string>('charlotte-tilbury-lip');
  const [selectedShadeByProduct, setSelectedShadeByProduct] = useState<Record<string, string>>({});
  const [saveLookName, setSaveLookName] = useState('');

  const productsInTab = useMemo(() => {
    if (subTab === 'looks') return [];
    return BEAUTY_PRODUCTS.filter((p) => p.category === (subTab as BeautyCategory));
  }, [subTab]);

  const selectedProduct: BeautyProductDef | undefined =
    getBeautyProduct(selectedProductId) ?? productsInTab[0];
  const activeShadeId =
    (selectedProduct && selectedShadeByProduct[selectedProduct.id]) ??
    selectedProduct?.shades?.[0]?.id;
  const activeShade = selectedProduct?.shades?.find((s) => s.id === activeShadeId);
  const activeSteps = countActiveMakeupSteps(currentMakeup);

  const handleApply = (prod: BeautyProductDef, shadeId?: string) => {
    const remaining = beauty.usesRemaining[prod.id] ?? prod.maxUses;
    if (!prod.reusable && remaining <= 0) {
      refillProduct(prod.id);
      pushToast('✨', `Refilled ${prod.name} for free!`);
    }
    const msg = applyMakeupProduct(prod.id, shadeId);
    pushToast('💄', msg);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* LEFT: Live Hollywood Mirror Preview + Active Makeup Breakdown */}
      <div className="lg:col-span-4 space-y-3">
        <div className="p-4 rounded-3xl bg-gradient-to-b from-[#FFF8F5] via-[#FFEBF4] to-[#EBF6FF] border-2 border-[#FF9FCB] shadow-inner flex flex-col items-center">
          <div className="flex items-center justify-between w-full mb-2">
            <span className="font-pixel text-[9px] text-[#FF6FAD]">HOLLYWOOD MIRROR</span>
            <span className="px-2 py-0.5 rounded-full bg-white text-[10px] font-bold text-[#303B60] border border-[#FF9FCB]/50">
              {activeSteps} layers on
            </span>
          </div>

          <div className="relative w-36 h-44 rounded-2xl bg-gradient-to-b from-[#EBF6FF] to-[#FFF8F5] border-4 border-white shadow-md flex items-center justify-center overflow-hidden">
            <div className="absolute top-1.5 inset-x-3 flex justify-between pointer-events-none">
              {[0, 1, 2, 3, 4].map((b) => (
                <span key={b} className="w-2 h-2 rounded-full bg-[#FFF3B0] shadow-sm animate-twinkle" />
              ))}
            </div>
            <CharacterSpriteHtml
              appearance={appearance}
              animState={heldProductId ? 'APPLYING_MAKEUP' : 'IDLE'}
              direction="front"
              frame={0}
              blinking={false}
              scale={2.4}
            />
          </div>

          {heldProductId && (
            <p className="mt-2 text-[10px] font-bold text-[#FF6FAD] bg-white/90 px-2.5 py-1 rounded-full">
              ✨ Applying {getBeautyProduct(heldProductId)?.name}...
            </p>
          )}

          {/* Active Makeup Swatches */}
          <div className="w-full mt-3 grid grid-cols-3 gap-1.5 text-[10px]">
            <div className="px-2 py-1 rounded-xl bg-white/90 flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-full border border-[#303B60]/30 shrink-0"
                style={{ backgroundColor: currentMakeup.blushColor ?? '#FFE6F2' }}
              />
              <span className="truncate font-semibold">Blush</span>
            </div>
            <div className="px-2 py-1 rounded-xl bg-white/90 flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-full border border-[#303B60]/30 shrink-0"
                style={{ backgroundColor: currentMakeup.eyeshadowColor ?? '#FFF8F5' }}
              />
              <span className="truncate font-semibold">Eyes</span>
            </div>
            <div className="px-2 py-1 rounded-xl bg-white/90 flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-full border border-[#303B60]/30 shrink-0"
                style={{ backgroundColor: currentMakeup.lipColor ?? '#F3B4C8' }}
              />
              <span className="truncate font-semibold">
                {currentMakeup.lipGloss ? 'Gloss' : 'Lips'}
              </span>
            </div>
          </div>

          <div className="flex gap-2 w-full mt-3">
            <button
              type="button"
              onClick={() => {
                removeAllMakeup();
                pushToast('🫧', 'Removed makeup — fresh natural skin!');
              }}
              className="flex-1 py-1.5 rounded-xl bg-white hover:bg-[#FFEBF4] border border-[#FF9FCB]/60 font-bold text-[10px] flex items-center justify-center gap-1"
            >
              <Eraser className="w-3 h-3 text-[#FF6FAD]" /> Reset Natural
            </button>
            <button
              type="button"
              onClick={toggleVanityDrawer}
              className="px-3 py-1.5 rounded-xl bg-[#F7EFFF] hover:bg-[#E8D8FF] border border-[#CDBBFF] font-bold text-[10px]"
            >
              {beauty.drawerOpen ? 'Close Drawer' : 'Open Drawer'}
            </button>
          </div>
        </div>

        {/* Selected Product Info Panel */}
        {selectedProduct && subTab !== 'looks' && (
          <div className="p-3.5 rounded-2xl bg-white border border-[#A8D8FF] space-y-2">
            <div className="flex items-start gap-2.5">
              <BeautyProductIcon
                product={selectedProduct}
                size={46}
                activeShadeHex={activeShade?.hex}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase text-[#FF6FAD]">
                  {selectedProduct.brand}
                </p>
                <p className="font-bold text-xs text-[#303B60]">{selectedProduct.name}</p>
                <p className="text-[10px] text-[#6A739C] mt-0.5">
                  Storage: {selectedProduct.storageZone}
                </p>
              </div>
            </div>
            <p className="text-[11px] text-[#4A5580] leading-snug">{selectedProduct.description}</p>
            <p className="text-[10px] bg-[#FFF8F5] p-2 rounded-xl border border-[#FF9FCB]/30 text-[#54608C]">
              <strong>How to use:</strong> {selectedProduct.usageInstructions}
            </p>

            {selectedProduct.shades && selectedProduct.shades.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold text-[#303B60]">
                  Shade: <span className="text-[#FF6FAD]">{activeShade?.name}</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProduct.shades.map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() =>
                        setSelectedShadeByProduct((prev) => ({
                          ...prev,
                          [selectedProduct.id]: sh.id,
                        }))
                      }
                      className={`px-2 py-1 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition ${
                        activeShadeId === sh.id
                          ? 'bg-[#FFEBF4] border-[#FF6FAD] ring-1 ring-[#FF6FAD]'
                          : 'bg-white border-[#D9EEFF]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-[#303B60]/25"
                        style={{ backgroundColor: sh.hex }}
                      />
                      {sh.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[10px] font-semibold text-[#6A739C]">
                {selectedProduct.reusable
                  ? 'Reusable tool ♻️'
                  : `${beauty.usesRemaining[selectedProduct.id] ?? selectedProduct.maxUses}/${selectedProduct.maxUses} uses`}
              </span>
              <div className="flex gap-1.5">
                {!selectedProduct.reusable &&
                  (beauty.usesRemaining[selectedProduct.id] ?? selectedProduct.maxUses) <
                    selectedProduct.maxUses && (
                    <button
                      type="button"
                      onClick={() => {
                        refillProduct(selectedProduct.id);
                        pushToast('✨', `Refilled ${selectedProduct.name} to full!`);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-[#F7EFFF] text-[#303B60] font-bold text-[10px] flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Refill
                    </button>
                  )}
                <button
                  type="button"
                  onClick={() => handleApply(selectedProduct, activeShadeId)}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[9px] shadow-sm"
                >
                  PICK UP &amp; APPLY ♡
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT: Makeup Categories, Product Organizer & Step-by-Step Look Guides */}
      <div className="lg:col-span-8 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {SUB_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSubTab(t.id);
                if (t.id !== 'looks') {
                  const first = BEAUTY_PRODUCTS.find((p) => p.category === t.id);
                  if (first) setSelectedProductId(first.id);
                }
              }}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition ${
                subTab === t.id
                  ? 'bg-[#FF6FAD] text-white shadow-sm'
                  : 'bg-white border border-[#FF9FCB]/40 text-[#303B60] hover:bg-[#FFEBF4]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {subTab !== 'looks' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {productsInTab.map((prod) => {
              const isSelected = selectedProduct?.id === prod.id;
              const shadeId = selectedShadeByProduct[prod.id] ?? prod.shades?.[0]?.id;
              const shade = prod.shades?.find((s) => s.id === shadeId);
              return (
                <div
                  key={prod.id}
                  onClick={() => setSelectedProductId(prod.id)}
                  className={`p-3 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-2.5 ${
                    isSelected
                      ? 'bg-[#FFEBF4]/80 border-[#FF6FAD] ring-2 ring-[#FF9FCB]/50'
                      : 'bg-white border-[#D9EEFF] hover:border-[#FF9FCB]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BeautyProductIcon product={prod} size={42} activeShadeHex={shade?.hex} />
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase text-[#6A739C]">{prod.brand}</p>
                      <p className="font-bold text-xs text-[#303B60] truncate">{prod.name}</p>
                      {shade && (
                        <p className="text-[10px] text-[#FF6FAD] font-semibold truncate">
                          {shade.name}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedProductId(prod.id);
                      handleApply(prod, shadeId);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-[#FF6FAD] hover:bg-[#F25C9D] text-white font-pixel text-[8.5px] shrink-0"
                  >
                    APPLY
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MAKEUP_LOOK_GUIDES.map((look) => (
                <div
                  key={look.id}
                  className="p-3.5 rounded-2xl bg-white border border-[#FF9FCB]/50 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-xs text-[#303B60]">
                      {look.emoji} {look.name}
                    </p>
                    <span className="text-[9px] text-[#6A739C] font-semibold">Step-by-step</span>
                  </div>
                  <p className="text-[10px] text-[#54608C]">{look.vibe}</p>
                  <div className="space-y-1">
                    {look.steps.map((st, i) => {
                      const prod = getBeautyProduct(st.productId);
                      if (!prod) return null;
                      return (
                        <button
                          key={`${look.id}-${i}`}
                          type="button"
                          onClick={() => handleApply(prod, st.shadeId)}
                          className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] hover:bg-[#FFEBF4] border border-[#FF9FCB]/30 text-left text-[10px] font-bold flex items-center justify-between transition"
                        >
                          <span>
                            {i + 1}. {st.label}
                          </span>
                          <span className="text-[#FF6FAD]">Apply →</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-[#CDBBFF] space-y-2.5">
              <p className="font-pixel text-[10px] text-[#303B60] flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-[#FF6FAD]" /> SAVE YOUR FAVORITE MAKEUP LOOKS
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!saveLookName.trim()) return;
                  saveCustomMakeupLook(saveLookName);
                  pushToast('💖', `Saved "${saveLookName.trim()}" to Favorite Makeup Looks!`);
                  setSaveLookName('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={saveLookName}
                  onChange={(e) => setSaveLookName(e.target.value)}
                  placeholder="Name your current makeup look (e.g. Date Night Glow)..."
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF] text-xs"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px] flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" /> SAVE LOOK
                </button>
              </form>

              {beauty.savedMakeupLooks.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {beauty.savedMakeupLooks.map((lk) => (
                    <div
                      key={lk.id}
                      className="p-2.5 rounded-xl bg-[#FFF8F5] border border-[#FF9FCB]/40 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-xs truncate">{lk.name}</p>
                        <p className="text-[9px] text-[#6A739C]">{lk.createdAt}</p>
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            applyCustomMakeupLook(lk);
                            pushToast('💄', `Applied saved look "${lk.name}"!`);
                          }}
                          className="px-2 py-1 rounded-lg bg-[#75BDF5] text-white font-bold text-[10px] flex items-center gap-0.5"
                        >
                          <Check className="w-3 h-3" /> Wear
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCustomMakeupLook(lk.id)}
                          className="p-1 text-rose-500"
                          title="Delete saved look"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
