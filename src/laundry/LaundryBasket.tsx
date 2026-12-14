import React from 'react';
import { LaundryBasketCategory } from './LaundryInventory';
import { LaundryGarmentItem } from './LaundryWorkflow';

interface LaundryBasketProps {
  category: LaundryBasketCategory;
  items: LaundryGarmentItem[];
  onTransferToWasher: () => void;
}

export const LaundryBasket: React.FC<LaundryBasketProps> = ({
  category,
  items,
  onTransferToWasher,
}) => {
  return (
    <div className="p-3 rounded-2xl bg-white border-2 border-[#D9EEFF] flex flex-col justify-between gap-2">
      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-1.5">
          <span
            className="w-6 h-6 rounded-lg border border-[#303B60]/20 flex items-center justify-center text-sm"
            style={{ backgroundColor: category.color }}
          >
            {category.emoji}
          </span>
          <span className="font-bold text-xs text-[#303B60]">{category.label}</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-[#FFF8F5] border border-[#FF9FCB]/40 text-[10px] font-bold">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-[10px] text-[#6A739C] italic">Empty pastel basket</p>
      ) : (
        <div className="flex flex-wrap gap-1">
          {items.map((it) => (
            <span
              key={it.id}
              className="px-2 py-0.5 rounded-lg bg-[#FFF8F5] border border-[#FF9FCB]/30 text-[9.5px] font-semibold truncate max-w-full"
            >
              {it.name}
            </span>
          ))}
        </div>
      )}

      <button
        type="button"
        disabled={items.length === 0}
        onClick={onTransferToWasher}
        className="w-full py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[8.5px] disabled:opacity-40"
      >
        TRANSFER TO WASHER 🫧
      </button>
    </div>
  );
};
