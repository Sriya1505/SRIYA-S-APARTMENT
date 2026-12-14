import React from 'react';
import { motion } from 'framer-motion';
import {
  ChefHat,
  Coffee,
  GlassWater,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { useKitchen } from '../kitchen/CookingController';
import { FoodRenderer } from '../kitchen/FoodRenderer';
import { DiningModalTab, useDining } from './DiningInteractionSystem';
import {
  BUFFET_TABLEWARE_ITEMS,
  CAFE_CORNER_ITEMS,
  CENTREPIECE_OPTIONS,
  CHAIR_COLOR_OPTIONS,
  CUTLERY_STYLES,
  DINING_ARRANGEMENTS,
  GLASS_STYLES,
  PLATE_STYLES,
  TABLECLOTH_OPTIONS,
  TABLE_DESIGNS,
  TABLE_RUNNER_OPTIONS,
} from './TablewareSystem';

interface DiningStudioModalProps {
  onClose: () => void;
  onGoToKitchenCook: () => void;
  onGoToKitchenSink: () => void;
}

const TABS: { id: DiningModalTab; label: string }[] = [
  { id: 'dine', label: '🍽️ Dine & Serve' },
  { id: 'cafe', label: '☕ Café Corner' },
  { id: 'buffet', label: '🏺 Buffet & Tableware' },
  { id: 'style', label: '✨ Style & Ambiance' },
];

export const DiningStudioModal: React.FC<DiningStudioModalProps> = ({
  onClose,
  onGoToKitchenCook,
  onGoToKitchenSink,
}) => {
  const { state, setTimeOfDay, pushToast } = useApartment();
  const {
    servedDishes,
    dirtyDishesCount,
    inventory,
    drinkKitchenWater,
  } = useKitchen();
  const {
    dining,
    activeTab,
    setActiveTab,
    applyArrangement,
    updateDiningStyle,
    toggleBuffetOpen,
    toggleTablewareSlot,
    setFullTableware,
    clearTableware,
    prepareCafeItem,
    sipCafeDrink,
    eatDishAtDiningTable,
    useNapkin,
    cleanDiningTable,
  } = useDining();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/45 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#E6F4FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/75 via-[#FFE6F2] to-[#CDBBFF]/70 border-b border-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Utensils className="w-5 h-5 text-[#303B60] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-pixel text-xs sm:text-sm text-[#303B60] truncate">
                SRIYA&apos;S LUXURY DINING &amp; CAFÉ EXPERIENCE
              </h2>
              <p className="text-[11px] text-[#54608C] truncate">
                Connected live with your Kitchen · Free European café styling &amp; fine tableware ♡
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/85 hover:bg-white text-[#303B60]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-4 py-2.5 bg-white/85 border-b border-[#FF9FCB]/30 flex gap-1.5 overflow-x-auto no-scrollbar">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition ${
                activeTab === t.id
                  ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white shadow-sm'
                  : 'bg-[#FFF8F5] text-[#303B60] border border-[#FF9FCB]/40 hover:bg-[#FFEBF4]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1 text-xs text-[#303B60] space-y-4">
          {/* ==================== 1. DINE & SERVE (REAL KITCHEN SYNC) ==================== */}
          {activeTab === 'dine' && (
            <div className="space-y-4">
              {servedDishes.length === 0 ? (
                <div className="p-6 rounded-3xl bg-white border border-[#FF9FCB]/45 text-center space-y-2.5">
                  <p className="text-3xl">🍽️</p>
                  <p className="font-pixel text-xs">YOUR LUXURY DINING TABLE IS SET</p>
                  <p className="text-[#54608C] max-w-md mx-auto">
                    Cook any Indian meal, breakfast, snack, or dessert in your Kitchen — it automatically appears steaming on your ceramic plates here!
                  </p>
                  <button
                    type="button"
                    onClick={onGoToKitchenCook}
                    className="px-4 py-2 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] text-white font-pixel text-[10px] inline-flex items-center gap-1.5 shadow-sm"
                  >
                    <ChefHat className="w-4 h-4" /> WALK TO KITCHEN &amp; COOK
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {servedDishes.map((dish) => {
                    const pct = Math.round((dish.servingsLeft / Math.max(1, dish.totalServings)) * 100);
                    return (
                      <div
                        key={dish.id}
                        className="p-3.5 rounded-2xl bg-white border-2 border-[#FF9FCB]/50 flex items-center gap-3"
                      >
                        <FoodRenderer
                          stage="plated"
                          dishShape={dish.dishShape}
                          foodColor={dish.foodColor}
                          accentColor={dish.accentColor}
                          size={58}
                        />
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <p className="font-bold text-xs truncate">{dish.name}</p>
                          <div className="w-full h-2 rounded-full bg-[#FFEBF4] overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p className="text-[10px] text-[#6A739C]">
                            {dish.servingsLeft}/{dish.totalServings} servings left · {dish.quality}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              const res = eatDishAtDiningTable(dish.id);
                              pushToast('😋', res.message);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] text-white font-pixel text-[9px]"
                          >
                            EAT BITE / SERVING 😋
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Active Café Drink & Quick Dining Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-white border border-[#A8D8FF] space-y-2">
                  <p className="font-pixel text-[10px] text-[#3B82F6]">DRINKS &amp; TABLE ETIQUETTE</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        drinkKitchenWater();
                        pushToast('💧', 'Sipped chilled water from crystal glassware!');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#EBF6FF] hover:bg-[#D9EEFF] font-bold flex items-center gap-1"
                    >
                      <GlassWater className="w-3.5 h-3.5 text-[#5BA4E6]" /> Drink Water
                    </button>
                    {dining.activeCafeDrink ? (
                      <button
                        type="button"
                        onClick={() => pushToast(dining.activeCafeDrink!.emoji, sipCafeDrink())}
                        className="px-3 py-1.5 rounded-xl bg-[#FFEBF4] hover:bg-[#FFD6EA] font-bold"
                      >
                        {dining.activeCafeDrink.emoji} Sip {dining.activeCafeDrink.name} ({dining.activeCafeDrink.sipsLeft})
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTab('cafe')}
                        className="px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#FF9FCB]/50 font-bold flex items-center gap-1"
                      >
                        <Coffee className="w-3.5 h-3.5 text-[#FF6FAD]" /> Prepare Coffee / Tea
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        useNapkin();
                        pushToast('🎀', 'Used folded linen napkin neatly!');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#F7EFFF] font-bold"
                    >
                      🎀 Use Napkin
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#CDBBFF] space-y-2">
                  <p className="font-pixel text-[10px] text-[#FF6FAD]">CLEAR &amp; CLEAN TABLE</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        cleanDiningTable();
                        pushToast('✨', 'Wiped the luxury dining tabletop sparkling clean!');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold"
                    >
                      ✨ Clean Table {dining.tableNeedsCleaning ? '(Crumbs!)' : '✓'}
                    </button>
                    <button
                      type="button"
                      onClick={onGoToKitchenSink}
                      className="px-3 py-1.5 rounded-xl bg-[#F7EFFF] border border-[#CDBBFF] font-bold"
                    >
                      🫧 Return {dirtyDishesCount} Dirty Dish{dirtyDishesCount === 1 ? '' : 'es'} to Kitchen Sink
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 2. EUROPEAN CAFÉ BEVERAGE & PASTRY CORNER ==================== */}
          {activeTab === 'cafe' && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF0F7] to-[#EBF6FF] border border-[#FF9FCB]/50 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-pixel text-[10px] text-[#FF6FAD]">EUROPEAN CAFÉ &amp; BREAKFAST STATION</p>
                  <p className="text-[11px] text-[#54608C]">
                    Synced with your Kitchen Pantry (Milk: {inventory.milk?.quantity ?? 0}, Sugar: {inventory.sugar?.quantity ?? 0}, Butter: {inventory.butter?.quantity ?? 0})
                  </p>
                </div>
                {dining.activeCafeDrink && (
                  <button
                    type="button"
                    onClick={() => pushToast(dining.activeCafeDrink!.emoji, sipCafeDrink())}
                    className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
                  >
                    ENJOY {dining.activeCafeDrink.emoji} ({dining.activeCafeDrink.sipsLeft})
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CAFE_CORNER_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-white border border-[#D9EEFF] flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl shrink-0">{item.emoji}</span>
                      <div className="min-w-0">
                        <p className="font-bold text-xs truncate">{item.name}</p>
                        <p className="text-[10px] text-[#6A739C] leading-snug">{item.description}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const res = prepareCafeItem(item.id);
                        pushToast(item.emoji, res.message);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[8.5px] shrink-0"
                    >
                      PREPARE
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== 3. BUFFET CABINET & TABLEWARE ==================== */}
          {activeTab === 'buffet' && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-white border border-[#E8C58E] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-pixel text-[10px] text-[#303B60]">
                    GLASS-FRONT BUFFET CABINET ({dining.buffetOpen ? 'DOORS OPEN' : 'CLOSED'})
                  </p>
                  <p className="text-[10px] text-[#6A739C]">
                    Select fine plates, bowls, glassware, flatware &amp; linens to arrange onto your dining table
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={toggleBuffetOpen}
                    className="px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#E8C58E] font-bold text-[10px]"
                  >
                    {dining.buffetOpen ? 'Close Doors' : 'Open Cabinet'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFullTableware();
                      pushToast('🍽️', 'Arranged full fine-dining tableware onto the table!');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold text-[10px]"
                  >
                    Set Full Table
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearTableware();
                      pushToast('🏺', 'Cleared tableware neatly back into Buffet Cabinet!');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#F7EFFF] font-bold text-[10px]"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BUFFET_TABLEWARE_ITEMS.map((bw) => {
                  const placed = dining.placedTableware[bw.slot];
                  return (
                    <button
                      key={bw.id}
                      type="button"
                      onClick={() => {
                        toggleTablewareSlot(bw.slot);
                        pushToast(bw.emoji, placed ? `Stored ${bw.name} in Buffet` : `Placed ${bw.name} on Dining Table!`);
                      }}
                      className={`p-3 rounded-2xl border text-left flex items-center justify-between gap-2 transition ${
                        placed
                          ? 'bg-[#FFEBF4] border-[#FF6FAD]'
                          : 'bg-white border-[#D9EEFF] hover:border-[#FF9FCB]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xl">{bw.emoji}</span>
                        <div className="min-w-0">
                          <p className="font-bold text-xs truncate">{bw.name}</p>
                          <p className="text-[10px] text-[#6A739C] truncate">{bw.description}</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-lg bg-white text-[9px] font-bold shrink-0">
                        {placed ? 'On Table ✓' : 'Place →'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== 4. STYLE TABLE, CENTREPIECE & SPECIAL EXPERIENCES ==================== */}
          {activeTab === 'style' && (
            <div className="space-y-4">
              {/* 7 Complete Special Dining Experiences */}
              <div className="space-y-2">
                <p className="font-pixel text-[10px] text-[#FF6FAD] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> 7 SPECIAL DINING ARRANGEMENTS (100% FREE)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {DINING_ARRANGEMENTS.map((arr) => {
                    const active = dining.arrangementId === arr.id;
                    return (
                      <button
                        key={arr.id}
                        type="button"
                        onClick={() => {
                          applyArrangement(arr.id);
                          if (state.timeOfDay !== arr.recommendedTime) {
                            setTimeOfDay(arr.recommendedTime);
                          }
                          pushToast(arr.emoji, `Styled dining room for ${arr.label}!`);
                        }}
                        className={`p-3 rounded-2xl border text-left transition ${
                          active
                            ? 'bg-[#FFEBF4] border-[#FF6FAD] ring-2 ring-[#FF9FCB]/50'
                            : 'bg-white border-[#D9EEFF] hover:border-[#FF9FCB]'
                        }`}
                      >
                        <p className="font-bold text-xs">
                          {arr.emoji} {arr.label}
                        </p>
                        <p className="text-[10px] text-[#6A739C] mt-0.5 leading-tight">{arr.vibe}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mix & Match Table Design, Chairs, Cloth, Runner, Plates, Glasses, Cutlery, Centrepiece */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-white border border-[#D9EEFF] space-y-2">
                  <p className="font-pixel text-[10px]">TABLE DESIGN</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {TABLE_DESIGNS.map((td) => (
                      <button
                        key={td.id}
                        type="button"
                        onClick={() => updateDiningStyle({ tableDesign: td.id })}
                        className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-bold ${
                          dining.tableDesign === td.id
                            ? 'bg-[#FFEBF4] border-[#FF6FAD]'
                            : 'bg-[#FFF8F5] border-[#D9EEFF]'
                        }`}
                      >
                        {td.label}
                      </button>
                    ))}
                  </div>

                  <p className="font-pixel text-[10px] pt-2">CHAIR CUSHIONS</p>
                  <div className="flex flex-wrap gap-1.5">
                    {CHAIR_COLOR_OPTIONS.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => updateDiningStyle({ chairColorId: ch.id })}
                        className={`px-2 py-1 rounded-xl border text-[10px] font-bold flex items-center gap-1 ${
                          dining.chairColorId === ch.id
                            ? 'bg-[#EBF6FF] border-[#5BA4E6]'
                            : 'bg-white border-[#D9EEFF]'
                        }`}
                      >
                        <span className="w-3 h-3 rounded-full border border-[#303B60]/25" style={{ backgroundColor: ch.fill }} />
                        {ch.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#D9EEFF] space-y-2">
                  <p className="font-pixel text-[10px]">TABLECLOTH &amp; RUNNER</p>
                  <div className="flex flex-wrap gap-1.5">
                    {TABLECLOTH_OPTIONS.map((tc) => (
                      <button
                        key={tc.id}
                        type="button"
                        onClick={() => updateDiningStyle({ tableclothId: tc.id })}
                        className={`px-2 py-1 rounded-xl border text-[10px] font-bold ${
                          dining.tableclothId === tc.id
                            ? 'bg-[#FFEBF4] border-[#FF6FAD]'
                            : 'bg-[#FFF8F5] border-[#D9EEFF]'
                        }`}
                      >
                        {tc.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {TABLE_RUNNER_OPTIONS.map((tr) => (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() => updateDiningStyle({ runnerId: tr.id })}
                        className={`px-2 py-1 rounded-xl border text-[10px] font-bold flex items-center gap-1 ${
                          dining.runnerId === tr.id
                            ? 'bg-[#F7EFFF] border-[#9C83F0]'
                            : 'bg-white border-[#D9EEFF]'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: tr.color }} />
                        {tr.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#FF9FCB]/50 space-y-2">
                  <p className="font-pixel text-[10px]">TABLE CENTREPIECE &amp; CANDLES</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CENTREPIECE_OPTIONS.map((cp) => (
                      <button
                        key={cp.id}
                        type="button"
                        onClick={() => updateDiningStyle({ centrepiece: cp.id })}
                        className={`px-2.5 py-1.5 rounded-xl border text-left text-[10px] font-bold ${
                          dining.centrepiece === cp.id
                            ? 'bg-[#FFEBF4] border-[#FF6FAD]'
                            : 'bg-[#FFF8F5] border-[#D9EEFF]'
                        }`}
                      >
                        {cp.emoji} {cp.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => updateDiningStyle({ candlesLit: !dining.candlesLit })}
                      className={`flex-1 py-1.5 rounded-xl font-bold text-[10px] border ${
                        dining.candlesLit
                          ? 'bg-amber-50 border-amber-300 text-amber-800'
                          : 'bg-white border-[#D9EEFF]'
                      }`}
                    >
                      🕯️ Candles: {dining.candlesLit ? 'LIT ✨' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateDiningStyle({ curtainsOpen: !dining.curtainsOpen })}
                      className="flex-1 py-1.5 rounded-xl font-bold text-[10px] bg-[#EBF6FF] border border-[#A8D8FF]"
                    >
                      🪟 Curtains: {dining.curtainsOpen ? 'OPEN' : 'DRAWN'}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#CDBBFF] space-y-2">
                  <p className="font-pixel text-[10px]">PLATES, GLASSES &amp; CUTLERY</p>
                  <div className="flex flex-wrap gap-1">
                    {PLATE_STYLES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => updateDiningStyle({ plateStyle: p.id })}
                        className={`px-2 py-1 rounded-lg border text-[9.5px] font-bold ${
                          dining.plateStyle === p.id ? 'bg-[#FFEBF4] border-[#FF6FAD]' : 'bg-[#FFF8F5] border-[#D9EEFF]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {GLASS_STYLES.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => updateDiningStyle({ glassStyle: g.id })}
                        className={`px-2 py-1 rounded-lg border text-[9.5px] font-bold ${
                          dining.glassStyle === g.id ? 'bg-[#EBF6FF] border-[#5BA4E6]' : 'bg-[#FFF8F5] border-[#D9EEFF]'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {CUTLERY_STYLES.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => updateDiningStyle({ cutleryStyle: c.id })}
                        className={`px-2 py-1 rounded-lg border text-[9.5px] font-bold ${
                          dining.cutleryStyle === c.id ? 'bg-[#F7EFFF] border-[#9C83F0]' : 'bg-[#FFF8F5] border-[#D9EEFF]'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
