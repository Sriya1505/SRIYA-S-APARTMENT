import React from 'react';
import { Heart, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { CatalogItemSprite, getCatalogItem } from './catalog';
import { CartCheckoutLine } from './CustomizationContext';

interface ShoppingCartProps {
  lines: CartCheckoutLine[];
  onUpdateQty: (catalogId: string, color: string, delta: number) => void;
  onRemove: (catalogId: string, color: string) => void;
  onClear: () => void;
  onCheckout: () => void;
}

export const ShoppingCart: React.FC<ShoppingCartProps> = ({
  lines,
  onUpdateQty,
  onRemove,
  onClear,
  onCheckout,
}) => {
  const totalQty = lines.reduce((sum, l) => sum + l.qty, 0);

  return (
    <div className="rounded-3xl p-4 bg-gradient-to-b from-[#FFF0F7] to-[#E6F4FF] border-2 border-[#FF9FCB]/60 text-[#303B60] flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-pixel text-xs">
          <ShoppingBag className="w-4 h-4 text-[#FF6FAD]" />
          <span>HOME BASKET ({totalQty})</span>
        </div>
        {lines.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-[10px] font-bold text-[#FF6FAD] hover:underline"
          >
            Clear Basket
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 max-h-[38vh] pr-0.5">
        {lines.length === 0 ? (
          <div className="py-8 text-center text-xs opacity-65 space-y-1">
            <div className="text-2xl">🏡</div>
            <p>Your furniture basket is empty.</p>
            <p className="text-[10px]">Pick any color &amp; add items straight to your home!</p>
          </div>
        ) : (
          lines.map((line) => {
            const meta = getCatalogItem(line.catalogId);
            if (!meta) return null;
            return (
              <div
                key={`${line.catalogId}-${line.color}`}
                className="p-2 rounded-2xl bg-white/95 border border-[#D9EEFF] flex items-center gap-2"
              >
                <div className="w-11 h-11 rounded-xl bg-[#F7EFFF] flex items-center justify-center p-1 shrink-0">
                  <svg viewBox={`0 0 ${meta.w} ${meta.h}`} className="max-h-9 max-w-full">
                    <CatalogItemSprite item={meta} color={line.color} />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[11px] truncate">{meta.name}</div>
                  <div className="text-[10px] opacity-70 flex items-center gap-1.5">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full border border-[#303B60]/40"
                      style={{ backgroundColor: line.color }}
                    />
                    <span>Qty: {line.qty}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(line.catalogId, line.color, -1)}
                    className="p-1 rounded-lg bg-[#F7EFFF] hover:bg-[#FFE4F0]"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="font-mono font-bold text-xs w-5 text-center">{line.qty}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(line.catalogId, line.color, 1)}
                    className="p-1 rounded-lg bg-[#F7EFFF] hover:bg-[#E6F4FF]"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(line.catalogId, line.color)}
                    className="p-1 rounded-lg text-[#FF6FAD] hover:bg-[#FFE4F0]"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="pt-2 border-t border-[#FF9FCB]/40 space-y-2">
        <button
          type="button"
          disabled={totalQty === 0}
          onClick={onCheckout}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] disabled:opacity-40 shadow-sm hover:brightness-105 transition flex items-center justify-center gap-1.5"
        >
          <Heart className="w-3.5 h-3.5" />
          {totalQty === 0 ? 'Select Furniture Above' : `ADD TO MY HOME ♡ (${totalQty})`}
        </button>
        <p className="text-[10px] opacity-65 text-center">
          Items go straight into Sriya&apos;s Furniture Inventory—open Edit Mode to place them anywhere!
        </p>
      </div>
    </div>
  );
};
