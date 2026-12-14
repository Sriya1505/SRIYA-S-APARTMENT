import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Minus, Plus, ShoppingBag, Sparkles, Trash2, X } from 'lucide-react';
import { MallBagEntry, getMallStoreMeta } from './StoreInventory';

interface ShoppingBagProps {
  entries: MallBagEntry[];
  onChangeQty: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onConfirmAll: () => void;
  onClose: () => void;
}

const DESTINATION_LABELS: Record<string, string> = {
  fashion: '→ Apartment Walk-In Wardrobe',
  shoes: '→ Character Footwear & Wardrobe',
  beauty: '→ Luxury Beauty Studio',
  electronics: '→ Home Tech & Apartment Inventory',
  bookstore: '→ Study Room Personal Library',
  decor: '→ Apartment Edit Room Inventory',
  grocery: '→ Kitchen Fridge, Freezer & Pantry',
};

export const ShoppingBagModal: React.FC<ShoppingBagProps> = ({
  entries,
  onChangeQty,
  onRemove,
  onConfirmAll,
  onClose,
}) => {
  const totalCount = entries.reduce((sum, e) => sum + e.qty, 0);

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
        className="w-full max-w-2xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[86vh] text-[#303B60]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/80 via-[#CDBBFF]/65 to-[#A8D8FF]/75 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#303B60]" />
            <div>
              <h2 className="font-pixel text-sm text-[#303B60]">
                SRIYA’S MALL SHOPPING BAG ({totalCount})
              </h2>
              <p className="text-[11px] text-[#303B60]/80">
                100% Free Shopping — Confirmed items sync straight to your Apartment!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/90 text-[#303B60]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Bag Contents */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-2.5">
          {entries.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-4xl">🛍️</p>
              <p className="font-pixel text-xs text-[#FF6FAD]">YOUR SHOPPING BAG IS EMPTY</p>
              <p className="text-xs text-[#6A739C]">
                Walk into any of the 7 mall stores, inspect displays and add items for free ♡
              </p>
            </div>
          ) : (
            entries.map((entry) => {
              const store = getMallStoreMeta(entry.product.storeId);
              return (
                <div
                  key={entry.product.id}
                  className="p-3 rounded-2xl bg-white/95 border border-[#FF9FCB]/50 flex items-center justify-between gap-3 shadow-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border border-white shadow-sm"
                      style={{
                        backgroundColor: `${entry.selectedColor ?? entry.product.colorHex}45`,
                      }}
                    >
                      {entry.product.emoji}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-xs truncate">{entry.product.name}</p>
                      <p className="text-[10px] text-[#6A739C] truncate">
                        {store.shortName} ·{' '}
                        <span className="text-[#5BA4E6] font-semibold">
                          {DESTINATION_LABELS[entry.product.storeId]}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onChangeQty(entry.product.id, -1)}
                      className="p-1.5 rounded-lg bg-[#FFF0F7] text-[#303B60] hover:bg-[#FFE0EE]"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-pixel text-[10px]">{entry.qty}</span>
                    <button
                      type="button"
                      onClick={() => onChangeQty(entry.product.id, 1)}
                      className="p-1.5 rounded-lg bg-[#EBF6FF] text-[#303B60] hover:bg-[#D9EEFF]"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(entry.product.id)}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100 ml-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Confirm */}
        {entries.length > 0 && (
          <div className="px-5 py-4 bg-white/85 border-t border-white space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#6A739C] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#FF6FAD]" /> All {totalCount} items are 100% Free
              </span>
              <span className="font-pixel text-[11px] text-emerald-600">FREE ♡</span>
            </div>
            <button
              type="button"
              onClick={onConfirmAll}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#FF6FAD] via-[#9B7EDE] to-[#5BA4E6] text-white font-pixel text-xs shadow-lg flex items-center justify-center gap-2 hover:brightness-105 transition"
            >
              <CheckCircle2 className="w-4 h-4" /> CONFIRM SELECTION &amp; SEND TO APARTMENT ♡
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
