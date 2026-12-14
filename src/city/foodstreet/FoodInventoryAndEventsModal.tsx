import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Package,
  Receipt,
  Sparkles,
  Trophy,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  FOOD_ACHIEVEMENTS,
  FoodInventoryItem,
  FoodStreetEventMode,
  FoodStreetPersistedState,
} from './foodStreetData';
import { PixelFoodSprite } from './PixelFoodArt';

interface FoodInventoryAndEventsModalProps {
  initialTab?: 'inventory' | 'transactions' | 'events' | 'photo';
  fsState: FoodStreetPersistedState;
  activeCarriedId: string | null;
  invitedFriendName: string | null;
  onSelectCarryItem: (item: FoodInventoryItem) => void;
  onConsumeItemNow: (item: FoodInventoryItem) => void;
  onPackToKitchen: (item: FoodInventoryItem) => void;
  onSelectEventMode: (mode: FoodStreetEventMode) => void;
  onSnapFoodPhoto: (caption: string) => void;
  onClose: () => void;
}

const EVENT_OPTIONS: {
  id: FoodStreetEventMode;
  title: string;
  desc: string;
  reqAchievement?: string;
}[] = [
  {
    id: 'night-market',
    title: 'Classic Blossom Night Market',
    desc: 'Glowing sakura lanterns, overhead fairy lights & cozy night dining.',
  },
  {
    id: 'weekend-bazaar',
    title: 'Weekend Night Market Bazaar',
    desc: 'Extra festive pennant garlands & lively market vibe.',
  },
  {
    id: 'birthday-setup',
    title: 'Birthday Dining Setup',
    desc: 'Pastel lavender tablecloths, fairy-light arches & celebration table decor.',
    reqAchievement: 'first-feast',
  },
  {
    id: 'food-festival',
    title: 'Blossom Food Festival Event',
    desc: 'Grand festival banners, golden sparkles & gourmet tasting celebration.',
    reqAchievement: 'cuisine-explorer',
  },
  {
    id: 'friends-party',
    title: "Friends' Dinner Party",
    desc: 'Festive banquet lighting for sharing meals with invited friends.',
    reqAchievement: 'social-diner',
  },
  {
    id: 'romantic-dinner',
    title: 'Romantic Candlelight Setup',
    desc: 'Blush tablecloths, glowing candles & dreamy fairy-light arches.',
    reqAchievement: 'food-photographer',
  },
];

