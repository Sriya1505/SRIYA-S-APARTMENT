import React, { useState } from 'react';
import {
  Award,
  Camera,
  Check,
  Gift,
  Heart,
  Receipt,
  Scissors,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CraftedBouquetItem,
  FLORAL_WORKSHOPS,
  FLOWER_ACHIEVEMENTS,
  FloralCartItem,
  FloralGiftCreation,
  FloralWorkshopDef,
  FlowerBoutiquePersistedState,
  FlowerSpriteType,
} from './flowerBoutiqueData';
import { LiveBouquetPreviewSvg, PixelFlowerSprite } from './PixelFlowerArt';

export type GiftWorkshopTab = 'gifting' | 'workshop' | 'bag' | 'photo';

interface FloralGiftAndWorkshopModalProps {
  initialTab: GiftWorkshopTab;
  state: FlowerBoutiquePersistedState;
  cart: FloralCartItem[];
  npcNames: string[];
  onCreateGift: (gift: FloralGiftCreation) => boolean;
  onCompleteWorkshop: (workshop: FloralWorkshopDef, customTitle: string) => void;
  onUpdateCartQty: (key: string, delta: number) => void;
  onRemoveCartItem: (key: string) => void;
  onConfirmCartCheckout: () => boolean;
  onSnapFloralPhoto: (backdropLabel: string, caption: string, accent: string) => void;
  onClose: () => void;
}

const GIFT_OCCASIONS: FloralGiftCreation['occasion'][] = [
  'Birthday Bouquet',
  'Anniversary Bouquet',
  'Romantic Flower Box',
  'Friendship Bouquet',
  'Congratulations Arrangement',
  'Thank-You Gift',
  'Personalized Floral Gift',
];

const GIFT_FLOWERS: { type: FlowerSpriteType; label: string; price: number }[] = [
  { type: 'rose', label: 'Velvet Roses', price: 110 },
  { type: 'peony', label: 'Cloud Peonies', price: 135 },
  { type: 'hydrangea', label: 'Pastel Hydrangeas', price: 125 },
  { type: 'tulip', label: 'Dutch Tulips', price: 95 },
  { type: 'orchid', label: 'Porcelain Orchids', price: 150 },
  { type: 'cherry-blossom', label: 'Sakura Blossoms', price: 130 },
];

const GIFT_BOX_WRAPS: { id: FloralGiftCreation['boxOrWrap']; fee: number; desc: string }[] = [
  { id: 'Velvet Gift Box', fee: 55, desc: 'Champagne ribboned hat box' },
  { id: 'Silk Wrap', fee: 35, desc: 'Airy Korean pleated silk' },
  { id: 'Crystal Vase', fee: 75, desc: 'Fluted heirloom glass vase' },
];

const COLOR_SWATCHES = ['#FF85B8', '#E13B63', '#8CCBFF', '#CDBBFF', '#FFB49A', '#FFE082', '#FFF8F0'];
const RIBBON_SWATCHES = ['#DFC088', '#FF6FAD', '#8CCBFF', '#B89BF5', '#58C482'];

const PHOTO_BACKDROPS = [
  { id: 'floral-wall', label: 'Parisian Rose & Lavender Wall', bg: 'from-[#FFE5F1] via-[#F7EEFF] to-[#FFF6EB]', accent: '#FF85B8' },
  { id: 'conservatory', label: 'Sunlit Glass Conservatory', bg: 'from-[#E9FFF4] via-[#FFFDF9] to-[#EBF6FF]', accent: '#58C482' },
  { id: 'velvet-arch', label: 'Champagne Gold Floral Arch', bg: 'from-[#FFF4E0] via-[#FFEBF4] to-[#F3EAFF]', accent: '#DFC088' },
];

