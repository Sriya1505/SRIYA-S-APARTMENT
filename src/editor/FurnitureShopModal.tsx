import React, { useMemo, useState } from 'react';
import {
  Check,
  Heart,
  History,
  Package,
  Paintbrush,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { ModalShell } from '../components/modals/ModalShell';
import { useWorld } from '../world/WorldContext';
import {
  CatalogItem,
  CatalogItemSprite,
  FURNITURE_CATALOG,
  FURNITURE_PALETTE,
  SHOP_CATEGORIES,
  ShopCategory,
  getCatalogItem,
  normalizeShopCategory,
} from './catalog';
import { CartCheckoutLine, useCustomization } from './CustomizationContext';
import { ShoppingCart } from './ShoppingCart';

const SHOPKEEPER_TIPS = [
  'Welcome to Pastel Atelier Showroom, Sriya! Every piece is completely free for your dream apartment.',
  'Tip: Pick your favorite pastel color before clicking ADD TO MY HOME ♡ — you can also restyle colors & materials anytime in Edit Mode!',
  'Rearrange your rooms in Edit Mode and check the Isometric Dollhouse to see every room update live!',
];

export const FurnitureShopModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, pushToast } = useApartment();
  const {
    inventory,
    collectionHistory,
    addItemToHome,
    collectCartItems,
    removeFromInventory,
    setEditMode,
  } = useCustomization();
  const { unlockAchievement } = useWorld();

  const [view, setView] = useState<'showroom' | 'inventory' | 'history'>('showroom');
  const [category, setCategory] = useState<'All' | ShopCategory>('All');
  const [search, setSearch] = useState('');
  const [previewItem, setPreviewItem] = useState<CatalogItem>(FURNITURE_CATALOG[0]);
  const [previewColor, setPreviewColor] = useState(FURNITURE_CATALOG[0].defaultColor);
  const [cart, setCart] = useState<CartCheckoutLine[]>([]);
  const [tipIndex, setTipIndex] = useState(0);
  const [lastAddedMsg, setLastAddedMsg] = useState<string | null>(null);

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FURNITURE_CATALOG.filter((item) => {
      const catMatch = category === 'All' || normalizeShopCategory(item.category) === category;
      const qMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        normalizeShopCategory(item.category).toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [category, search]);

  const ownedList = useMemo(
    () =>
      Object.entries(inventory)
        .filter(([, count]) => count > 0)
        .map(([id, count]) => ({ item: getCatalogItem(id), count }))
        .filter((x): x is { item: CatalogItem; count: number } => Boolean(x.item)),
    [inventory]
  );

  const handleDirectAdd = (item: CatalogItem, color: string) => {
    const res = addItemToHome(item.id, color);
    if (!res.ok) return;
    unlockAchievement('first-furniture-purchase');
    unlockAchievement('shopping-queen');
    const summary = `Added ${item.name} to your Home Furniture Inventory ♡`;
    setLastAddedMsg(summary);
    pushToast('🏡', summary);
  };

  const addToBasket = (item: CatalogItem, color: string) => {
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.catalogId === item.id && l.color === color);
      if (idx >= 0) {
        return prev.map((l, i) => (i === idx ? { ...l, qty: l.qty + 1 } : l));
      }
      return [...prev, { catalogId: item.id, qty: 1, color }];
    });
    pushToast('🛍️', `Added ${item.name} to your Home Basket!`);
  };

  const updateCartQty = (catalogId: string, color: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((l) =>
          l.catalogId === catalogId && l.color === color ? { ...l, qty: l.qty + delta } : l
        )
        .filter((l) => l.qty > 0)
    );
  };

  const removeCartLine = (catalogId: string, color: string) => {
    setCart((prev) => prev.filter((l) => !(l.catalogId === catalogId && l.color === color)));
  };

  const handleCollectBasket = () => {
    const res = collectCartItems(cart);
    if (!res.ok) {
      pushToast('🏡', res.reason ?? 'Select furniture to add');
      return;
    }
    const qtyTotal = cart.reduce((s, l) => s + l.qty, 0);
    setCart([]);
    unlockAchievement('first-furniture-purchase');
    unlockAchievement('shopping-queen');
    const summary = `Added ${qtyTotal} item(s) to Sriya's Home Inventory ♡`;
    setLastAddedMsg(summary);
    pushToast('🏡', summary);
  };

  return (
    <ModalShell
      title="Pastel Atelier · Free Furniture & Decor Collection"
      subtitle="14 Curated Categories · Unlimited Free Decor for Every Room"
      icon={<ShoppingBag className="w-5 h-5" />}
      theme={state.timeOfDay === 'night' ? 'night' : 'day'}
      onClose={onClose}
      maxWidthClass="max-w-6xl"
    >
      {/* Cozy Showroom Header with Shopkeeper NPC Mira + Navigation */}
      <div className="mb-4 p-3 rounded-2xl bg-gradient-to-r from-[#FFEBF4] via-[#F7EFFF] to-[#E6F4FF] border border-[#FF9FCB]/60 text-[#303B60] flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => setTipIndex((i) => (i + 1) % SHOPKEEPER_TIPS.length)}
          title="Click Shopkeeper Mira for decorating tips"
        >
          <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#FF9FCB] flex items-center justify-center shrink-0 shadow-sm">
            <svg viewBox="0 0 32 32" className="w-10 h-10 pixel-crisp">
              <rect x="8" y="4" width="16" height="12" rx="4" fill="#6B4785" />
              <rect x="10" y="9" width="12" height="10" rx="3" fill="#FFE2D4" />
              <rect x="12" y="13" width="2" height="2" fill="#303B60" />
              <rect x="18" y="13" width="2" height="2" fill="#303B60" />
              <rect x="14" y="16" width="4" height="1.5" fill="#FF6FAD" />
              <rect x="8" y="19" width="16" height="10" rx="3" fill="#FF9FCB" />
              <rect x="12" y="21" width="8" height="8" fill="#FFF8F5" />
            </svg>
          </div>
          <div className="max-w-lg">
            <div className="flex items-center gap-1.5 font-pixel text-[10px] text-[#FF6FAD]">
              <Sparkles className="w-3 h-3" />
              <span>INTERIOR STYLIST MIRA · CLICK FOR TIPS</span>
            </div>
            <p className="text-xs font-medium mt-0.5">{SHOPKEEPER_TIPS[tipIndex]}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setView('showroom')}
            className={`px-3 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1 ${
              view === 'showroom' ? 'bg-[#FF6FAD] text-white' : 'bg-white border border-[#D9EEFF]'
            }`}
          >
            <ShoppingBag className="w-3 h-3" /> Showroom
          </button>
          <button
            type="button"
            onClick={() => setView('inventory')}
            className={`px-3 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1 ${
              view === 'inventory' ? 'bg-[#75BDF5] text-white' : 'bg-white border border-[#D9EEFF]'
            }`}
          >
            <Package className="w-3 h-3" /> Inventory ({ownedList.reduce((s, x) => s + x.count, 0)})
          </button>
          <button
            type="button"
            onClick={() => setView('history')}
            className={`px-3 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1 ${
              view === 'history' ? 'bg-[#303B60] text-white' : 'bg-white border border-[#D9EEFF]'
            }`}
          >
            <History className="w-3 h-3" /> History ({collectionHistory.length})
          </button>
        </div>
      </div>

      {/* Confirmation Banner */}
      {lastAddedMsg && (
        <div className="mb-3 px-3.5 py-2 rounded-2xl bg-[#E8FBF3] border border-[#5CC99F] text-[#1D5B44] text-xs flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold">✨ {lastAddedMsg}</span>
          <button
            type="button"
            onClick={() => {
              setEditMode(true);
              onClose();
            }}
            className="px-3 py-1 rounded-xl bg-[#303B60] text-white font-pixel text-[9px] flex items-center gap-1"
          >
            <Paintbrush className="w-3 h-3 text-[#FF9FCB]" />
            Open Edit Mode to Place
          </button>
        </div>
      )}

      {view === 'showroom' && (
        <>
          {/* Search + 14 Category Pills */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#303B60]/50" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search 60+ items..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-white text-[#303B60] border border-[#D9EEFF] text-xs w-44 focus:outline-none focus:border-[#FF6FAD]"
              />
            </div>
            <div className="flex flex-wrap gap-1 flex-1">
              {(['All', ...SHOP_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold transition ${
                    category === cat
                      ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white'
                      : 'bg-white/85 text-[#303B60] border border-[#D9EEFF] hover:bg-[#FFEBF4]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: Live Product Preview & Color Customizer */}
            <div className="lg:col-span-3 rounded-3xl p-4 bg-gradient-to-b from-[#FFEBF4] to-[#E6F4FF] border-2 border-[#FF9FCB]/60 text-[#303B60] flex flex-col justify-between gap-3">
              <div>
                <div className="font-pixel text-[9px] text-[#FF6FAD] mb-2">
                  SHOWROOM PREVIEW · {normalizeShopCategory(previewItem.category).toUpperCase()}
                </div>
                <div className="h-36 rounded-2xl bg-white/90 flex items-center justify-center p-3 mb-2.5 shadow-inner">
                  <svg viewBox={`0 0 ${previewItem.w} ${previewItem.h}`} className="max-h-32 max-w-full">
                    <CatalogItemSprite item={previewItem} color={previewColor} />
                  </svg>
                </div>
                <div className="font-pixel text-xs">{previewItem.name}</div>
                <p className="text-[11px] opacity-75 mt-1 leading-snug">{previewItem.description}</p>

                <div className="mt-2.5">
                  <div className="text-[10px] font-bold opacity-70 mb-1">Choose Color:</div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {FURNITURE_PALETTE.map((sw) => (
                      <button
                        key={sw.hex}
                        type="button"
                        onClick={() => setPreviewColor(sw.hex)}
                        className={`w-5 h-5 rounded-full border-2 ${
                          previewColor === sw.hex ? 'border-[#303B60] scale-110' : 'border-white'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                        title={sw.name}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-[#FF9FCB]/35 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#FF6FAD]">Free Decor</span>
                  <span className="text-[#5CC99F]">In Home: {inventory[previewItem.id] ?? 0}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDirectAdd(previewItem, previewColor)}
                  className="w-full py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] flex items-center justify-center gap-1.5 shadow-sm hover:brightness-105"
                >
                  <Heart className="w-3.5 h-3.5" />
                  ADD TO MY HOME ♡
                </button>
                <button
                  type="button"
                  onClick={() => addToBasket(previewItem, previewColor)}
                  className="w-full py-1.5 rounded-xl bg-white border border-[#D9EEFF] text-[#303B60] text-[10px] font-bold hover:bg-[#FFF0F7]"
                >
                  + Add to Basket
                </button>
              </div>
            </div>

            {/* Center: Product Shelves Grid */}
            <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[54vh] overflow-y-auto pr-1 content-start">
              {items.map((item) => {
                const owned = inventory[item.id] ?? 0;
                const selected = previewItem.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setPreviewItem(item);
                      setPreviewColor(item.defaultColor);
                    }}
                    className={`p-2 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between gap-1.5 ${
                      selected
                        ? 'border-[#FF6FAD] bg-[#FFF0F7] text-[#303B60]'
                        : 'border-[#D9EEFF] bg-white/95 text-[#303B60] hover:border-[#FF9FCB]'
                    }`}
                  >
                    <div className="h-14 bg-[#F7EFFF] rounded-xl flex items-center justify-center p-1">
                      <svg viewBox={`0 0 ${item.w} ${item.h}`} className="max-h-12 max-w-full">
                        <CatalogItemSprite item={item} color={item.defaultColor} />
                      </svg>
                    </div>
                    <div>
                      <div className="font-bold text-[11px] truncate">{item.name}</div>
                      <div className="text-[9px] opacity-60 truncate">
                        {normalizeShopCategory(item.category)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDirectAdd(item, item.defaultColor);
                      }}
                      className="w-full py-1 rounded-lg bg-[#FFF0F7] hover:bg-[#FF6FAD] hover:text-white text-[#FF6FAD] border border-[#FF9FCB]/50 text-[9px] font-bold transition"
                    >
                      ADD TO MY HOME ♡
                    </button>
                    {owned > 0 && (
                      <div className="text-[9px] font-bold text-[#5CC99F] flex items-center gap-0.5">
                        <Check className="w-2.5 h-2.5" /> In Inventory: {owned}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right: Free Home Basket */}
            <div className="lg:col-span-4">
              <ShoppingCart
                lines={cart}
                onUpdateQty={updateCartQty}
                onRemove={removeCartLine}
                onClear={() => setCart([])}
                onCheckout={handleCollectBasket}
              />
            </div>
          </div>
        </>
      )}

      {view === 'inventory' && (
        <div className="space-y-3 text-[#303B60]">
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-white/85 border border-[#D9EEFF]">
            <p className="text-xs">
              All collected furniture is safely stored here. Open <strong>Edit Mode</strong> in any apartment room to place, rotate, and customize it!
            </p>
            <button
              type="button"
              onClick={() => {
                setEditMode(true);
                onClose();
              }}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] flex items-center gap-1.5"
            >
              <Paintbrush className="w-3.5 h-3.5" />
              Enter Room Edit Mode
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-[48vh] overflow-y-auto pr-1">
            {ownedList.map(({ item, count }) => (
              <div
                key={item.id}
                className="p-3 rounded-2xl bg-white border border-[#FF9FCB]/50 flex flex-col justify-between gap-2"
              >
                <div className="h-16 bg-[#F7EFFF] rounded-xl flex items-center justify-center p-1.5">
                  <svg viewBox={`0 0 ${item.w} ${item.h}`} className="max-h-14 max-w-full">
                    <CatalogItemSprite item={item} color={item.defaultColor} />
                  </svg>
                </div>
                <div>
                  <div className="font-bold text-xs truncate">{item.name}</div>
                  <div className="text-[10px] opacity-65">Stored Qty: {count}</div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditMode(true);
                      onClose();
                    }}
                    className="flex-1 py-1 rounded-lg bg-[#303B60] text-white font-pixel text-[8px]"
                  >
                    Place in Room
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = removeFromInventory(item.id);
                      if (res.ok) pushToast('📦', `Removed 1× ${item.name} from storage`);
                    }}
                    className="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 font-pixel text-[8px] flex items-center"
                    title="Remove one from storage"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'history' && (
        <div className="max-h-[50vh] overflow-y-auto space-y-2 text-[#303B60]">
          {collectionHistory.length === 0 ? (
            <div className="py-12 text-center text-xs opacity-65">
              No collection history yet. Add furniture in the Showroom to see your decor log here!
            </div>
          ) : (
            collectionHistory.map((rec) => (
              <div
                key={rec.id}
                className="p-3 rounded-2xl bg-white border border-[#D9EEFF] flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-xs">
                    {rec.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                  </div>
                  <div className="text-[10px] opacity-60">Added at {rec.collectedAt}</div>
                </div>
                <div className="font-pixel text-[9px] text-[#5CC99F]">FREE ♡</div>
              </div>
            ))
          )}
        </div>
      )}
    </ModalShell>
  );
};
