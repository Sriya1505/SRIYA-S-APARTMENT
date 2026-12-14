import React, { useState } from 'react';
import {
  CheckCircle2,
  Palette,
  Receipt,
  ShoppingBag,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import {
  ArtBoutiquePersistedState,
  BOUTIQUE_ACHIEVEMENTS,
  BOUTIQUE_WORKSHOPS,
  BoutiqueBasketEntry,
  BoutiquePurchaseRecord,
  BoutiqueWorkshopDef,
} from './artBoutiqueData';
import { StationeryPixelSprite } from './StationeryPixelArt';

interface BoutiqueWorkshopsAndBagModalProps {
  initialTab?: 'checkout' | 'inventory' | 'history' | 'workshops';
  boutiqueState: ArtBoutiquePersistedState;
  basket: BoutiqueBasketEntry[];
  onRemoveFromBasket: (key: string) => void;
  onClearBasket: () => void;
  onConfirmCheckout: () => BoutiquePurchaseRecord | null;
  onCompleteWorkshop: (ws: BoutiqueWorkshopDef) => void;
  onClose: () => void;
}

export const BoutiqueWorkshopsAndBagModal: React.FC<BoutiqueWorkshopsAndBagModalProps> = ({
  initialTab = 'checkout',
  boutiqueState,
  basket,
  onRemoveFromBasket,
  onClearBasket,
  onConfirmCheckout,
  onCompleteWorkshop,
  onClose,
}) => {
  const [tab, setTab] = useState<'checkout' | 'inventory' | 'history' | 'workshops'>(initialTab);
  const [latestReceipt, setLatestReceipt] = useState<BoutiquePurchaseRecord | null>(null);
  const [activeWorkshop, setActiveWorkshop] = useState<BoutiqueWorkshopDef | null>(null);
  const [workshopStepIdx, setWorkshopStepIdx] = useState(0);

  const basketQty = basket.reduce((s, e) => s + e.qty, 0);

  const handleCheckout = () => {
    const rec = onConfirmCheckout();
    if (rec) setLatestReceipt(rec);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E254D]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFFBF6] via-[#FFF3F9] to-[#F1ECFF] border-2 border-[#E8D2A6] shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-[#263052]"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFE3F0] via-[#F7E9CF] to-[#E5F2FF] border-b border-[#E8D2A6] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm text-[#1E254D]">
              🎨 ART &amp; STATIONERY · FREE BASKET, INVENTORY &amp; WORKSHOPS
            </h2>
            <p className="text-[11px] text-[#54608C]">
              100% Free Collection · {boutiqueState.inventory.length + boutiqueState.customCreations.length} Owned Items ·{' '}
              {boutiqueState.unlockedAchievementIds.length}/{BOUTIQUE_ACHIEVEMENTS.length} Achievements
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/90">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 py-2.5 bg-white/75 border-b border-[#F2E4CE] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'checkout', label: `Free Basket (${basketQty})`, icon: ShoppingBag },
                { id: 'inventory', label: `My Stationery (${boutiqueState.inventory.length + boutiqueState.customCreations.length})`, icon: Sparkles },
                { id: 'history', label: `Collection Log (${boutiqueState.purchaseHistory.length})`, icon: Receipt },
                { id: 'workshops', label: 'Workshops & Badges', icon: Trophy },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    setLatestReceipt(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-pixel text-[8.5px] flex items-center gap-1 transition ${
                    tab === t.id
                      ? 'bg-[#FF6FAD] text-white shadow-sm'
                      : 'bg-white border border-[#F2E4CE] text-[#263052]'
                  }`}
                >
                  <Icon className="w-3 h-3" /> {t.label}
                </button>
              );
            })}
          </div>

          <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-700 font-pixel text-[8px]">
            100% FREE ♡
          </span>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {tab === 'checkout' && (
            <>
              {latestReceipt ? (
                <div className="max-w-md mx-auto p-5 rounded-3xl bg-white border-2 border-[#E8D2A6] shadow-lg text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                  <p className="font-pixel text-xs text-[#1E254D]">FREE COLLECTION SAVED ♡</p>
                  <div className="p-3.5 rounded-2xl bg-[#FFFBF6] border border-dashed border-[#DFC088] text-left text-xs space-y-1">
                    <p className="font-pixel text-[8.5px] text-[#B88B4A]">
                      COLLECTION #{latestReceipt.receiptNo}
                    </p>
                    <p className="font-bold">{latestReceipt.itemsSummary}</p>
                    <p className="text-[11px] text-emerald-600 font-bold">
                      Synced directly to Sriya&apos;s Study Room &amp; Art Studio · FREE ♡
                    </p>
                  </div>
                  <p className="text-xs text-[#54608C]">
                    Wrapped in champagne tissue paper and added directly to Sriya&apos;s Stationery Inventory!
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('inventory')}
                    className="px-4 py-2 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8.5px]"
                  >
                    View My Stationery Inventory
                  </button>
                </div>
              ) : basket.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#6A739C] bg-white/80 rounded-2xl border border-dashed border-[#DFC088]">
                  Your basket is empty. Walk to any ART &amp; STATIONERY shelf and click to browse &amp; collect for free!
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-2">
                    {basket.map((entry) => (
                      <div
                        key={entry.key}
                        className="p-3 rounded-2xl bg-white border border-[#F2E4CE] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <StationeryPixelSprite
                            spriteKey={entry.product.spriteKey}
                            color={entry.variant.hex}
                            size={38}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">{entry.product.name}</p>
                            <p className="text-[10px] text-[#6A739C]">
                              {entry.variant.label} · Qty {entry.qty}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-pixel text-[8.5px] text-emerald-600">
                            FREE ♡
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveFromBasket(entry.key)}
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-2xl bg-white border-2 border-[#E8D2A6] flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs space-y-0.5">
                      <p className="font-bold text-sm text-[#1E254D]">
                        Free Collection: <span className="text-emerald-600">{basketQty} item(s) · FREE ♡</span>
                      </p>
                      <p className="text-[11px] text-[#6A739C]">
                        Zero coins needed — syncs instantly to Sriya&apos;s Study Room &amp; Art Studio!
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={onClearBasket}
                        className="px-3 py-2 rounded-xl bg-gray-100 text-xs font-bold text-[#6A739C]"
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        onClick={handleCheckout}
                        className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#B88B4A] text-white font-pixel text-[9px] shadow-md"
                      >
                        FREE COLLECT ({basketQty})
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {tab === 'inventory' && (
            <div className="space-y-4">
              {boutiqueState.customCreations.length > 0 && (
                <div className="space-y-2">
                  <p className="font-pixel text-[9px] text-[#B88B4A]">
                    ✨ PERSONALIZED BESPOKE CREATIONS ({boutiqueState.customCreations.length})
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {boutiqueState.customCreations.map((c) => (
                      <div
                        key={c.id}
                        className="p-3 rounded-2xl border-2 flex items-center justify-between gap-2"
                        style={{ backgroundColor: c.coverColor, borderColor: c.foilColor }}
                      >
                        <div>
                          <p className="text-xs font-bold" style={{ color: c.foilColor }}>
                            {c.customName}&apos;s {c.kind} {c.stickerSet.join('')}
                          </p>
                          <p className="text-[10px] opacity-80 capitalize">Pattern: {c.coverPattern}</p>
                        </div>
                        <span className="font-pixel text-[8px] px-2 py-0.5 rounded-full bg-white/80">
                          CUSTOM ♡
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {boutiqueState.inventory.length === 0 && boutiqueState.customCreations.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#6A739C] bg-white/80 rounded-2xl border border-dashed border-[#DFC088]">
                  No stationery purchased yet! Browse any luxury section and complete checkout to collect items here ♡
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {boutiqueState.inventory.map((it) => (
                    <div
                      key={it.id}
                      className="p-3 rounded-2xl bg-white border border-[#F2E4CE] flex items-center gap-2.5"
                    >
                      <StationeryPixelSprite
                        spriteKey={it.spriteKey}
                        color={it.variantHex}
                        size={38}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{it.name}</p>
                        <p className="text-[10px] text-[#6A739C]">
                          {it.variantLabel} · Qty {it.qty}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-3">
              {boutiqueState.purchaseHistory.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#6A739C] bg-white/80 rounded-2xl border border-dashed border-[#DFC088]">
                  0 collections yet — collect any free stationery item to see your history here!
                </div>
              ) : (
                boutiqueState.purchaseHistory.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3.5 rounded-2xl bg-white border border-[#F2E4CE] flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#1E254D]">
                        Collection #{rec.receiptNo} · {rec.itemCount} item(s)
                      </p>
                      <p className="text-[10px] text-[#6A739C]">
                        {rec.itemsSummary} · {new Date(rec.dateISO).toLocaleString()}
                      </p>
                    </div>
                    <span className="font-pixel text-[8.5px] text-emerald-600 shrink-0">FREE ♡</span>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'workshops' && (
            <div className="space-y-4">
              {activeWorkshop ? (
                <div className="p-5 rounded-3xl bg-white border-2 border-[#FF9FCB] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-pixel text-[8.5px] text-[#FF6FAD]">{activeWorkshop.category}</p>
                      <h3 className="font-pixel text-xs text-[#1E254D]">{activeWorkshop.title}</h3>
                    </div>
                    <span className="font-pixel text-[9px] text-[#8E6DE0]">
                      STEP {workshopStepIdx + 1} / {activeWorkshop.steps.length}
                    </span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#FFF8FB] border border-[#FFE0EE] text-xs font-semibold leading-relaxed">
                    {activeWorkshop.steps[workshopStepIdx]}
                  </div>
                  <div className="flex justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveWorkshop(null)}
                      className="px-3.5 py-2 rounded-xl bg-gray-100 text-xs font-bold"
                    >
                      Leave
                    </button>
                    {workshopStepIdx + 1 < activeWorkshop.steps.length ? (
                      <button
                        type="button"
                        onClick={() => setWorkshopStepIdx((s) => s + 1)}
                        className="px-5 py-2 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
                      >
                        Complete Step →
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onCompleteWorkshop(activeWorkshop);
                          setActiveWorkshop(null);
                        }}
                        className="px-5 py-2 rounded-xl bg-emerald-500 text-white font-pixel text-[9px]"
                      >
                        Finish Workshop ✓
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {BOUTIQUE_WORKSHOPS.map((ws) => {
                    const done = boutiqueState.completedWorkshopIds.includes(ws.id);
                    return (
                      <div
                        key={ws.id}
                        className="p-3.5 rounded-2xl bg-white border border-[#F2E4CE] flex flex-col justify-between gap-2.5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-pixel text-[8px] text-[#B88B4A]">{ws.category}</span>
                            {done && (
                              <span className="text-[9px] font-bold text-emerald-600 flex items-center gap-0.5">
                                <CheckCircle2 className="w-3 h-3" /> Completed
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-[#1E254D] mt-0.5">{ws.title}</p>
                          <p className="text-[10px] text-[#6A739C] mt-0.5">{ws.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveWorkshop(ws);
                            setWorkshopStepIdx(0);
                          }}
                          className="w-full py-2 rounded-xl bg-[#8E6DE0] hover:bg-[#7b5ad1] text-white font-pixel text-[8.5px] flex items-center justify-center gap-1"
                        >
                          <Palette className="w-3.5 h-3.5" />
                          {done ? 'Replay Workshop' : 'Attend Free Workshop'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Achievements */}
              <div className="space-y-2">
                <p className="font-pixel text-[9px] text-[#8E6DE0]">BOUTIQUE ACHIEVEMENTS</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {BOUTIQUE_ACHIEVEMENTS.map((a) => {
                    const unlocked = boutiqueState.unlockedAchievementIds.includes(a.id);
                    return (
                      <div
                        key={a.id}
                        className={`p-3 rounded-2xl border text-xs ${
                          unlocked ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-[#F2E4CE]'
                        }`}
                      >
                        <p className="font-bold flex items-center gap-1">
                          {unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                          {a.title}
                        </p>
                        <p className="text-[10px] text-[#6A739C] mt-0.5">{a.description}</p>
                        <p className="text-[10px] font-bold text-emerald-600 mt-0.5">
                          {unlocked ? 'Badge Unlocked ✓' : 'Creative Milestone ♡'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
