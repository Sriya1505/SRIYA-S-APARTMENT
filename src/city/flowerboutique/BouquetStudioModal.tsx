import React, { useEffect, useMemo, useState } from 'react';
import { Check, Flower2, Minus, Plus, Sparkles, X } from 'lucide-react';
import {
  CraftedBouquetItem,
  FLOWER_SHOP_PRODUCTS,
  FlowerSpriteType,
} from './flowerBoutiqueData';
import { LiveBouquetPreviewSvg, PixelFlowerSprite } from './PixelFlowerArt';

interface BouquetStudioModalProps {
  craftedBouquets: CraftedBouquetItem[];
  onCraftBouquet: (bouquet: CraftedBouquetItem) => boolean;
  onClose: () => void;
}

const BOUQUET_SIZES: {
  id: 'petite' | 'classic' | 'grand';
  label: string;
  maxStems: number;
  baseFee: number;
  desc: string;
}[] = [
  { id: 'petite', label: 'Petite Posy', maxStems: 5, baseFee: 45, desc: 'Up to 5 delicate stems' },
  { id: 'classic', label: 'Classic Parisian', maxStems: 9, baseFee: 75, desc: 'Up to 9 balanced stems' },
  { id: 'grand', label: 'Grand Couture', maxStems: 15, baseFee: 115, desc: 'Up to 15 statement stems' },
];

const GREENERY_OPTIONS: {
  id: 'eucalyptus' | 'babys-breath' | 'fern' | 'olive';
  label: string;
  price: number;
  swatch: string;
}[] = [
  { id: 'eucalyptus', label: 'Silver Eucalyptus', price: 20, swatch: '#63B884' },
  { id: 'babys-breath', label: "Cloud Baby's Breath", price: 25, swatch: '#FFFDF9' },
  { id: 'fern', label: 'Maidenhair Fern', price: 18, swatch: '#4FA670' },
  { id: 'olive', label: 'Provence Olive Sprigs', price: 22, swatch: '#84B082' },
];

const WRAP_PAPERS: { id: string; label: string; hex: string }[] = [
  { id: 'blush-silk', label: 'Blush Silk', hex: '#FFD4E7' },
  { id: 'ivory-crinkle', label: 'Ivory Crinkle', hex: '#FFF4E6' },
  { id: 'sage-linen', label: 'Sage Linen', hex: '#CBEBD6' },
  { id: 'champagne', label: 'Champagne Gold', hex: '#F3E1BE' },
  { id: 'lavender-veil', label: 'Lavender Veil', hex: '#E4D8FF' },
];

const RIBBON_OPTIONS: { id: string; label: string; hex: string }[] = [
  { id: 'rose-satin', label: 'Rose Satin', hex: '#FF6FAD' },
  { id: 'champagne-gold', label: 'Champagne Gold', hex: '#DFC088' },
  { id: 'baby-blue', label: 'Baby Blue Silk', hex: '#8CCBFF' },
  { id: 'ivory-pearl', label: 'Ivory Pearl', hex: '#FFF8F0' },
  { id: 'lilac-velvet', label: 'Lilac Velvet', hex: '#B89BF5' },
];

const WRAP_STAGE_LABELS = [
  'Preparing freshly trimmed stems...',
  '1/4 · Arranging flowers into a Parisian spiral...',
  '2/4 · Layering soft botanical greenery halo...',
  '3/4 · Folding airy Korean luxury silk paper...',
  '4/4 · Tying satin bow & tucking message card ♡',
];

interface StemPick {
  productId: string;
  spriteType: FlowerSpriteType;
  name: string;
  colorHex: string;
  colorLabel: string;
  unitPrice: number;
  count: number;
}

