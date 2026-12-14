import React, { useMemo, useState } from 'react';
import {
  Award,
  Camera,
  Check,
  Compass,
  MapPin,
  Receipt,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { FlagshipProductSprite } from './FlagshipStoreProductArt';
import { PixelMallProductSprite } from './PixelMallProductArt';
import {
  DreamlightMallPersistedState,
  LUXURY_MALL_STORES,
  LuxuryMallFloor,
  LuxuryStoreSpec,
  MALL_ACHIEVEMENTS,
  MallCartEntry,
  MallEventId,
} from './luxuryMallData';

export type MallModalTab = 'directory' | 'bag' | 'events' | 'photo';

interface MallDirectoryAndBagModalProps {
  initialTab: MallModalTab;
  currentFloor: LuxuryMallFloor;
  state: DreamlightMallPersistedState;
  bag: MallCartEntry[];
  onGuideToStore: (store: LuxuryStoreSpec) => void;
  onEnterStore: (store: LuxuryStoreSpec) => void;
  onUpdateBagQty: (key: string, delta: number) => void;
  onRemoveBagItem: (key: string) => void;
  onConfirmCheckout: () => boolean;
  onSetEvent: (ev: MallEventId) => void;
  onClaimDailyAllowance: () => void;
  onSnapPhoto: (spot: string, caption: string, accent: string) => void;
  onClose: () => void;
}

const MALL_EVENTS: { id: MallEventId; label: string; emoji: string }[] = [
  { id: 'grand-atrium', label: 'Grand Luxury Atrium', emoji: '🏛️' },
  { id: 'seasonal-festival', label: 'Seasonal Shopping Festival', emoji: '🌸' },
  { id: 'birthday-gala', label: 'Birthday Celebration Gala', emoji: '🎂' },
  { id: 'fashion-show', label: 'Atrium Runway Fashion Show', emoji: '👗' },
  { id: 'product-launch', label: 'Tech & Beauty Product Launch', emoji: '✨' },
  { id: 'mall-concert', label: 'Evening Acoustic Mall Concert', emoji: '🎻' },
];

export const MallDirectoryAndBagModal: React.FC<MallDirectoryAndBagModalProps> = ({
  initialTab,
  currentFloor,
  state,
  bag,
  onGuideToStore,
  onEnterStore,
  onUpdateBagQty,
  onRemoveBagItem,
  onConfirmCheckout,
  onSetEvent,
  onClaimDailyAllowance: _onClaimDailyAllowance,
  onSnapPhoto,
  onClose,
}) => {
  const [tab, setTab] = useState<MallModalTab>(initialTab);
  const [search, setSearch] = useState('');
  const [floorFilter, setFloorFilter] = useState<'ALL' | LuxuryMallFloor>('ALL');
  const [hoveredStoreId, setHoveredStoreId] = useState<string | null>(null);
  const [confirmCheckoutOpen, setConfirmCheckoutOpen] = useState(false);

  const [photoSpot, setPhotoSpot] = useState<'Grand Atrium Fountain' | 'Glass Sky Balcony' | 'Luxury Fashion Runway'>('Grand Atrium Fountain');
  const [photoCaption, setPhotoCaption] = useState('Shopping day at Dreamlight Luxury Mall ✨🛍️');
  const [flash, setFlash] = useState(false);

  const filteredStores = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LUXURY_MALL_STORES.filter((s) => {
      if (floorFilter !== 'ALL' && s.floor !== floorFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    });
  }, [search, floorFilter]);

  const bagCount = bag.reduce((s, e) => s + e.qty, 0);
  const bagSubtotal = bag.reduce((s, e) => s + e.product.price * e.qty, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E254D]/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF4F8] to-[#F3F0FF] border-2 border-[#DFC088] shadow-2xl overflow-hidden flex flex-col text-[#263052]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFF6EB] via-[#FFE5F1] to-[#ECE4FF] border-b border-[#DFC088]/60 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm">🏛️ DREAMLIGHT LUXURY MALL · DIGITAL CONCIERGE</h2>
            <p className="text-[11px] text-[#5B6488]">
              12 Flagship Luxury Stores Across 3 Grand Floors · Currently on Floor {currentFloor}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#EDFFF4] border border-[#8ADAB0] text-xs font-bold text-[#2F855A] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#58C482]" /> VIP PLATINUM ♡
            </span>
            <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white border border-[#F2C7DB]" aria-label="Close Concierge">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 py-2 bg-white/85 border-b border-[#EFE0EC] flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setTab('directory')} className={`px-3 py-1.5 rounded-xl font-pixel text-[8px] flex items-center gap-1.5 ${tab === 'directory' ? 'bg-[#263052] text-white' : 'bg-white border'}`}>
            <Compass className="w-3.5 h-3.5" /> Digital Mall Directory (12)
          </button>
          <button type="button" onClick={() => setTab('bag')} className={`px-3 py-1.5 rounded-xl font-pixel text-[8px] flex items-center gap-1.5 ${tab === 'bag' ? 'bg-[#FF6FAD] text-white' : 'bg-white border'}`}>
            <ShoppingBag className="w-3.5 h-3.5" /> Shopping Bag ({bagCount}) &amp; Receipts
          </button>
          <button type="button" onClick={() => setTab('events')} className={`px-3 py-1.5 rounded-xl font-pixel text-[8px] flex items-center gap-1.5 ${tab === 'events' ? 'bg-[#8F70DB] text-white' : 'bg-white border'}`}>
            <Award className="w-3.5 h-3.5" /> Events &amp; Achievements
          </button>
          <button type="button" onClick={() => setTab('photo')} className={`px-3 py-1.5 rounded-xl font-pixel text-[8px] flex items-center gap-1.5 ${tab === 'photo' ? 'bg-[#58C482] text-white' : 'bg-white border'}`}>
            <Camera className="w-3.5 h-3.5" /> Mall Photo Mode
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {tab === 'directory' && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-[#7A82A3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search stores, fashion, Nike, Rolex, Sephora, dining, gelato..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-[#DFC088] text-xs outline-none"
                  />
                </div>
                {(['ALL', 1, 2, 3] as const).map((fl) => (
                  <button
                    key={String(fl)}
                    type="button"
                    onClick={() => setFloorFilter(fl)}
                    className={`px-3 py-2 rounded-xl font-pixel text-[8px] border ${
                      floorFilter === fl ? 'bg-[#263052] text-white border-[#263052]' : 'bg-white border-[#E6DCE4]'
                    }`}
                  >
                    {fl === 'ALL' ? 'ALL 3 FLOORS' : `FLOOR ${fl}`}
                  </button>
                ))}
              </div>

              {/* Interactive 3-Floor Mall Destination Map */}
              <div className="p-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#DFC088] shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="font-pixel text-[8px] text-[#263052]">
                    🗺️ INTERACTIVE 3-FLOOR ATRIUM MAP (CLICK ANY STORE TO GUIDE SRIYA)
                  </p>
                  <span className="text-[10px] font-bold text-[#9E7835]">
                    You are on Floor {currentFloor} · Central Atrium = Elevator &amp; Escalators
                  </span>
                </div>
                <svg viewBox="0 0 960 198" className="w-full h-auto block rounded-xl bg-[#FCF6F0] border border-[#EFE0CA]">
                  {([3, 2, 1] as LuxuryMallFloor[]).map((fl, rowIdx) => {
                    const rowY = 12 + rowIdx * 60;
                    const rowStores = LUXURY_MALL_STORES.filter((s) => s.floor === fl);
                    const isCurrent = fl === currentFloor;
                    return (
                      <g key={fl}>
                        <rect
                          x="8"
                          y={rowY}
                          width="944"
                          height="52"
                          rx="10"
                          fill={isCurrent ? '#FFF4F9' : '#FFFDF9'}
                          stroke={isCurrent ? '#FF6FAD' : '#DFC088'}
                          strokeWidth={isCurrent ? 2 : 1.2}
                        />
                        <text x="20" y={rowY + 30} fill={isCurrent ? '#C8437C' : '#6A739C'} fontFamily="'Silkscreen', monospace" fontSize="8">
                          F{fl}{isCurrent ? ' ★' : ''}
                        </text>
                        {/* Central Grand Atrium Hub */}
                        <rect x="436" y={rowY + 6} width="108" height="40" rx="8" fill="#EBF6FF" stroke="#75BDF5" strokeWidth="1.2" />
                        <text x="490" y={rowY + 29} textAnchor="middle" fill="#3B6EA5" fontFamily="'Silkscreen', monospace" fontSize="6.5">
                          {fl === 1 ? '⛲ FOUNTAIN' : '✨ ATRIUM'}
                        </text>
                        {/* Store Blocks Positioned Accurately Along Left & Right Concourses */}
                        {rowStores.map((st) => {
                          const mx = 62 + (st.x / 3200) * 876;
                          const mw = Math.max(66, (st.w / 3200) * 876);
                          const isMatch = filteredStores.some((fs) => fs.id === st.id);
                          const isHover = hoveredStoreId === st.id;
                          return (
                            <g
                              key={st.id}
                              className="cursor-pointer"
                              onMouseEnter={() => setHoveredStoreId(st.id)}
                              onMouseLeave={() => setHoveredStoreId(null)}
                              onClick={() => onGuideToStore(st)}
                            >
                              <rect
                                x={mx}
                                y={rowY + 7}
                                width={mw}
                                height="38"
                                rx="7"
                                fill={isHover ? '#FF6FAD' : isMatch ? st.wallTint : '#F5F2F7'}
                                stroke={isHover ? '#263052' : isMatch ? st.accent : '#DCD6E0'}
                                strokeWidth={isHover ? 2.2 : isMatch ? 1.6 : 1}
                                opacity={isMatch ? 1 : 0.42}
                              />
                              <text
                                x={mx + mw / 2}
                                y={rowY + 29}
                                textAnchor="middle"
                                fill={isHover ? '#FFFFFF' : '#263052'}
                                fontFamily="'Silkscreen', monospace"
                                fontSize="5.4"
                              >
                                {st.shortName.slice(0, 11)}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {filteredStores.map((st) => (
                  <div
                    key={st.id}
                    onMouseEnter={() => setHoveredStoreId(st.id)}
                    onMouseLeave={() => setHoveredStoreId(null)}
                    className={`p-3 rounded-2xl bg-white border transition flex flex-col justify-between gap-2 shadow-sm ${
                      hoveredStoreId === st.id ? 'border-[#FF6FAD] ring-2 ring-[#FFE0EE]' : 'border-[#EFE0EC] hover:border-[#DFC088]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-pixel text-[8px] px-2 py-0.5 rounded-md text-white" style={{ backgroundColor: st.accent === '#DFC088' ? '#263052' : st.accent }}>
                          FLOOR {st.floor} · {st.category.toUpperCase()}
                        </span>
                        <span className="text-[10px] font-bold text-[#46A86E]">● OPEN</span>
                      </div>
                      <p className="font-bold text-xs mt-1.5">{st.name}</p>
                      <p className="text-[10px] text-[#5B6488] mt-0.5">{st.description}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEnterStore(st)}
                        className="w-full py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[7.5px] flex items-center justify-center gap-1 hover:bg-[#E8579B] transition"
                      >
                        <ShoppingBag className="w-3 h-3" /> ENTER SHOP
                      </button>
                      <button
                        type="button"
                        onClick={() => onGuideToStore(st)}
                        className="w-full py-1.5 rounded-xl bg-[#FFF0F7] border border-[#FFADD1] text-[#C8437C] font-pixel text-[7.5px] flex items-center justify-center gap-1 hover:bg-[#263052] hover:text-white transition"
                      >
                        <MapPin className="w-3 h-3" /> GUIDE
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'bag' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 space-y-3">
                <div className="p-4 rounded-2xl bg-white border border-[#F0DCE8] space-y-3">
                  <div className="flex justify-between items-center">
                    <p className="font-pixel text-[9px] text-[#E8669E]">🛍️ UNIFIED MALL SHOPPING BAG</p>
                    <span className="text-xs font-bold text-[#263052]">
                      Subtotal: ${bagSubtotal.toLocaleString()} · <span className="text-[#2F855A]">VIP ✓</span>
                    </span>
                  </div>
                  {bag.length === 0 ? (
                    <p className="text-xs text-[#6A739C] py-8 text-center bg-[#FFF9FC] rounded-xl border border-dashed border-[#F2C7DB]">
                      Your shopping bag is empty. Visit SRIYA BOUTIQUE ♡, NIKE ♡, ROLEX, SEPHORA or any of our 12 luxury flagship stores!
                    </p>
                  ) : (
                    <>
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {bag.map((item) => (
                          <div key={item.key} className="p-2.5 rounded-xl bg-[#FFFDF9] border border-[#EFE0EC] flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {item.product.artKey ? (
                                <FlagshipProductSprite
                                  artKey={item.product.artKey}
                                  colorHex={item.colorHex}
                                  size={34}
                                />
                              ) : (
                                <PixelMallProductSprite
                                  storeId={item.product.storeId}
                                  colorHex={item.colorHex}
                                  productName={item.product.name}
                                  size={34}
                                />
                              )}
                              <div className="min-w-0">
                                <p className="text-xs font-bold truncate">{item.product.name}</p>
                                <p className="text-[10px] text-[#6A739C]">
                                  {item.colorLabel} · {item.size} · ${(item.product.price * item.qty).toLocaleString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button type="button" onClick={() => onUpdateBagQty(item.key, -1)} className="w-6 h-6 rounded-md bg-white border text-xs font-bold">-</button>
                              <span className="w-5 text-center text-xs font-bold">{item.qty}</span>
                              <button type="button" onClick={() => onUpdateBagQty(item.key, 1)} className="w-6 h-6 rounded-md bg-white border text-xs font-bold">+</button>
                              <button type="button" onClick={() => onRemoveBagItem(item.key)} className="p-1 text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                      {!confirmCheckoutOpen ? (
                        <button
                          type="button"
                          onClick={() => setConfirmCheckoutOpen(true)}
                          className="w-full py-2.5 rounded-2xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
                        >
                          CHECKOUT ({bagCount} ITEMS · ${bagSubtotal.toLocaleString()}) ♡
                        </button>
                      ) : (
                        <div className="p-3 rounded-xl bg-[#EDFFF4] border border-[#8ADAB0] space-y-2">
                          <p className="text-xs font-bold">
                            Confirm purchase of {bagCount} item(s) (${bagSubtotal.toLocaleString()} · VIP Card ✓) &amp; send to Sriya’s Apartment Inventories?
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (onConfirmCheckout()) setConfirmCheckoutOpen(false);
                              }}
                              className="flex-1 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[8px] flex items-center justify-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> CONFIRM CHECKOUT ✓
                            </button>
                            <button type="button" onClick={() => setConfirmCheckoutOpen(false)} className="px-3 py-2 rounded-xl bg-white border text-xs font-bold">Cancel</button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#EDFFF4] to-[#FFF0F7] border border-[#8ADAB0] flex items-center justify-between gap-2">
                  <div>
                    <p className="font-pixel text-[8px] text-[#2F855A]">✨ SRIYA’S VIP ALL-ACCESS PASS</p>
                    <p className="text-[11px] text-[#5B6488]">Every luxury boutique across all 3 floors is 100% complimentary — collect freely ♡</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 p-4 rounded-2xl bg-white border border-[#F0DCE8]">
                <p className="font-pixel text-[9px] text-[#263052] flex items-center gap-1.5 mb-2">
                  <Receipt className="w-3.5 h-3.5 text-[#C99438]" /> COLLECTION HISTORY ({state.purchaseHistory.length})
                </p>
                {state.purchaseHistory.length === 0 ? (
                  <p className="text-xs text-[#6A739C] py-8 text-center bg-[#FFFDF9] rounded-xl border border-dashed border-[#E6DCE4]">
                    Empty — your Dreamlight Mall collection receipts will appear here after checkout.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-72 overflow-y-auto">
                    {state.purchaseHistory.map((rec) => (
                      <div key={rec.id} className="p-2.5 rounded-xl bg-[#FFFDF9] border border-[#EFE2CA] flex justify-between gap-2 text-[11px]">
                        <div className="min-w-0">
                          <p className="font-bold truncate">{rec.receiptNo} · {rec.summary}</p>
                          <p className="text-[10px] text-[#7A82A3]">{rec.itemCount} item(s) · Synced to Apartment ✓</p>
                        </div>
                        <span className="font-bold text-[#2F855A] shrink-0">FREE ♡</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'events' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 p-4 rounded-2xl bg-white border border-[#E6DDFA] space-y-2.5">
                <p className="font-pixel text-[9px] text-[#7D63C8]">✨ MALL EVENTS &amp; SEASONAL DECORATIONS</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {MALL_EVENTS.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => onSetEvent(ev.id)}
                      className={`p-3 rounded-2xl border-2 text-left text-xs font-bold ${
                        state.activeEvent === ev.id ? 'bg-[#263052] text-white border-[#DFC088]' : 'bg-[#FFFDF9] border-[#EFE4F4]'
                      }`}
                    >
                      {ev.emoji} {ev.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-6 p-4 rounded-2xl bg-white border border-[#E6DDFA] space-y-2">
                <p className="font-pixel text-[9px] text-[#7D63C8]">🏆 SHOPPING ACHIEVEMENTS ({state.unlockedAchievementIds.length}/{MALL_ACHIEVEMENTS.length})</p>
                {MALL_ACHIEVEMENTS.map((a) => {
                  const unlocked = state.unlockedAchievementIds.includes(a.id);
                  return (
                    <div key={a.id} className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${unlocked ? 'bg-[#EDFFF4] border-[#58C482]' : 'bg-[#FAF9FC] opacity-75'}`}>
                      <div>
                        <p className="text-xs font-bold">{unlocked ? '🏆 ' : '🔒 '}{a.title}</p>
                        <p className="text-[10px] text-[#5B6488]">{a.description}</p>
                      </div>
                      <span className="text-[10px] font-bold text-[#58C482] shrink-0">{unlocked ? 'UNLOCKED ✓' : 'MILESTONE'}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'photo' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-7">
                <div className="relative rounded-3xl p-6 bg-gradient-to-br from-[#FFF6EB] via-[#FFE6F1] to-[#E9F5FF] border-4 border-[#DFC088] text-center min-h-[260px] flex flex-col items-center justify-center overflow-hidden">
                  {flash && <div className="absolute inset-0 bg-white/90 z-20" />}
                  <span className="font-pixel text-[8px] px-3 py-1 rounded-full bg-white border border-[#DFC088]">
                    📸 DREAMLIGHT MALL · {photoSpot.toUpperCase()}
                  </span>
                  <div className="text-5xl my-4 flex gap-3"><span>🏛️</span><span>⛲</span><span>🛍️</span><span>✨</span></div>
                  <p className="px-4 py-1.5 rounded-full bg-white/90 text-xs font-bold shadow-sm">{photoCaption}</p>
                </div>
              </div>
              <div className="lg:col-span-5 p-4 rounded-2xl bg-white border border-[#CBEBD6] space-y-3">
                <p className="font-pixel text-[9px] text-[#3F9B66]">SELECT PHOTOGRAPHY SPOT</p>
                <div className="space-y-1.5">
                  {(['Grand Atrium Fountain', 'Glass Sky Balcony', 'Luxury Fashion Runway'] as const).map((sp) => (
                    <button key={sp} type="button" onClick={() => setPhotoSpot(sp)} className={`w-full px-3 py-2 rounded-xl text-xs font-bold border text-left ${photoSpot === sp ? 'bg-[#EDFFF4] border-[#58C482]' : 'bg-white'}`}>
                      {sp}
                    </button>
                  ))}
                </div>
                <input type="text" value={photoCaption} onChange={(e) => setPhotoCaption(e.target.value)} maxLength={70} className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#CBEBD6] text-xs font-bold outline-none" />
                <button
                  type="button"
                  onClick={() => {
                    setFlash(true);
                    onSnapPhoto(photoSpot, photoCaption, '#DFC088');
                    window.setTimeout(() => setFlash(false), 350);
                  }}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#58C482] to-[#DFB06E] text-white font-pixel text-[9px] flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" /> SNAP &amp; SAVE TO BLUE IPHONE 15 GALLERY ♡
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
