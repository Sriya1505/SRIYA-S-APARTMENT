import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Shirt, ShoppingBag, Sparkles, X } from 'lucide-react';
import { CharacterAnimationController } from '../../character/CharacterAnimationController';
import { APARTMENT_FOOT_SPEC, resolveCharacterCollision } from '../../character/CharacterCollision';
import {
  NormalizedMoveKey,
  WALK_SPEED_WORLD,
  computeCharacterMovement,
  normalizeMovementKey,
  releaseTrappedFocus,
} from '../../character/CharacterMovement';
import { CharacterSpriteSvg } from '../../character/CharacterSprite';
import { useCharacterState } from '../../character/CharacterStateManager';
import { CharacterAnimState, LayeredWardrobeOutfit } from '../../character/characterTypes';
import { useApartment } from '../../context/ApartmentContext';
import { RectCollider } from '../../engine/collisionSystem';
import { MobileActionControls } from '../../mobile/MobileActionControls';
import { useMobile } from '../../mobile/MobileContext';
import { VirtualJoystick } from '../../mobile/VirtualJoystick';
import { CharacterFacing } from '../../types/apartment';
import { ClothingItem } from '../../wardrobe/ClothingCatalog';
import { ChangingRoom } from './ChangingRoom';
import { ProductDisplay } from './ProductDisplay';
import { ProductPreview } from './ProductPreview';
import {
  MallProductItem,
  MallStoreId,
  getMallStoreMeta,
  getStoreProducts,
} from './StoreInventory';

interface MallStoreProps {
  storeId: MallStoreId;
  hasBagItems: boolean;
  onAddToBag: (product: MallProductItem, options?: { color?: string; shadeId?: string }) => void;
  onWearOutfitDirect: (layered: LayeredWardrobeOutfit, label: string) => void;
  onWearOrApplyProduct: (product: MallProductItem, shadeId?: string) => void;
  onOpenBookInLibrary: (bookId: string) => void;
  onOpenBag: () => void;
  onExitStore: () => void;
}

const STORE_BOUNDS = { minX: 112, maxX: 1328, minY: 636, maxY: 842 };

const STORE_COLLIDERS: RectCollider[] = [
  { id: 'store-back-displays', label: 'Store Displays', x: 40, y: 598, w: 1350, h: 20 },
];

