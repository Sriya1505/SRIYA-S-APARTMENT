import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  DoorOpen,
  Footprints,
  Home,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { CharacterAnimationController } from '../character/CharacterAnimationController';
import { CharacterSpriteSvg } from '../character/CharacterSprite';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { APARTMENT_ROOMS } from '../data/apartmentData';
import { useCustomization } from '../editor/CustomizationContext';
import { findRoomRoute } from '../engine/roomGraph';
import { useKitchen } from '../kitchen/CookingController';
import { usePersonal } from '../personal/PersonalContext';
import { InteractionPanelType, RoomId } from '../types/apartment';
import { useWorld } from '../world/WorldContext';
import { IsoRoomFurniture } from './IsoRoomFurniture';
import {
  ISO_ROOM_LAYOUT,
  ISO_TILE_H,
  ISO_TILE_W,
  getIsoDiamondPoints,
  getIsoPlacement,
  isoToScreen,
} from './isoLayout';

interface IsometricDollhouseViewProps {
  onExitTo2D: () => void;
}

export const IsometricDollhouseView: React.FC<IsometricDollhouseViewProps> = ({
  onExitTo2D,
}) => {
  const { state, navigateToRoom, setActivePanel, pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const { phoneLocation } = usePersonal();
  const { appliances: kitchenAppliances, servedDishes } = useKitchen();
  const { projectorOn, washerRunning } = useWorld();
  const { getRoomStyle } = useCustomization();

  const [selectedRoomId, setSelectedRoomId] = useState<RoomId>(state.currentRoom);
  const [hoveredRoomId, setHoveredRoomId] = useState<RoomId | null>(null);
  const [selectedObjectNote, setSelectedObjectNote] = useState<string | null>(null);

  // Smooth zoom & pan camera state (supports mouse wheel + two-finger touch pinch!)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ mx: number; my: number; px: number; py: number } | null>(null);
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const [zoomingIntoRoom, setZoomingIntoRoom] = useState(false);

  // Live animated Sriya position inside the isometric dollhouse (walks along real BFS routes!)
  const startPlacement = getIsoPlacement(state.currentRoom);
  const startPt = isoToScreen(startPlacement.u, startPlacement.v, startPlacement.z);
  const [sriyaPos, setSriyaPos] = useState({ x: startPt.x, y: startPt.y + 12 });
  const [sriyaFacing, setSriyaFacing] = useState<'front' | 'back' | 'left' | 'right'>('front');
  const [walkQueue, setWalkQueue] = useState<RoomId[]>([]);
  const walkQueueRef = useRef<RoomId[]>([]);
  walkQueueRef.current = walkQueue;

  const animCtrlRef = useRef(new CharacterAnimationController());
  const [animTick, setAnimTick] = useState({ frame: 0, blinking: false });

  // Sync Sriya's isometric position whenever normal 2D room changes externally
  useEffect(() => {
    if (walkQueueRef.current.length > 0) return;
    const pl = getIsoPlacement(state.currentRoom);
    const pt = isoToScreen(pl.u, pl.v, pl.z);
    // Subtle proportional offset from her actual 2D room position!
    const offsetX = Math.round(((state.character.x - 720) / 600) * 32);
    const offsetY = Math.round(((state.character.y - 720) / 140) * 14);
    setSriyaPos({ x: pt.x + offsetX, y: pt.y + 12 + offsetY });
  }, [state.currentRoom, state.character.x, state.character.y]);

  // Smooth rAF loop driving Sriya's sprite animation & room-to-room isometric walking!
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dtMs = Math.min(60, now - last);
      const dt = dtMs / 1000;
      last = now;

      const isWalking = walkQueueRef.current.length > 0;
      const nextTick = animCtrlRef.current.update(dtMs, isWalking ? 'WALKING' : 'IDLE');
      setAnimTick((prev) =>
        prev.frame === nextTick.frame && prev.blinking === nextTick.blinking ? prev : nextTick
      );

      if (isWalking) {
        const nextRoomId = walkQueueRef.current[0];
        const targetPl = getIsoPlacement(nextRoomId);
        const targetPt = isoToScreen(targetPl.u, targetPl.v, targetPl.z);
        const tx = targetPt.x;
        const ty = targetPt.y + 12;

        setSriyaPos((cur) => {
          const dx = tx - cur.x;
          const dy = ty - cur.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 8) {
            setWalkQueue((q) => {
              const rest = q.slice(1);
              if (rest.length === 0) {
                // Keep real game state synchronized with Sriya's arrival room!
                navigateToRoom(nextRoomId);
              }
              return rest;
            });
            return { x: tx, y: ty };
          }
          if (Math.abs(dx) >= Math.abs(dy)) {
            setSriyaFacing(dx < 0 ? 'left' : 'right');
          } else {
            setSriyaFacing(dy < 0 ? 'back' : 'front');
          }
          const speed = Math.min(dist, 240 * dt);
          return { x: cur.x + (dx / dist) * speed, y: cur.y + (dy / dist) * speed };
        });
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [navigateToRoom]);

  // Painter's algorithm sort: back-to-front by (u + v) so walls & furniture layer cleanly!
  const sortedRooms = useMemo(() => {
    return [...ISO_ROOM_LAYOUT].sort((a, b) => a.u + a.v - (b.u + b.v));
  }, []);

  const selectedPlacement = getIsoPlacement(selectedRoomId);
  const selectedDef = APARTMENT_ROOMS[selectedRoomId];
  const isNight = state.timeOfDay === 'night';
  const isEvening = state.timeOfDay === 'evening';

  const walkSriyaToRoom = (targetId: RoomId) => {
    setSelectedRoomId(targetId);
    if (targetId === state.currentRoom) return;
    const route = findRoomRoute(state.currentRoom, targetId);
    if (route.length > 1) {
      setWalkQueue(route.slice(1));
      pushToast('🚶‍♀️', `Sriya is walking to ${APARTMENT_ROOMS[targetId].shortName}...`);
    } else {
      navigateToRoom(targetId);
    }
  };

  const handleEnterSelectedRoom = (roomId: RoomId, openPanelAfter?: InteractionPanelType) => {
    const pl = getIsoPlacement(roomId);
    const pt = isoToScreen(pl.u, pl.v, pl.z);
    // Smooth zoom-in camera transition toward the chosen room!
    setZoomingIntoRoom(true);
    setZoom(1.75);
    setPan({ x: (840 - pt.x) * 0.75, y: (490 - pt.y) * 0.75 });
    navigateToRoom(roomId);
    window.setTimeout(() => {
      onExitTo2D();
      if (openPanelAfter) {
        setActivePanel(openPanelAfter);
      }
    }, 360);
  };

  const handleObjectClick = (
    roomId: RoomId,
    objectLabel: string,
    openPanel?: InteractionPanelType
  ) => {
    setSelectedRoomId(roomId);
    setSelectedObjectNote(`${objectLabel} in ${APARTMENT_ROOMS[roomId].shortName}`);
    if (openPanel) {
      handleEnterSelectedRoom(roomId, openPanel);
    } else {
      pushToast('✨', `Inspecting ${objectLabel} — click Enter Room to interact in 2D!`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className={`fixed inset-0 z-30 pt-14 flex flex-col overflow-hidden select-none transition-colors duration-700 ${
        isNight
          ? 'bg-gradient-to-br from-[#141933] via-[#21274A] to-[#1A2040]'
          : isEvening
          ? 'bg-gradient-to-br from-[#FFDCEB] via-[#EAD9FF] to-[#D4E6FF]'
          : 'bg-gradient-to-br from-[#E6F4FF] via-[#F7EFFF] to-[#FFE8F3]'
      }`}
    >
      {/* Top Isometric Controls Strip */}
      <div className="px-4 py-2 flex flex-wrap items-center justify-between gap-2 z-20 pointer-events-none">
        <div className="pointer-events-auto px-4 py-2 rounded-2xl glass-pastel text-[#303B60] flex items-center gap-2.5 shadow-sm">
          <Home className="w-4 h-4 text-[#FF6FAD]" />
          <div>
            <p className="font-pixel text-[11px] leading-none">
              SRIYA&apos;S APARTMENT · APT #15 ♡ · ISOMETRIC DOLLHOUSE VIEW
            </p>
            <p className="text-[10px] opacity-75 mt-0.5">
              Click any room or miniature furniture to inspect · Drag to pan · Scroll to zoom
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <div className="p-1 rounded-2xl glass-pastel flex items-center gap-1 text-[#303B60]">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
              className="p-1.5 rounded-xl hover:bg-white/80"
              title="Zoom Out"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 font-pixel text-[9px]">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.9, Number((z + 0.15).toFixed(2))))}
              className="p-1.5 rounded-xl hover:bg-white/80"
              title="Zoom In"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              className="p-1.5 rounded-xl hover:bg-white/80"
              title="Reset Isometric Camera"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onExitTo2D}
            className="px-4 py-2 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] shadow-md hover:brightness-105 flex items-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5" /> Back to 2D Gameplay
          </button>
        </div>
      </div>

      {/* Main Interactive Isometric Dollhouse SVG Viewport */}
      <div
        style={{ touchAction: 'none' }}
        className={`relative flex-1 overflow-hidden ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onWheel={(e) => {
          const delta = e.deltaY < 0 ? 0.1 : -0.1;
          setZoom((z) => Math.max(0.65, Math.min(1.9, Number((z + delta).toFixed(2)))));
        }}
        onTouchStart={(e) => {
          if (e.touches.length === 2) {
            setIsDragging(false);
            dragStartRef.current = null;
            const dist = Math.hypot(
              e.touches[0].clientX - e.touches[1].clientX,
              e.touches[0].clientY - e.touches[1].clientY
            );
            pinchStartRef.current = { dist, zoom };
          }
        }}
        onTouchMove={(e) => {
          if (e.touches.length === 2 && pinchStartRef.current) {
            const dist = Math.hypot(
              e.touches[0].clientX - e.touches[1].clientX,
              e.touches[0].clientY - e.touches[1].clientY
            );
            const nextZoom = Math.max(
              0.65,
              Math.min(
                1.9,
                Number((pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist)).toFixed(2))
              )
            );
            setZoom(nextZoom);
          }
        }}
        onTouchEnd={() => {
          pinchStartRef.current = null;
        }}
        onPointerDown={(e) => {
          if (pinchStartRef.current) return;
          if ((e.target as HTMLElement).closest('button')) return;
          setIsDragging(true);
          dragStartRef.current = { mx: e.clientX, my: e.clientY, px: pan.x, py: pan.y };
        }}
        onPointerMove={(e) => {
          if (pinchStartRef.current || !isDragging || !dragStartRef.current) return;
          setPan({
            x: dragStartRef.current.px + (e.clientX - dragStartRef.current.mx),
            y: dragStartRef.current.py + (e.clientY - dragStartRef.current.my),
          });
        }}
        onPointerUp={() => {
          setIsDragging(false);
          dragStartRef.current = null;
        }}
        onPointerLeave={() => {
          setIsDragging(false);
          dragStartRef.current = null;
        }}
      >
        <motion.div
          animate={{
            scale: zoom,
            x: pan.x,
            y: pan.y,
          }}
          transition={{
            type: zoomingIntoRoom ? 'tween' : 'spring',
            duration: zoomingIntoRoom ? 0.35 : 0.25,
            stiffness: 220,
            damping: 26,
          }}
          className="w-full h-full flex items-center justify-center"
        >
          <svg
            viewBox="160 40 1440 820"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full max-w-[1520px] max-h-[860px]"
            role="img"
            aria-label="Sriya's Apartment Interactive Isometric Dollhouse View"
          >
            {/* Soft Ambient Backdrop Clouds & Floor Glow */}
            <ellipse cx="890" cy="495" rx="640" ry="265" fill="#CDBBFF" opacity={isNight ? 0.14 : 0.22} />

            {/* Render All 19 Connected Isometric Cutaway Rooms */}
            {sortedRooms.map((pl) => {
              const { x: cx, y: cy } = isoToScreen(pl.u, pl.v, pl.z);
              const def = APARTMENT_ROOMS[pl.roomId];
              const isSelected = selectedRoomId === pl.roomId;
              const isHovered = hoveredRoomId === pl.roomId;
              const isSriyaHere = state.currentRoom === pl.roomId;
              const hw = ISO_TILE_W * 0.94;
              const hh = ISO_TILE_H * 0.94;
              const wh = pl.wallHeight;
              const slab = 14;
              const customStyle = getRoomStyle(pl.roomId);
              const customWallColor =
                customStyle.wallpaper === 'sakura-stripes'
                  ? '#FFE6F2'
                  : customStyle.wallpaper === 'baby-blue-clouds'
                  ? '#D9EEFF'
                  : customStyle.wallpaper === 'lavender-dots'
                  ? '#EBE2FF'
                  : customStyle.wallpaper === 'floral-blossom'
                  ? '#FFF0F7'
                  : customStyle.wallpaper === 'solid-pastel'
                  ? customStyle.wallColor
                  : customStyle.wallpaper === 'starry-navy'
                  ? '#252C52'
                  : null;
              const customFloorColor =
                customStyle.floor === 'tile'
                  ? '#E8F2FF'
                  : customStyle.floor === 'deck'
                  ? '#F5DFEA'
                  : customStyle.floor === 'garden'
                  ? '#E4F7EE'
                  : customStyle.floor === 'wood'
                  ? '#F7E7DA'
                  : null;

              return (
                <g
                  key={pl.roomId}
                  onClick={() => {
                    setSelectedRoomId(pl.roomId);
                    setSelectedObjectNote(null);
                  }}
                  onMouseEnter={() => setHoveredRoomId(pl.roomId)}
                  onMouseLeave={() => setHoveredRoomId(null)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Soft Dollhouse Drop Shadow */}
                  <polygon
                    points={getIsoDiamondPoints(cx, cy + slab + 8, 0.95)}
                    fill="#303B60"
                    opacity={isNight ? 0.35 : 0.14}
                  />

                  {/* Cutaway Back-Left & Back-Right Walls (Roof Removed! Synced with Room Editor!) */}
                  <polygon
                    points={`${cx - hw},${cy} ${cx},${cy - hh} ${cx},${cy - hh - wh} ${cx - hw},${cy - wh}`}
                    fill={customWallColor ?? (isNight && !pl.isOutdoor ? '#2F3660' : pl.wallLeft)}
                    stroke="#CDBBFF"
                    strokeWidth="1.6"
                  />
                  <polygon
                    points={`${cx},${cy - hh} ${cx + hw},${cy} ${cx + hw},${cy - wh} ${cx},${cy - hh - wh}`}
                    fill={customWallColor ?? (isNight && !pl.isOutdoor ? '#252B50' : pl.wallRight)}
                    opacity={customWallColor ? '0.92' : '1'}
                    stroke="#CDBBFF"
                    strokeWidth="1.6"
                  />
                  {/* Cute Pastel Top Wall Molding Rim */}
                  <polyline
                    points={`${cx - hw},${cy - wh} ${cx},${cy - hh - wh} ${cx + hw},${cy - wh}`}
                    fill="none"
                    stroke={isSelected ? '#FF6FAD' : '#FFF8F5'}
                    strokeWidth={isSelected ? '3.5' : '2.5'}
                  />

                  {/* Front Floor Slab Thickness (3D Miniature Dollhouse Edge) */}
                  <polygon
                    points={`${cx - hw},${cy} ${cx},${cy + hh} ${cx},${cy + hh + slab} ${cx - hw},${cy + slab}`}
                    fill="#E2C8DE"
                    stroke="#B79DF7"
                    strokeWidth="1"
                  />
                  <polygon
                    points={`${cx},${cy + hh} ${cx + hw},${cy} ${cx + hw},${cy + slab} ${cx},${cy + hh + slab}`}
                    fill="#C9D8F2"
                    stroke="#B79DF7"
                    strokeWidth="1"
                  />

                  {/* Isometric Room Floor Diamond (Synced with Room Editor!) */}
                  <polygon
                    points={getIsoDiamondPoints(cx, cy, 0.94)}
                    fill={customFloorColor ?? (isNight && !pl.isOutdoor ? '#3A416E' : pl.floorColor)}
                    stroke={
                      isSelected
                        ? '#FF6FAD'
                        : isHovered
                        ? '#75BDF5'
                        : isSriyaHere
                        ? '#FF9FCB'
                        : '#FFF8F5'
                    }
                    strokeWidth={isSelected ? '3.5' : isHovered || isSriyaHere ? '2.5' : '1.4'}
                  />

                  {/* Custom Ambient Lighting Tint Overlay */}
                  {customStyle.lightingTint !== 'transparent' && (
                    <polygon
                      points={getIsoDiamondPoints(cx, cy, 0.94)}
                      fill={customStyle.lightingTint}
                      style={{ pointerEvents: 'none' }}
                    />
                  )}

                  {/* Subtle Wooden Plank / Tile Lines on Floor */}
                  <line
                    x1={cx - hw * 0.5}
                    y1={cy - hh * 0.5}
                    x2={cx + hw * 0.5}
                    y2={cy + hh * 0.5}
                    stroke={pl.floorAccent}
                    strokeWidth="1"
                    opacity="0.35"
                  />
                  <line
                    x1={cx - hw * 0.5}
                    y1={cy + hh * 0.5}
                    x2={cx + hw * 0.5}
                    y2={cy - hh * 0.5}
                    stroke={pl.floorAccent}
                    strokeWidth="1"
                    opacity="0.35"
                  />

                  {/* Selection Glow Halo */}
                  {(isSelected || isHovered) && (
                    <polygon
                      points={getIsoDiamondPoints(cx, cy, 0.94)}
                      fill={isSelected ? '#FF6FAD' : '#75BDF5'}
                      opacity="0.14"
                      style={{ pointerEvents: 'none' }}
                    />
                  )}

                  {/* Detailed Miniature Isometric Furniture Inside Each Room */}
                  <IsoRoomFurniture
                    roomId={pl.roomId}
                    cx={cx}
                    cy={cy}
                    tvOn={state.furniture.tvOn}
                    stoveOn={kitchenAppliances.stoveBurnerOn}
                    projectorOn={projectorOn}
                    washerRunning={washerRunning}
                    hasPhoneHere={phoneLocation === pl.roomId}
                    hasServedFood={servedDishes.length > 0}
                    onObjectClick={(label, panel) => handleObjectClick(pl.roomId, label, panel)}
                  />

                  {/* Crisp Room Name Pill Below Room Front Edge */}
                  <g transform={`translate(${cx}, ${cy + hh - 6})`} style={{ pointerEvents: 'none' }}>
                    <rect
                      x="-54"
                      y="-10"
                      width="108"
                      height="19"
                      rx="9.5"
                      fill={isSelected ? '#FF6FAD' : isSriyaHere ? '#303B60' : '#FFF8F5'}
                      fillOpacity="0.94"
                      stroke={isSelected ? '#FFFFFF' : '#FF9FCB'}
                      strokeWidth="1.4"
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      fill={isSelected || isSriyaHere ? '#FFFFFF' : '#303B60'}
                      fontFamily="'Silkscreen', monospace"
                      fontSize="7.5"
                      fontWeight="bold"
                    >
                      {def.icon} {def.shortName.slice(0, 12)}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* ACTUAL LIVE SRIYA CHARACTER SPRITE INSIDE ISOMETRIC DOLLHOUSE */}
            <g style={{ pointerEvents: 'none' }}>
              <CharacterSpriteSvg
                x={sriyaPos.x}
                y={sriyaPos.y}
                appearance={appearance}
                animState={walkQueue.length > 0 ? 'WALKING' : 'IDLE'}
                direction={sriyaFacing}
                frame={animTick.frame}
                blinking={animTick.blinking}
                scale={1.15}
                showShadow={true}
              />
              {/* Floating "Sriya ♡" Location Marker */}
              <g transform={`translate(${sriyaPos.x}, ${sriyaPos.y - 78})`}>
                <rect
                  x="-32"
                  y="-12"
                  width="64"
                  height="18"
                  rx="9"
                  fill="#FF6FAD"
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                />
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily="'Silkscreen', monospace"
                  fontSize="8"
                  fontWeight="bold"
                >
                  Sriya ♡
                </text>
              </g>
            </g>
          </svg>
        </motion.div>

        {/* Floating Interactive Room Inspector Card (Bottom-Left) */}
        <motion.aside
          key={selectedRoomId}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-4 left-4 z-30 w-[340px] max-w-[calc(100vw-2rem)] rounded-3xl glass-pastel border-2 border-white shadow-2xl p-4 text-[#303B60] space-y-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{selectedDef.icon}</span>
                <div>
                  <h3 className="font-pixel text-xs text-[#303B60]">{selectedDef.name}</h3>
                  <p className="text-[11px] text-[#54608C] leading-tight mt-0.5">
                    {selectedDef.subtitle}
                  </p>
                </div>
              </div>
            </div>
            {state.currentRoom === selectedRoomId && (
              <span className="px-2 py-0.5 rounded-full bg-[#FF6FAD] text-white font-pixel text-[8px] shrink-0">
                SRIYA HERE
              </span>
            )}
          </div>

          {selectedObjectNote && (
            <div className="px-2.5 py-1.5 rounded-xl bg-[#FFF0F7] border border-[#FF9FCB]/50 text-[11px] font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FF6FAD]" />
              <span>{selectedObjectNote}</span>
            </div>
          )}

          {/* Available Interactive Objects Inside Selected Room */}
          <div className="space-y-1.5">
            <p className="font-pixel text-[9px] text-[#FF6FAD]">AVAILABLE INTERACTIONS</p>
            <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
              {selectedPlacement.objects.map((obj) => (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => handleObjectClick(selectedRoomId, obj.label, obj.openPanel)}
                  className="w-full p-2 rounded-xl bg-white/85 hover:bg-white border border-[#A8D8FF]/55 text-left flex items-center justify-between gap-2 transition"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">
                      {obj.emoji} {obj.label}
                    </p>
                    <p className="text-[10px] text-[#6A739C] truncate">{obj.description}</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#FF6FAD] shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Walk Here & Enter Room Buttons */}
          <div className="flex items-center gap-2 pt-1">
            {state.currentRoom !== selectedRoomId && (
              <button
                type="button"
                onClick={() => walkSriyaToRoom(selectedRoomId)}
                className="px-3 py-2.5 rounded-2xl bg-[#D9EEFF] hover:bg-[#A8D8FF] text-[#303B60] text-xs font-bold flex items-center gap-1.5 transition"
              >
                <Footprints className="w-3.5 h-3.5" /> Walk Here
              </button>
            )}
            <button
              type="button"
              onClick={() => handleEnterSelectedRoom(selectedRoomId)}
              className="flex-1 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] shadow-md hover:brightness-105 flex items-center justify-center gap-1.5"
            >
              <DoorOpen className="w-4 h-4" /> Enter Room
            </button>
          </div>
        </motion.aside>
      </div>
    </motion.div>
  );
};
