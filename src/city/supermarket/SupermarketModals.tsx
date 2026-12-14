import React, { useEffect, useState } from 'react';
import {
  Check,
  CupSoda,
  Minus,
  Plus,
  Receipt,
  ScanBarcode,
  ShoppingBasket,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { PixelGrocerySprite } from './PixelGroceryArt';
import {
  JuiceBarDrink,
  ORGANIC_JUICE_BAR_MENU,
  SUPERMARKET_DEPARTMENTS,
  SUPERMARKET_PRODUCTS,
  SupermarketDeptId,
  SupermarketPersistedState,
  SupermarketProduct,
  SupermarketReceipt,
} from './supermarketData';

export type SupermarketModalMode =
  | { type: 'aisle'; deptId: SupermarketDeptId }
  | { type: 'checkout' }
  | { type: 'juicebar' };

interface SupermarketModalsProps {
  mode: SupermarketModalMode;
  state: SupermarketPersistedState;
  basket: Record<string, number>;
  onSwitchDept: (deptId: SupermarketDeptId) => void;
  onAdjustBasket: (productId: string, delta: number) => void;
  onRemoveFromBasket: (productId: string) => void;
  onConfirmCheckout: () => SupermarketReceipt | null;
  onOrderJuice: (drink: JuiceBarDrink) => boolean;
  onOpenCheckout: () => void;
  onClose: () => void;
}

export const SupermarketModals: React.FC<SupermarketModalsProps> = ({
  mode,
  state,
  basket,
  onSwitchDept,
  onAdjustBasket,
  onRemoveFromBasket,
  onConfirmCheckout,
  onOrderJuice,
  onOpenCheckout,
  onClose,
}) => {
  const [confirmPayOpen, setConfirmPayOpen] = useState(false);
  const [scanningStage, setScanningStage] = useState<'idle' | 'scanning' | 'printed'>('idle');
  const [printedReceipt, setPrintedReceipt] = useState<SupermarketReceipt | null>(null);
  const [pendingDrink, setPendingDrink] = useState<JuiceBarDrink | null>(null);

  const basketItems = Object.entries(basket)
    .filter(([, q]) => q > 0)
    .map(([id, qty]) => ({ product: SUPERMARKET_PRODUCTS.find((p) => p.id === id)!, qty }))
    .filter((e) => Boolean(e.product));
  const basketCount = basketItems.reduce((s, e) => s + e.qty, 0);

  useEffect(() => {
    if (scanningStage !== 'scanning') return;
    const t = window.setTimeout(() => {
      const rec = onConfirmCheckout();
      if (rec) {
        setPrintedReceipt(rec);
        setScanningStage('printed');
      } else {
        setScanningStage('idle');
      }
      setConfirmPayOpen(false);
    }, 950);
    return () => window.clearTimeout(t);
  }, [scanningStage, onConfirmCheckout]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#263052]/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={() => scanningStage !== 'scanning' && onClose()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#F4FFF8] to-[#FFF4F8] border-2 border-[#DFC088] shadow-2xl overflow-hidden flex flex-col text-[#263052]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#E6F8EE] via-[#FFF8EE] to-[#FFE5F1] border-b border-[#DFC088]/60 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm">
              {mode.type === 'aisle'
                ? '🥬 BLOSSOM FRESH ORGANIC MARKET AISLES'
                : mode.type === 'juicebar'
                  ? '🍹 ORGANIC FRESH JUICE & SMOOTHIE BAR'
                  : '🧾 MARBLE CHECKOUT LANE · CASHIER AARAV'}
            </h2>
            <p className="text-[11px] text-[#5B6488]">
              {state.carrierMode === 'trolley' ? 'Champagne Shopping Trolley' : 'Pastel Handheld Basket'} ·{' '}
              {basketCount} item(s) · 100% FREE ♡
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white border border-[#58C482] text-[10px] font-bold text-[#3D9965]">
              100% FREE MARKET ♡
            </span>
            <button
              type="button"
              disabled={scanningStage === 'scanning'}
              onClick={onClose}
              className="p-2 rounded-xl bg-white border border-[#CBEBD6]"
              aria-label="Close Supermarket Modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        {mode.type === 'aisle' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Department Quick Switcher */}
            <div className="flex flex-wrap gap-1.5">
              {SUPERMARKET_DEPARTMENTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onSwitchDept(d.id)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                    mode.deptId === d.id
                      ? 'bg-[#263052] text-white border-[#263052]'
                      : 'bg-white border-[#E4EDE7] text-[#5B6488]'
                  }`}
                >
                  {d.shortLabel}
                </button>
              ))}
            </div>

            {(() => {
              const activeDept = SUPERMARKET_DEPARTMENTS.find((d) => d.id === mode.deptId) ?? SUPERMARKET_DEPARTMENTS[0];
              const deptProducts = SUPERMARKET_PRODUCTS.filter((p) => p.deptId === activeDept.id);
              return (
                <>
                  <div className="p-3.5 rounded-2xl bg-white border border-[#D4EFE0] flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-pixel text-[10px]" style={{ color: activeDept.accent === '#DFC088' ? '#9E7835' : activeDept.accent }}>
                        {activeDept.title.toUpperCase()}
                      </p>
                      <p className="text-xs text-[#5B6488]">{activeDept.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenCheckout}
                      className="px-3.5 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[8px] flex items-center gap-1.5 shadow-sm"
                    >
                      {state.carrierMode === 'trolley' ? <ShoppingCart className="w-3.5 h-3.5" /> : <ShoppingBasket className="w-3.5 h-3.5" />}
                      PACK &amp; COLLECT ({basketCount} FREE)
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {deptProducts.map((prod: SupermarketProduct) => {
                      const qty = basket[prod.id] ?? 0;
                      return (
                        <div
                          key={prod.id}
                          className={`p-3.5 rounded-2xl border-2 transition flex flex-col justify-between gap-2.5 ${
                            qty > 0 ? 'bg-[#F3FFF8] border-[#58C482]' : 'bg-white border-[#EAF0EC]'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-14 h-14 rounded-2xl bg-[#FFFDF9] border border-[#E6EFE9] flex items-center justify-center shrink-0">
                              <PixelGrocerySprite kind={prod.sprite} color={prod.colorHex} size={46} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-xs leading-tight">{prod.name}</p>
                              <p className="text-[10px] text-[#7A82A3]">{prod.unitLabel}</p>
                              <span className="inline-block text-[9px] font-bold text-[#3D9965] bg-[#EDFFF4] px-2 py-0.5 rounded-full mt-0.5">FREE ♡</span>
                            </div>
                          </div>
                          <p className="text-[11px] text-[#5B6488] leading-snug">{prod.description}</p>
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[10px] font-bold text-[#46A86E]">
                              {qty > 0 ? `In ${state.carrierMode}: ${qty}` : 'Fresh in stock'}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={qty === 0}
                                onClick={() => onAdjustBasket(prod.id, -1)}
                                className="w-7 h-7 rounded-lg bg-white border flex items-center justify-center disabled:opacity-35"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-5 text-center text-xs font-bold">{qty}</span>
                              <button
                                type="button"
                                onClick={() => onAdjustBasket(prod.id, 1)}
                                className="w-7 h-7 rounded-lg bg-[#58C482] text-white flex items-center justify-center"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {mode.type === 'juicebar' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {pendingDrink && (
              <div className="p-3.5 rounded-2xl bg-[#FFF6EB] border-2 border-[#DFC088] flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold">
                  Blend fresh <strong>{pendingDrink.name}</strong> (FREE)? Sriya will sip it right away!
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onOrderJuice(pendingDrink)) setPendingDrink(null);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[8px]"
                  >
                    BLEND &amp; SIP FREE
                  </button>
                  <button type="button" onClick={() => setPendingDrink(null)} className="px-3 py-2 rounded-xl bg-white border text-xs font-bold">Cancel</button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {ORGANIC_JUICE_BAR_MENU.map((drink) => (
                <div key={drink.id} className="p-4 rounded-2xl bg-white border-2 border-[#F2DCE6] flex flex-col justify-between gap-3 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-[#FFF8F5] border border-[#F2DCE6] flex items-center justify-center">
                      <PixelGrocerySprite kind="juice" color={drink.colorHex} size={44} />
                    </div>
                    <div>
                      <p className="font-bold text-sm">{drink.name}</p>
                      <span className="inline-block text-[9px] font-bold text-[#3D9965] bg-[#EDFFF4] px-2 py-0.5 rounded-full">FREE ♡</span>
                    </div>
                  </div>
                  <p className="text-xs text-[#5B6488]">{drink.description}</p>
                  <button
                    type="button"
                    onClick={() => setPendingDrink(drink)}
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-[#58C482] to-[#FF85B8] text-white font-pixel text-[8px] flex items-center justify-center gap-1.5"
                  >
                    <CupSoda className="w-3.5 h-3.5" /> ORDER FRESH DRINK (FREE)
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode.type === 'checkout' && (
          <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 space-y-3">
              {/* Digital Billing Screen + Barcode Scanner Animation */}
              <div className="p-4 rounded-3xl bg-white border-2 border-[#DFC088] space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-pixel text-[9px] text-[#263052] flex items-center gap-1.5">
                    <ScanBarcode className="w-4 h-4 text-[#58C482]" /> EXPRESS FREE CHECKOUT · {basketCount} ITEM(S)
                  </p>
                  <span className="text-xs font-bold text-[#3D9965]">100% FREE ♡</span>
                </div>

                {scanningStage === 'scanning' ? (
                  <div className="py-10 rounded-2xl bg-[#1C234B] text-white text-center space-y-2 border-2 border-[#58C482]">
                    <div className="w-40 h-1 bg-rose-400 mx-auto animate-pulse rounded-full" />
                    <p className="font-pixel text-[10px] text-[#8EEBC6]">SCANNING BARCODES · PACKING GROCERY BAGS...</p>
                    <p className="text-xs text-[#C8D0F0]">Cashier Aarav is packing your complimentary organic groceries ♡</p>
                  </div>
                ) : printedReceipt ? (
                  <div className="p-4 rounded-2xl bg-[#FFFDF4] border-2 border-dashed border-[#DFC088] space-y-2 text-center">
                    <p className="font-pixel text-[10px] text-[#459D69]">🧾 PACKING SLIP PRINTED · {printedReceipt.receiptNo}</p>
                    <p className="text-xs font-bold">{printedReceipt.summary}</p>
                    <p className="text-xs text-[#5B6488]">
                      Complimentary Delivery (FREE) · Groceries synced directly to Sriya’s Apartment Refrigerator &amp; Pantry!
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPrintedReceipt(null);
                        setScanningStage('idle');
                      }}
                      className="px-4 py-1.5 rounded-xl bg-[#263052] text-white font-pixel text-[8px]"
                    >
                      DONE
                    </button>
                  </div>
                ) : basketItems.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#6A739C] bg-[#F7FFF9] rounded-2xl border border-dashed border-[#CBEBD6]">
                    Your {state.carrierMode} is empty. Walk through our organic aisles to pick fresh produce, dairy, bakery &amp; pantry items!
                  </div>
                ) : (
                  <>
                    <div className="space-y-1.5 max-h-64 overflow-y-auto">
                      {basketItems.map(({ product, qty }) => (
                        <div key={product.id} className="p-2.5 rounded-xl bg-[#FFFDF9] border border-[#E8EFEA] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <PixelGrocerySprite kind={product.sprite} color={product.colorHex} size={34} />
                            <div className="min-w-0">
                              <p className="text-xs font-bold truncate">{product.name}</p>
                              <p className="text-[10px] text-[#46A86E] font-bold">FREE × {qty}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button type="button" onClick={() => onAdjustBasket(product.id, -1)} className="w-6 h-6 rounded-md bg-white border text-xs font-bold">-</button>
                            <span className="w-5 text-center text-xs font-bold">{qty}</span>
                            <button type="button" onClick={() => onAdjustBasket(product.id, 1)} className="w-6 h-6 rounded-md bg-white border text-xs font-bold">+</button>
                            <button type="button" onClick={() => onRemoveFromBasket(product.id)} className="p-1 text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {!confirmPayOpen ? (
                      <button
                        type="button"
                        onClick={() => setConfirmPayOpen(true)}
                        className="w-full py-3 rounded-2xl bg-[#58C482] text-white font-pixel text-[9px]"
                      >
                        COLLECT GROCERIES FREE ({basketCount} ITEMS)
                      </button>
                    ) : (
                      <div className="p-3 rounded-2xl bg-[#FFF6EB] border border-[#DFC088] space-y-2">
                        <p className="text-xs font-bold">
                          Pack &amp; deliver these {basketCount} complimentary groceries to Sriya’s Apartment Kitchen?
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setScanningStage('scanning')}
                            className="flex-1 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[8px] flex items-center justify-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" /> CONFIRM &amp; SCAN FREE
                          </button>
                          <button type="button" onClick={() => setConfirmPayOpen(false)} className="px-3 py-2 rounded-xl bg-white border text-xs font-bold">Cancel</button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#EBF9F0] to-[#FFF6EB] border border-[#DFC088] flex items-center justify-between gap-2">
                <div>
                  <p className="font-pixel text-[8px] text-[#3F9B66]">🌿 100% COMPLIMENTARY ORGANIC MARKET</p>
                  <p className="text-[11px] text-[#5B6488]">
                    Every grocery item &amp; fresh juice is completely FREE — all collected items stock Sriya’s Apartment Kitchen!
                  </p>
                </div>
                <span className="px-2.5 py-1.5 rounded-xl bg-[#58C482] text-white font-pixel text-[8px] shrink-0">
                  FREE ♡
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 p-4 rounded-2xl bg-white border border-[#D4EFE0]">
              <p className="font-pixel text-[9px] text-[#263052] flex items-center gap-1.5 mb-2">
                <Receipt className="w-3.5 h-3.5 text-[#58C482]" /> GROCERY COLLECTION LOG ({state.purchaseHistory.length})
              </p>
              {state.purchaseHistory.length === 0 ? (
                <p className="text-xs text-[#6A739C] py-8 text-center bg-[#F7FFF9] rounded-xl border border-dashed border-[#CBEBD6]">
                  Empty — your real grocery checkout receipts appear here once you collect groceries.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-72 overflow-y-auto">
                  {state.purchaseHistory.map((r) => (
                    <div key={r.id} className="p-2.5 rounded-xl bg-[#FFFDF9] border border-[#EFE2CA] flex justify-between gap-2 text-[11px]">
                      <div className="min-w-0">
                        <p className="font-bold truncate">{r.receiptNo} · {r.summary}</p>
                        <p className="text-[10px] text-[#7A82A3]">{r.itemCount} item(s) delivered to Apartment Kitchen</p>
                      </div>
                      <span className="font-pixel text-[8px] text-[#3F9B66] shrink-0">FREE ♡</span>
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