export const BouquetStudioModal: React.FC<BouquetStudioModalProps> = ({
  craftedBouquets,
  onCraftBouquet,
  onClose,
}) => {
  const stemCatalog = useMemo(
    () =>
      FLOWER_SHOP_PRODUCTS.filter(
        (p) => p.category === 'Roses' || p.category === 'Romantic Flowers'
      ),
    []
  );

  const [viewMode, setViewMode] = useState<'craft' | 'collection'>('craft');
  const [size, setSize] = useState<'petite' | 'classic' | 'grand'>('classic');
  const [selectedColorByProduct, setSelectedColorByProduct] = useState<Record<string, string>>({});
  const [picks, setPicks] = useState<StemPick[]>([
    {
      productId: 'fl-rose-pink',
      spriteType: 'rose',
      name: 'Blush Pink Roses',
      colorHex: '#FF85B8',
      colorLabel: 'Blush Pink',
      unitPrice: 22,
      count: 3,
    },
    {
      productId: 'fl-peonies',
      spriteType: 'peony',
      name: 'Cloud Pink Peonies',
      colorHex: '#FF94C2',
      colorLabel: 'Sarah Bernhardt Pink',
      unitPrice: 28,
      count: 2,
    },
    {
      productId: 'fl-hydrangeas',
      spriteType: 'hydrangea',
      name: 'Pastel Hydrangea Clusters',
      colorHex: '#8CCBFF',
      colorLabel: 'Baby Blue',
      unitPrice: 26,
      count: 1,
    },
  ]);
  const [greenery, setGreenery] = useState<'eucalyptus' | 'babys-breath' | 'fern' | 'olive'>('eucalyptus');
  const [wrapPaper, setWrapPaper] = useState(WRAP_PAPERS[0]);
  const [ribbon, setRibbon] = useState(RIBBON_OPTIONS[0]);
  const [bouquetName, setBouquetName] = useState('Parisian Blush Dream');
  const [messageCard, setMessageCard] = useState('With love ♡');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [isWrapping, setIsWrapping] = useState(false);
  const [wrapStage, setWrapStage] = useState(4);
  const [pendingBouquet, setPendingBouquet] = useState<CraftedBouquetItem | null>(null);

  const sizeDef = BOUQUET_SIZES.find((s) => s.id === size) ?? BOUQUET_SIZES[1];
  const totalStems = picks.reduce((sum, p) => sum + p.count, 0);

  const handleSelectSize = (nextSize: 'petite' | 'classic' | 'grand') => {
    setSize(nextSize);
    const limit = BOUQUET_SIZES.find((s) => s.id === nextSize)?.maxStems ?? 9;
    setPicks((prev) => {
      let remaining = limit;
      const trimmed: StemPick[] = [];
      for (const item of prev) {
        if (remaining <= 0) break;
        const take = Math.min(item.count, remaining);
        if (take > 0) {
          trimmed.push({ ...item, count: take });
          remaining -= take;
        }
      }
      return trimmed;
    });
  };

  const adjustStem = (productId: string, delta: number) => {
    const prod = stemCatalog.find((p) => p.id === productId);
    if (!prod) return;
    const chosenColorId = selectedColorByProduct[productId] ?? prod.colors[0].id;
    const colorObj = prod.colors.find((c) => c.id === chosenColorId) ?? prod.colors[0];
    const unitPrice = Math.max(15, Math.round(prod.price * 0.25));

    setPicks((prev) => {
      const currentTotal = prev.reduce((s, p) => s + p.count, 0);
      const idx = prev.findIndex((p) => p.productId === productId && p.colorHex === colorObj.hex);
      if (delta > 0) {
        if (currentTotal >= sizeDef.maxStems) return prev;
        if (idx >= 0) {
          return prev.map((p, i) => (i === idx ? { ...p, count: p.count + 1 } : p));
        }
        return [
          ...prev,
          {
            productId: prod.id,
            spriteType: prod.spriteType,
            name: prod.name,
            colorHex: colorObj.hex,
            colorLabel: colorObj.label,
            unitPrice,
            count: 1,
          },
        ];
      }
      if (idx < 0) return prev;
      const nextCount = prev[idx].count - 1;
      if (nextCount <= 0) {
        return prev.filter((_, i) => i !== idx);
      }
      return prev.map((p, i) => (i === idx ? { ...p, count: nextCount } : p));
    });
  };

  useEffect(() => {
    if (!isWrapping || !pendingBouquet) return;
    if (wrapStage >= 4) {
      const doneTimer = window.setTimeout(() => {
        onCraftBouquet(pendingBouquet);
        setIsWrapping(false);
        setPendingBouquet(null);
        setConfirmOpen(false);
        setViewMode('collection');
      }, 650);
      return () => window.clearTimeout(doneTimer);
    }
    const stepTimer = window.setTimeout(() => {
      setWrapStage((s) => Math.min(4, s + 1));
    }, 620);
    return () => window.clearTimeout(stepTimer);
  }, [isWrapping, wrapStage, pendingBouquet, onCraftBouquet]);

  const handleConfirmCraft = () => {
    if (totalStems === 0 || isWrapping) return;
    const newBouquet: CraftedBouquetItem = {
      id: `bq-${Date.now()}`,
      name: bouquetName.trim() || 'Petal & Bloom Custom Bouquet',
      size,
      stems: picks.map((p) => ({
        spriteType: p.spriteType,
        name: p.name,
        colorHex: p.colorHex,
        count: p.count,
      })),
      greenery,
      wrapPaperHex: wrapPaper.hex,
      wrapPaperLabel: wrapPaper.label,
      ribbonHex: ribbon.hex,
      ribbonLabel: ribbon.label,
      messageCard: messageCard.trim(),
      price: 0,
      createdAt: new Date().toISOString(),
    };
    setPendingBouquet(newBouquet);
    setWrapStage(1);
    setIsWrapping(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#263052]/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={() => !isWrapping && onClose()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF4F8] to-[#F2FFF7] border-2 border-[#DFC088] shadow-2xl overflow-hidden flex flex-col text-[#263052]"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFE3F0] via-[#FFF6EB] to-[#E6F8EE] border-b border-[#DFC088]/50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-white border border-[#DFC088] flex items-center justify-center shadow-sm">
              <Flower2 className="w-5 h-5 text-[#E8669E]" />
            </div>
            <div>
              <h2 className="font-pixel text-xs sm:text-sm text-[#263052]">
                💐 PARISIAN × KOREAN BOUQUET STUDIO
              </h2>
              <p className="text-[11px] text-[#5B6488]">
                10-Step Custom Arrangement · Live Preview · Animated Luxury Wrapping
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white border border-[#DFC088] font-pixel text-[8.5px] text-emerald-600">
              FREE ♡
            </span>
            <button
              type="button"
              disabled={isWrapping}
              onClick={onClose}
              className="p-2 rounded-xl bg-white border border-[#F2C7DB] hover:bg-[#FFF0F7]"
              aria-label="Close Bouquet Studio"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-5 py-2 bg-white/75 border-b border-[#F3DCE7] flex items-center gap-2">
          <button
            type="button"
            disabled={isWrapping}
            onClick={() => setViewMode('craft')}
            className={`px-3.5 py-1.5 rounded-xl font-pixel text-[9px] transition ${
              viewMode === 'craft'
                ? 'bg-[#E8669E] text-white shadow-sm'
                : 'bg-white border border-[#F2C7DB] text-[#5B6488]'
            }`}
          >
            ✨ Design Custom Bouquet
          </button>
          <button
            type="button"
            disabled={isWrapping}
            onClick={() => setViewMode('collection')}
            className={`px-3.5 py-1.5 rounded-xl font-pixel text-[9px] transition ${
              viewMode === 'collection'
                ? 'bg-[#58C482] text-white shadow-sm'
                : 'bg-white border border-[#CBEBD6] text-[#5B6488]'
            }`}
          >
            🎀 My Crafted Bouquets ({craftedBouquets.length})
          </button>
        </div>

        {viewMode === 'craft' ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 space-y-4">
              <div className="p-3.5 rounded-2xl bg-white/90 border border-[#F2DCE6]">
                <p className="font-pixel text-[9px] text-[#E8669E] mb-2">
                  STEP 1 · SELECT BOUQUET SIZE ({totalStems}/{sizeDef.maxStems} STEMS)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {BOUQUET_SIZES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      disabled={isWrapping}
                      onClick={() => handleSelectSize(s.id)}
                      className={`p-2.5 rounded-xl border-2 text-left transition ${
                        size === s.id
                          ? 'bg-[#FFF0F7] border-[#E8669E]'
                          : 'bg-[#FFFDF9] border-[#F3E5EC] hover:border-[#FF9FCB]'
                      }`}
                    >
                      <p className="font-bold text-xs">{s.label}</p>
                      <p className="text-[10px] text-[#6A739C]">{s.desc}</p>
                      <p className="text-[9px] font-pixel text-emerald-600 mt-0.5">FREE ♡</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/90 border border-[#F2DCE6]">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-pixel text-[9px] text-[#E8669E]">
                    STEPS 2–4 · PICK FLOWERS, COLORS &amp; STEM COUNTS
                  </p>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF0F7] text-[#E8669E]">
                    {totalStems} / {sizeDef.maxStems} stems
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                  {stemCatalog.map((prod) => {
                    const activeColorId = selectedColorByProduct[prod.id] ?? prod.colors[0].id;
                    const colorObj = prod.colors.find((c) => c.id === activeColorId) ?? prod.colors[0];
                    const existing = picks.find(
                      (p) => p.productId === prod.id && p.colorHex === colorObj.hex
                    );
                    const count = existing?.count ?? 0;

                    return (
                      <div
                        key={prod.id}
                        className={`p-2 rounded-xl border flex items-center justify-between gap-2 ${
                          count > 0
                            ? 'bg-[#FFF5FA] border-[#FF9FCB]'
                            : 'bg-[#FFFDF9] border-[#EFE6EB]'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <PixelFlowerSprite type={prod.spriteType} color={colorObj.hex} size={36} />
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold truncate">{prod.name}</p>
                            <div className="flex items-center gap-1 mt-0.5">
                              {prod.colors.map((c) => (
                                <button
                                  key={c.id}
                                  type="button"
                                  disabled={isWrapping}
                                  title={c.label}
                                  onClick={() =>
                                    setSelectedColorByProduct((prev) => ({
                                      ...prev,
                                      [prod.id]: c.id,
                                    }))
                                  }
                                  className={`w-3.5 h-3.5 rounded-full border ${
                                    colorObj.id === c.id
                                      ? 'border-[#263052] scale-110 ring-1 ring-[#E8669E]'
                                      : 'border-[#263052]/30'
                                  }`}
                                  style={{ backgroundColor: c.hex }}
                                />
                              ))}
                              <span className="text-[9px] text-emerald-600 font-bold ml-1">FREE</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={isWrapping || count === 0}
                            onClick={() => adjustStem(prod.id, -1)}
                            className="w-6 h-6 rounded-lg bg-white border border-[#E6D5DF] flex items-center justify-center disabled:opacity-35"
                            aria-label={`Remove ${prod.name}`}
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold">{count}</span>
                          <button
                            type="button"
                            disabled={isWrapping || totalStems >= sizeDef.maxStems}
                            onClick={() => adjustStem(prod.id, 1)}
                            className="w-6 h-6 rounded-lg bg-[#E8669E] text-white flex items-center justify-center disabled:opacity-35"
                            aria-label={`Add ${prod.name}`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-white/90 border border-[#DFEFE5]">
                  <p className="font-pixel text-[8px] text-[#459D69] mb-2">STEP 5 · GREENERY</p>
                  <div className="space-y-1.5">
                    {GREENERY_OPTIONS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        disabled={isWrapping}
                        onClick={() => setGreenery(g.id)}
                        className={`w-full px-2.5 py-1.5 rounded-xl text-[10px] font-bold border flex items-center justify-between ${
                          greenery === g.id
                            ? 'bg-[#EDFFF4] border-[#58C482]'
                            : 'bg-white border-[#ECECEC]'
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <span
                            className="w-3 h-3 rounded-full border border-[#263052]/30"
                            style={{ backgroundColor: g.swatch }}
                          />
                          {g.label}
                        </span>
                        <span className="text-[9px] text-emerald-600 font-bold">FREE</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-white/90 border border-[#F2DCE6]">
                  <p className="font-pixel text-[8px] text-[#E8669E] mb-2">STEP 6 · WRAPPING PAPER</p>
                  <div className="space-y-1.5">
                    {WRAP_PAPERS.map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        disabled={isWrapping}
                        onClick={() => setWrapPaper(w)}
                        className={`w-full px-2.5 py-1.5 rounded-xl text-[10px] font-bold border flex items-center gap-2 ${
                          wrapPaper.id === w.id
                            ? 'bg-[#FFF0F7] border-[#E8669E]'
                            : 'bg-white border-[#ECECEC]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#263052]/30"
                          style={{ backgroundColor: w.hex }}
                        />
                        {w.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-white/90 border border-[#E6DDFA]">
                  <p className="font-pixel text-[8px] text-[#7D63C8] mb-2">STEP 7 · RIBBON &amp; BOW</p>
                  <div className="space-y-1.5">
                    {RIBBON_OPTIONS.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        disabled={isWrapping}
                        onClick={() => setRibbon(r)}
                        className={`w-full px-2.5 py-1.5 rounded-xl text-[10px] font-bold border flex items-center gap-2 ${
                          ribbon.id === r.id
                            ? 'bg-[#F5F0FF] border-[#9B7FE6]'
                            : 'bg-white border-[#ECECEC]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#263052]/30"
                          style={{ backgroundColor: r.hex }}
                        />
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/90 border border-[#EFE2CA] grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-pixel text-[8px] text-[#9E7835] mb-1">
                    STEP 8A · BOUQUET NAME
                  </label>
                  <input
                    type="text"
                    disabled={isWrapping}
                    value={bouquetName}
                    onChange={(e) => setBouquetName(e.target.value)}
                    maxLength={42}
                    placeholder="e.g. Parisian Blush Dream"
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#DFC088] text-xs font-bold outline-none focus:border-[#E8669E]"
                  />
                </div>
                <div>
                  <label className="block font-pixel text-[8px] text-[#9E7835] mb-1">
                    STEP 8B · PERSONALIZED MESSAGE CARD
                  </label>
                  <input
                    type="text"
                    disabled={isWrapping}
                    value={messageCard}
                    onChange={(e) => setMessageCard(e.target.value)}
                    maxLength={48}
                    placeholder="Write a note for the calligraphy card..."
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#DFC088] text-xs font-bold outline-none focus:border-[#E8669E]"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-3">
              <div className="p-4 rounded-3xl bg-gradient-to-b from-[#FFFDF9] via-[#FFF4F9] to-[#F3FFF7] border-2 border-[#DFC088] flex flex-col items-center text-center shadow-sm">
                <span className="font-pixel text-[8px] tracking-wide px-2.5 py-1 rounded-full bg-[#FFF0F7] text-[#E8669E] border border-[#FFCCE2] mb-2">
                  STEP 9 · LIVE BOUQUET PREVIEW
                </span>

                <div className="relative my-1">
                  <LiveBouquetPreviewSvg
                    stems={picks.map((p) => ({
                      spriteType: p.spriteType,
                      colorHex: p.colorHex,
                      count: p.count,
                    }))}
                    greenery={greenery}
                    wrapPaperHex={wrapPaper.hex}
                    ribbonHex={ribbon.hex}
                    messageCard={messageCard}
                    size={size}
                    wrapStage={isWrapping ? wrapStage : 4}
                  />
                  {isWrapping && (
                    <div className="mt-2 px-3 py-1.5 rounded-xl bg-[#263052] text-white text-[10px] font-bold animate-pulse">
                      {WRAP_STAGE_LABELS[wrapStage]}
                    </div>
                  )}
                </div>

                <p className="font-bold text-sm mt-1">{bouquetName || 'Custom Bouquet'}</p>
                <p className="text-[10px] text-[#6A739C]">
                  {sizeDef.label} · {wrapPaper.label} · {ribbon.label}
                </p>

                <div className="w-full mt-3 pt-2.5 border-t border-[#F0DFE7] text-left space-y-1 max-h-28 overflow-y-auto">
                  {picks.length === 0 ? (
                    <p className="text-[10px] text-rose-500 text-center">Add at least 1 stem to wrap!</p>
                  ) : (
                    picks.map((p) => (
                      <div key={`${p.productId}-${p.colorHex}`} className="flex items-center justify-between text-[10px]">
                        <span className="flex items-center gap-1.5 truncate">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-[#263052]/30 shrink-0"
                            style={{ backgroundColor: p.colorHex }}
                          />
                          <span className="truncate">{p.name}</span>
                        </span>
                        <span className="font-bold shrink-0">×{p.count}</span>
                      </div>
                    ))
                  )}
                </div>

                <div className="w-full mt-3 pt-3 border-t border-[#DFC088]/50">
                  <div className="flex items-center justify-between text-xs font-bold mb-2">
                    <span>Custom Bouquet Studio</span>
                    <span className="font-pixel text-[9px] text-emerald-600">FREE ♡</span>
                  </div>

                  {!confirmOpen ? (
                    <button
                      type="button"
                      disabled={isWrapping || totalStems === 0}
                      onClick={() => setConfirmOpen(true)}
                      className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#E8669E] to-[#DFB06E] text-white font-pixel text-[9px] shadow-md disabled:opacity-45 flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      STEP 10 · WRAP &amp; CRAFT BOUQUET FREE
                    </button>
                  ) : (
                    <div className="p-2.5 rounded-2xl bg-[#FFF6EB] border border-[#DFC088] space-y-2">
                      <p className="text-[10px] font-bold text-[#263052]">
                        Wrap &amp; collect this complimentary bouquet into your Boutique Collection &amp; Apartment Indoor Garden?
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={isWrapping}
                          onClick={handleConfirmCraft}
                          className="flex-1 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[9px] flex items-center justify-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> CONFIRM
                        </button>
                        <button
                          type="button"
                          disabled={isWrapping}
                          onClick={() => setConfirmOpen(false)}
                          className="px-3 py-2 rounded-xl bg-white border border-[#DCCFD6] text-[10px] font-bold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5">
            {craftedBouquets.length === 0 ? (
              <div className="py-12 text-center rounded-3xl bg-white/80 border-2 border-dashed border-[#F2C7DB]">
                <p className="text-3xl mb-2">💐</p>
                <p className="font-pixel text-xs text-[#E8669E]">NO CUSTOM BOUQUETS YET</p>
                <p className="text-xs text-[#6A739C] mt-1">
                  Use the 10-step Bouquet Studio to hand-craft and wrap your first signature bouquet!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {craftedBouquets.map((bq) => (
                  <div
                    key={bq.id}
                    className="p-3.5 rounded-2xl bg-white border border-[#F2DCE6] shadow-sm flex flex-col items-center text-center"
                  >
                    <LiveBouquetPreviewSvg
                      stems={bq.stems}
                      greenery={bq.greenery}
                      wrapPaperHex={bq.wrapPaperHex}
                      ribbonHex={bq.ribbonHex}
                      messageCard={bq.messageCard}
                      size={bq.size}
                      wrapStage={4}
                    />
                    <p className="font-bold text-xs mt-1">{bq.name}</p>
                    <p className="text-[10px] text-[#6A739C]">
                      {bq.wrapPaperLabel} · {bq.ribbonLabel}
                    </p>
                    {bq.messageCard && (
                      <p className="mt-1 px-2.5 py-0.5 rounded-full bg-[#FFF7EC] border border-[#DFC088]/50 text-[10px] italic">
                        “{bq.messageCard}”
                      </p>
                    )}
                    <p className="text-[10px] font-bold text-[#58C482] mt-1.5">FREE ♡</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
