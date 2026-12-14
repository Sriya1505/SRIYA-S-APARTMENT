import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  LayoutGrid,
  Scale,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { CharacterAnimationController } from '../../character/CharacterAnimationController';
import { APARTMENT_FOOT_SPEC, resolveCharacterCollision } from '../../character/CharacterCollision';
import {
  NormalizedMoveKey,
  WALK_SPEED_WORLD,
  computeCharacterMovement,
  normalizeMovementKey,
  releaseTrappedFocus,
} from '../../character/CharacterMovement';
import { CharacterSpriteHtml, CharacterSpriteSvg } from '../../character/CharacterSprite';
import { useCharacterState } from '../../character/CharacterStateManager';
import { CharacterAnimState, CharacterDirection } from '../../character/characterTypes';
import { RectCollider } from '../../engine/collisionSystem';
import { useFullViewportWidth } from '../useFullViewportWidth';
import {
  FlagshipProductArtGroup,
  FlagshipProductSprite,
  NikeSwooshPath,
} from './FlagshipStoreProductArt';
import {
  LUXURY_MALL_PRODUCTS,
  LuxuryMallProduct,
  LuxuryStoreSpec,
  NIKE_STORE_SECTIONS,
  SEPHORA_STORE_SECTIONS,
  SRIYA_BOUTIQUE_SECTIONS,
} from './luxuryMallData';
import { PixelMallProductArtGroup, PixelMallProductSprite } from './PixelMallProductArt';
import { LuxuryStoreCustomBackdrop } from './LuxuryStoreInteriorScenes';

interface LuxuryStoreInteriorViewProps {
  store: LuxuryStoreSpec;
  coins: number;
  bagCount: number;
  favoriteProductIds: string[];
  initialSectionFilter?: string;
  onSectionFilterChange?: (sec: string) => void;
  onToggleFavorite: (productId: string) => void;
  onAddToBag: (product: LuxuryMallProduct, colorLabel: string, colorHex: string, size: string, qty: number) => void;
  onBuyNow: (product: LuxuryMallProduct, colorLabel: string, colorHex: string, size: string, qty: number) => boolean;
  onTryOnProduct: (product: LuxuryMallProduct, colorHex: string) => void;
  onOpenBag: () => void;
  onExitStore: () => void;
}

const INTERIOR_BOUNDS = { minX: 84, maxX: 1356, minY: 604, maxY: 856 };
const INTERIOR_COLLIDERS: RectCollider[] = [
  { id: 'lsi-back-displays', label: 'Display Shelves', x: 96, y: 520, w: 1248, h: 66 },
  { id: 'lsi-center-bench', label: 'Try-On Bench', x: 580, y: 740, w: 280, h: 40 },
];

