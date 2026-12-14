import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Coffee, Sparkles, UtensilsCrossed, X, CupSoda } from 'lucide-react';
import {
  CAFE_FULL_MENU,
  CUP_SIZE_OPTIONS,
  CafeCategory,
  CafeMenuItem,
  CafeOrderCustomization,
  DEFAULT_CUSTOMIZATION,
  MILK_OPTIONS,
  SYRUP_OPTIONS,
  TOPPING_OPTIONS,
} from './CafeData';

interface CafeMenuProps {
  onPlaceOrder: (item: CafeMenuItem, customization: CafeOrderCustomization) => void;
  onClose: () => void;
  initialCategory?: CafeCategory;
}

export const CafeMenu: React.FC<CafeMenuProps> = ({
  onPlaceOrder,
  onClose,
  initialCategory = 'coffee',
}) => {
  const [category, setCategory] = useState<CafeCategory>(initialCategory);
  const [selectedItem, setSelectedItem] = useState<CafeMenuItem>(
    () => CAFE_FULL_MENU.find((i) => i.category === initialCategory) ?? CAFE_FULL_MENU[0]
  );
  const [customization, setCustomization] = useState<CafeOrderCustomization>({
    ...DEFAULT_CUSTOMIZATION,
    iced: Boolean(selectedItem.defaultIced),
  });

  const visibleItems = CAFE_FULL_MENU.filter((i) => i.category === category);

  const handleSelectItem = (item: CafeMenuItem) => {
    setSelectedItem(item);
    setCustomization((prev) => ({
      ...prev,
      iced: Boolean(item.defaultIced),
      milk: item.id === 'espresso' || item.id === 'americano' || item.prepStyle === 'pour' ? 'No Milk' : prev.milk === 'No Milk' ? 'Oat Milk' : prev.milk,
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 14 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 10 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/75 via-[#FFE6F2] to-[#A8D8FF]/65 border-b border-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">☁️</span>
            <div>
              <h2 className="font-pixel text-sm sm:text-base text-[#303B60]">
                ☁️ SRIYA CLOUD CAFE ♡ · MENU
              </h2>
              <p className="text-[11px] text-[#303B60]/80 italic">
                “A little cloud of happiness in every cup.” — Browse coffee, chilled drinks &amp; bakery treats!
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white/95 text-[10px] font-bold text-[#FF6FAD] flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3" /> 100% FREE CAFÉ ♡
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/90 text-[#303B60] hover:bg-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="px-5 pt-3 pb-2 flex flex-wrap gap-2 border-b border-white/70 bg-white/50">
          {[
            { id: 'coffee' as const, label: 'Coffee (8)', icon: <Coffee className="w-3.5 h-3.5" /> },
            { id: 'drinks' as const, label: 'Other Drinks (7)', icon: <CupSoda className="w-3.5 h-3.5" /> },
            { id: 'food' as const, label: 'Pastries & Food (13)', icon: <UtensilsCrossed className="w-3.5 h-3.5" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setCategory(tab.id);
                const first = CAFE_FULL_MENU.find((i) => i.category === tab.id);
                if (first) handleSelectItem(first);
              }}
              className={`px-3.5 py-2 rounded-2xl font-pixel text-[10px] flex items-center gap-1.5 transition ${
                category === tab.id
                  ? 'bg-[#FF6FAD] text-white shadow-md'
                  : 'bg-white/90 text-[#303B60] border border-[#FF9FCB]/50 hover:bg-[#FFF0F7]'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Main Split: Menu Grid + Live Customizer */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 text-[#303B60]">
          {/* Menu Items Grid */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5 content-start">
            {visibleItems.map((item) => {
              const active = selectedItem.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectItem(item)}
                  className={`p-3 rounded-2xl text-left border-2 transition flex flex-col justify-between ${
                    active
                      ? 'bg-[#FFF0F7] border-[#FF6FAD] shadow-md scale-[1.01]'
                      : 'bg-white/90 border-white hover:border-[#FF9FCB]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{item.emoji}</span>
                    <span
                      className="w-4 h-4 rounded-full border border-[#303B60]/25"
                      style={{ backgroundColor: item.liquidColor }}
                    />
                  </div>
                  <div className="mt-2">
                    <p className="font-bold text-xs leading-tight">{item.name}</p>
                    <p className="text-[10px] text-[#6A739C] line-clamp-2 mt-0.5">
                      {item.description}
                    </p>
                  </div>
                  <span className="mt-2 inline-block text-[9px] font-pixel text-[#FF6FAD]">
                    FREE ♡
                  </span>
                </button>
              );
            })}
          </div>

          {/* Order Customizer Panel */}
          <div className="lg:col-span-5 rounded-3xl bg-white/92 border-2 border-[#FF9FCB]/60 p-4 flex flex-col justify-between space-y-3 shadow-inner">
            <div className="space-y-3">
              <div className="flex items-center gap-3 pb-2.5 border-b border-[#FFE6F2]">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border-2 border-white shadow-sm"
                  style={{ backgroundColor: `${selectedItem.accentColor}40` }}
                >
                  {selectedItem.emoji}
                </div>
                <div>
                  <span className="text-[9px] font-pixel text-[#FF6FAD] uppercase">
                    Customize Your Order
                  </span>
                  <h3 className="font-pixel text-sm text-[#303B60]">{selectedItem.name}</h3>
                  <p className="text-[11px] text-[#6A739C]">{selectedItem.description}</p>
                </div>
              </div>

              {selectedItem.isDrink ? (
                <>
                  {/* Cup Size */}
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#6A739C] mb-1">
                      1. Cup Size
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {CUP_SIZE_OPTIONS.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setCustomization((c) => ({ ...c, cupSize: sz }))}
                          className={`py-1.5 rounded-xl text-[11px] font-bold border transition ${
                            customization.cupSize === sz
                              ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                              : 'bg-[#FFF8F5] text-[#303B60] border-[#FFE0EE]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Hot / Iced */}
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#6A739C] mb-1">
                      2. Temperature
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCustomization((c) => ({ ...c, iced: false }))}
                        className={`py-1.5 rounded-xl text-[11px] font-bold border transition ${
                          !customization.iced
                            ? 'bg-[#FFB37B] text-[#303B60] border-[#F4A261]'
                            : 'bg-[#FFF8F5] text-[#6A739C] border-[#FFE0EE]'
                        }`}
                      >
                        🔥 Hot &amp; Steaming
                      </button>
                      <button
                        type="button"
                        onClick={() => setCustomization((c) => ({ ...c, iced: true }))}
                        className={`py-1.5 rounded-xl text-[11px] font-bold border transition ${
                          customization.iced
                            ? 'bg-[#A8D8FF] text-[#303B60] border-[#5BA4E6]'
                            : 'bg-[#FFF8F5] text-[#6A739C] border-[#FFE0EE]'
                        }`}
                      >
                        🧊 Iced &amp; Chilled
                      </button>
                    </div>
                  </div>

                  {/* Milk Choice */}
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#6A739C] mb-1">
                      3. Milk &amp; Foam
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {MILK_OPTIONS.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setCustomization((c) => ({ ...c, milk: m }))}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border transition ${
                            customization.milk === m
                              ? 'bg-[#CDBBFF] text-[#303B60] border-[#8E6DE0]'
                              : 'bg-[#FFF8F5] text-[#6A739C] border-[#E8E0FF]'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Syrup */}
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#6A739C] mb-1">
                      4. Flavor Syrup
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {SYRUP_OPTIONS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setCustomization((c) => ({ ...c, syrup: s }))}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border transition ${
                            customization.syrup === s
                              ? 'bg-[#FF9FCB] text-[#303B60] border-[#FF6FAD]'
                              : 'bg-[#FFF8F5] text-[#6A739C] border-[#FFE0EE]'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-3 rounded-2xl bg-[#FFF8F5] border border-[#FFE0EE] text-[11px] space-y-1">
                  <p className="font-bold text-[#FF6FAD]">Bakery Fresh Preparation 🥐</p>
                  <p className="text-[#6A739C]">
                    Warmed gently in our pastel café oven and plated on a ceramic tray with napkins &amp; optional sweet garnish.
                  </p>
                </div>
              )}

              {/* Toppings */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#6A739C] mb-1">
                  {selectedItem.isDrink ? '5. Toppings' : 'Garnish & Topping'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TOPPING_OPTIONS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setCustomization((c) => ({ ...c, topping: t }))}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border transition ${
                        customization.topping === t
                          ? 'bg-[#FFE082] text-[#303B60] border-[#E8B84E]'
                          : 'bg-[#FFF8F5] text-[#6A739C] border-[#FFE0EE]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dine-In vs Takeaway */}
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setCustomization((c) => ({ ...c, takeaway: false }))}
                  className={`py-1.5 rounded-xl text-[11px] font-bold border ${
                    !customization.takeaway
                      ? 'bg-[#303B60] text-white border-[#303B60]'
                      : 'bg-white text-[#303B60] border-[#D9EEFF]'
                  }`}
                >
                  🍽️ Dine In Café
                </button>
                <button
                  type="button"
                  onClick={() => setCustomization((c) => ({ ...c, takeaway: true }))}
                  className={`py-1.5 rounded-xl text-[11px] font-bold border ${
                    customization.takeaway
                      ? 'bg-[#5BA4E6] text-white border-[#5BA4E6]'
                      : 'bg-white text-[#303B60] border-[#D9EEFF]'
                  }`}
                >
                  🛍️ Cute Takeaway
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onPlaceOrder(selectedItem, customization)}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#FF6FAD] via-[#FF8FC0] to-[#9B7EDE] text-white font-pixel text-xs shadow-lg hover:brightness-105 transition"
            >
              PLACE FREE ORDER &amp; BREW ♡
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
