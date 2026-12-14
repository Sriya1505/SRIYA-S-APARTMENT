import React, { useMemo, useState } from 'react';
import { Eye, Heart, Search, Sparkles } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import {
  CLOTHING_CATALOG,
  ClothingItem,
  WARDROBE_CATEGORIES,
  WardrobeCategory,
} from './ClothingCatalog';
import { GarmentThumbnail } from './GarmentThumbnail';
import { useWardrobe } from './WardrobeContext';

interface FashionShopProps {
  onTryOnItem: (item: ClothingItem, color: string) => void;
}

export const FashionShop: React.FC<FashionShopProps> = ({ onTryOnItem }) => {
  const { pushToast } = useApartment();
  const { addFashionItemToWardrobe, collectionHistory } = useWardrobe();

  const [cat, setCat] = useState<'All' | WardrobeCategory>('All');
  const [search, setSearch] = useState('');
  const [selectedColorById, setSelectedColorById] = useState<Record<string, string>>({});

  const shopItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CLOTHING_CATALOG.filter((item) => {
      if (cat !== 'All' && item.category !== cat) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [cat, search]);

  return (
    <div className="space-y-3 text-[#303B60]">
      <div className="p-3 rounded-2xl bg-gradient-to-r from-[#FFEBF4] via-[#F7EFFF] to-[#E6F4FF] border border-[#FF9FCB]/60 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-pixel text-xs text-[#FF6FAD] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" /> SRIYA&apos;S FREE FASHION BOUTIQUE
          </div>
          <p className="text-[11px] opacity-75">
            Every outfit, shoe, bag, watch, jewelry piece &amp; accessory is 100% free — try on, collect &amp; wear anytime!
          </p>
        </div>
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search fashion..."
            className="pl-8 pr-3 py-1.5 rounded-xl bg-white border border-[#D9EEFF] text-xs w-44 focus:outline-none focus:border-[#FF6FAD]"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-nowrap sm:flex-wrap gap-1 overflow-x-auto pb-1">
        {(['All', ...WARDROBE_CATEGORIES] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-2 py-1 rounded-lg text-[10px] font-bold shrink-0 transition ${
              cat === c
                ? 'bg-[#303B60] text-white'
                : 'bg-white border border-[#D9EEFF] hover:bg-[#FFEBF4]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Free Boutique Collection Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[47vh] overflow-y-auto pr-1">
        {shopItems.map((item) => {
          const col = selectedColorById[item.id] ?? item.defaultColor;
          const isAccessory =
            item.category === 'Accessories' ||
            item.category === 'Watches' ||
            item.category === 'Necklaces' ||
            item.category === 'Earrings' ||
            item.category === 'Rings' ||
            item.category === 'Bracelets';

          return (
            <div
              key={item.id}
              className="p-3 rounded-2xl border-2 border-[#D9EEFF] hover:border-[#FF9FCB] bg-white flex flex-col justify-between gap-2"
            >
              <div className="flex items-start gap-2.5">
                <div className="w-14 h-14 rounded-2xl bg-[#FFF0F7] flex items-center justify-center shrink-0">
                  <GarmentThumbnail item={item} color={col} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <div className="font-bold text-xs truncate">{item.name}</div>
                    {item.isNewArrival && (
                      <span className="px-1.5 py-0.5 rounded bg-[#FF6FAD] text-white text-[8px] font-pixel shrink-0">
                        NEW
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] opacity-65">
                    {item.category} · {item.occasions.join(', ')}
                  </div>
                  <p className="text-[10px] opacity-75 line-clamp-2 mt-0.5">{item.description}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1">
                  {item.availableColors.slice(0, 5).map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => {
                        setSelectedColorById((prev) => ({ ...prev, [item.id]: hex }));
                        onTryOnItem(item, hex);
                      }}
                      className={`w-4 h-4 rounded-full border ${
                        col === hex ? 'border-[#303B60] scale-110' : 'border-[#303B60]/20'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onTryOnItem(item, col)}
                    className="px-2 py-1 rounded-lg bg-[#E6F4FF] text-[#303B60] text-[10px] font-bold flex items-center gap-1"
                  >
                    <Eye className="w-3 h-3" /> Try On
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = addFashionItemToWardrobe(item.id);
                      onTryOnItem(item, col);
                      pushToast('👗', res.message);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[8px] flex items-center gap-1"
                  >
                    <Heart className="w-2.5 h-2.5" />
                    {isAccessory ? 'ADD TO MY ACCESSORIES ♡' : 'ADD TO MY WARDROBE ♡'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {collectionHistory.length > 0 && (
        <div className="px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#D9EEFF] text-[10px] flex justify-between">
          <span>Recently Added: {collectionHistory[0].itemName}</span>
          <span className="font-mono text-[#FF6FAD]">{collectionHistory[0].collectedAt}</span>
        </div>
      )}
    </div>
  );
};