export const LuxuryStoreInteriorView: React.FC<LuxuryStoreInteriorViewProps> = ({
  store,
  coins: _coins,
  bagCount,
  favoriteProductIds,
  initialSectionFilter = 'All',
  onSectionFilterChange,
  onToggleFavorite,
  onAddToBag,
  onBuyNow,
  onTryOnProduct,
  onOpenBag,
  onExitStore,
}) => {
  const { appearance } = useCharacterState();

  const isBoutique = store.id === 'fashion';
  const isNike = store.id === 'shoes';
  const isSephora = store.id === 'beauty';
  const isRolex = store.id === 'watches';
  const isDining = store.id === 'dining';
  const isDarkShowroom = isNike || isRolex || isDining;

  const [diningOrderStage, setDiningOrderStage] = useState<{
    dishName: string;
    price: number;
    stage: 'cooking' | 'served';
  } | null>(null);

  const allStoreProducts = useMemo(
    () => LUXURY_MALL_PRODUCTS.filter((p) => p.storeId === store.id),
    [store.id]
  );

  // Flagship & Store Section + Color Filters (remembers selection per store!)
  const [sectionFilter, setSectionFilterState] = useState<string>(initialSectionFilter);
  const setSectionFilter = (sec: string) => {
    setSectionFilterState(sec);
    onSectionFilterChange?.(sec);
  };
  const [colorFilter, setColorFilter] = useState<'all' | 'pink' | 'white' | 'blue' | 'black' | 'gold'>('all');
  const [wishlistOnly, setWishlistOnly] = useState(false);

  // Nike Side-by-Side Sneaker Comparison
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  // Boutique Fitting Room Complete-Outfit Preview Modal
  const [fittingRoomOpen, setFittingRoomOpen] = useState(false);

  const visibleProducts = useMemo(() => {
    let list = allStoreProducts;
    if (sectionFilter !== 'All') {
      list = list.filter((p) => p.section === sectionFilter || p.category === sectionFilter);
    }
    if (wishlistOnly) {
      list = list.filter((p) => favoriteProductIds.includes(p.id));
    }
    if (isBoutique && colorFilter !== 'all') {
      list = list.filter((p) =>
        p.colors.some((c) => {
          const lb = c.label.toLowerCase();
          if (colorFilter === 'pink') return lb.includes('pink') || lb.includes('blush') || lb.includes('rose') || lb.includes('sakura');
          if (colorFilter === 'white') return lb.includes('ivory') || lb.includes('cream') || lb.includes('white') || lb.includes('pearl');
          if (colorFilter === 'blue') return lb.includes('blue') || lb.includes('sky') || lb.includes('indigo') || lb.includes('navy');
          if (colorFilter === 'black') return lb.includes('navy') || lb.includes('black');
          return lb.includes('gold') || lb.includes('champagne') || lb.includes('beige') || lb.includes('lavender');
        })
      );
    }
    return list;
  }, [allStoreProducts, sectionFilter, wishlistOnly, favoriteProductIds, isBoutique, colorFilter]);

  const [playerX, setPlayerX] = useState(720);
  const [playerY, setPlayerY] = useState(820);
  const [facing, setFacing] = useState<CharacterDirection>('back');
  const [anim, setAnim] = useState<CharacterAnimState>('IDLE');
  const [frame, setFrame] = useState(0);
  const [blinking, setBlinking] = useState(false);
  const [transientAnim, setTransientAnim] = useState<CharacterAnimState | null>(null);

  const [inspectProduct, setInspectProduct] = useState<LuxuryMallProduct | null>(null);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('One Size');
  const [qty, setQty] = useState(1);
  const [confirmBuy, setConfirmBuy] = useState(false);
  const [showAssistant, setShowAssistant] = useState(true);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCollectedId, setCatalogCollectedId] = useState<string | null>(null);

  const posRef = useRef({ x: 720, y: 820 });
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const keysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const shiftRef = useRef(false);
  const animCtrlRef = useRef(new CharacterAnimationController());

  const openInspector = (prod: LuxuryMallProduct) => {
    setInspectProduct(prod);
    setSelectedColorIdx(0);
    setSelectedSize(prod.sizes?.[0] ?? 'One Size');
    setQty(1);
    setConfirmBuy(false);
  };

  // Layout up to 12 featured products on two spacious illuminated shelf tiers (zero overlapping cards!)
  const displaySlots = useMemo(() => {
    const items = visibleProducts.slice(0, 12);
    if (items.length <= 4) {
      const span = Math.min(920, items.length * 235);
      const startX = 720 - span / 2 + 115;
      return items.map((prod, idx) => ({
        prod,
        x: items.length === 1 ? 720 : startX + (idx * (span - 230)) / Math.max(1, items.length - 1),
        row: 0,
      }));
    }
    const perRow = Math.ceil(items.length / 2);
    const leftEdge = isBoutique ? 280 : 280;
    const rightEdge = isBoutique ? 1056 : 1160;
    const usableW = rightEdge - leftEdge;
    return items.map((prod, idx) => {
      const row = idx < perRow ? 0 : 1;
      const col = row === 0 ? idx : idx - perRow;
      const rowCount = row === 0 ? perRow : items.length - perRow;
      const x =
        rowCount === 1
          ? (leftEdge + rightEdge) / 2
          : leftEdge + (col * usableW) / Math.max(1, rowCount - 1);
      return { prod, x, row };
    });
  }, [visibleProducts, isBoutique]);

  const nearestSlot = useMemo(() => {
    let best: { prod: LuxuryMallProduct; x: number; row: number } | null = null;
    let bestD = Infinity;
    for (const s of displaySlots) {
      const d = Math.hypot(playerX - s.x, playerY - 612);
      if (d <= 120 && d < bestD) {
        best = s;
        bestD = d;
      }
    }
    return best;
  }, [displaySlots, playerX, playerY]);

  const nearFittingRoom = isBoutique && Math.hypot(playerX - 1185, playerY - 615) <= 135;

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Escape') {
          setCatalogOpen(false);
        }
        return;
      }
      if (e.key === 'Escape') {
        if (inspectProduct) setInspectProduct(null);
        else if (catalogOpen) setCatalogOpen(false);
        else if (compareOpen) setCompareOpen(false);
        else if (fittingRoomOpen) setFittingRoomOpen(false);
        else if (showAssistant) setShowAssistant(false);
        else onExitStore();
        return;
      }
      if (inspectProduct || catalogOpen || compareOpen || fittingRoomOpen) return;
      if (e.key === 'Shift') shiftRef.current = true;
      const norm = normalizeMovementKey(e);
      if (norm) {
        releaseTrappedFocus();
        keysRef.current.add(norm);
        targetRef.current = null;
        e.preventDefault();
        return;
      }
      if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
        e.preventDefault();
        if (nearFittingRoom) setFittingRoomOpen(true);
        else if (nearestSlot) openInspector(nearestSlot.prod);
        else if (Math.hypot(playerX - 160, playerY - 615) < 130) setShowAssistant(true);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') shiftRef.current = false;
      const norm = normalizeMovementKey(e);
      if (norm) keysRef.current.delete(norm);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [inspectProduct, catalogOpen, compareOpen, fittingRoomOpen, showAssistant, nearestSlot, nearFittingRoom, playerX, playerY, onExitStore]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!inspectProduct && !catalogOpen && !compareOpen && !fittingRoomOpen) {
        let vx = 0;
        let vy = 0;
        const k = keysRef.current;
        if (k.has('left')) vx -= 1;
        if (k.has('right')) vx += 1;
        if (k.has('up')) vy -= 1;
        if (k.has('down')) vy += 1;
        if (vx === 0 && vy === 0 && targetRef.current) {
          const dxT = targetRef.current.x - posRef.current.x;
          const dyT = targetRef.current.y - posRef.current.y;
          const d = Math.hypot(dxT, dyT);
          if (d > 10) {
            vx = dxT / d;
            vy = dyT / d;
          } else {
            targetRef.current = null;
          }
        }
        const mv = computeCharacterMovement({ vx, vy, running: shiftRef.current, customSpeed: WALK_SPEED_WORLD }, dt);
        if (mv.moving) {
          const r = resolveCharacterCollision(
            posRef.current.x,
            posRef.current.y,
            mv.dx,
            mv.dy,
            INTERIOR_BOUNDS,
            INTERIOR_COLLIDERS,
            APARTMENT_FOOT_SPEC
          );
          posRef.current = { x: r.x, y: r.y };
          setPlayerX(r.x);
          setPlayerY(r.y);
          if (mv.direction) setFacing(mv.direction);
        }
        const desired: CharacterAnimState = mv.moving ? mv.animState : transientAnim ?? 'IDLE';
        const out = animCtrlRef.current.update(dt * 1000, desired);
        setAnim(desired);
        setFrame(out.frame);
        setBlinking(out.blinking);
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [inspectProduct, catalogOpen, compareOpen, fittingRoomOpen, transientAnim]);

  const activeColor = inspectProduct
    ? inspectProduct.colors[selectedColorIdx] ?? inspectProduct.colors[0]
    : null;

  const toggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId);
      if (prev.length >= 2) return [prev[1], productId];
      return [...prev, productId];
    });
  };

  const sectionList = useMemo(() => {
    if (isBoutique) return SRIYA_BOUTIQUE_SECTIONS;
    if (isNike) return NIKE_STORE_SECTIONS;
    if (isSephora) return SEPHORA_STORE_SECTIONS;
    const cats = Array.from(new Set(allStoreProducts.map((p) => p.section ?? p.category)));
    return cats.length > 1 ? ['All', ...cats] : null;
  }, [isBoutique, isNike, isSephora, allStoreProducts]);

  const catalogProducts = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return visibleProducts;
    return visibleProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [visibleProducts, catalogSearch]);

  const bgColor = isNike ? '#14161D' : isRolex ? '#0B3B2B' : isDining ? '#1E2442' : isSephora ? '#F9F8FB' : store.wallTint;
  const storeViewportW = useFullViewportWidth(900, 1840, 1280);
  const storeViewX =
    storeViewportW < 1440
      ? Math.round(Math.max(0, Math.min(1440 - storeViewportW, playerX - storeViewportW * 0.5)))
      : Math.round((1440 - storeViewportW) / 2);

  return (
    <div className="relative w-full h-full overflow-hidden select-none text-[#263052]" style={{ backgroundColor: bgColor }}>
      {/* Store Interior Header Bar */}
      <div className="fixed top-2 left-2.5 right-2.5 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div
          className={`pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-2xl border-2 shadow-lg ${
            isNike
              ? 'bg-[#14161D]/95 text-white border-[#FF5A1F]'
              : isSephora
                ? 'bg-[#14151A]/95 text-white border-white'
                : 'bg-[#FFFDF9]/95 text-[#263052] border-[#DFC088]'
          }`}
        >
          <button
            type="button"
            onClick={onExitStore}
            className={`px-2.5 py-1.5 rounded-xl font-pixel text-[8px] flex items-center gap-1 ${
              isNike
                ? 'bg-[#FF5A1F] text-white'
                : isSephora
                  ? 'bg-white text-[#14151A]'
                  : 'bg-[#263052] text-white'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" /> BACK TO MALL
          </button>
          <div>
            <p className="font-pixel text-[10px] leading-tight flex items-center gap-1.5">
              {isNike && (
                <svg width="20" height="10" viewBox="0 0 46 38" className="inline-block">
                  <NikeSwooshPath fill="#FF5A1F" />
                </svg>
              )}
              {store.name}
            </p>
            <p className={`text-[10px] leading-tight ${isNike || isSephora ? 'text-white/75' : 'text-[#6A739C]'}`}>
              {store.tagline ?? `${store.category} · Click any display to inspect`}
            </p>
          </div>
          <div className={`px-2.5 py-1 rounded-full border flex items-center gap-1 text-xs font-bold ${isNike || isSephora ? 'bg-white/10 border-white/25 text-white' : 'bg-[#EDFFF4] border-[#8ADAB0] text-[#2F855A]'}`}>
            <Sparkles className="w-3.5 h-3.5 text-[#58C482]" /> 100% FREE ♡
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setShowAssistant(false);
              setCatalogOpen(true);
            }}
            className={`px-3 py-2 rounded-2xl font-pixel text-[8px] shadow-lg flex items-center gap-1.5 border-2 ${
              isNike
                ? 'bg-white text-[#14161D] border-[#FF5A1F]'
                : isSephora
                  ? 'bg-white text-[#14151A] border-[#14151A]'
                  : 'bg-[#263052] text-white border-[#DFC088]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" /> CATALOG ({allStoreProducts.length})
          </button>
          {isBoutique && (
            <button
              type="button"
              onClick={() => setFittingRoomOpen(true)}
              className="px-3 py-2 rounded-2xl bg-[#FFFDF9] text-[#C8437C] font-pixel text-[8px] shadow-lg flex items-center gap-1 border-2 border-[#DFC088]"
            >
              <Sparkles className="w-3.5 h-3.5" /> FITTING ROOM
            </button>
          )}
          {isNike && (
            <>
              <button
                type="button"
                onClick={() => setWishlistOnly((v) => !v)}
                className={`px-2.5 py-2 rounded-2xl font-pixel text-[8px] shadow-lg flex items-center gap-1 border-2 ${
                  wishlistOnly ? 'bg-[#FF5A1F] text-white border-white' : 'bg-[#1F222C] text-white border-white/30'
                }`}
              >
                <Heart className="w-3.5 h-3.5" /> WISHLIST ({allStoreProducts.filter((p) => favoriteProductIds.includes(p.id)).length})
              </button>
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="px-2.5 py-2 rounded-2xl bg-white text-[#14161D] font-pixel text-[8px] shadow-lg flex items-center gap-1 border-2 border-[#FF5A1F]"
              >
                <Scale className="w-3.5 h-3.5 text-[#FF5A1F]" /> COMPARE ({compareIds.length}/2)
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onOpenBag}
            className={`px-3.5 py-2 rounded-2xl font-pixel text-[9px] shadow-lg flex items-center gap-1.5 border-2 border-white ${
              isNike ? 'bg-[#FF5A1F] text-white' : isSephora ? 'bg-[#14151A] text-white' : 'bg-[#FF6FAD] text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> BAG ({bagCount})
          </button>
        </div>
      </div>

      {/* Compact Non-Overlapping Section & Filter Strip (Flagship Stores) */}
      {sectionList && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-30 max-w-[96vw] pointer-events-auto">
          <div
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-2xl border shadow-md overflow-x-auto ${
              isNike
                ? 'bg-[#181A22]/92 border-white/20 text-white'
                : isSephora
                  ? 'bg-white/95 border-[#14151A] text-[#14151A]'
                  : 'bg-[#FFFDF9]/95 border-[#DFC088] text-[#263052]'
            }`}
          >
            {sectionList.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSectionFilter(sec)}
                className={`px-2 py-1 rounded-xl font-pixel text-[7px] whitespace-nowrap transition ${
                  sectionFilter === sec
                    ? isNike
                      ? 'bg-[#FF5A1F] text-white'
                      : isSephora
                        ? 'bg-[#14151A] text-white'
                        : 'bg-[#FF6FAD] text-white'
                    : isNike
                      ? 'hover:bg-white/10 text-white/80'
                      : 'hover:bg-[#FFF0F7]'
                }`}
              >
                {sec}
              </button>
            ))}
            {isBoutique && (
              <>
                <span className="w-px h-4 bg-[#DFC088]/60 mx-1 shrink-0" />
                <select
                  aria-label="Filter by color"
                  value={colorFilter}
                  onChange={(e) => setColorFilter(e.target.value as typeof colorFilter)}
                  className="px-2 py-1 rounded-lg bg-[#FFF4F9] border border-[#DFC088] text-[10px] font-bold outline-none"
                >
                  <option value="all">Color: All</option>
                  <option value="pink">Blush/Pink</option>
                  <option value="white">Ivory/Cream</option>
                  <option value="blue">Sky/Denim</option>
                  <option value="gold">Gold/Lilac</option>
                </select>
              </>
            )}
          </div>
        </div>
      )}

      {/* ==================== BESPOKE WALKABLE FLAGSHIP STORE INTERIOR SVG ==================== */}
      <svg
        viewBox={`${storeViewX} 0 ${storeViewportW} 900`}
        preserveAspectRatio="xMidYMid slice"
        style={{ touchAction: 'none' }}
        onPointerMove={(e) => {
          if (e.buttons === 0 && e.pointerType === 'mouse') return;
          if (inspectProduct || catalogOpen || compareOpen || fittingRoomOpen) return;
          const r = e.currentTarget.getBoundingClientRect();
          targetRef.current = {
            x: Math.max(INTERIOR_BOUNDS.minX, Math.min(INTERIOR_BOUNDS.maxX, storeViewX + ((e.clientX - r.left) / r.width) * storeViewportW)),
            y: Math.max(INTERIOR_BOUNDS.minY, Math.min(INTERIOR_BOUNDS.maxY, ((e.clientY - r.top) / r.height) * 900)),
          };
        }}
        className="w-full h-full block pixel-crisp"
      >
        {/* Full-bleed edge extension behind walls & floors so 16:9 / ultrawide screens have ZERO blank bars */}
        <rect x="-320" y="0" width="2080" height="584" fill={isNike ? '#171A23' : isSephora ? '#FFFFFF' : store.wallTint} />
        <rect x="-320" y="584" width="2080" height="316" fill={isNike ? 'url(#nikeMarbleFloor)' : 'url(#storeMarble)'} />
        <defs>
          {/* Boutique Cream Marble */}
          <pattern id="storeMarble" width="84" height="84" patternUnits="userSpaceOnUse">
            <rect width="84" height="84" fill="#FFFDF9" />
            <rect width="42" height="42" fill={store.wallTint} opacity="0.65" />
            <rect x="42" y="42" width="42" height="42" fill="#F8F3EC" opacity="0.6" />
            <line x1="0" y1="0" x2="84" y2="0" stroke="#EFE4D6" strokeWidth="1" />
          </pattern>
          {/* Nike Black & White Marble Flooring */}
          <pattern id="nikeMarbleFloor" width="96" height="96" patternUnits="userSpaceOnUse">
            <rect width="96" height="96" fill="#F5F6F8" />
            <rect width="48" height="48" fill="#1C1F28" />
            <rect x="48" y="48" width="48" height="48" fill="#1C1F28" />
            <path d="M 6 20 Q 48 10 90 26" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.16" fill="none" />
          </pattern>
          {/* Sephora Signature Black & White Vertical Stripes */}
          <pattern id="sephoraStripes" width="36" height="36" patternUnits="userSpaceOnUse">
            <rect width="18" height="36" fill="#14151A" />
            <rect x="18" width="18" height="36" fill="#FFFFFF" />
          </pattern>
        </defs>

        {/* ==================== BACK WALL ARCHITECTURE BY FLAGSHIP THEME ==================== */}
        {isNike ? (
          <g>
            {/* Matte Black & Cool Grey Concrete Architectural Wall */}
            <rect x="0" y="0" width="1440" height="584" fill="#171A23" />
            <rect x="0" y="0" width="1440" height="18" fill="#0F1117" stroke="#E11D2E" strokeWidth="2.5" />
            {/* Crimson Red Accent Ceiling Light Strips */}
            {[240, 560, 880, 1200].map((lx) => (
              <g key={lx}>
                <rect x={lx - 72} y="24" width="144" height="6" rx="3" fill="#E11D2E" />
                <ellipse cx={lx} cy="48" rx="90" ry="20" fill="#E11D2E" opacity="0.16" />
              </g>
            ))}
            {/* Giant Nike Flagship Wall Marquee + Swoosh + JUST DO IT */}
            <rect x="404" y="96" width="632" height="62" rx="12" fill="#0E1016" stroke="#FFFFFF" strokeWidth="2.5" />
            <NikeSwooshPath fill="#E11D2E" transform="translate(432, 102) scale(1.25)" />
            <text x="738" y="125" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="16">
              NIKE ♡ · JUST DO IT
            </text>
            <text x="738" y="145" textAnchor="middle" fill="#FF6B7A" fontFamily="'Silkscreen', monospace" fontSize="8">
              BLACK · WHITE · RED FLAGSHIP · SNEAKERS &amp; SPORTSWEAR
            </text>
            {/* Left & Right Nike Campaign Posters */}
            <rect x="44" y="182" width="110" height="156" rx="8" fill="#232734" stroke="#E11D2E" strokeWidth="2" />
            <NikeSwooshPath fill="#E11D2E" transform="translate(66, 212) scale(1.4)" />
            <text x="99" y="294" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7">JUST DO IT.</text>
            <rect x="1286" y="182" width="110" height="156" rx="8" fill="#232734" stroke="#FFFFFF" strokeWidth="2" />
            <NikeSwooshPath fill="#FFFFFF" transform="translate(1308, 212) scale(1.4)" />
            <text x="1341" y="294" textAnchor="middle" fill="#FF5A1F" fontFamily="'Silkscreen', monospace" fontSize="7">AIR ARCHIVE</text>
            {/* Black & White Marble Floor */}
            <rect
              x="0"
              y="584"
              width="1440"
              height="316"
              fill="url(#nikeMarbleFloor)"
              style={{ cursor: 'pointer' }}
              onClick={(e) => {
                const svg = e.currentTarget.ownerSVGElement;
                if (!svg) return;
                const r = svg.getBoundingClientRect();
                targetRef.current = {
                  x: Math.max(INTERIOR_BOUNDS.minX, Math.min(INTERIOR_BOUNDS.maxX, storeViewX + ((e.clientX - r.left) / r.width) * storeViewportW)),
                  y: Math.max(INTERIOR_BOUNDS.minY, Math.min(INTERIOR_BOUNDS.maxY, ((e.clientY - r.top) / r.height) * 900)),
                };
              }}
            />
            {/* Black Leather Try-On Bench */}
            <rect x="580" y="742" width="280" height="40" rx="12" fill="#181A22" stroke="#FF5A1F" strokeWidth="2.5" />
            <text x="720" y="766" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7.5">
              SNEAKER TRY-ON BENCH · JUST DO IT
            </text>
          </g>
        ) : isSephora ? (
          <g>
            {/* Crisp White & Iconic Sephora Black-and-White Vertical Striped Pillars */}
            <rect x="0" y="0" width="1440" height="584" fill="#FAFAFC" />
            <rect x="0" y="0" width="144" height="584" fill="url(#sephoraStripes)" opacity="0.92" />
            <rect x="1296" y="0" width="144" height="584" fill="url(#sephoraStripes)" opacity="0.92" />
            <rect x="144" y="0" width="1152" height="18" fill="#14151A" />
            {/* Glowing SEPHORA Wordmark Header */}
            <rect x="456" y="96" width="528" height="58" rx="10" fill="#14151A" stroke="#FFFFFF" strokeWidth="3" />
            <text x="720" y="128" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="18" letterSpacing="5">
              S E P H O R A
            </text>
            <text x="720" y="145" textAnchor="middle" fill="#FF9FCB" fontFamily="'Silkscreen', monospace" fontSize="7">
              MAKEUP · FOUNDATIONS · PERFUMES · SKINCARE · BRUSHES
            </text>
            {/* Illuminated Hollywood Tester Mirrors Flanking Counters */}
            {[178, 1262].map((mx) => (
              <g key={mx}>
                <rect x={mx - 22} y="220" width="44" height="156" rx="10" fill="#EBF7FF" stroke="#14151A" strokeWidth="3" />
                {[238, 278, 318, 358].map((by) => (
                  <circle key={by} cx={mx} cy={by} r="3.5" fill="#FFF8DC" />
                ))}
              </g>
            ))}
            {/* Glossy Ivory Marble Floor */}
            <rect
              x="0"
              y="584"
              width="1440"
              height="316"
              fill="url(#storeMarble)"
              style={{ cursor: 'pointer' }}
              onClick={(e) => {
                const svg = e.currentTarget.ownerSVGElement;
                if (!svg) return;
                const r = svg.getBoundingClientRect();
                targetRef.current = {
                  x: Math.max(INTERIOR_BOUNDS.minX, Math.min(INTERIOR_BOUNDS.maxX, storeViewX + ((e.clientX - r.left) / r.width) * storeViewportW)),
                  y: Math.max(INTERIOR_BOUNDS.minY, Math.min(INTERIOR_BOUNDS.maxY, ((e.clientY - r.top) / r.height) * 900)),
                };
              }}
            />
            {/* Sephora Black & Blush Tester Island */}
            <rect x="580" y="742" width="280" height="40" rx="12" fill="#14151A" stroke="#FF9FCB" strokeWidth="2.5" />
            <text x="720" y="766" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7.5">
              SEPHORA BEAUTY TESTER BAR ✨
            </text>
          </g>
        ) : isBoutique ? (
          <g>
            {/* SRIYA BOUTIQUE ♡ Flagship Luxury Pastel Fashion Interior */}
            <rect x="0" y="0" width="1440" height="584" fill={store.wallTint} />
            <rect x="0" y="0" width="1440" height="18" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.5" />
            <rect x="0" y="570" width="1440" height="16" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.5" />
            {/* Crystal Chandeliers */}
            {[260, 560, 880, 1180].map((lx) => (
              <g key={lx}>
                <line x1={lx} y1="18" x2={lx} y2="66" stroke="#DFC088" strokeWidth="2.5" />
                <ellipse cx={lx} cy="74" rx="30" ry="10" fill="#FFF7E0" stroke="#DFC088" strokeWidth="2" />
                <circle cx={lx} cy="78" r="28" fill="#FFE8A3" opacity="0.2" />
              </g>
            ))}
            {/* Glowing Champagne-Gold Framed Store Sign */}
            <rect x="424" y="96" width="592" height="58" rx="16" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3.8" />
            <text x="720" y="126" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="14">
              ✦ {store.shortName} ✦
            </text>
            <text x="720" y="144" textAnchor="middle" fill="#C85D90" fontFamily="'Silkscreen', monospace" fontSize="7">
              LUXURY DESIGNER FASHION · MANNEQUINS · FITTING ROOMS · WARDROBE SYNC
            </text>
            {/* Marble Floor */}
            <rect
              x="0"
              y="584"
              width="1440"
              height="316"
              fill="url(#storeMarble)"
              style={{ cursor: 'pointer' }}
              onClick={(e) => {
                const svg = e.currentTarget.ownerSVGElement;
                if (!svg) return;
                const r = svg.getBoundingClientRect();
                targetRef.current = {
                  x: Math.max(INTERIOR_BOUNDS.minX, Math.min(INTERIOR_BOUNDS.maxX, storeViewX + ((e.clientX - r.left) / r.width) * storeViewportW)),
                  y: Math.max(INTERIOR_BOUNDS.minY, Math.min(INTERIOR_BOUNDS.maxY, ((e.clientY - r.top) / r.height) * 900)),
                };
              }}
            />
            {/* Soft Pink Velvet Center Seating */}
            <ellipse cx="720" cy="764" rx="180" ry="44" fill={store.wallTint} stroke="#DFC088" strokeWidth="2.2" opacity="0.92" />
            <rect x="580" y="742" width="280" height="40" rx="16" fill="#FFD4E7" stroke="#DFC088" strokeWidth="3" />
            <text x="720" y="766" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="7.5">
              ✨ VELVET BOUTIQUE LOUNGE SEATING ✨
            </text>
          </g>
        ) : (
          <LuxuryStoreCustomBackdrop
            store={store}
            onFloorClick={(e) => {
              const svg = e.currentTarget.ownerSVGElement;
              if (!svg) return;
              const r = svg.getBoundingClientRect();
              targetRef.current = {
                x: Math.max(INTERIOR_BOUNDS.minX, Math.min(INTERIOR_BOUNDS.maxX, storeViewX + ((e.clientX - r.left) / r.width) * storeViewportW)),
                y: Math.max(INTERIOR_BOUNDS.minY, Math.min(INTERIOR_BOUNDS.maxY, ((e.clientY - r.top) / r.height) * 900)),
              };
            }}
          />
        )}

        {/* ==================== STYLISH CASHIER COUNTER & ASSISTANT NPC (LEFT) ==================== */}
        <g className="cursor-pointer" onClick={() => setShowAssistant(true)}>
          <rect
            x="48"
            y="474"
            width="154"
            height="108"
            rx="12"
            fill={isNike ? '#222530' : isSephora ? '#14151A' : '#FFFDF9'}
            stroke={isNike ? '#FF5A1F' : '#DFC088'}
            strokeWidth="3"
          />
          <circle cx="125" cy="422" r="17" fill="#4A3229" stroke="#263052" strokeWidth="2" />
          <rect x="114" y="416" width="22" height="20" rx="6" fill="#F8D8C2" />
          <circle cx="120" cy="426" r="1.8" fill="#263052" />
          <circle cx="130" cy="426" r="1.8" fill="#263052" />
          <rect x="108" y="438" width="34" height="36" rx="8" fill={isNike ? '#FF5A1F' : isSephora ? '#14151A' : store.accent} stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="60" y="492" width="130" height="22" rx="6" fill={isNike ? '#FF5A1F' : isSephora ? '#FFFFFF' : store.accent} />
          <text x="125" y="506" textAnchor="middle" fill={isSephora ? '#14151A' : '#FFFFFF'} fontFamily="'Silkscreen', monospace" fontSize="6.5">
            {isNike ? 'NIKE CHECKOUT' : isSephora ? 'SEPHORA PAY' : store.assistantName.toUpperCase()}
          </text>
        </g>

        {/* ==================== RIGHT WING: VELVET FITTING ROOM (SRIYA BOUTIQUE) + FULL-LENGTH MIRROR ==================== */}
        {isBoutique && (
          <g className="cursor-pointer" onClick={() => setFittingRoomOpen(true)}>
            <rect x="1136" y="302" width="112" height="278" rx="14" fill="#FFE4F0" stroke={nearFittingRoom ? '#FF6FAD' : '#DFC088'} strokeWidth={nearFittingRoom ? 4.5 : 3.2} />
            <line x1="1142" y1="316" x2="1242" y2="316" stroke="#DFC088" strokeWidth="4" />
            <path d="M 1146 316 Q 1162 440 1148 576 H 1188 Q 1172 440 1190 316 Z" fill="#FF9FCB" opacity="0.9" />
            <path d="M 1194 316 Q 1212 440 1198 576 H 1238 Q 1224 440 1238 316 Z" fill="#F279B4" opacity="0.88" />
            <rect x="1142" y="274" width="100" height="22" rx="7" fill="#263052" />
            <text x="1192" y="288" textAnchor="middle" fill="#FFE082" fontFamily="'Silkscreen', monospace" fontSize="6.5">
              FITTING ROOM ♡
            </text>
          </g>
        )}
        {(isBoutique || isNike || isSephora) && (
          <g>
            <path
              d="M 1266 576 V 342 A 58 50 0 0 1 1382 342 V 576 Z"
              fill="#EBF7FF"
              stroke={isNike ? '#FF5A1F' : isSephora ? '#14151A' : '#DFC088'}
              strokeWidth="4"
            />
            <line x1="1290" y1="370" x2="1334" y2="438" stroke="#FFFFFF" strokeWidth="4" opacity="0.7" />
          </g>
        )}

        {/* ==================== ILLUMINATED PRODUCT RACKS, FLOATING SHELVES & VITRINES ==================== */}
        {displaySlots.length === 0 ? (
          <g>
            <rect x="440" y="320" width="560" height="120" rx="16" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3" />
            <text x="720" y="384" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="11">
              NO ITEMS MATCH CURRENT FILTER — CLICK &quot;ALL&quot; TO VIEW COLLECTION
            </text>
          </g>
        ) : displaySlots.length <= 4 ? (
          /* Spacious Single-Tier Gallery Vitrines (for 2–4 item stores or filtered views) */
          displaySlots.map(({ prod, x }) => {
            const active = nearestSlot?.prod.id === prod.id;
            const isFav = favoriteProductIds.includes(prod.id);
            const isDarkLuxury = store.id === 'jewellery' || store.id === 'dining' || store.id === 'watches';
            return (
              <g key={prod.id} className="cursor-pointer" onClick={() => openInspector(prod)}>
                <rect
                  x={x - 94}
                  y="246"
                  width="188"
                  height="324"
                  rx="16"
                  fill={isNike || isDarkLuxury ? '#20232E' : '#FFFDF9'}
                  stroke={active ? '#FF6FAD' : isNike ? '#FF5A1F' : isSephora ? '#14151A' : '#DFC088'}
                  strokeWidth={active ? 4.2 : 2.6}
                />
                <rect
                  x={x - 80}
                  y="264"
                  width="160"
                  height="194"
                  rx="12"
                  fill={isNike || isDarkLuxury ? '#2A2E3D' : store.wallTint}
                  stroke={isNike ? '#475569' : '#DFC088'}
                  strokeWidth="1.5"
                />
                {/* Gold Clothing Rail / Floating Sneaker Shelf / Glass Counter */}
                {isBoutique && <line x1={x - 70} y1="286" x2={x + 70} y2="286" stroke="#DFC088" strokeWidth="3.5" />}
                {isNike && <rect x={x - 66} y="424" width="132" height="8" rx="3" fill="#FF5A1F" opacity="0.85" />}
                <g transform={prod.artKey ? `translate(${x - 66}, 288) scale(2.06)` : `translate(${x - 54}, 306) scale(2.25)`}>
                  {prod.artKey ? (
                    <FlagshipProductArtGroup
                      artKey={prod.artKey}
                      colorHex={prod.colors[0].hex}
                      secondaryHex={prod.colors[0].secondaryHex}
                    />
                  ) : (
                    <PixelMallProductArtGroup storeId={store.id} colorHex={prod.colors[0].hex} productName={prod.name} />
                  )}
                </g>
                {isFav && (
                  <text x={x + 62} y="286" fill="#FF5A1F" fontSize="16">♥</text>
                )}
                <rect x={x - 78} y="474" width="156" height="28" rx="8" fill={isNike ? '#FF5A1F' : isSephora ? '#14151A' : store.accent} />
                <text x={x} y="492" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="6.8">
                  {prod.name.slice(0, 19).toUpperCase()}
                </text>
                <text x={x} y="528" textAnchor="middle" fill={isNike || isDarkLuxury ? '#FFE8A3' : '#263052'} fontFamily="'Silkscreen', monospace" fontSize="9.5">
                  ${prod.price.toLocaleString()}
                </text>
                <text x={x} y="550" textAnchor="middle" fill={isNike ? '#94A3B8' : '#6A739C'} fontFamily="sans-serif" fontSize="9.5" fontWeight="bold">
                  {prod.category}
                </text>
              </g>
            );
          })
        ) : (
          /* Two-Tier Flagship Display Wall (Up to 12 cleanly spaced showcase items per view!) */
          <g>
            {/* Illuminated Top & Bottom Floating Display Rails */}
            <rect
              x="212"
              y="186"
              width={isBoutique ? 912 : 1018}
              height="190"
              rx="14"
              fill={isNike ? '#1F222D' : isRolex ? '#07271C' : isDining ? '#151A34' : isSephora ? '#FFFFFF' : '#FFFDF9'}
              stroke={isNike ? '#E11D2E' : isSephora ? '#14151A' : '#DFC088'}
              strokeWidth="2.6"
              opacity="0.96"
            />
            <rect
              x="212"
              y="386"
              width={isBoutique ? 912 : 1018}
              height="190"
              rx="14"
              fill={isNike ? '#1F222D' : isRolex ? '#07271C' : isDining ? '#151A34' : isSephora ? '#FFFFFF' : '#FFFDF9'}
              stroke={isNike ? '#E11D2E' : isSephora ? '#14151A' : '#DFC088'}
              strokeWidth="2.6"
              opacity="0.96"
            />
            {isBoutique && (
              <>
                <line x1="224" y1="204" x2="1112" y2="204" stroke="#DFC088" strokeWidth="4" />
                <line x1="224" y1="404" x2="1112" y2="404" stroke="#DFC088" strokeWidth="4" />
              </>
            )}
            {displaySlots.map(({ prod, x, row }) => {
              const cardY = row === 0 ? 196 : 396;
              const active = nearestSlot?.prod.id === prod.id;
              const isFav = favoriteProductIds.includes(prod.id);
              const isCmp = compareIds.includes(prod.id);
              return (
                <g key={prod.id} className="cursor-pointer" onClick={() => openInspector(prod)}>
                  <rect
                    x={x - 58}
                    y={cardY}
                    width="116"
                    height="170"
                    rx="12"
                    fill={isNike ? '#292D3B' : isRolex ? '#0F3F2F' : isDining ? '#22284A' : store.wallTint}
                    stroke={active ? '#FF6FAD' : isCmp ? '#E11D2E' : isNike ? '#4B5563' : '#DFC088'}
                    strokeWidth={active || isCmp ? 3.2 : 1.6}
                  />
                  {/* Floating Shelf Glow Line Under Sneakers / Watches / Cosmetics */}
                  {isNike && <rect x={x - 46} y={cardY + 106} width="92" height="5" rx="2.5" fill="#E11D2E" opacity="0.9" />}
                  {isRolex && <rect x={x - 46} y={cardY + 106} width="92" height="4" rx="2" fill="#DFC088" opacity="0.85" />}
                  {isSephora && <rect x={x - 46} y={cardY + 106} width="92" height="4" rx="2" fill="#14151A" opacity="0.22" />}
                  <g transform={`translate(${x - 50}, ${cardY + 8}) scale(1.56)`}>
                    {prod.artKey ? (
                      <FlagshipProductArtGroup
                        artKey={prod.artKey}
                        colorHex={prod.colors[0].hex}
                        secondaryHex={prod.colors[0].secondaryHex}
                      />
                    ) : (
                      <PixelMallProductArtGroup storeId={store.id} colorHex={prod.colors[0].hex} productName={prod.name} />
                    )}
                  </g>
                  {isFav && (
                    <circle cx={x + 44} cy={cardY + 14} r="8" fill="#E11D2E" />
                  )}
                  <rect
                    x={x - 52}
                    y={cardY + 118}
                    width="104"
                    height="22"
                    rx="6"
                    fill={isNike ? '#14161D' : isRolex ? '#072219' : isDining ? '#141933' : isSephora ? '#14151A' : store.accent}
                  />
                  <text
                    x={x}
                    y={cardY + 132}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontFamily="'Silkscreen', monospace"
                    fontSize="5.4"
                  >
                    {prod.name.replace('Nike ', '').replace('Rolex ', '').slice(0, 15).toUpperCase()}
                  </text>
                  <text
                    x={x}
                    y={cardY + 156}
                    textAnchor="middle"
                    fill={isDarkShowroom ? '#FFE8A3' : '#263052'}
                    fontFamily="'Silkscreen', monospace"
                    fontSize="8"
                  >
                    ${prod.price.toLocaleString()}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* Sriya Walking Inside the Luxury Store */}
        <CharacterSpriteSvg
          x={playerX}
          y={playerY}
          appearance={appearance}
          animState={anim}
          direction={facing}
          frame={frame}
          blinking={blinking}
          scale={3}
        />
      </svg>

      {/* Live Five-Star Dining Table Service Banner (Étoile Fine Dining) */}
      {isDining && diningOrderStage && !inspectProduct && !catalogOpen && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[94vw] max-w-lg rounded-3xl bg-[#141933]/98 border-2 border-[#DFC088] shadow-2xl p-4 text-white">
          <div className="flex items-center justify-between gap-2">
            <p className="font-pixel text-[9px] text-[#FFE8A3]">
              🍽️ ÉTOILE FIVE-STAR TABLE SERVICE
            </p>
            <button type="button" onClick={() => setDiningOrderStage(null)} className="p-1 rounded-lg bg-white/10">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {diningOrderStage.stage === 'cooking' ? (
            <p className="text-xs mt-2 text-white/85">
              👨‍🍳 Chef Arjun is preparing <strong>{diningOrderStage.dishName}</strong> fresh at the live chef counter...
            </p>
          ) : (
            <div className="mt-2 space-y-2.5">
              <p className="text-xs text-white/90">
                ✨ Served warm at your candlelit marble table: <strong>{diningOrderStage.dishName}</strong> (${diningOrderStage.price.toLocaleString()})
              </p>
              <button
                type="button"
                onClick={() => {
                  setTransientAnim('EATING');
                  setDiningOrderStage(null);
                  window.setTimeout(() => setTransientAnim(null), 2200);
                }}
                className="w-full py-2 rounded-xl bg-[#DFC088] text-[#141933] font-pixel text-[8px] flex items-center justify-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" /> ENJOY DISH &amp; SETTLE BILL (VIP PAID ✓)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Shortcut Banner when Store Has More Items Beyond the 12 Wall Displays */}
      {!inspectProduct && !catalogOpen && !showAssistant && !diningOrderStage && visibleProducts.length > 12 && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-30">
          <button
            type="button"
            onClick={() => setCatalogOpen(true)}
            className="px-4 py-1.5 rounded-full bg-[#263052]/95 border-2 border-[#DFC088] text-[#FFE8A3] font-pixel text-[8px] shadow-xl flex items-center gap-1.5"
          >
            <LayoutGrid className="w-3.5 h-3.5" /> +{visibleProducts.length - 12} MORE ITEMS IN {store.shortName} CATALOG →
          </button>
        </div>
      )}

      {/* Proximity Contextual Prompt */}
      {!inspectProduct && !catalogOpen && !compareOpen && !fittingRoomOpen && !showAssistant && (nearFittingRoom || nearestSlot) && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30">
          <button
            type="button"
            onClick={() => (nearFittingRoom ? setFittingRoomOpen(true) : nearestSlot && openInspector(nearestSlot.prod))}
            className={`px-4 py-2 rounded-2xl border-2 shadow-xl flex items-center gap-2 ${
              isNike ? 'bg-[#14161D]/95 text-white border-[#FF5A1F]' : 'bg-[#FFFDF9]/95 text-[#263052] border-[#DFC088]'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF6FAD] shrink-0" />
            <span className="text-xs font-bold">
              {nearFittingRoom
                ? 'Enter Luxury Velvet Fitting Room (Preview Complete Outfits)'
                : `Inspect ${nearestSlot!.prod.name} · FREE ♡`}
            </span>
          </button>
        </div>
      )}

      {/* Shopkeeper Assistant Greeting Card (Welcomes Sriya into every store!) */}
      {showAssistant && !inspectProduct && !catalogOpen && !compareOpen && !fittingRoomOpen && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94vw] max-w-lg rounded-3xl bg-[#FFFDF9]/98 border-2 border-[#DFC088] shadow-2xl p-4 text-[#263052]">
          <div className="flex justify-between items-center gap-2">
            <p className="font-pixel text-[9px] text-[#C8437C]">
              ✨ {store.assistantName.toUpperCase()} · {store.shortName}
            </p>
            <button type="button" onClick={() => setShowAssistant(false)} className="p-1 rounded-lg bg-[#FFF0F7]" aria-label="Dismiss Greeting">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs mt-1.5 leading-relaxed text-[#3E476B]">“{store.assistantGreeting}”</p>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <button
              type="button"
              onClick={() => {
                setShowAssistant(false);
                setCatalogOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8px] flex items-center gap-1.5 shadow"
            >
              <LayoutGrid className="w-3.5 h-3.5" /> BROWSE ALL {allStoreProducts.length} PRODUCTS ♡
            </button>
            <button
              type="button"
              onClick={() => setShowAssistant(false)}
              className="px-3 py-2 rounded-xl bg-[#FFF4F9] border border-[#F2C7DB] text-[11px] font-bold text-[#6A739C]"
            >
              Walk &amp; Explore Store
            </button>
          </div>
        </div>
      )}

      {/* ==================== FULL-SCREEN STORE CATALOG & SHOPPING INTERFACE ==================== */}
      {catalogOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#14161D]/72 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
          onClick={() => setCatalogOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-5xl max-h-[92vh] rounded-3xl border-2 shadow-2xl overflow-hidden flex flex-col ${
              isNike
                ? 'bg-[#181A22] text-white border-[#FF5A1F]'
                : isSephora
                  ? 'bg-white text-[#14151A] border-[#14151A]'
                  : 'bg-gradient-to-br from-[#FFFDF9] via-[#FFF4F8] to-[#F3F0FF] text-[#263052] border-[#DFC088]'
            }`}
          >
            {/* Catalog Header */}
            <div
              className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2 ${
                isNike
                  ? 'bg-[#101218] border-white/15'
                  : isSephora
                    ? 'bg-[#14151A] text-white border-[#14151A]'
                    : 'bg-gradient-to-r from-[#FFF6EB] via-[#FFE5F1] to-[#ECE4FF] border-[#DFC088]/60'
              }`}
            >
              <div>
                <p className="font-pixel text-xs sm:text-sm">🛍️ {store.name} · FULL COLLECTION</p>
                <p className={`text-[11px] ${isNike || isSephora ? 'text-white/75' : 'text-[#5B6488]'}`}>
                  {store.description} · Assisted by {store.assistantName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-[#EDFFF4] border border-[#8ADAB0] text-[#2F855A] text-[11px] font-bold">
                  100% FREE ♡
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCatalogOpen(false);
                    onOpenBag();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8px] flex items-center gap-1"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> BAG ({bagCount})
                </button>
                <button
                  type="button"
                  onClick={onExitStore}
                  className="px-3 py-1.5 rounded-xl bg-[#263052] text-white font-pixel text-[8px] flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> BACK TO MALL
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogOpen(false)}
                  className="p-2 rounded-xl bg-white text-[#263052] border border-[#E6DCE4]"
                  aria-label="Close Catalog"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Search & Category Filter Bar */}
            <div className={`px-4 py-2.5 border-b flex flex-wrap items-center gap-2 ${isNike ? 'bg-[#14161D] border-white/10' : 'bg-white/90 border-[#EFE0EC]'}`}>
              <div className="relative flex-1 min-w-[180px]">
                <Search className="w-3.5 h-3.5 text-[#7A82A3] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder={`Search inside ${store.shortName}...`}
                  className={`w-full pl-8 pr-3 py-1.5 rounded-xl border text-xs outline-none ${
                    isNike ? 'bg-[#222530] border-white/20 text-white placeholder:text-white/50' : 'bg-white border-[#DFC088] text-[#263052]'
                  }`}
                />
              </div>
              {sectionList && (
                <div className="flex flex-wrap gap-1">
                  {sectionList.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setSectionFilter(sec)}
                      className={`px-2.5 py-1 rounded-xl font-pixel text-[7.5px] border transition ${
                        sectionFilter === sec
                          ? isNike
                            ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]'
                            : isSephora
                              ? 'bg-[#14151A] text-white border-[#14151A]'
                              : 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                          : isNike
                            ? 'bg-white/5 text-white/80 border-white/15'
                            : 'bg-white text-[#5B6488] border-[#EFE0EC]'
                      }`}
                    >
                      {sec}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Grid */}
            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {catalogProducts.length === 0 ? (
                <div className="col-span-full py-12 text-center text-xs opacity-75">
                  No items match your search. Clear filters to view all {allStoreProducts.length} items!
                </div>
              ) : (
                catalogProducts.map((prod) => {
                  const defaultCol = prod.colors[0];
                  const isFav = favoriteProductIds.includes(prod.id);
                  const justCollected = catalogCollectedId === prod.id;
                  return (
                    <div
                      key={prod.id}
                      className={`p-3.5 rounded-2xl border-2 flex flex-col justify-between gap-3 transition shadow-sm ${
                        isNike
                          ? 'bg-[#202431] border-white/15 hover:border-[#FF5A1F]'
                          : isSephora
                            ? 'bg-white border-[#E6E6EE] hover:border-[#14151A]'
                            : 'bg-white border-[#EFE0EC] hover:border-[#DFC088]'
                      }`}
                    >
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setCatalogOpen(false);
                            openInspector(prod);
                          }}
                          className={`w-20 h-20 rounded-2xl border flex items-center justify-center shrink-0 ${
                            isNike ? 'bg-[#14161D] border-[#FF5A1F]/40' : 'bg-[#FFF7FB] border-[#DFC088]'
                          }`}
                        >
                          {prod.artKey ? (
                            <FlagshipProductSprite
                              artKey={prod.artKey}
                              colorHex={defaultCol.hex}
                              secondaryHex={defaultCol.secondaryHex}
                              size={68}
                            />
                          ) : (
                            <PixelMallProductSprite storeId={store.id} colorHex={defaultCol.hex} productName={prod.name} size={60} />
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-1">
                            <p className="font-bold text-xs leading-snug">{prod.name}</p>
                            <button
                              type="button"
                              onClick={() => onToggleFavorite(prod.id)}
                              className={`p-1 rounded-lg ${isFav ? 'text-[#FF5A1F]' : 'opacity-45 hover:opacity-100'}`}
                              aria-label="Toggle Wishlist"
                            >
                              <Heart className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
                            </button>
                          </div>
                          <p className={`text-[10px] font-bold mt-0.5 ${isNike ? 'text-[#FF9E7D]' : 'text-[#9E7835]'}`}>
                            {prod.section ?? prod.category} · <span className={isNike ? 'text-[#FFE8A3]' : 'text-[#263052]'}>${prod.price.toLocaleString()}</span> · <span className="text-[#2F855A]">VIP ✓</span>
                          </p>
                          <p className={`text-[10px] mt-1 line-clamp-2 ${isNike ? 'text-white/70' : 'text-[#5B6488]'}`}>
                            {prod.description}
                          </p>
                          <div className="flex items-center gap-1 mt-1.5">
                            {prod.colors.map((c) => (
                              <span
                                key={c.label}
                                title={c.label}
                                className="w-3 h-3 rounded-full border border-black/25"
                                style={{ backgroundColor: c.hex }}
                              />
                            ))}
                            {prod.sizes && (
                              <span className="text-[9px] opacity-70 ml-1">
                                {prod.sizes.length} sizes
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setCatalogOpen(false);
                            openInspector(prod);
                          }}
                          className={`py-1.5 rounded-xl font-pixel text-[7px] border ${
                            isNike ? 'bg-white/10 text-white border-white/20' : 'bg-[#F7F3FF] text-[#6E53B8] border-[#D9CCFF]'
                          }`}
                        >
                          OPTIONS
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onAddToBag(prod, defaultCol.label, defaultCol.hex, prod.sizes?.[0] ?? 'One Size', 1)
                          }
                          className={`py-1.5 rounded-xl font-pixel text-[7px] border ${
                            isNike ? 'bg-white text-[#14161D] border-white' : 'bg-[#FFF0F7] text-[#C8437C] border-[#FFADD1]'
                          }`}
                        >
                          + BAG
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (onBuyNow(prod, defaultCol.label, defaultCol.hex, prod.sizes?.[0] ?? 'One Size', 1)) {
                              setCatalogCollectedId(prod.id);
                              if (isDining) {
                                setCatalogOpen(false);
                                setDiningOrderStage({ dishName: prod.name, price: prod.price, stage: 'cooking' });
                                window.setTimeout(() => {
                                  setDiningOrderStage((cur) => (cur ? { ...cur, stage: 'served' } : null));
                                }, 1400);
                              }
                              window.setTimeout(() => setCatalogCollectedId((cur) => (cur === prod.id ? null : cur)), 1400);
                            }
                          }}
                          className={`py-1.5 rounded-xl font-pixel text-[7px] ${
                            justCollected
                              ? 'bg-[#58C482] text-white'
                              : isNike
                                ? 'bg-[#E11D2E] text-white'
                                : 'bg-[#263052] text-white'
                          }`}
                        >
                          {justCollected ? 'SAVED ✓' : isDining ? 'ORDER' : 'BUY NOW'}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== DETAILED PRODUCT INSPECTOR + LIVE CHARACTER TRY-ON MODAL ==================== */}
      {inspectProduct && activeColor && (
        <div className="fixed inset-0 z-50 bg-[#14161D]/70 backdrop-blur-sm flex items-center justify-center p-3" onClick={() => setInspectProduct(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-3xl border-2 shadow-2xl overflow-hidden ${
              isNike ? 'bg-[#181A22] text-white border-[#FF5A1F]' : isSephora ? 'bg-white text-[#14151A] border-[#14151A]' : 'bg-[#FFFDF9] text-[#263052] border-[#DFC088]'
            }`}
          >
            <div
              className={`px-5 py-3.5 border-b flex items-center justify-between gap-2 ${
                isNike
                  ? 'bg-[#101218] border-white/15'
                  : isSephora
                    ? 'bg-[#14151A] text-white border-[#14151A]'
                    : 'bg-gradient-to-r from-[#FFE5F1] via-[#FFF6EB] to-[#EFE8FF] border-[#DFC088]/50'
              }`}
            >
              <div>
                <p className="font-pixel text-[10px]">{inspectProduct.name.toUpperCase()}</p>
                <p className={`text-[11px] ${isNike || isSephora ? 'text-white/75' : 'text-[#5B6488]'}`}>
                  {store.name} · {inspectProduct.section ?? inspectProduct.category}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(inspectProduct.id)}
                  title="Add / Remove Wishlist Favorite"
                  className={`p-1.5 rounded-xl border ${
                    favoriteProductIds.includes(inspectProduct.id)
                      ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]'
                      : 'bg-white text-[#263052] border-[#E2D8E6]'
                  }`}
                >
                  <Heart className="w-4 h-4" />
                </button>
                {isNike && (
                  <button
                    type="button"
                    onClick={() => toggleCompare(inspectProduct.id)}
                    title="Add to Side-by-Side Sneaker Comparison"
                    className={`px-2 py-1.5 rounded-xl text-[9px] font-pixel border ${
                      compareIds.includes(inspectProduct.id)
                        ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]'
                        : 'bg-white/10 text-white border-white/25'
                    }`}
                  >
                    {compareIds.includes(inspectProduct.id) ? '✓ COMPARE' : '+ COMPARE'}
                  </button>
                )}
                <button type="button" onClick={() => setInspectProduct(null)} className="p-1.5 rounded-xl bg-white text-[#263052]"><X className="w-4 h-4" /></button>
              </div>
            </div>

            <div className="p-5 space-y-3.5">
              {/* Large Recognizable Product Illustration + Live Character Sprite Preview */}
              <div className="flex items-center gap-4">
                <div
                  className={`w-28 h-28 rounded-2xl border-2 flex items-center justify-center shadow-inner shrink-0 ${
                    isNike ? 'bg-[#252936] border-[#FF5A1F]/70' : 'bg-[#FFF7FB] border-[#DFC088]'
                  }`}
                >
                  {inspectProduct.artKey ? (
                    <FlagshipProductSprite
                      artKey={inspectProduct.artKey}
                      colorHex={activeColor.hex}
                      secondaryHex={activeColor.secondaryHex}
                      size={96}
                    />
                  ) : (
                    <PixelMallProductSprite storeId={store.id} colorHex={activeColor.hex} productName={inspectProduct.name} size={76} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs leading-relaxed ${isNike ? 'text-white/80' : 'text-[#5B6488]'}`}>
                    {inspectProduct.description}
                  </p>
                  <p className={`font-bold text-sm mt-1.5 ${isNike ? 'text-[#FFE8A3]' : 'text-[#263052]'}`}>
                    ${(inspectProduct.price * qty).toLocaleString()} <span className="text-[11px] text-[#2F855A] ml-1">· VIP PLATINUM ♡</span>
                  </p>
                  {inspectProduct.specs && (
                    <div className="mt-1.5 grid grid-cols-2 gap-1 text-[10px] text-white/75">
                      <span>Cushion: <strong>{inspectProduct.specs.cushion}</strong></span>
                      <span>Weight: <strong>{inspectProduct.specs.weight}</strong></span>
                    </div>
                  )}
                </div>
                {/* Live Mini Sriya Character Preview */}
                <div className={`hidden sm:flex flex-col items-center justify-center w-20 h-28 rounded-2xl border shrink-0 ${isNike ? 'bg-[#101218] border-white/15' : 'bg-[#FFF5FA] border-[#F0D6E6]'}`}>
                  <CharacterSpriteHtml appearance={appearance} animState="IDLE" direction="front" frame={0} scale={1.7} />
                  <span className="text-[8px] font-bold opacity-75 mt-0.5">LIVE LOOK</span>
                </div>
              </div>

              {/* Colorway / Shade Selector */}
              <div>
                <p className={`font-pixel text-[8px] mb-1.5 ${isNike ? 'text-white/70' : 'text-[#6A739C]'}`}>
                  COLOR / SHADE: {activeColor.label.toUpperCase()}
                </p>
                <div className="flex flex-wrap gap-2">
                  {inspectProduct.colors.map((c, idx) => (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => setSelectedColorIdx(idx)}
                      className={`px-2.5 py-1 rounded-full border-2 flex items-center gap-1.5 text-[10px] font-bold ${
                        selectedColorIdx === idx
                          ? isNike
                            ? 'border-[#FF5A1F] bg-white/10 text-white'
                            : 'border-[#263052] bg-[#FFF0F7] text-[#263052]'
                          : isNike
                            ? 'border-white/20 text-white/70'
                            : 'border-[#E6DCE4] text-[#5B6488]'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full border border-black/25" style={{ backgroundColor: c.hex }} />
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selector */}
              {inspectProduct.sizes && (
                <div>
                  <p className={`font-pixel text-[8px] mb-1.5 ${isNike ? 'text-white/70' : 'text-[#6A739C]'}`}>SELECT SIZE</p>
                  <div className="flex flex-wrap gap-1.5">
                    {inspectProduct.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                          selectedSize === sz
                            ? isNike
                              ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]'
                              : 'bg-[#263052] text-white border-[#263052]'
                            : isNike
                              ? 'bg-white/10 text-white border-white/20'
                              : 'bg-white border-[#E4DCE4]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Try-On Updating Sriya's Actual Character Sprite! */}
              {inspectProduct.tryOnKind && (
                <button
                  type="button"
                  onClick={() => {
                    onTryOnProduct(inspectProduct, activeColor.hex);
                    setTransientAnim(
                      inspectProduct.tryOnKind === 'perfume'
                        ? 'SPRAYING_PERFUME'
                        : inspectProduct.tryOnKind === 'makeup'
                          ? 'APPLYING_MAKEUP'
                          : inspectProduct.tryOnKind === 'shoes'
                            ? 'CHANGING_SHOES'
                            : 'CELEBRATING'
                    );
                    window.setTimeout(() => setTransientAnim(null), 1800);
                  }}
                  className={`w-full py-2.5 rounded-xl font-pixel text-[8px] flex items-center justify-center gap-1.5 border ${
                    isNike
                      ? 'bg-[#FF5A1F]/20 border-[#FF5A1F] text-[#FFD0BE]'
                      : isSephora
                        ? 'bg-[#14151A] text-white border-[#14151A]'
                        : 'bg-[#F5EEFF] border-[#CDBBFF] text-[#6E53B8]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {inspectProduct.tryOnKind === 'shoes'
                    ? 'TRY ON SRIYA’S CHARACTER SPRITE LIVE 👟'
                    : inspectProduct.tryOnKind === 'perfume'
                      ? 'SPRITZ & TEST FRAGRANCE LIVE ✨'
                      : inspectProduct.tryOnKind === 'makeup'
                        ? 'TRY BEAUTY TESTER ON SRIYA LIVE 💄'
                        : 'TRY OUTFIT ON SRIYA LIVE 👗'}
                </button>
              )}

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Quantity</span>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-7 h-7 rounded-lg bg-[#FFF0F7] text-[#263052] border font-bold">-</button>
                  <span className="w-6 text-center text-xs font-bold">{qty}</span>
                  <button type="button" onClick={() => setQty((q) => Math.min(9, q + 1))} className="w-7 h-7 rounded-lg bg-[#FFF0F7] text-[#263052] border font-bold">+</button>
                </div>
              </div>

              {!confirmBuy ? (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onAddToBag(inspectProduct, activeColor.label, activeColor.hex, selectedSize, qty);
                      setInspectProduct(null);
                    }}
                    className={`py-2.5 rounded-xl font-pixel text-[8px] border ${
                      isNike
                        ? 'bg-white text-[#14161D] border-white'
                        : 'bg-[#FFF0F7] border-[#FF9FCB] text-[#C8437C]'
                    }`}
                  >
                    + ADD TO BAG
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmBuy(true)}
                    className={`py-2.5 rounded-xl font-pixel text-[8px] ${
                      isNike ? 'bg-[#E11D2E] text-white' : 'bg-[#263052] text-white'
                    }`}
                  >
                    {isDining ? `ORDER DISH ($${(inspectProduct.price * qty).toLocaleString()})` : `BUY NOW ($${(inspectProduct.price * qty).toLocaleString()})`}
                  </button>
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-[#EDFFF4] text-[#263052] border border-[#8ADAB0] space-y-2">
                  <p className="text-xs font-bold">
                    {isDining ? 'Order & serve' : 'Purchase'} {qty}× {inspectProduct.name} (${(inspectProduct.price * qty).toLocaleString()} · VIP Card ✓)?
                    {isBoutique || isNike ? ' (Added to Sriya’s Wardrobe!)' : isSephora || store.id === 'perfume' ? ' (Added to Beauty Room!)' : store.id === 'decor' || store.id === 'toys' || store.id === 'electronics' ? ' (Added to Apartment!)' : ''}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (onBuyNow(inspectProduct, activeColor.label, activeColor.hex, selectedSize, qty)) {
                          const orderedProd = inspectProduct;
                          const orderedQty = qty;
                          setInspectProduct(null);
                          if (isDining) {
                            setDiningOrderStage({
                              dishName: `${orderedQty}× ${orderedProd.name}`,
                              price: orderedProd.price * orderedQty,
                              stage: 'cooking',
                            });
                            window.setTimeout(() => {
                              setDiningOrderStage((cur) => (cur ? { ...cur, stage: 'served' } : null));
                            }, 1400);
                          }
                        }
                      }}
                      className="flex-1 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[8px] flex items-center justify-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> {isDining ? 'CONFIRM ORDER & SERVE' : 'CONFIRM PURCHASE ✓'}
                    </button>
                    <button type="button" onClick={() => setConfirmBuy(false)} className="px-3 py-2 rounded-xl bg-white border text-xs font-bold">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== NIKE SIDE-BY-SIDE SNEAKER COMPARISON MODAL ==================== */}
      {isNike && compareOpen && (
        <div className="fixed inset-0 z-50 bg-[#0E1016]/75 backdrop-blur-sm flex items-center justify-center p-3" onClick={() => setCompareOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl rounded-3xl bg-[#181A22] text-white border-2 border-[#FF5A1F] shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 bg-[#101218] border-b border-white/15 flex items-center justify-between">
              <p className="font-pixel text-xs flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#FF5A1F]" /> NIKE SNEAKER COMPARISON STUDIO
              </p>
              <button type="button" onClick={() => setCompareOpen(false)} className="p-1.5 rounded-xl bg-white/10"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {allStoreProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleCompare(p.id)}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border ${
                      compareIds.includes(p.id) ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]' : 'bg-white/5 border-white/20 text-white/75'
                    }`}
                  >
                    {p.name.replace('Nike ', '')}
                  </button>
                ))}
              </div>
              {compareIds.length === 0 ? (
                <p className="text-xs text-white/70 text-center py-8">Select any 2 Nike sneakers above to compare silhouette, cushioning, traction, weight &amp; colorways side-by-side!</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {compareIds.map((cid) => {
                    const p = allStoreProducts.find((x) => x.id === cid);
                    if (!p) return null;
                    return (
                      <div key={p.id} className="p-4 rounded-2xl bg-[#222634] border border-white/15 space-y-2.5">
                        <div className="flex items-center gap-3">
                          {p.artKey && (
                            <FlagshipProductSprite artKey={p.artKey} colorHex={p.colors[0].hex} secondaryHex={p.colors[0].secondaryHex} size={76} />
                          )}
                          <div>
                            <p className="font-bold text-sm">{p.name}</p>
                            <p className="text-xs text-[#7CE0B8] font-bold">FREE ♡</p>
                          </div>
                        </div>
                        <div className="text-xs space-y-1 text-white/80">
                          <p><strong>Category:</strong> {p.category}</p>
                          <p><strong>Cushioning:</strong> {p.specs?.cushion ?? 'Nike Air'}</p>
                          <p><strong>Traction:</strong> {p.specs?.traction ?? 'Rubber'}</p>
                          <p><strong>Weight:</strong> {p.specs?.weight ?? '320g'}</p>
                          <p><strong>Upper:</strong> {p.specs?.finish ?? 'Premium Leather'}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onTryOnProduct(p, p.colors[0].hex);
                            setCompareOpen(false);
                          }}
                          className="w-full py-2 rounded-xl bg-[#FF5A1F] text-white font-pixel text-[8px]"
                        >
                          TRY ON SRIYA LIVE 👟
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== SRIYA BOUTIQUE VELVET FITTING ROOM MODAL ==================== */}
      {isBoutique && fittingRoomOpen && (
        <div className="fixed inset-0 z-50 bg-[#263052]/65 backdrop-blur-sm flex items-center justify-center p-3" onClick={() => setFittingRoomOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl bg-[#FFFDF9] border-2 border-[#DFC088] shadow-2xl">
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFE5F1] via-[#FFF6EB] to-[#EFE8FF] border-b border-[#DFC088]/50 flex items-center justify-between">
              <div>
                <p className="font-pixel text-xs">🪞 SRIYA BOUTIQUE ♡ · VELVET FITTING ROOM</p>
                <p className="text-[11px] text-[#5B6488]">Preview complete designer looks live on Sriya’s character sprite before buying!</p>
              </div>
              <button type="button" onClick={() => setFittingRoomOpen(false)} className="p-1.5 rounded-xl bg-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-5 flex flex-col items-center justify-center p-6 rounded-3xl bg-gradient-to-b from-[#FFF3F8] to-[#EFE8FF] border-2 border-[#DFC088]">
                <CharacterSpriteHtml appearance={appearance} animState="CELEBRATING" direction="front" frame={0} scale={3.1} />
                <p className="font-pixel text-[9px] mt-3 text-[#C8437C]">SRIYA LIVE FITTING MIRROR ♡</p>
              </div>
              <div className="md:col-span-7 grid grid-cols-2 gap-2 max-h-80 overflow-y-auto">
                {allStoreProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onTryOnProduct(p, p.colors[0].hex)}
                    className="p-2.5 rounded-2xl bg-white border border-[#EFE0EC] hover:border-[#FF6FAD] flex items-center gap-2 text-left transition"
                  >
                    {p.artKey && (
                      <FlagshipProductSprite artKey={p.artKey} colorHex={p.colors[0].hex} secondaryHex={p.colors[0].secondaryHex} size={46} />
                    )}
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold truncate">{p.name}</p>
                      <p className="text-[10px] text-[#2F855A] font-bold">FREE ♡ · Try On</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