export const MallStore: React.FC<MallStoreProps> = ({
  storeId,
  hasBagItems,
  onAddToBag,
  onWearOutfitDirect,
  onWearOrApplyProduct,
  onOpenBookInLibrary,
  onOpenBag,
  onExitStore,
}) => {
  const store = getMallStoreMeta(storeId);
  const { activePanel, setActivePanel, pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const { settings: mobileSettings, shouldShowTouchControls, mobileHubOpen } = useMobile();

  const [pos, setPos] = useState({ x: 720, y: 790 });
  const [facing, setFacing] = useState<CharacterFacing>('back');
  const [isMoving, setIsMoving] = useState(false);
  const [isSprinting, setIsSprinting] = useState(false);
  const [clickTarget, setClickTarget] = useState<{ x: number; y: number } | null>(null);

  // Store UI overlays
  const [activeShelf, setActiveShelf] = useState<{ filterKey: string; label: string } | null>(null);
  const [previewProduct, setPreviewProduct] = useState<MallProductItem | null>(null);
  const [changingRoomItem, setChangingRoomItem] = useState<ClothingItem | null | undefined>(undefined); // undefined = closed
  const [transientAnim, setTransientAnim] = useState<{
    anim: CharacterAnimState;
    until: number;
  } | null>(null);

  const heldKeysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const touchDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const touchRunRef = useRef(false);
  const posRef = useRef(pos);
  const clickTargetRef = useRef(clickTarget);

  const uiLocked =
    activePanel !== null ||
    mobileHubOpen ||
    activeShelf !== null ||
    previewProduct !== null ||
    changingRoomItem !== undefined;
  const uiLockedRef = useRef(uiLocked);

  posRef.current = pos;
  clickTargetRef.current = clickTarget;
  uiLockedRef.current = uiLocked;

  const animCtrlRef = useRef(new CharacterAnimationController());
  const [animTick, setAnimTick] = useState({ frame: 0, blinking: false });

  const shelfProducts = useMemo(
    () => (activeShelf ? getStoreProducts(storeId, activeShelf.filterKey) : []),
    [storeId, activeShelf]
  );

  // Clear inputs on modal change
  useEffect(() => {
    heldKeysRef.current.clear();
    touchDirRef.current = { dx: 0, dy: 0 };
    touchRunRef.current = false;
    setIsMoving(false);
    setIsSprinting(false);
    if (uiLocked) {
      setClickTarget(null);
    } else {
      releaseTrappedFocus();
    }
  }, [uiLocked]);

  // Nearest interactive display / changing room / assistant / exit arch
  const nearestPrompt = useMemo(() => {
    if (Math.hypot(pos.x - 720, pos.y - 838) < 78) {
      return { kind: 'exit' as const, label: 'Click to Exit to Mall Atrium' };
    }
    if (store.hasChangingRoom && pos.y < 688 && pos.x > 1190) {
      return { kind: 'changing' as const, label: 'Click to Enter Changing Room ✨' };
    }
    if (pos.y < 688 && pos.x < 195) {
      return { kind: 'assistant' as const, label: `Click to chat with ${store.assistantName}` };
    }
    if (pos.y < 692) {
      let bestZone = store.displayZones[0];
      let bestDist = 140;
      for (const z of store.displayZones) {
        const cx = z.x + z.w / 2;
        const d = Math.abs(pos.x - cx);
        if (d < bestDist) {
          bestDist = d;
          bestZone = z;
        }
      }
      if (bestZone && bestDist < 135) {
        return {
          kind: 'zone' as const,
          zone: bestZone,
          label: `Click to Browse ${bestZone.label}`,
        };
      }
    }
    return null;
  }, [pos.x, pos.y, store]);

  const triggerInteract = () => {
    if (!nearestPrompt) {
      setActiveShelf({ filterKey: 'ALL', label: `All ${store.shortName} Products` });
      return;
    }
    if (nearestPrompt.kind === 'exit') {
      onExitStore();
    } else if (nearestPrompt.kind === 'changing') {
      setChangingRoomItem(null);
    } else if (nearestPrompt.kind === 'assistant') {
      pushToast(store.icon, `${store.assistantName}: "${store.assistantGreeting}"`);
    } else if (nearestPrompt.kind === 'zone') {
      setTransientAnim({ anim: 'BROWSING_SHOP', until: performance.now() + 900 });
      setActiveShelf({
        filterKey: nearestPrompt.zone.filterKey,
        label: nearestPrompt.zone.label,
      });
    }
  };

  // Dedicated Keyboard Handler
  useEffect(() => {
    const isInput = (el: EventTarget | null) => {
      const n = el as HTMLElement | null;
      return !!n && (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA' || n.tagName === 'SELECT');
    };
    const clearInputs = () => {
      heldKeysRef.current.clear();
      touchDirRef.current = { dx: 0, dy: 0 };
      touchRunRef.current = false;
      setIsSprinting(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (changingRoomItem !== undefined) return setChangingRoomItem(undefined);
        if (previewProduct) return setPreviewProduct(null);
        if (activeShelf) return setActiveShelf(null);
        return;
      }
      if (uiLockedRef.current || isInput(e.target)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const moveKey = normalizeMovementKey(e);
      if (moveKey) {
        if (e.key.startsWith('Arrow')) e.preventDefault();
        if (moveKey !== 'shift') setClickTarget(null);
        heldKeysRef.current.add(moveKey);
        if (moveKey === 'shift') setIsSprinting(true);
        return;
      }

      if (e.key.toLowerCase() === 'e' && !e.repeat) {
        e.preventDefault();
        e.stopImmediatePropagation();
        triggerInteract();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const moveKey = normalizeMovementKey(e);
      if (moveKey) {
        heldKeysRef.current.delete(moveKey);
        if (moveKey === 'shift') setIsSprinting(false);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
    };
  }, [activeShelf, previewProduct, changingRoomItem, nearestPrompt]);

  // 60fps Store Movement Loop
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dtMs = Math.min(50, Math.max(1, now - last));
      const dt = dtMs / 1000;
      last = now;

      let movingNow = false;
      let sprintNow = false;

      if (!uiLockedRef.current) {
        const keys = heldKeysRef.current;
        let vx = touchDirRef.current.dx;
        let vy = touchDirRef.current.dy;
        if (keys.has('left')) vx -= 1;
        if (keys.has('right')) vx += 1;
        if (keys.has('up')) vy -= 1;
        if (keys.has('down')) vy += 1;
        sprintNow = keys.has('shift') || touchRunRef.current;

        if (Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01) {
          const move = computeCharacterMovement({ vx, vy, running: sprintNow }, dt);
          const res = resolveCharacterCollision(
            posRef.current.x,
            posRef.current.y,
            move.dx,
            move.dy,
            STORE_BOUNDS,
            STORE_COLLIDERS,
            APARTMENT_FOOT_SPEC
          );
          setPos({ x: res.x, y: res.y });
          if (move.direction) setFacing(move.direction);
          movingNow = true;
        } else if (clickTargetRef.current) {
          const t = clickTargetRef.current;
          const dx = t.x - posRef.current.x;
          const dy = t.y - posRef.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 12) {
            setClickTarget(null);
          } else {
            const step = Math.min(dist, WALK_SPEED_WORLD * dt);
            const res = resolveCharacterCollision(
              posRef.current.x,
              posRef.current.y,
              (dx / dist) * step,
              (dy / dist) * step,
              STORE_BOUNDS,
              STORE_COLLIDERS,
              APARTMENT_FOOT_SPEC
            );
            setPos({ x: res.x, y: res.y });
            setFacing(
              Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'back' : 'front'
            );
            movingNow = true;
            if (res.blocked) setClickTarget(null);
          }
        }
      }

      setIsMoving(movingNow);

      let desiredAnim: CharacterAnimState = 'IDLE';
      if (transientAnim && now < transientAnim.until) {
        desiredAnim = transientAnim.anim;
      } else if (hasBagItems && movingNow) {
        desiredAnim = 'CARRYING_BAGS';
      } else if (movingNow) {
        desiredAnim = sprintNow ? 'RUNNING' : 'WALKING';
      } else if (hasBagItems) {
        desiredAnim = 'CARRYING_BAGS';
      }

      const nextTick = animCtrlRef.current.update(dtMs, desiredAnim);
      setAnimTick((prev) =>
        prev.frame === nextTick.frame && prev.blinking === nextTick.blinking ? prev : nextTick
      );

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [hasBagItems, transientAnim]);

  const handleFloorClick = (e: React.MouseEvent<SVGRectElement>) => {
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const loc = pt.matrixTransform(ctm.inverse());
    setClickTarget({
      x: Math.max(STORE_BOUNDS.minX, Math.min(STORE_BOUNDS.maxX, loc.x)),
      y: Math.max(STORE_BOUNDS.minY, Math.min(STORE_BOUNDS.maxY, loc.y)),
    });
  };

  const currentAnimState: CharacterAnimState =
    transientAnim && performance.now() < transientAnim.until
      ? transientAnim.anim
      : hasBagItems
      ? 'CARRYING_BAGS'
      : isMoving
      ? isSprinting
        ? 'RUNNING'
        : 'WALKING'
      : 'IDLE';

  return (
    <div className="fixed inset-0 z-30 bg-[#FFF8F5] flex items-center justify-center overflow-hidden">
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full select-none"
        role="img"
        aria-label={store.name}
      >
        <defs>
          <pattern id={`storeTile-${storeId}`} width="64" height="64" patternUnits="userSpaceOnUse">
            <rect width="64" height="64" fill={store.floorTileA} />
            <rect width="32" height="32" fill={store.floorTileB} opacity="0.72" />
            <rect x="32" y="32" width="32" height="32" fill={store.floorTileB} opacity="0.72" />
          </pattern>
        </defs>

        {/* Store Back Wall & Warm Ceiling Lights */}
        <rect x="0" y="0" width="1440" height="622" fill={store.wallBg} />
        {[260, 560, 880, 1180].map((lx) => (
          <g key={lx}>
            <rect x={lx - 55} y="16" width="110" height="14" rx="7" fill="#FFFDF5" stroke={store.accent} strokeWidth="2" />
            <ellipse cx={lx} cy="64" rx="90" ry="38" fill="#FFE6B0" opacity="0.16" />
          </g>
        ))}

        {/* Walkable Boutique Floor */}
        <rect
          x="0"
          y="622"
          width="1440"
          height="278"
          fill={`url(#storeTile-${storeId})`}
          onClick={handleFloorClick}
          style={{ cursor: 'pointer' }}
        />

        {/* Decorative Center Pastel Carpet */}
        <rect
          x="360"
          y="686"
          width="720"
          height="92"
          rx="28"
          fill={store.accent}
          opacity="0.18"
          style={{ pointerEvents: 'none' }}
        />

        {/* Bespoke Product Displays + Changing Room + Store Assistant */}
        <ProductDisplay
          store={store}
          onSelectZone={(filterKey, label) => {
            setTransientAnim({ anim: 'BROWSING_SHOP', until: performance.now() + 900 });
            setActiveShelf({ filterKey, label });
          }}
          onOpenChangingRoom={store.hasChangingRoom ? () => setChangingRoomItem(null) : undefined}
          onTalkAssistant={() =>
            pushToast(store.icon, `${store.assistantName}: "${store.assistantGreeting}"`)
          }
        />

        {/* Sriya Walking & Browsing Inside the Store */}
        <CharacterSpriteSvg
          x={pos.x}
          y={pos.y}
          appearance={appearance}
          animState={currentAnimState}
          direction={facing}
          frame={animTick.frame}
          blinking={animTick.blinking}
          scale={2.8}
        />

        {/* Wide Storefront Exit Arch Back to Mall Atrium */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onExitStore}
        >
          <rect x="636" y="832" width="168" height="58" rx="14" fill="#FFFDF9" stroke={store.accent} strokeWidth="3" />
          <text
            x="720"
            y="856"
            textAnchor="middle"
            fill={store.accent}
            fontFamily="'Silkscreen', monospace"
            fontSize="9"
            fontWeight="bold"
          >
            BACK TO ATRIUM
          </text>
          <text x="720" y="874" textAnchor="middle" fill="#303B60" fontFamily="sans-serif" fontSize="9" fontWeight="bold">
            Exit Store ↓
          </text>
        </g>

        {/* Proximity Prompt */}
        {nearestPrompt && !uiLocked && (
          <g transform={`translate(${Math.round(pos.x)}, ${Math.round(pos.y - 165)})`}>
            <rect x="-126" y="-16" width="252" height="28" rx="14" fill="#303B60" opacity="0.92" />
            <text
              x="0"
              y="2"
              textAnchor="middle"
              fill="#FFF8F5"
              fontFamily="'Silkscreen', monospace"
              fontSize="8"
            >
              {nearestPrompt.label}
            </text>
          </g>
        )}
      </svg>

      {/* Bottom Quick-Browse Pill inside Store */}
      {!uiLocked && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center justify-center gap-2 px-3.5 py-2 rounded-2xl glass-pastel border border-white shadow-lg">
          <button
            type="button"
            onClick={() => setActiveShelf({ filterKey: 'ALL', label: `All ${store.shortName} Products` })}
            className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px] flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" /> Browse All Items (Free)
          </button>
          {store.hasChangingRoom && (
            <button
              type="button"
              onClick={() => setChangingRoomItem(null)}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#FF9FCB] text-[#303B60] font-pixel text-[9px] flex items-center gap-1"
            >
              <Shirt className="w-3 h-3 text-[#FF6FAD]" /> Changing Room
            </button>
          )}
        </div>
      )}

      {/* Mobile Touch Controls */}
      {shouldShowTouchControls && !uiLocked && (
        <div
          style={{
            bottom: 'calc(0.9rem + env(safe-area-inset-bottom, 0px))',
            left: 'calc(0.9rem + env(safe-area-inset-left, 0px))',
            right: 'calc(0.9rem + env(safe-area-inset-right, 0px))',
          }}
          className={`fixed z-30 flex items-end justify-between pointer-events-none ${
            mobileSettings.controlLayout === 'swapped' ? 'flex-row-reverse' : 'flex-row'
          }`}
        >
          <div className="pointer-events-auto">
            <VirtualJoystick
              onVectorChange={(dx, dy) => {
                if (dx !== 0 || dy !== 0) setClickTarget(null);
                touchDirRef.current = { dx, dy };
              }}
            />
          </div>
          <div className="pointer-events-auto">
            <MobileActionControls
              onInteract={triggerInteract}
              onAction={onOpenBag}
              onRunChange={(running) => {
                touchRunRef.current = running;
                setIsSprinting(running);
              }}
              onOpenPhone={() => setActivePanel('iphone')}
              onOpenInventory={onOpenBag}
            />
          </div>
        </div>
      )}

      {/* ==================== INTERACTIVE PRODUCT SHELF MODAL ==================== */}
      <AnimatePresence>
        {activeShelf && !previewProduct && changingRoomItem === undefined && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#303B60]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
            onClick={() => setActiveShelf(null)}
          >
            <motion.div
              initial={{ scale: 0.94, y: 14 }}
              animate={{ scale: 1, y: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-[#303B60]"
            >
              <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/75 via-[#CDBBFF]/60 to-[#A8D8FF]/70 border-b border-white flex items-center justify-between gap-2">
                <div>
                  <p className="font-pixel text-[9px] text-[#303B60]/80">{store.name}</p>
                  <h3 className="font-pixel text-sm text-[#303B60]">
                    {store.icon} {activeShelf.label} ({shelfProducts.length})
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveShelf(null);
                      onOpenBag();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/95 text-[#FF6FAD] font-pixel text-[9px] flex items-center gap-1"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Open Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveShelf(null)}
                    className="p-2 rounded-xl bg-white/90 text-[#303B60]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Quick Display Filter Pills */}
              <div className="px-5 pt-3 pb-2 flex flex-wrap gap-1.5 bg-white/60 border-b border-white">
                <button
                  type="button"
                  onClick={() =>
                    setActiveShelf({ filterKey: 'ALL', label: `All ${store.shortName} Products` })
                  }
                  className={`px-3 py-1 rounded-xl font-pixel text-[9px] ${
                    activeShelf.filterKey === 'ALL'
                      ? 'bg-[#303B60] text-white'
                      : 'bg-white text-[#303B60] border border-gray-200'
                  }`}
                >
                  All
                </button>
                {store.displayZones.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => setActiveShelf({ filterKey: z.filterKey, label: z.label })}
                    className={`px-3 py-1 rounded-xl font-pixel text-[9px] ${
                      activeShelf.filterKey === z.filterKey
                        ? 'bg-[#FF6FAD] text-white'
                        : 'bg-white text-[#303B60] border border-[#FFE0EE]'
                    }`}
                  >
                    {z.icon} {z.label}
                  </button>
                ))}
              </div>

              {/* Product Cards Grid */}
              <div className="p-4 sm:p-5 overflow-y-auto flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 content-start">
                {shelfProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="p-3 rounded-2xl bg-white/95 border-2 border-white hover:border-[#FF9FCB] shadow-sm flex flex-col justify-between gap-2 transition"
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewProduct(prod)}
                      className="text-left space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">{prod.emoji}</span>
                        <span
                          className="w-4 h-4 rounded-full border border-[#303B60]/25"
                          style={{ backgroundColor: prod.colorHex }}
                        />
                      </div>
                      <p className="font-bold text-xs leading-tight line-clamp-2">{prod.name}</p>
                      <p className="text-[10px] text-[#6A739C] line-clamp-2">{prod.subtitle}</p>
                    </button>

                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setPreviewProduct(prod)}
                        className="flex-1 py-1.5 rounded-xl bg-[#FFF0F7] text-[#303B60] text-[10px] font-bold hover:bg-[#FFE0EE]"
                      >
                        Inspect
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onAddToBag(prod);
                          pushToast(prod.emoji, `Added ${prod.name} to Shopping Bag (Free) ♡`);
                        }}
                        className="flex-1 py-1.5 rounded-xl bg-[#FF6FAD] text-white text-[10px] font-bold hover:brightness-105"
                      >
                        + Bag ♡
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Product Detail & Live Preview Modal */}
        {previewProduct && (
          <ProductPreview
            product={previewProduct}
            appearance={appearance}
            onClose={() => setPreviewProduct(null)}
            onAddToBag={(p, opts) => {
              onAddToBag(p, opts);
              pushToast(p.emoji, `Added ${p.name} to your Shopping Bag (Free) ♡`);
            }}
            onTryInChangingRoom={
              previewProduct.clothingRef
                ? (p) => {
                    setPreviewProduct(null);
                    setChangingRoomItem(p.clothingRef ?? null);
                  }
                : undefined
            }
            onWearOrApplyNow={(p, shadeId) => {
              onWearOrApplyProduct(p, shadeId);
              setPreviewProduct(null);
            }}
            onOpenLibraryPreview={
              previewProduct.bookRef
                ? (bookId) => {
                    setPreviewProduct(null);
                    setActiveShelf(null);
                    onOpenBookInLibrary(bookId);
                  }
                : undefined
            }
          />
        )}

        {/* Changing Room Modal */}
        {changingRoomItem !== undefined && (
          <ChangingRoom
            appearance={appearance}
            initialItem={changingRoomItem}
            storeMode={storeId === 'shoes' ? 'shoes' : 'fashion'}
            onClose={() => setChangingRoomItem(undefined)}
            onConfirmWear={(layered, label) => {
              onWearOutfitDirect(layered, label);
              setChangingRoomItem(undefined);
            }}
            onAddItemsToBag={(items) => {
              items.forEach((item) => onAddToBag(item));
              pushToast('🛍️', `Added ${items.length} boutique item(s) to Shopping Bag ♡`);
              setChangingRoomItem(undefined);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
