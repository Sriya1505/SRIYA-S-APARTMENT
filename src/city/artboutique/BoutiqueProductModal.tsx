import React, { useMemo, useState } from 'react';
import {
  Check,
  Minus,
  Plus,
  RotateCw,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BOUTIQUE_PRODUCTS,
  BoutiqueProduct,
  BoutiqueSectionSpec,
  ProductColorVariant,
} from './artBoutiqueData';
import { StationeryPixelSprite } from './StationeryPixelArt';

interface BoutiqueProductModalProps {
  section: BoutiqueSectionSpec;
  basketCount: number;
  onAddToBasket: (product: BoutiqueProduct, variant: ProductColorVariant, qty: number) => void;
  onQuickBuy: (product: BoutiqueProduct, variant: ProductColorVariant, qty: number) => boolean;
  onOpenCheckout: () => void;
  onClose: () => void;
}

export const BoutiqueProductModal: React.FC<BoutiqueProductModalProps> = ({
  section,
  basketCount,
  onAddToBasket,
  onQuickBuy,
  onOpenCheckout,
  onClose,
}) => {
  const products = useMemo(
    () => BOUTIQUE_PRODUCTS.filter((p) => p.sectionId === section.id),
    [section.id]
  );

  const [selectedProduct, setSelectedProduct] = useState<BoutiqueProduct>(products[0]);
  const [selectedVariant, setSelectedVariant] = useState<ProductColorVariant>(
    products[0]?.variants[0] ?? { id: 'blush', label: 'Blush Pink', hex: '#FF9FCB' }
  );
  const [qty, setQty] = useState(1);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSelectProduct = (prod: BoutiqueProduct) => {
    setSelectedProduct(prod);
    setSelectedVariant(prod.variants[0]);
    setQty(1);
    setRotationDeg(0);
    setFeedback(null);
  };

  if (!selectedProduct) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E254D]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl bg-gradient-to-br from-[#FFFBF6] via-[#FFF3F9] to-[#F3F0FF] border-2 border-[#E8D2A6] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-[#263052]"
      >
        {/* Luxury Champagne-Gold Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFE3F0] via-[#F7E9CF] to-[#E5F2FF] border-b border-[#E8D2A6] flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-pixel text-[8.5px] text-[#B88B4A] uppercase tracking-wider">
              ART &amp; STATIONERY · 100% FREE COLLECTION
            </p>
            <h2 className="font-pixel text-xs sm:text-sm text-[#1E254D]">{section.title}</h2>
            <p className="text-[11px] text-[#54608C]">{section.subtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-2xl bg-white/95 border border-[#E8D2A6] font-pixel text-[8.5px] text-emerald-600 shadow-sm">
              FREE ♡
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCheckout();
              }}
              className="px-3 py-1.5 rounded-2xl bg-[#1E254D] text-white font-pixel text-[8.5px] flex items-center gap-1.5"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#FF9FCB]" /> Basket ({basketCount})
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product shelf"
              className="p-2 rounded-xl bg-white/90 hover:bg-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Curated Product Shelf Grid */}
          <div className="lg:col-span-7 p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-b lg:border-b-0 lg:border-r border-[#E8D2A6]/50">
            {products.map((prod) => {
              const active = prod.id === selectedProduct.id;
              return (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => handleSelectProduct(prod)}
                  className={`p-3 rounded-2xl border-2 text-left transition flex items-start gap-2.5 ${
                    active
                      ? 'bg-[#FFF0F7] border-[#FF6FAD] shadow-sm'
                      : 'bg-white border-[#F2E4CE] hover:border-[#DFC088]'
                  }`}
                >
                  <div className="p-1.5 rounded-xl bg-[#FFFBF6] border border-[#F2E4CE]">
                    <StationeryPixelSprite
                      spriteKey={prod.spriteKey}
                      color={prod.variants[0]?.hex}
                      size={44}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    {prod.badge && (
                      <span className="inline-block px-1.5 py-0.5 rounded-md bg-[#F7E9CF] text-[#9E7032] text-[8px] font-pixel mb-0.5">
                        {prod.badge}
                      </span>
                    )}
                    <p className="text-xs font-bold text-[#1E254D] leading-snug">{prod.name}</p>
                    <p className="text-[10px] text-[#6A739C] line-clamp-2 mt-0.5">{prod.description}</p>
                    <p className="font-pixel text-[8.5px] text-emerald-600 mt-1">FREE ♡</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Interactive Product Inspector (Rotate, Color Variations, Qty, Add to Basket / Buy) */}
          <div className="lg:col-span-5 p-5 bg-white/85 overflow-y-auto flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              {/* Interactive Inspection Pedestal */}
              <div className="p-4 rounded-3xl bg-gradient-to-b from-[#FFFBF6] via-[#FFF4FA] to-[#F5F0FF] border-2 border-[#E8D2A6] flex flex-col items-center gap-2 relative">
                <span className="font-pixel text-[8px] text-[#B88B4A] uppercase flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> PRODUCT INSPECTION PEDESTAL
                </span>
                <div className="py-2">
                  <StationeryPixelSprite
                    spriteKey={selectedProduct.spriteKey}
                    color={selectedVariant.hex}
                    size={96}
                    rotationDeg={rotationDeg}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setRotationDeg((d) => (d + 90) % 360)}
                  className="px-3 py-1 rounded-full bg-white border border-[#E8D2A6] text-[10px] font-bold text-[#263052] flex items-center gap-1 hover:bg-[#FFF8F0]"
                >
                  <RotateCw className="w-3 h-3 text-[#B88B4A]" /> Rotate Preview ({rotationDeg}°)
                </button>
              </div>

              <div>
                <h3 className="font-pixel text-xs text-[#1E254D]">{selectedProduct.name}</h3>
                <p className="text-xs text-[#54608C] mt-1 leading-relaxed">
                  {selectedProduct.description}
                </p>
                <p className="text-[11px] font-semibold text-[#8E6DE0] mt-1">
                  Details: {selectedProduct.details}
                </p>
              </div>

              {/* Color & Finish Variations */}
              <div>
                <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                  Color / Finish: <span className="text-[#1E254D]">{selectedVariant.label}</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProduct.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`px-2.5 py-1.5 rounded-xl border-2 text-[10px] font-bold flex items-center gap-1.5 transition ${
                        selectedVariant.id === v.id
                          ? 'bg-[#FFF0F7] border-[#FF6FAD]'
                          : 'bg-white border-gray-200 hover:border-[#DFC088]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-[#263052]/25"
                        style={{ backgroundColor: v.hex }}
                      />
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity & Price */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#FFFBF6] border border-[#F2E4CE]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#6A739C]">Qty:</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-1.5 rounded-lg bg-white border border-gray-200"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-pixel text-xs w-6 text-center">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(9, q + 1))}
                    className="p-1.5 rounded-lg bg-white border border-gray-200"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="font-pixel text-xs text-emerald-600">FREE ♡</span>
              </div>

              {feedback && (
                <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" /> {feedback}
                </div>
              )}
            </div>

            {/* Add to Basket + Instant FREE COLLECT */}
            <div className="space-y-2 pt-2 border-t border-[#F2E4CE]">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onAddToBasket(selectedProduct, selectedVariant, qty);
                    setFeedback(`Added ${qty}× ${selectedProduct.name} to Free Basket!`);
                  }}
                  className="flex-1 py-2.5 rounded-2xl bg-[#FF6FAD] hover:bg-[#ef5c9c] text-white font-pixel text-[9px] flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Add to Basket
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const ok = onQuickBuy(selectedProduct, selectedVariant, qty);
                    if (ok) {
                      setFeedback(`Collected ${qty}× ${selectedProduct.name} FREE into Study Room & Art Studio ♡`);
                    }
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-[#1E254D] hover:bg-[#303B60] text-white font-pixel text-[9px]"
                >
                  FREE COLLECT
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