export const FloralGiftAndWorkshopModal: React.FC<FloralGiftAndWorkshopModalProps> = ({
  initialTab,
  state,
  cart,
  npcNames,
  onCreateGift,
  onCompleteWorkshop,
  onUpdateCartQty,
  onRemoveCartItem,
  onConfirmCartCheckout,
  onSnapFloralPhoto,
  onClose,
}) => {
  const [tab, setTab] = useState<GiftWorkshopTab>(initialTab);

  // Tab 1: Luxury Floral Gifting Counter
  const [occasion, setOccasion] = useState<FloralGiftCreation['occasion']>('Birthday Bouquet');
  const [recipientName, setRecipientName] = useState('My Best Friend');
  const [flowerType, setFlowerType] = useState<FlowerSpriteType>('rose');
  const [flowerColor, setFlowerColor] = useState('#FF85B8');
  const [boxOrWrap, setBoxOrWrap] = useState<FloralGiftCreation['boxOrWrap']>('Velvet Gift Box');
  const [ribbonColor, setRibbonColor] = useState('#DFC088');
  const [giftMessage, setGiftMessage] = useState('Wishing you endless pastel blooms & joy ♡');
  const [deliveryMode, setDeliveryMode] = useState<'inventory' | 'npc'>('inventory');
  const [selectedNpc, setSelectedNpc] = useState(npcNames[0] || 'Priya');
  const [confirmGiftOpen, setConfirmGiftOpen] = useState(false);

  // Tab 2: Floral Workshop & Arranging Challenges
  const [activeWorkshopId, setActiveWorkshopId] = useState(FLORAL_WORKSHOPS[0].id);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [workshopTitle, setWorkshopTitle] = useState('Parisian Atelier Creation');

  // Tab 3: Cart checkout confirm
  const [confirmCartOpen, setConfirmCartOpen] = useState(false);

  // Tab 4: Floral Photography Mode
  const [photoBackdropId, setPhotoBackdropId] = useState(PHOTO_BACKDROPS[0].id);
  const [photoCaption, setPhotoCaption] = useState('Golden hour blooms at Petal & Bloom Boutique 🌸');
  const [flashActive, setFlashActive] = useState(false);

  const activeWorkshop =
    FLORAL_WORKSHOPS.find((w) => w.id === activeWorkshopId) ?? FLORAL_WORKSHOPS[0];
  const allStepsDone = activeWorkshop.steps.every((_, idx) => completedSteps.includes(idx));

  const latestBouquet: CraftedBouquetItem | null =
    state.craftedBouquets.length > 0 ? state.craftedBouquets[0] : null;
  const activeBackdrop =
    PHOTO_BACKDROPS.find((b) => b.id === photoBackdropId) ?? PHOTO_BACKDROPS[0];

  const handleConfirmGift = () => {
    const creation: FloralGiftCreation = {
      id: `fg-${Date.now()}`,
      occasion,
      recipientName:
        deliveryMode === 'npc' ? selectedNpc : recipientName.trim() || 'Someone Special',
      flowerType,
      flowerColor,
      boxOrWrap,
      ribbonColor,
      message: giftMessage.trim() || 'With pastel petals ♡',
      price: 0,
      giftedToNpc: deliveryMode === 'npc' ? selectedNpc : null,
      createdAt: new Date().toISOString(),
    };
    const ok = onCreateGift(creation);
    if (ok) setConfirmGiftOpen(false);
  };

  const handleSelectWorkshop = (id: string) => {
    setActiveWorkshopId(id);
    setCompletedSteps([]);
    const found = FLORAL_WORKSHOPS.find((w) => w.id === id);
    if (found) setWorkshopTitle(found.title);
  };

  const handleFinishWorkshop = () => {
    if (!allStepsDone) return;
    onCompleteWorkshop(activeWorkshop, workshopTitle.trim() || activeWorkshop.title);
    setCompletedSteps([]);
  };

  const handleSnapPhoto = () => {
    setFlashActive(true);
    onSnapFloralPhoto(
      activeBackdrop.label,
      photoCaption.trim() || 'Petal & Bloom Boutique Memory 🌸',
      activeBackdrop.accent
    );
    window.setTimeout(() => setFlashActive(false), 380);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#263052]/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF4F8] to-[#F4F0FF] border-2 border-[#DFC088] shadow-2xl overflow-hidden flex flex-col text-[#263052]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFE3F0] via-[#FFF6EB] to-[#ECE4FF] border-b border-[#DFC088]/50 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm">
              🎀 PETAL &amp; BLOOM ATELIER · GIFTS, WORKSHOPS, BAG &amp; STUDIO
            </h2>
            <p className="text-[11px] text-[#5B6488]">
              Bespoke Floral Gifting · Arranging Workshops · Receipts &amp; Floral Photography
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white border border-[#DFC088] font-pixel text-[8.5px] text-emerald-600">
              FREE ♡
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white border border-[#F2C7DB]"
              aria-label="Close Atelier Modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 Navigation Tabs */}
        <div className="px-5 py-2 bg-white/80 border-b border-[#F3DCE7] flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('gifting')}
            className={`px-3 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1.5 ${
              tab === 'gifting'
                ? 'bg-[#E8669E] text-white'
                : 'bg-white border border-[#F2C7DB] text-[#5B6488]'
            }`}
          >
            <Gift className="w-3.5 h-3.5" /> Floral Gifting ({state.floralGifts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('workshop')}
            className={`px-3 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1.5 ${
              tab === 'workshop'
                ? 'bg-[#8F70DB] text-white'
                : 'bg-white border border-[#DCD0FA] text-[#5B6488]'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" /> Floral Workshops ({state.workshopGallery.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('bag')}
            className={`px-3 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1.5 ${
              tab === 'bag'
                ? 'bg-[#C99438] text-white'
                : 'bg-white border border-[#EED9B0] text-[#5B6488]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Bag ({cart.reduce((s, i) => s + i.qty, 0)}) &amp; Receipts
          </button>
          <button
            type="button"
            onClick={() => setTab('photo')}
            className={`px-3 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1.5 ${
              tab === 'photo'
                ? 'bg-[#58C482] text-white'
                : 'bg-white border border-[#CBEBD6] text-[#5B6488]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" /> Floral Photo Mode ({state.photosTaken})
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {tab === 'gifting' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 space-y-3">
                <div className="p-3.5 rounded-2xl bg-white border border-[#F2DCE6]">
                  <p className="font-pixel text-[8px] text-[#E8669E] mb-2">1. SELECT FLORAL GIFT OCCASION</p>
                  <div className="flex flex-wrap gap-1.5">
                    {GIFT_OCCASIONS.map((occ) => (
                      <button
                        key={occ}
                        type="button"
                        onClick={() => setOccasion(occ)}
                        className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${
                          occasion === occ
                            ? 'bg-[#FFF0F7] border-[#E8669E] text-[#C8437C]'
                            : 'bg-[#FFFDF9] border-[#EFE3E9] text-[#5B6488]'
                        }`}
                      >
                        {occ}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#F2DCE6] grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="font-pixel text-[8px] text-[#E8669E] mb-1.5">2. SIGNATURE BLOOMS</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {GIFT_FLOWERS.map((fl) => (
                        <button
                          key={fl.type}
                          type="button"
                          onClick={() => setFlowerType(fl.type)}
                          className={`px-2 py-1.5 rounded-xl text-[10px] font-bold border text-left ${
                            flowerType === fl.type
                              ? 'bg-[#FFF0F7] border-[#E8669E]'
                              : 'bg-white border-[#EFE3E9]'
                          }`}
                        >
                          {fl.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-pixel text-[8px] text-[#E8669E] mb-1.5">3. GIFT BOX / WRAP</p>
                    <div className="space-y-1.5">
                      {GIFT_BOX_WRAPS.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => setBoxOrWrap(w.id)}
                          className={`w-full px-2.5 py-1.5 rounded-xl text-[10px] font-bold border flex items-center justify-between ${
                            boxOrWrap === w.id
                              ? 'bg-[#FFF6EB] border-[#DFC088]'
                              : 'bg-white border-[#EFE3E9]'
                          }`}
                        >
                          <span>{w.id}</span>
                          <span className="text-emerald-600 font-bold">FREE</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#F2DCE6] grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="font-pixel text-[8px] text-[#5B6488] mb-1.5">FLOWER COLOR</p>
                    <div className="flex gap-1.5 flex-wrap">
                      {COLOR_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setFlowerColor(hex)}
                          className={`w-6 h-6 rounded-full border-2 ${
                            flowerColor === hex ? 'border-[#263052] scale-110' : 'border-[#263052]/25'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-pixel text-[8px] text-[#5B6488] mb-1.5">SATIN RIBBON COLOR</p>
                    <div className="flex gap-1.5 flex-wrap">
                      {RIBBON_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setRibbonColor(hex)}
                          className={`w-6 h-6 rounded-full border-2 ${
                            ribbonColor === hex ? 'border-[#263052] scale-110' : 'border-[#263052]/25'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#F2DCE6] space-y-2.5">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryMode('inventory')}
                      className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold border ${
                        deliveryMode === 'inventory'
                          ? 'bg-[#263052] text-white border-[#263052]'
                          : 'bg-white border-[#E4DCE2]'
                      }`}
                    >
                      Keep in Gift Inventory
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryMode('npc')}
                      className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold border ${
                        deliveryMode === 'npc'
                          ? 'bg-[#E8669E] text-white border-[#E8669E]'
                          : 'bg-white border-[#E4DCE2]'
                      }`}
                    >
                      💝 Gift Directly to Boutique NPC
                    </button>
                  </div>

                  {deliveryMode === 'npc' ? (
                    <div className="flex flex-wrap gap-1.5">
                      {npcNames.map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setSelectedNpc(n)}
                          className={`px-3 py-1 rounded-full text-[10px] font-bold border ${
                            selectedNpc === n
                              ? 'bg-[#FFF0F7] border-[#E8669E] text-[#C8437C]'
                              : 'bg-white border-[#E4DCE2]'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Recipient name (e.g. Mom, Bestie, Myself)..."
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#DFC088] text-xs font-bold outline-none"
                    />
                  )}

                  <textarea
                    rows={2}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Handwritten greeting card message..."
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#DFC088] text-xs outline-none resize-none"
                  />
                </div>
              </div>

              {/* Gift Preview + Recent Gifts */}
              <div className="lg:col-span-5 space-y-3">
                <div className="p-4 rounded-3xl bg-gradient-to-b from-[#FFFDF9] to-[#FFF2F8] border-2 border-[#DFC088] text-center flex flex-col items-center">
                  <span className="font-pixel text-[8px] px-2.5 py-0.5 rounded-full bg-[#FFF0F7] text-[#E8669E]">
                    {occasion.toUpperCase()}
                  </span>
                  <div
                    className="mt-3 w-28 h-28 rounded-3xl bg-white border-4 flex items-center justify-center shadow-sm"
                    style={{ borderColor: ribbonColor }}
                  >
                    <PixelFlowerSprite type={flowerType} color={flowerColor} size={84} />
                  </div>
                  <p className="font-bold text-xs mt-2">
                    For: {deliveryMode === 'npc' ? `${selectedNpc} (Direct Delivery)` : recipientName || 'Someone Special'}
                  </p>
                  <p className="text-[10px] text-[#6A739C]">{boxOrWrap}</p>
                  <div className="mt-2 px-3 py-2 rounded-xl bg-white border border-[#DFC088]/70 text-[11px] italic w-full">
                    “{giftMessage || 'With pastel blooms ♡'}”
                  </div>

                  <div className="w-full mt-3 pt-3 border-t border-[#DFC088]/50">
                    {!confirmGiftOpen ? (
                      <button
                        type="button"
                        onClick={() => setConfirmGiftOpen(true)}
                        className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#E8669E] to-[#DFB06E] text-white font-pixel text-[9px] flex items-center justify-center gap-1.5"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        {deliveryMode === 'npc'
                          ? `PRESENT FREE GIFT TO ${selectedNpc.toUpperCase()}`
                          : 'WRAP FLORAL GIFT FREE ♡'}
                      </button>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-[#FFF6EB] border border-[#DFC088] space-y-2">
                        <p className="text-[10px] font-bold">
                          Wrap this complimentary floral gift?
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleConfirmGift}
                            className="flex-1 py-1.5 rounded-lg bg-[#58C482] text-white font-pixel text-[8px]"
                          >
                            CONFIRM FREE
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmGiftOpen(false)}
                            className="px-3 py-1.5 rounded-lg bg-white border text-[10px] font-bold"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {state.floralGifts.length > 0 && (
                  <div className="p-3 rounded-2xl bg-white border border-[#F2DCE6] space-y-1.5 max-h-40 overflow-y-auto">
                    <p className="font-pixel text-[8px] text-[#5B6488]">RECENTLY WRAPPED GIFTS</p>
                    {state.floralGifts.map((g) => (
                      <div key={g.id} className="text-[10px] flex items-center justify-between bg-[#FFF8FB] px-2.5 py-1.5 rounded-xl">
                        <span className="truncate">
                          <strong>{g.occasion}</strong> → {g.recipientName}
                        </span>
                        <span className="font-pixel text-[7.5px] text-emerald-600 shrink-0">FREE ♡</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'workshop' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 space-y-2.5">
                <p className="font-pixel text-[9px] text-[#7D63C8]">
                  ✂️ CHOOSE A WOODEN WORKBENCH WORKSHOP OR CHALLENGE
                </p>
                {FLORAL_WORKSHOPS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => handleSelectWorkshop(w.id)}
                    className={`w-full p-3.5 rounded-2xl border-2 text-left transition ${
                      activeWorkshopId === w.id
                        ? 'bg-[#F6F1FF] border-[#8F70DB]'
                        : 'bg-white border-[#ECE6F7] hover:border-[#CDBBFF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-pixel px-2 py-0.5 rounded-full bg-white border border-[#DCD0FA] text-[#7D63C8]">
                        {w.challengeTag.toUpperCase()}
                      </span>
                      <span className="text-[10px] font-bold text-[#58C482]">FREE WORKSHOP ♡</span>
                    </div>
                    <p className="font-bold text-xs mt-1.5">{w.title}</p>
                    <p className="text-[11px] text-[#5B6488] mt-0.5">{w.description}</p>
                  </button>
                ))}

                {/* Workbench Tools Strip */}
                <div className="p-3 rounded-2xl bg-[#FFF8F0] border border-[#E5CFA8]">
                  <p className="font-pixel text-[8px] text-[#9E7835] mb-1.5">WOODEN WORKBENCH TOOLS READY</p>
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold text-[#6E5329]">
                    <span className="px-2 py-0.5 rounded-lg bg-white border border-[#E5CFA8]">✂️ Floral Scissors</span>
                    <span className="px-2 py-0.5 rounded-lg bg-white border border-[#E5CFA8]">🎀 Satin Ribbons</span>
                    <span className="px-2 py-0.5 rounded-lg bg-white border border-[#E5CFA8]">📜 Silk Wrapping</span>
                    <span className="px-2 py-0.5 rounded-lg bg-white border border-[#E5CFA8]">🏺 Vases</span>
                    <span className="px-2 py-0.5 rounded-lg bg-white border border-[#E5CFA8]">🧽 Floral Foam</span>
                    <span className="px-2 py-0.5 rounded-lg bg-white border border-[#E5CFA8]">🌿 Greenery</span>
                    <span className="px-2 py-0.5 rounded-lg bg-white border border-[#E5CFA8]">💌 Greeting Cards</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="p-4 rounded-3xl bg-white border-2 border-[#DCD0FA] space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-sm">{activeWorkshop.title}</p>
                    <span className="text-xs font-bold text-[#58C482]">
                      {completedSteps.length}/{activeWorkshop.steps.length} Steps Complete
                    </span>
                  </div>

                  <div className="space-y-2">
                    {activeWorkshop.steps.map((stepText, idx) => {
                      const done = completedSteps.includes(idx);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            setCompletedSteps((prev) =>
                              prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                            )
                          }
                          className={`w-full p-3 rounded-2xl border-2 text-left flex items-center gap-3 transition ${
                            done
                              ? 'bg-[#EDFFF4] border-[#58C482]'
                              : 'bg-[#FFFDF9] border-[#EAE4F5] hover:border-[#8F70DB]'
                          }`}
                        >
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                              done ? 'bg-[#58C482] text-white' : 'bg-[#F3EEFF] text-[#7D63C8] font-bold text-xs'
                            }`}
                          >
                            {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                          </div>
                          <span className="text-xs font-medium">{stepText}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <label className="block font-pixel text-[8px] text-[#7D63C8] mb-1">
                      NAME YOUR FINISHED GALLERY CREATION
                    </label>
                    <input
                      type="text"
                      value={workshopTitle}
                      onChange={(e) => setWorkshopTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#DCD0FA] text-xs font-bold outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={!allStepsDone}
                    onClick={handleFinishWorkshop}
                    className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#8F70DB] to-[#E8669E] text-white font-pixel text-[9px] disabled:opacity-40 flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" /> COMPLETE WORKSHOP &amp; SAVE TO APARTMENT GALLERY ♡
                  </button>
                </div>

                {state.workshopGallery.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-white border border-[#EAE4F5]">
                    <p className="font-pixel text-[8px] text-[#7D63C8] mb-2">
                      🖼️ SRIYA’S SAVED FLORAL WORKSHOP GALLERY ({state.workshopGallery.length})
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {state.workshopGallery.map((g) => (
                        <div
                          key={g.id}
                          className="px-3 py-2 rounded-xl bg-[#FAF8FF] border border-[#E6DDFA] flex items-center gap-2"
                        >
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: g.accentColor }}
                          />
                          <span className="text-xs font-bold truncate">{g.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'bag' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left: Shopping Bag & Checkout */}
              <div className="lg:col-span-6 space-y-3">
                <div className="p-4 rounded-2xl bg-white border border-[#F2DCE6] space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="font-pixel text-[9px] text-[#E8669E]">🛍️ FREE FLOWER BAG</p>
                    <span className="font-pixel text-[8.5px] text-emerald-600">100% FREE ♡</span>
                  </div>

                  {cart.length === 0 ? (
                    <div className="py-8 text-center text-xs text-[#6A739C] bg-[#FFF9FC] rounded-xl border border-dashed border-[#F2C7DB]">
                      Your boutique bag is empty. Browse fresh flowers, rose boxes &amp; vases to collect for FREE!
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2 max-h-56 overflow-y-auto">
                        {cart.map((item) => (
                          <div
                            key={item.key}
                            className="p-2.5 rounded-xl bg-[#FFFDF9] border border-[#F2DCE6] flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <PixelFlowerSprite
                                type={item.product.spriteType}
                                color={item.color.hex}
                                size={34}
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-bold truncate">{item.product.name}</p>
                                <p className="text-[10px] text-emerald-600 font-bold">
                                  {item.color.label} · FREE ♡
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => onUpdateCartQty(item.key, -1)}
                                className="w-6 h-6 rounded-md bg-white border text-xs font-bold"
                              >
                                -
                              </button>
                              <span className="w-5 text-center text-xs font-bold">{item.qty}</span>
                              <button
                                type="button"
                                onClick={() => onUpdateCartQty(item.key, 1)}
                                className="w-6 h-6 rounded-md bg-white border text-xs font-bold"
                              >
                                +
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemoveCartItem(item.key)}
                                className="p-1.5 rounded-md text-rose-500 hover:bg-rose-50"
                                aria-label="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {!confirmCartOpen ? (
                        <button
                          type="button"
                          onClick={() => setConfirmCartOpen(true)}
                          className="w-full py-2.5 rounded-2xl bg-[#E8669E] text-white font-pixel text-[9px]"
                        >
                          COLLECT FLOWERS FREE ({cart.reduce((s, i) => s + i.qty, 0)} ITEMS)
                        </button>
                      ) : (
                        <div className="p-3 rounded-xl bg-[#FFF6EB] border border-[#DFC088] space-y-2">
                          <p className="text-[11px] font-bold">
                            Wrap &amp; collect these complimentary flowers into Sriya’s Inventory?
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const ok = onConfirmCartCheckout();
                                if (ok) setConfirmCartOpen(false);
                              }}
                              className="flex-1 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[9px]"
                            >
                              FREE COLLECT ♡
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCartOpen(false)}
                              className="px-3 py-2 rounded-xl bg-white border text-xs font-bold"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Complimentary Notice */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF7E6] to-[#FFF0F7] border border-[#DFC088] flex items-center justify-between gap-3">
                  <div>
                    <p className="font-pixel text-[8px] text-[#9E7835]">🌸 100% COMPLIMENTARY FLOWER BOUTIQUE</p>
                    <p className="text-[11px] text-[#5B6488]">
                      Every bloom, custom bouquet, indoor plant &amp; gift wrap is completely FREE!
                    </p>
                  </div>
                  <span className="px-3 py-1.5 rounded-xl bg-[#58C482] text-white font-pixel text-[8px] shrink-0">
                    FREE ♡
                  </span>
                </div>
              </div>

              {/* Right: Collection Receipts + Achievements */}
              <div className="lg:col-span-6 space-y-3">
                <div className="p-4 rounded-2xl bg-white border border-[#F2DCE6]">
                  <p className="font-pixel text-[9px] text-[#263052] flex items-center gap-1.5 mb-2">
                    <Receipt className="w-3.5 h-3.5 text-[#C99438]" /> FLORAL COLLECTION LOG (
                    {state.purchaseHistory.length})
                  </p>
                  {state.purchaseHistory.length === 0 ? (
                    <p className="text-xs text-[#6A739C] py-5 text-center bg-[#FFFDF9] rounded-xl border border-dashed border-[#E8DCE2]">
                      No collections yet. Your floral creations &amp; collected blooms will appear here!
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto">
                      {state.purchaseHistory.map((rec) => (
                        <div
                          key={rec.id}
                          className="p-2.5 rounded-xl bg-[#FFFDF9] border border-[#EFE2CA] flex items-center justify-between gap-2 text-[11px]"
                        >
                          <div className="min-w-0">
                            <p className="font-bold truncate">
                              {rec.receiptNo} · {rec.summary}
                            </p>
                            <p className="text-[10px] text-[#7A82A3]">
                              {rec.itemCount} item(s) collected
                            </p>
                          </div>
                          <span className="font-pixel text-[7.5px] text-emerald-600 shrink-0">FREE ♡</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#E6DDFA]">
                  <p className="font-pixel text-[9px] text-[#7D63C8] flex items-center gap-1.5 mb-2">
                    <Award className="w-3.5 h-3.5" /> FLORAL ACHIEVEMENTS ({state.unlockedAchievementIds.length}/
                    {FLOWER_ACHIEVEMENTS.length})
                  </p>
                  <div className="space-y-1.5">
                    {FLOWER_ACHIEVEMENTS.map((ach) => {
                      const unlocked = state.unlockedAchievementIds.includes(ach.id);
                      return (
                        <div
                          key={ach.id}
                          className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                            unlocked
                              ? 'bg-[#EDFFF4] border-[#58C482]'
                              : 'bg-[#FAF9FC] border-[#EAE6F3] opacity-75'
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold">
                              {unlocked ? '🏆 ' : '🔒 '}
                              {ach.title}
                            </p>
                            <p className="text-[10px] text-[#5B6488]">{ach.description}</p>
                          </div>
                          <span className="text-[10px] font-bold text-[#58C482] shrink-0">
                            {unlocked ? 'UNLOCKED ✓' : 'BADGE'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'photo' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-7">
                <div
                  className={`relative rounded-3xl p-6 bg-gradient-to-br ${activeBackdrop.bg} border-4 border-[#DFC088] shadow-inner flex flex-col items-center justify-center min-h-[280px] overflow-hidden`}
                >
                  {flashActive && (
                    <div className="absolute inset-0 bg-white/90 z-20 pointer-events-none transition-opacity" />
                  )}
                  <span className="font-pixel text-[8px] px-3 py-1 rounded-full bg-white/90 border border-[#DFC088] text-[#263052] mb-2">
                    📸 PETAL &amp; BLOOM · {activeBackdrop.label.toUpperCase()}
                  </span>
                  {latestBouquet ? (
                    <LiveBouquetPreviewSvg
                      stems={latestBouquet.stems}
                      greenery={latestBouquet.greenery}
                      wrapPaperHex={latestBouquet.wrapPaperHex}
                      ribbonHex={latestBouquet.ribbonHex}
                      messageCard={latestBouquet.messageCard}
                      size={latestBouquet.size}
                      wrapStage={4}
                    />
                  ) : (
                    <div className="flex items-center gap-3 my-4">
                      <PixelFlowerSprite type="rose" color="#FF85B8" size={64} />
                      <PixelFlowerSprite type="peony" color="#FFB3D9" size={72} />
                      <PixelFlowerSprite type="hydrangea" color="#8CCBFF" size={64} />
                    </div>
                  )}
                  <p className="mt-2 px-4 py-1.5 rounded-full bg-white/90 text-xs font-bold text-[#263052] shadow-sm">
                    {photoCaption || 'Petal & Bloom Boutique 🌸'}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3">
                <div className="p-4 rounded-2xl bg-white border border-[#CBEBD6] space-y-3">
                  <p className="font-pixel text-[9px] text-[#3F9B66]">CHOOSE PHOTO BACKDROP</p>
                  <div className="space-y-1.5">
                    {PHOTO_BACKDROPS.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setPhotoBackdropId(b.id)}
                        className={`w-full px-3 py-2 rounded-xl text-xs font-bold border text-left ${
                          photoBackdropId === b.id
                            ? 'bg-[#EDFFF4] border-[#58C482]'
                            : 'bg-white border-[#E5EAE7]'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="block font-pixel text-[8px] text-[#5B6488] mb-1">
                      IPHONE 15 PHOTO CAPTION
                    </label>
                    <input
                      type="text"
                      value={photoCaption}
                      onChange={(e) => setPhotoCaption(e.target.value)}
                      maxLength={70}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#CBEBD6] text-xs font-bold outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSnapPhoto}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#58C482] to-[#E8669E] text-white font-pixel text-[9px] shadow-md flex items-center justify-center gap-1.5"
                  >
                    <Camera className="w-4 h-4" /> SNAP &amp; SAVE TO BLUE IPHONE 15 GALLERY ♡
                  </button>
                  <p className="text-[10px] text-[#6A739C] text-center">
                    Photos captured here: <strong>{state.photosTaken}</strong> · Saved directly into Sriya’s
                    Blue iPhone 15 Camera Roll!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
