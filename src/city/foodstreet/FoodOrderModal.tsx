import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  CartEntry,
  FOOD_STREET_MENU,
  FoodMenuItem,
  FoodStallSpec,
  getDailySpecialIds,
} from './foodStreetData';
import { CookingStageAnimation, PixelFoodSprite } from './PixelFoodArt';

interface FoodOrderModalProps {
  stall: FoodStallSpec;
  unlockedAllEight: boolean;
  onConfirmPurchase: (params: {
    stall: FoodStallSpec;
    cart: CartEntry[];
    orderMode: 'dine-in' | 'takeaway';
  }) => boolean;
  onClose: () => void;
}

export const FoodOrderModal: React.FC<FoodOrderModalProps> = ({
  stall,
  unlockedAllEight,
  onConfirmPurchase,
  onClose,
}) => {
  const dailySpecials = useMemo(() => getDailySpecialIds(), []);
  const stallMenu = useMemo(
    () =>
      FOOD_STREET_MENU.filter(
        (m) => m.stallId === stall.id && (!m.festivalSpecial || unlockedAllEight || true)
      ),
    [stall.id, unlockedAllEight]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(stallMenu.map((m) => m.category)))],
    [stallMenu]
  );

  const [activeCategory, setActiveCategory] = useState('All');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [orderMode, setOrderMode] = useState<'dine-in' | 'takeaway'>('dine-in');

  // Live Cooking Stage State (only starts AFTER user confirms order!)
  const [cookingQueue, setCookingQueue] = useState<CartEntry[] | null>(null);
  const [cookingIdx, setCookingIdx] = useState(0);
  const [cookProgress, setCookProgress] = useState(0);
  const [animTick, setAnimTick] = useState(0);
  const [orderReady, setOrderReady] = useState(false);

  const filteredMenu = useMemo(
    () =>
      stallMenu.filter((item) => {
        if (activeCategory !== 'All' && item.category !== activeCategory) return false;
        if (dietFilter === 'veg' && !item.isVeg) return false;
        if (dietFilter === 'non-veg' && item.isVeg) return false;
        return true;
      }),
    [stallMenu, activeCategory, dietFilter]
  );

  const totalItemsCount = cart.reduce((sum, e) => sum + e.qty, 0);

  const addToCart = (item: FoodMenuItem) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.item.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: Math.min(9, next[idx].qty + 1) };
        return next;
      }
      return [...prev, { item, qty: 1 }];
    });
  };

  const updateCartQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.item.id === itemId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((c) => c.item.id !== itemId));
  };

  // Live cooking progress ticker when an order is confirmed
  useEffect(() => {
    if (!cookingQueue || orderReady) return;
    const tickId = window.setInterval(() => setAnimTick((t) => (t + 1) % 12), 260);
    const currentItem = cookingQueue[cookingIdx]?.item;
    const stepMs = Math.max(140, Math.round(((currentItem?.prepSeconds ?? 4) * 1000) / 20));
    const progId = window.setInterval(() => {
      setCookProgress((p) => {
        if (p >= 100) {
          if (cookingIdx + 1 < cookingQueue.length) {
            setCookingIdx((i) => i + 1);
            return 0;
          }
          setOrderReady(true);
          return 100;
        }
        return Math.min(100, p + 6);
      });
    }, stepMs);
    return () => {
      window.clearInterval(tickId);
      window.clearInterval(progId);
    };
  }, [cookingQueue, cookingIdx, orderReady]);

  const handleConfirm = () => {
    if (cart.length === 0) return;
    const ok = onConfirmPurchase({
      stall,
      cart,
      orderMode,
    });
    if (!ok) return;
    setCookingQueue(cart);
    setCookingIdx(0);
    setCookProgress(8);
    setOrderReady(false);
  };

  const currentCookingEntry = cookingQueue ? cookingQueue[cookingIdx] : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141830]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={() => {
        if (!cookingQueue || orderReady) onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-[#263052]"
      >
        {/* Header */}
        <div
          className="px-5 py-3.5 border-b border-white flex flex-wrap items-center justify-between gap-2"
          style={{
            background: `linear-gradient(90deg, ${stall.awningA}DD, #CDBBFFBB, #A8D8FFCC)`,
          }}
        >
          <div>
            <p className="font-pixel text-[8.5px] text-[#1E254D]/80 uppercase">
              {stall.vendorName} · {stall.vendorRole}
            </p>
            <h2 className="font-pixel text-xs sm:text-sm text-[#1E254D]">
              🏮 {stall.name}
            </h2>
            <p className="text-[11px] text-[#1E254D]/85">{stall.description}</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-2xl bg-white/95 border border-[#FF9FCB] font-pixel text-[9px] text-[#FF6FAD] shadow-sm">
              100% FREE ♡
            </span>
            {(!cookingQueue || orderReady) && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close stall menu"
                className="p-2 rounded-xl bg-white/90 hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* ==================== LIVE COOKING STAGE (AFTER CONFIRMING ORDER) ==================== */}
        {cookingQueue ? (
          <div className="p-6 flex flex-col items-center justify-center gap-4 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE6F2] text-[#FF6FAD] font-pixel text-[9px]">
              <Flame className="w-3.5 h-3.5" />
              {orderReady
                ? 'ORDER READY! FRESH FROM THE COUNTER ✨'
                : `${stall.vendorName.toUpperCase()} IS PREPARING YOUR ORDER (${cookingIdx + 1}/${cookingQueue.length})`}
            </div>

            {currentCookingEntry && (
              <CookingStageAnimation
                cookingAnim={currentCookingEntry.item.cookingAnim}
                tick={animTick}
                progressPct={orderReady ? 100 : cookProgress}
              />
            )}

            {/* Progress Bar */}
            <div className="w-full max-w-md space-y-1.5">
              <div className="flex justify-between text-[11px] font-bold">
                <span>
                  {orderReady
                    ? `${totalItemsCount} dish${totalItemsCount === 1 ? '' : 'es'} freshly prepared!`
                    : `Cooking: ${currentCookingEntry?.item.name} × ${currentCookingEntry?.qty}`}
                </span>
                <span className="text-[#FF6FAD] font-pixel text-[9px]">
                  {orderReady ? '100%' : `${cookProgress}%`}
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-white border border-[#FF9FCB] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#FF6FAD] via-[#CDBBFF] to-[#5BA4E6] transition-all duration-200"
                  style={{ width: `${orderReady ? 100 : cookProgress}%` }}
                />
              </div>
            </div>

            {/* Dish Summary Chips */}
            <div className="flex flex-wrap justify-center gap-2">
              {cookingQueue.map((entry, idx) => (
                <div
                  key={entry.item.id}
                  className={`px-3 py-1.5 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
                    orderReady || idx < cookingIdx
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : idx === cookingIdx
                      ? 'bg-[#FFF0F7] border-[#FF6FAD] text-[#1E254D]'
                      : 'bg-white border-gray-200 text-[#6A739C]'
                  }`}
                >
                  <PixelFoodSprite spriteKey={entry.item.spriteKey} size={24} />
                  <span>
                    {entry.item.name} × {entry.qty}
                  </span>
                  {(orderReady || idx < cookingIdx) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
              ))}
            </div>

            {orderReady ? (
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#5BA4E6] text-white font-pixel text-[10px] shadow-lg hover:brightness-105 flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                {orderMode === 'dine-in'
                  ? 'RECEIVE ORDER & FIND A DINING TABLE ♡'
                  : 'COLLECT TAKEAWAY BAG INTO INVENTORY 🥡'}
              </button>
            ) : (
              <p className="text-[11px] text-[#6A739C]">
                Watching {stall.vendorName} cook fresh to order — you&apos;ll receive your food as soon as it&apos;s ready!
              </p>
            )}
          </div>
        ) : (
          /* ==================== MENU & SHOPPING CART SPLIT VIEW ==================== */
          <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Menu Items */}
            <div className="lg:col-span-8 p-4 overflow-y-auto space-y-3 border-b lg:border-b-0 lg:border-r border-white">
              {/* Category + Veg/Non-Veg Filters */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-2.5 py-1 rounded-xl font-pixel text-[8.5px] transition ${
                        activeCategory === cat
                          ? 'bg-[#1E254D] text-white'
                          : 'bg-white border border-[#FFE0EE] text-[#263052]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex gap-1">
                  {(['all', 'veg', 'non-veg'] as const).map((df) => (
                    <button
                      key={df}
                      type="button"
                      onClick={() => setDietFilter(df)}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border ${
                        dietFilter === df
                          ? df === 'veg'
                            ? 'bg-emerald-500 text-white border-emerald-500'
                            : df === 'non-veg'
                            ? 'bg-rose-500 text-white border-rose-500'
                            : 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                          : 'bg-white border-gray-200 text-[#6A739C]'
                      }`}
                    >
                      {df === 'all' ? 'All' : df === 'veg' ? '● Veg' : '● Non-Veg'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Menu Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredMenu.map((item) => {
                  const isSpecial = dailySpecials.has(item.id);
                  const inCartQty = cart.find((c) => c.item.id === item.id)?.qty ?? 0;

                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-2xl bg-white border border-[#FFE0EE] hover:border-[#FF9FCB] shadow-sm flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="p-1.5 rounded-xl bg-[#FFF8F5] border border-[#FFE0EE]">
                          <PixelFoodSprite spriteKey={item.spriteKey} size={42} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`w-2.5 h-2.5 rounded-sm border shrink-0 flex items-center justify-center ${
                                item.isVeg ? 'border-emerald-600' : 'border-rose-600'
                              }`}
                              title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                                }`}
                              />
                            </span>
                            <p className="text-xs font-bold text-[#1E254D] leading-tight">
                              {item.name}
                            </p>
                          </div>
                          <p className="text-[10px] text-[#6A739C] mt-0.5 leading-snug">
                            {item.ingredients}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="font-pixel text-[8.5px] text-emerald-600">
                              FREE ♡
                            </span>
                            {isSpecial && (
                              <span className="px-1.5 py-0.5 rounded-md bg-[#FFE6F2] text-[#FF6FAD] text-[8.5px] font-bold flex items-center gap-0.5">
                                <Sparkles className="w-2.5 h-2.5" /> Chef’s Daily Pick
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[9.5px] font-semibold text-[#8E6DE0]">
                          {item.isVeg ? 'Veg' : 'Non-Veg'} · {item.prepSeconds}s cook
                        </span>
                        {inCartQty === 0 ? (
                          <button
                            type="button"
                            onClick={() => addToCart(item)}
                            className="px-3 py-1 rounded-xl bg-[#FF6FAD] hover:bg-[#ef5c9c] text-white font-pixel text-[8.5px] flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Add to Cart
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5 bg-[#FFF0F7] px-1.5 py-0.5 rounded-xl border border-[#FF9FCB]">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, -1)}
                              className="p-1 rounded-lg bg-white text-[#263052]"
                              aria-label={`Decrease ${item.name}`}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-pixel text-[9.5px] px-1">{inCartQty}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, 1)}
                              className="p-1 rounded-lg bg-[#FF6FAD] text-white"
                              aria-label={`Increase ${item.name}`}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Shopping Cart & Checkout */}
            <div className="lg:col-span-4 p-4 bg-white/75 flex flex-col justify-between gap-3 overflow-y-auto">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-pixel text-[10px] text-[#1E254D] flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-[#FF6FAD]" /> ORDER CART ({totalItemsCount})
                  </h3>
                  {cart.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCart([])}
                      className="text-[10px] font-bold text-rose-500 hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Dine-In vs Takeaway Toggle */}
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#FFF8F5] border border-[#FFE0EE]">
                  <button
                    type="button"
                    onClick={() => setOrderMode('dine-in')}
                    className={`py-1.5 rounded-xl font-pixel text-[8.5px] flex items-center justify-center gap-1 transition ${
                      orderMode === 'dine-in'
                        ? 'bg-[#FF6FAD] text-white shadow-sm'
                        : 'text-[#6A739C]'
                    }`}
                  >
                    <UtensilsCrossed className="w-3 h-3" /> Dine-In
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderMode('takeaway')}
                    className={`py-1.5 rounded-xl font-pixel text-[8.5px] flex items-center justify-center gap-1 transition ${
                      orderMode === 'takeaway'
                        ? 'bg-[#5BA4E6] text-white shadow-sm'
                        : 'text-[#6A739C]'
                    }`}
                  >
                    <Package className="w-3 h-3" /> Takeaway
                  </button>
                </div>

                {/* Cart Items */}
                {cart.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#6A739C] bg-white rounded-2xl border border-dashed border-[#CDBBFF]">
                    Your cart is empty! Add delicious dishes from {stall.name} ♡
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {cart.map((entry) => (
                      <div
                        key={entry.item.id}
                        className="p-2.5 rounded-xl bg-white border border-[#FFE0EE] flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold truncate">{entry.item.name}</p>
                          <p className="text-[10px] text-emerald-600 font-bold">
                            Qty: {entry.qty} · FREE ♡
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(entry.item.id)}
                          aria-label={`Remove ${entry.item.name}`}
                          className="p-1.5 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Order Summary & Confirm / Cancel */}
              <div className="space-y-2.5 pt-3 border-t border-[#FFE0EE]">
                <div className="flex justify-between font-bold text-xs text-[#1E254D] px-1">
                  <span>Order Summary ({totalItemsCount} items)</span>
                  <span className="font-pixel text-[9px] text-emerald-600">FREE ♡</span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2.5 rounded-2xl bg-white border border-gray-200 font-pixel text-[8.5px] text-[#6A739C]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={cart.length === 0}
                    className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#5BA4E6] disabled:opacity-45 text-white font-pixel text-[9px] shadow-md hover:brightness-105"
                  >
                    Order &amp; Cook Free ({totalItemsCount})
                  </button>
                </div>
                <p className="text-[9.5px] text-[#6A739C] text-center">
                  Every Blossom Food Street dish &amp; drink is complimentary — watch {stall.vendorName} cook it fresh!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