export const FoodInventoryAndEventsModal: React.FC<FoodInventoryAndEventsModalProps> = ({
  initialTab = 'inventory',
  fsState,
  activeCarriedId,
  invitedFriendName,
  onSelectCarryItem,
  onConsumeItemNow,
  onPackToKitchen,
  onSelectEventMode,
  onSnapFoodPhoto,
  onClose,
}) => {
  const [tab, setTab] = useState<'inventory' | 'transactions' | 'events' | 'photo'>(initialTab);
  const [photoCaption, setPhotoCaption] = useState('');

  const totalInvQty = fsState.inventory.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141830]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-[#263052]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/85 via-[#CDBBFF]/75 to-[#A8D8FF]/85 border-b border-white flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm text-[#1E254D]">
              🧺 BLOSSOM FOOD BAG, ORDER HISTORY &amp; NIGHT MARKET EVENTS
            </h2>
            <p className="text-[11px] text-[#1E254D]/80">
              100% Free Night Market · {totalInvQty} Food Item{totalInvQty === 1 ? '' : 's'} ·{' '}
              {fsState.unlockedAchievementIds.length}/{FOOD_ACHIEVEMENTS.length} Achievements
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close food bag modal"
            className="p-2 rounded-xl bg-white/90 hover:bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 py-2.5 bg-white/75 border-b border-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'inventory', label: `Food Inventory (${totalInvQty})`, icon: UtensilsCrossed },
                { id: 'transactions', label: `Order Log (${fsState.transactions.length})`, icon: Receipt },
                { id: 'events', label: 'Events & Achievements', icon: Trophy },
                { id: 'photo', label: 'Food Photography', icon: Camera },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-3 py-1.5 rounded-xl font-pixel text-[8.5px] flex items-center gap-1 transition ${
                    tab === t.id
                      ? 'bg-[#FF6FAD] text-white shadow-sm'
                      : 'bg-white border border-[#FFE0EE] text-[#263052]'
                  }`}
                >
                  <Icon className="w-3 h-3" /> {t.label}
                </button>
              );
            })}
          </div>

          <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-700 font-pixel text-[8px]">
            ALL STALLS FREE ♡
          </span>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {tab === 'inventory' && (
            <>
              {fsState.inventory.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#6A739C] bg-white/80 rounded-2xl border border-dashed border-[#FF9FCB]">
                  Your Food Inventory is empty! Visit any of the 8 stalls along Blossom Food Street and order your favorite dishes ♡
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {fsState.inventory.map((item) => {
                    const isCarried = activeCarriedId === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`p-3.5 rounded-2xl bg-white border-2 shadow-sm flex flex-col justify-between gap-2.5 ${
                          isCarried ? 'border-[#FF6FAD] bg-[#FFF8FB]' : 'border-[#FFE0EE]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-1.5 rounded-xl bg-[#FFF8F5] border border-[#FFE0EE]">
                            <PixelFoodSprite spriteKey={item.spriteKey} size={42} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-[#1E254D] truncate">{item.name}</p>
                            <p className="text-[10px] text-[#6A739C]">
                              Qty: <strong>{item.qty}</strong> · {item.orderMode === 'dine-in' ? 'Dine-In' : 'Takeaway'} ·{' '}
                              {item.bitesLeft} {item.isDrink ? 'sips' : 'bites'} left
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectCarryItem(item);
                              onClose();
                            }}
                            className="flex-1 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8px]"
                          >
                            {isCarried ? 'Holding ✓' : 'Hold / Serve'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onConsumeItemNow(item)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#EBF6FF] text-[#1E254D] font-pixel text-[8px]"
                          >
                            {item.isDrink ? 'Sip Now' : 'Eat Now'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onPackToKitchen(item)}
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 font-pixel text-[8px] flex items-center gap-1"
                            title="Send takeaway ingredients to Apartment Kitchen"
                          >
                            <Package className="w-3 h-3" /> Home
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {tab === 'transactions' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="font-pixel text-[9px] text-[#8E6DE0]">
                  REAL ORDER LOG ({fsState.transactions.length})
                </p>
                {fsState.transactions.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#6A739C] bg-white/80 rounded-2xl border border-dashed border-[#CDBBFF]">
                    No orders yet — order any free dish across our 8 night market stalls to record your culinary journey!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {fsState.transactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="p-3 rounded-2xl bg-white border border-[#FFE0EE] flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#1E254D]">
                            {tx.stallName} ({tx.orderMode === 'dine-in' ? 'Dine-In' : 'Takeaway'})
                          </p>
                          <p className="text-[10px] text-[#6A739C]">
                            {tx.itemsSummary} · {new Date(tx.dateISO).toLocaleString()}
                          </p>
                        </div>
                        <span className="font-pixel text-[8.5px] text-emerald-600">FREE ♡</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'events' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="font-pixel text-[9px] text-[#FF6FAD] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> NIGHT MARKET EVENTS &amp; DINING SETUPS
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {EVENT_OPTIONS.map((ev) => {
                    const locked =
                      Boolean(ev.reqAchievement) &&
                      !fsState.unlockedAchievementIds.includes(ev.reqAchievement!);
                    const active = fsState.activeEventMode === ev.id;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        disabled={locked}
                        onClick={() => onSelectEventMode(ev.id)}
                        className={`p-3.5 rounded-2xl border-2 text-left transition ${
                          active
                            ? 'bg-[#FFF0F7] border-[#FF6FAD]'
                            : locked
                            ? 'bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed'
                            : 'bg-white border-[#FFE0EE] hover:border-[#FF9FCB]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-pixel text-[9px] text-[#1E254D]">{ev.title}</p>
                          {active && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FF6FAD] text-white text-[8px] font-pixel">
                              ACTIVE
                            </span>
                          )}
                          {locked && (
                            <span className="text-[9px] font-bold text-[#8E6DE0]">🔒 Unlock via Achievement</span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#6A739C] mt-1">{ev.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-pixel text-[9px] text-[#8E6DE0] flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5" /> FOOD COLLECTION ACHIEVEMENTS
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {FOOD_ACHIEVEMENTS.map((ach) => {
                    const unlocked = fsState.unlockedAchievementIds.includes(ach.id);
                    return (
                      <div
                        key={ach.id}
                        className={`p-3 rounded-2xl border flex items-start justify-between gap-2 ${
                          unlocked
                            ? 'bg-emerald-50/70 border-emerald-300'
                            : 'bg-white border-[#D9EEFF]'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-[#1E254D] flex items-center gap-1">
                            {unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                            {ach.title}
                          </p>
                          <p className="text-[10px] text-[#6A739C] mt-0.5">{ach.description}</p>
                          <p className="text-[10px] font-bold text-[#FF6FAD] mt-1">
                            Unlocks: {ach.unlocksText}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'photo' && (
            <div className="p-4 rounded-2xl bg-white border border-[#FFE0EE] space-y-4">
              <div className="flex items-center gap-2.5">
                <Camera className="w-5 h-5 text-[#FF6FAD]" />
                <div>
                  <p className="font-pixel text-xs text-[#1E254D]">📸 FOOD PHOTOGRAPHY MODE</p>
                  <p className="text-[11px] text-[#6A739C]">
                    Capture aesthetic night-market Polaroids of your dishes &amp; dining setup straight into Sriya&apos;s Blue iPhone 15 Gallery!
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#231F44] via-[#3A2F66] to-[#FF9FCB]/60 text-white flex flex-col items-center gap-3 border-2 border-[#FFE6F2]">
                <p className="font-pixel text-[9px] text-[#FFE082]">
                  🏮 BLOSSOM NIGHT MARKET · {fsState.activeEventMode.toUpperCase()}
                </p>
                <div className="flex items-center gap-3">
                  {fsState.inventory.slice(0, 3).map((it) => (
                    <div key={it.id} className="p-2 rounded-2xl bg-white/90">
                      <PixelFoodSprite spriteKey={it.spriteKey} size={46} />
                    </div>
                  ))}
                  {fsState.inventory.length === 0 && (
                    <span className="text-xs opacity-90">Lantern street view (order dishes to feature them in your flat-lay!)</span>
                  )}
                </div>
                {invitedFriendName && (
                  <p className="text-[11px] font-bold text-[#FFE6F2]">
                    Dining together with {invitedFriendName} ♡
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  placeholder="Write a cute Polaroid caption (e.g. Midnight Dosa & Waffles ♡)..."
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-[#FFF8F5] border border-[#FFE0EE] text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const cap =
                      photoCaption.trim() ||
                      `Blossom Food Street feast${invitedFriendName ? ` with ${invitedFriendName}` : ''} 🏮♡`;
                    onSnapFoodPhoto(cap);
                    setPhotoCaption('');
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#5BA4E6] text-white font-pixel text-[9px] flex items-center gap-1.5 shadow-sm"
                >
                  <Camera className="w-3.5 h-3.5" /> Snap &amp; Save to iPhone
                </button>
              </div>
              <p className="text-[10px] text-[#6A739C]">
                Photos taken at Blossom Food Street: <strong>{fsState.photosTaken}</strong> (Take 2 photos to unlock Night Market Photographer &amp; Romantic Candlelight Setup!)
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
