import React, { useEffect, useRef, useState } from 'react';
import { useApartment } from '../../context/ApartmentContext';
import { APARTMENT_ROOMS } from '../../data/apartmentData';
import { GRID_SIZE, useCustomization } from '../../editor/CustomizationContext';
import { PlacedFurnitureLayer } from '../../editor/PlacedFurnitureLayer';
import { PlayerCharacter } from '../../character/PlayerCharacter';
import { useMobile } from '../../mobile/MobileContext';
import { useResponsiveCamera } from '../../mobile/useResponsiveCamera';
import { IPhoneSprite } from '../../personal/IPhoneSprite';
import { PLACEABLE_PHONE_ROOMS, usePersonal } from '../../personal/PersonalContext';
import { NpcVisitorSprite } from '../../world/NpcVisitorSprite';
import { useWorld } from '../../world/WorldContext';
import { NPC_VISITORS, SEASON_OCCASIONS } from '../../world/worldData';
import { Door, DoorOverlayLayer } from './Door';
import { EnvironmentDefs, getRoomPalette } from './EnvironmentDefs';
import { InteractiveObjectPrompt } from './InteractiveObject';
import { CollisionDebugOverlay } from '../../engine/CollisionDebugOverlay';
import { ROOM_INTERACTIVE_ANCHORS, getRoomActiveColliders } from '../../engine/collisionSystem';

interface RoomShellProps {
  floorPattern?: 'wood' | 'tile' | 'deck' | 'garden';
  customWalls?: React.ReactNode;
  behindCharacter?: React.ReactNode;
  inFrontOfCharacter?: React.ReactNode;
  hideCharacter?: boolean;
  ambientDim?: boolean;
  characterOffsetY?: number;
}

