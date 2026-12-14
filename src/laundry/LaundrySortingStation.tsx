import React from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { LaundryBasket } from './LaundryBasket';
import {
  LAUNDRY_BASKET_CATEGORIES,
  LaundryBasketCategoryId,
} from './LaundryInventory';
import { useLaundry } from './LaundryWorkflow';

const QUICK_WARDROBE_LOADS: {
  name: string;
  category: LaundryBasketCategoryId;
  color: string;
}[] = [
  { name: 'Pink Knit Sweater', category: 'colors', color: '#FF9FCB' },
  { name: 'White Cotton Blouse', category: 'whites', color: '#FFF8F5' },
  { name: 'Midnight Denim Jeans', category: 'darks', color: '#475569' },
  { name: 'Pastel Party Silk Dress', category: 'delicates', color: '#CDBBFF' },
  { name: 'Gym Co-ord Set', category: 'gym-clothes', color: '#7CE0B8' },
  { name: 'Spa Bath Towel', category: 'towels', color: '#A8D8FF' },
  { name: 'Cloud Pastel Bedsheet', category: 'bedsheets', color: '#FFE6F2' },
];

export const LaundrySortingStation: React.FC = () => {
  const { pushToast } = useApartment();
  const {
    laundry,
    setSimulationMode,
    addWornOutfitToHamper,
    sortGarmentToBasket,
    sortAllDirtyGarments,
    loadBasketIntoWasher,
    setActiveTab,
  } = useLaundry();

  const dirtyHamper = laundry.garments.filter((g) => g.stage === 'dirty-hamper');

  return (
    <div className="space-y-4">
      {/* Casual vs Realistic Wardrobe Laundry Mode */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF0F7] to-[#EBF6FF] border border-[#FF9FCB]/60 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-pixel text-[10px] text-[#FF6FAD]">WARDROBE LAUNDRY MODE</p>
          <p className="text-[10px] text-[#54608C]">
            {laundry.simulationMode === 'casual'
              ? 'Casual Mode: All outfits stay ready in Wardrobe; add & wash laundry whenever you enjoy!'
              : 'Realistic Mode: Worn clothes queue into your hamper to be washed & returned fresh (never permanently removed!).'}
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setSimulationMode('casual')}
            className={`px-3 py-1.5 rounded-xl font-bold text-[10px] border ${
              laundry.simulationMode === 'casual'
                ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                : 'bg-white border-[#D9EEFF]'
            }`}
          >
            Casual Mode
          </button>
          <button
            type="button"
            onClick={() => setSimulationMode('realistic')}
            className={`px-3 py-1.5 rounded-xl font-bold text-[10px] border ${
              laundry.simulationMode === 'realistic'
                ? 'bg-[#5BA4E6] text-white border-[#5BA4E6]'
                : 'bg-white border-[#D9EEFF]'
            }`}
          >
            Realistic Mode
          </button>
        </div>
      </div>

      {/* Dirty Hamper + Quick Collect from Wardrobe */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#FF9FCB]/50 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-pixel text-[10px] text-[#303B60]">
            DIRTY LAUNDRY HAMPER ({dirtyHamper.length} UNSORTED)
          </p>
          {dirtyHamper.length > 0 && (
            <button
              type="button"
              onClick={() => {
                sortAllDirtyGarments();
                pushToast('🧺', 'Sorted all dirty clothes into labeled pastel baskets!');
              }}
              className="px-3 py-1 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8.5px] flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" /> SORT ALL INTO BASKETS
            </button>
          )}
        </div>

        {dirtyHamper.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {dirtyHamper.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  sortGarmentToBasket(g.id);
                  pushToast('🧺', `Sorted "${g.name}" into its matching basket!`);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] hover:bg-[#FFEBF4] border border-[#FF9FCB]/50 text-[10px] font-bold flex items-center gap-1.5"
              >
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: g.color }} />
                {g.name} → Sort
              </button>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-[#6A739C]">
            Hamper is empty! Collect worn clothes or linens below to start a fresh load.
          </p>
        )}

        {/* Collect Clothes from Wardrobe / Bedroom */}
        <div className="pt-2 border-t border-[#FFEBF4] space-y-1.5">
          <p className="text-[10px] font-bold text-[#6A739C]">Collect Worn Clothes / Linens:</p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_WARDROBE_LOADS.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => {
                  addWornOutfitToHamper(item.name, item.category, item.color);
                  pushToast('👕', `Added ${item.name} to the dirty hamper!`);
                }}
                className="px-2.5 py-1 rounded-xl bg-[#F7EFFF] hover:bg-[#E8D8FF] text-[10px] font-bold flex items-center gap-1"
              >
                <Plus className="w-3 h-3 text-[#FF6FAD]" /> {item.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 7 Labeled Pastel Sorting Baskets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {LAUNDRY_BASKET_CATEGORIES.map((cat) => (
          <LaundryBasket
            key={cat.id}
            category={cat}
            items={laundry.garments.filter(
              (g) => g.stage === 'sorted-basket' && g.category === cat.id
            )}
            onTransferToWasher={() => {
              const res = loadBasketIntoWasher(cat.id);
              pushToast(res.ok ? '🫧' : '💡', res.message);
              if (res.ok) setActiveTab('washer');
            }}
          />
        ))}
      </div>
    </div>
  );
};