export const RoomShell: React.FC<RoomShellProps> = ({
  floorPattern = 'wood',
  customWalls,
  behindCharacter,
  inFrontOfCharacter,
  hideCharacter = false,
  ambientDim = false,
  characterOffsetY = 0,
}) => {
  const {
    state,
    isSprinting,
    doorAnimStates,
    nearestDoor,
    nearestObject,
    activeSeat,
    standUpFromSeat,
    activeRoute,
    walkTarget,
    setWalkTarget,
    clickRipple,
    walkToPoint,
    approachAndUseDoor,
    triggerRoomAction,
    activePanel,
    setActivePanel,
    setTooltip,
    showHotspots,
    debugCollisions,
    pushToast,
  } = useApartment();

  const { phoneLocation, isCarryingPhone, pickUpPhone } = usePersonal();
  const { activeVisitors, seasonOccasion } = useWorld();
  const seasonMeta = SEASON_OCCASIONS.find((s) => s.id === seasonOccasion);

  const {
    editMode,
    placedByRoom,
    getRoomStyle,
    placeFromInventory,
    setSelectedPlacedUid,
  } = useCustomization();

  const room = APARTMENT_ROOMS[state.currentRoom];
  const pal = getRoomPalette(state.timeOfDay);
  const customStyle = getRoomStyle(room.id);
  const effectiveFloor =
    customStyle.floor === 'default' ? floorPattern : customStyle.floor;

  const { setFingerDragDir } = useMobile();
  const nextRouteRoom = activeRoute.length >= 2 ? activeRoute[1] : null;

  // Responsive camera: full 1440×900 room on desktop; smooth zoomed-in follow camera on mobile & portrait tablets!
  const { camX, camY, viewW, viewH, isZoomedMobile } = useResponsiveCamera({
    worldW: 1440,
    worldH: 900,
    targetX: state.character.x,
    targetY: state.character.y,
    keepDesktopFullRoom: true,
    mobilePortraitViewH: 850,
    mobileLandscapeViewH: 740,
  });

  // Unified Finger-Drag Continuous Movement (Touch & Mouse drag anywhere on gameplay area)
  const dragStateRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    dragging: boolean;
  } | null>(null);
  const justDraggedRef = useRef(false);
  const [dragGuidePos, setDragGuidePos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      setFingerDragDir(0, 0);
    };
  }, [room.id, setFingerDragDir]);

  const clientToSvg = (svg: SVGSVGElement, clientX: number, clientY: number) => {
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    return ctm ? pt.matrixTransform(ctm.inverse()) : { x: 720, y: 720 };
  };

  const updateDragMovement = (svg: SVGSVGElement, clientX: number, clientY: number) => {
    const loc = clientToSvg(svg, clientX, clientY);
    const clampedX = Math.max(room.walkBounds.minX, Math.min(room.walkBounds.maxX, loc.x));
    const clampedY = Math.max(room.walkBounds.minY, Math.min(room.walkBounds.maxY, loc.y));
    setDragGuidePos({ x: clampedX, y: clampedY });

    const dx = loc.x - state.character.x;
    const dy = loc.y - state.character.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 16) {
      setFingerDragDir(0, 0);
      return;
    }
    setFingerDragDir(dx / dist, dy / dist);
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (editMode || activePanel !== null) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragStateRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      dragging: false,
    };
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const ds = dragStateRef.current;
    if (!ds || ds.pointerId !== e.pointerId) return;
    if (editMode || activePanel !== null) {
      dragStateRef.current = null;
      setFingerDragDir(0, 0);
      setDragGuidePos(null);
      return;
    }
    const movedDist = Math.hypot(e.clientX - ds.startClientX, e.clientY - ds.startClientY);
    if (!ds.dragging && movedDist >= 14) {
      ds.dragging = true;
      setWalkTarget(null);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore unsupported pointer capture
      }
    }
    if (ds.dragging) {
      updateDragMovement(e.currentTarget, e.clientX, e.clientY);
    }
  };

  const endSvgPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const ds = dragStateRef.current;
    if (!ds || ds.pointerId !== e.pointerId) return;
    const wasDragging = ds.dragging;
    dragStateRef.current = null;
    setFingerDragDir(0, 0);
    setDragGuidePos(null);
    if (wasDragging) {
      justDraggedRef.current = true;
      window.setTimeout(() => {
        justDraggedRef.current = false;
      }, 120);
    }
  };

  const handleFloorClick = (e: React.MouseEvent<SVGRectElement>) => {
    if (justDraggedRef.current) return;
    if (editMode) {
      setSelectedPlacedUid(null);
      return;
    }
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const loc = clientToSvg(svg, e.clientX, e.clientY);

    // Smart Touch Door Snap: tapping near any room door walks Sriya smoothly to & through that door!
    const nearTappedDoor = room.doors.find(
      (d) =>
        Math.hypot(loc.x - d.x, loc.y - d.y) <= 88 ||
        Math.hypot(loc.x - d.spawnX, loc.y - d.spawnY) <= 72
    );
    if (nearTappedDoor) {
      approachAndUseDoor(nearTappedDoor);
      return;
    }

    const clampedX = Math.max(room.walkBounds.minX, Math.min(room.walkBounds.maxX, loc.x));
    const clampedY = Math.max(room.walkBounds.minY, Math.min(room.walkBounds.maxY, loc.y));
    walkToPoint(clampedX, clampedY);
  };

  const handleDropOnRoom = (e: React.DragEvent<SVGSVGElement>) => {
    e.preventDefault();
    const catalogId = e.dataTransfer.getData('text/dream-catalog-id');
    if (!catalogId) return;
    const loc = clientToSvg(e.currentTarget, e.clientX, e.clientY);
    const ok = placeFromInventory(room.id, catalogId, loc.x - 40, loc.y - 40);
    pushToast(
      ok ? '✨' : '⚠️',
      ok ? 'Placed item onto the room grid!' : 'Cannot overlap or place outside boundaries'
    );
  };

  const renderWallpaperFill = () => {
    switch (customStyle.wallpaper) {
      case 'sakura-stripes':
        return '#FFE6F2';
      case 'baby-blue-clouds':
        return '#D9EEFF';
      case 'lavender-dots':
        return '#EBE2FF';
      case 'floral-blossom':
        return '#FFF0F7';
      case 'solid-pastel':
        return customStyle.wallColor || '#FFEBF4';
      case 'pastel-tiles':
        return 'url(#pastelTiles)';
      case 'starry-navy':
        return '#22284A';
      default:
        return 'url(#aptWallGrad)';
    }
  };

  return (
    <svg
      viewBox={`${camX} ${camY} ${viewW} ${viewH}`}
      preserveAspectRatio={isZoomedMobile ? 'xMidYMid slice' : 'xMidYMid meet'}
      onPointerDown={handleSvgPointerDown}
      onPointerMove={handleSvgPointerMove}
      onPointerUp={endSvgPointer}
      onPointerCancel={endSvgPointer}
      onDragOver={(e) => {
        if (editMode) e.preventDefault();
      }}
      onDrop={handleDropOnRoom}
      style={{
        touchAction: 'none',
        filter:
          customStyle.brightness !== 100
            ? `brightness(${customStyle.brightness / 100})`
            : undefined,
      }}
      className={
        isZoomedMobile
          ? 'w-full h-full select-none transition-[filter] duration-300 block'
          : 'w-full h-full max-w-[1600px] max-h-[1000px] select-none transition-[filter] duration-300'
      }
      role="img"
      aria-label={`My Dream Apartment — ${room.name}`}
    >
      <EnvironmentDefs timeOfDay={state.timeOfDay} />

      {/* Room Architectural Shell + Custom Wallpaper */}
      {customWalls ?? (
        <g className="pixel-crisp">
          <rect x="0" y="0" width="1440" height="44" fill={pal.ceiling} />
          <rect x="0" y="44" width="1440" height="8" fill={pal.trim} />
          <rect x="0" y="52" width="1440" height="572" fill={renderWallpaperFill()} />
          <rect x="0" y="52" width="1440" height="572" fill="url(#aptWallDots)" />
          <rect x="0" y="526" width="1440" height="98" fill={pal.wainscot} />
          <rect x="0" y="522" width="1440" height="6" fill={pal.trim} />
          <rect x="0" y="618" width="1440" height="10" fill={pal.trim} />
        </g>
      )}

      {/* Walkable Floor + Custom Floor Pattern */}
      <g className="pixel-crisp">
        <rect
          x="0"
          y="628"
          width="1440"
          height="272"
          fill={
            room.id === 'exterior'
              ? 'transparent'
              : effectiveFloor === 'tile'
              ? 'url(#pastelTiles)'
              : effectiveFloor === 'deck'
              ? pal.isNight
                ? '#2B2447'
                : '#F5DFEA'
              : effectiveFloor === 'garden'
              ? pal.isNight
                ? '#1F3338'
                : '#E4F7EE'
              : 'url(#aptFloorGrad)'
          }
          onClick={handleFloorClick}
          style={{ cursor: editMode ? 'crosshair' : 'pointer' }}
        />
        {room.id !== 'exterior' &&
          effectiveFloor === 'wood' &&
          [676, 728, 782, 838].map((fy) => (
            <rect
              key={fy}
              x="0"
              y={fy}
              width="1440"
              height="3"
              fill={pal.floorLine}
              opacity="0.45"
              style={{ pointerEvents: 'none' }}
            />
          ))}
      </g>

      {/* Edit Mode Subtle Placement Grid Overlay */}
      {editMode && (
        <g opacity="0.22" style={{ pointerEvents: 'none' }}>
          {Array.from({ length: Math.floor(1440 / (GRID_SIZE * 2)) }).map((_, i) => (
            <line
              key={`gx-${i}`}
              x1={i * GRID_SIZE * 2}
              y1="60"
              x2={i * GRID_SIZE * 2}
              y2="890"
              stroke="#FF6FAD"
              strokeWidth="1"
            />
          ))}
          {Array.from({ length: Math.floor(840 / (GRID_SIZE * 2)) }).map((_, i) => (
            <line
              key={`gy-${i}`}
              x1="40"
              y1={60 + i * GRID_SIZE * 2}
              x2="1400"
              y2={60 + i * GRID_SIZE * 2}
              stroke="#75BDF5"
              strokeWidth="1"
            />
          ))}
          {/* Door Clearance Safety Zones */}
          {room.doors.map((d) => (
            <g key={`clear-${d.id}`}>
              <rect
                x={d.spawnX - 46}
                y={d.spawnY - 38}
                width="92"
                height="74"
                rx="10"
                fill="#5CC99F"
                fillOpacity="0.28"
                stroke="#5CC99F"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            </g>
          ))}
        </g>
      )}

      {/* User-Placed Custom Rugs (under character) */}
      <PlacedFurnitureLayer roomId={room.id} layerFilter="rug" />

      {/* Subtle Pastel Finger-Drag Guide Ring while Dragging */}
      {!editMode && dragGuidePos && (
        <g style={{ pointerEvents: 'none' }}>
          <ellipse
            cx={dragGuidePos.x}
            cy={dragGuidePos.y}
            rx="22"
            ry="9"
            fill="#FF9FCB"
            fillOpacity="0.22"
            stroke="#FF6FAD"
            strokeWidth="2.4"
          />
          <circle cx={dragGuidePos.x} cy={dragGuidePos.y} r="4.5" fill="#FF6FAD" />
        </g>
      )}

      {/* Subtle Pastel Walk Destination & Click Ripple Marker */}
      {!editMode && walkTarget && room.id !== 'exterior' && (() => {
        const dest =
          walkTarget.waypoints && walkTarget.waypoints.length > 0
            ? walkTarget.waypoints[walkTarget.waypoints.length - 1]
            : { x: walkTarget.x, y: walkTarget.y };
        return (
          <g style={{ pointerEvents: 'none' }}>
            <ellipse
              cx={dest.x}
              cy={dest.y}
              rx="16"
              ry="6"
              fill="#FF9FCB"
              fillOpacity="0.16"
              stroke="#FF85B8"
              strokeWidth="2"
            />
            <circle cx={dest.x} cy={dest.y} r="3" fill="#FF6FAD" opacity="0.85" />
          </g>
        );
      })()}
      {!editMode && clickRipple && (
        <ellipse
          key={clickRipple.id}
          cx={clickRipple.x}
          cy={clickRipple.y}
          rx="22"
          ry="9"
          fill="none"
          stroke={clickRipple.color}
          strokeWidth="2.4"
          className="click-ripple-ring"
          style={{ pointerEvents: 'none' }}
        />
      )}

      {/* Room Furniture & Interactive Objects Behind Character */}
      {behindCharacter}

      {/* Sriya's Personal Blue iPhone 15 placed on current room's bedside table / desk / counter */}
      {phoneLocation !== 'carrying' && phoneLocation === room.id && (() => {
        const spot = PLACEABLE_PHONE_ROOMS[phoneLocation];
        return (
          <IPhoneSprite
            x={spot.x}
            y={spot.y}
            onClick={() => {
              pickUpPhone();
              setActivePanel('iphone');
              pushToast('📱', 'Sriya picked up her Blue iPhone 15!');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: "Sriya's Blue iPhone 15",
                hint: 'Click to pick up & open iPhone 15 📱',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          />
        );
      })()}

      {/* User-Placed Custom Furniture, Plants, Lights & Wall Art */}
      <PlacedFurnitureLayer roomId={room.id} layerFilter="non-rug" />

      {/* Animated Connected Back & Side Doors — rendered AFTER room walls & decor so doors are NEVER hidden! */}
      {room.doors
        .filter((d) => d.side !== 'bottom' && d.id !== 'exterior-to-living')
        .map((door) => (
          <Door
            key={door.id}
            door={door}
            pal={pal}
            animState={doorAnimStates[door.id] ?? 'closed'}
            isNear={!editMode && nearestDoor?.id === door.id}
            isRouteNext={nextRouteRoom === door.targetRoom}
            showHotspots={showHotspots}
            onClickDoor={approachAndUseDoor}
            onHover={setTooltip}
          />
        ))}

      {/* Seasonal Occasion Decorative Garland Banner */}
      {seasonMeta && seasonMeta.id !== 'none' && (
        <g style={{ pointerEvents: 'none' }}>
          <path d="M 180 56 Q 720 112 1260 56" fill="none" stroke="#FF9FCB" strokeWidth="4" strokeDasharray="8 6" />
          <rect x="520" y="54" width="400" height="28" rx="14" fill="#FFF8F5" fillOpacity="0.92" stroke="#FF6FAD" strokeWidth="2" />
          <text
            x="720"
            y="72"
            textAnchor="middle"
            fill="#303B60"
            fontFamily="'Silkscreen', monospace"
            fontSize="10"
          >
            {seasonMeta.bannerText}
          </text>
        </g>
      )}

      {/* Active Social NPC Visitors in Living Room, Home Theatre, or Rooftop */}
      {(room.id === 'living' || room.id === 'theatre' || room.id === 'rooftop') &&
        activeVisitors.map((vid, idx) => {
          const npc = NPC_VISITORS.find((n) => n.id === vid);
          if (!npc) return null;
          return (
            <NpcVisitorSprite
              key={npc.id}
              npc={npc}
              x={310 + idx * 145}
              y={748}
              onClick={() => pushToast('💬', `${npc.name}: "${npc.greeting}"`)}
            />
          );
        })}

      {/* Controllable Free-Roaming Chibi Female Pixel-Art Protagonist (Sriya — Clean, zero overlapping nameplates!) */}
      {!hideCharacter && (
        <PlayerCharacter
          x={state.character.x}
          y={state.character.y + characterOffsetY}
          facing={state.character.facing}
          pose={state.character.pose}
          isRunning={isSprinting}
          showNameTag={false}
          carryingPhone={isCarryingPhone}
        />
      )}

      {/* Single Clean Contextual Interaction Prompt at Exterior Main Door (only when close!) */}
      {!editMode && room.id === 'exterior' && nearestDoor?.id === 'exterior-to-living' && (
        <g
          transform="translate(720, 614)"
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={() => approachAndUseDoor(nearestDoor)}
        >
          <rect
            x="-136"
            y="-16"
            width="272"
            height="30"
            rx="15"
            fill="#1E254D"
            fillOpacity="0.96"
            stroke="#FF9FCB"
            strokeWidth="2.2"
          />
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fill="#FFFDF9"
            fontFamily="'Silkscreen', monospace"
            fontSize="8.8"
          >
            OPEN APARTMENT DOOR ♡
          </text>
        </g>
      )}

      {/* Foreground Furniture Elements */}
      {inFrontOfCharacter}

      {/* Bottom Exit Threshold Doors */}
      {room.doors
        .filter((d) => d.side === 'bottom')
        .map((door) => (
          <Door
            key={door.id}
            door={door}
            pal={pal}
            animState={doorAnimStates[door.id] ?? 'closed'}
            isNear={!editMode && nearestDoor?.id === door.id}
            isRouteNext={nextRouteRoom === door.targetRoom}
            showHotspots={showHotspots}
            onClickDoor={approachAndUseDoor}
            onHover={setTooltip}
          />
        ))}

      {/* Always-Visible Door Room Labels, Floor Plan Route Beacons & Contextual Prompts */}
      <DoorOverlayLayer
        doors={room.doors.filter((d) => d.id !== 'exterior-to-living')}
        doorAnimStates={doorAnimStates}
        nearestDoorId={!editMode ? (nearestDoor?.id ?? null) : null}
        nextRouteRoom={nextRouteRoom}
        isNight={pal.isNight}
        onClickDoor={approachAndUseDoor}
      />

      {/* Proximity Interactive Object or Seated Stand-Up Prompt */}
      {!editMode && activeSeat ? (
        <InteractiveObjectPrompt
          anchor={{
            id: `stand-${activeSeat.id}`,
            x: activeSeat.seatX,
            y: activeSeat.seatY + 34,
            radius: 100,
            prompt: 'Stand Up',
            actionId: '__stand_up__',
          }}
          onActivate={() => standUpFromSeat()}
        />
      ) : (
        !editMode &&
        nearestObject &&
        (!nearestDoor ||
          Math.hypot(state.character.x - nearestObject.x, state.character.y - nearestObject.y) <=
            Math.min(
              Math.hypot(state.character.x - nearestDoor.x, state.character.y - nearestDoor.y),
              Math.hypot(state.character.x - nearestDoor.spawnX, state.character.y - nearestDoor.spawnY)
            )) && (
          <InteractiveObjectPrompt anchor={nearestObject} onActivate={triggerRoomAction} />
        )
      )}

      {/* Custom Per-Room Ambient Lighting Tint */}
      {customStyle.lightingTint !== 'transparent' && (
        <rect
          x="0"
          y="0"
          width="1440"
          height="900"
          fill={customStyle.lightingTint}
          style={{ pointerEvents: 'none' }}
        />
      )}

      {/* Soft Dimming Overlay when Room Lamp is Off */}
      {ambientDim && (
        <rect
          x="0"
          y="0"
          width="1440"
          height="900"
          fill="#151936"
          opacity={pal.isNight ? 0.36 : 0.14}
          style={{ pointerEvents: 'none', transition: 'opacity 0.4s ease' }}
        />
      )}

      {/* Developer-Only Collision Debug Overlay (OFF during normal gameplay) */}
      {debugCollisions && (
        <CollisionDebugOverlay
          walkBounds={room.walkBounds}
          colliders={getRoomActiveColliders(room.id, placedByRoom[room.id] ?? [], true)}
          doors={room.doors}
          anchors={ROOM_INTERACTIVE_ANCHORS[room.id] ?? []}
          playerX={state.character.x}
          playerY={state.character.y}
        />
      )}
    </svg>
  );
};
