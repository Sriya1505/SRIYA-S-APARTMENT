import React, { useMemo } from 'react';
import { DoorOpen, Footprints, Map, Navigation, Route, Zap } from 'lucide-react';
import { useApartment } from '../../context/ApartmentContext';
import { APARTMENT_ROOMS } from '../../data/apartmentData';
import { RoomId } from '../../types/apartment';
import { ROOM_DOOR_THEMES } from '../engine/Door';
import { ModalShell } from '../modals/ModalShell';

interface BlueprintNode {
  id: RoomId;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Spatial Architectural Floor Plan layout aligned to real bidirectional apartment doors.
 * Every connected pair is drawn with a crisp doorway connector and architectural door-swing arc symbol!
 */
const BLUEPRINT_NODES: BlueprintNode[] = [
  // Row 0 — Private Upper Wing & Sky Resort
  { id: 'laundry', x: 26, y: 26, w: 138, h: 74 },
  { id: 'bathroom', x: 188, y: 26, w: 146, h: 74 },
  { id: 'bedroom', x: 358, y: 26, w: 152, h: 74 },
  { id: 'wardrobe', x: 534, y: 26, w: 146, h: 74 },
  { id: 'beauty', x: 704, y: 26, w: 142, h: 74 },

  // Row 1 — Botanical, Study, Central Living Hub, Dev & Cinema
  { id: 'lounge', x: 26, y: 142, w: 138, h: 78 },
  { id: 'garden', x: 188, y: 142, w: 146, h: 78 },
  { id: 'study', x: 358, y: 142, w: 146, h: 78 },
  { id: 'living', x: 528, y: 136, w: 164, h: 90 },
  { id: 'developer', x: 716, y: 142, w: 134, h: 78 },
  { id: 'theatre', x: 874, y: 142, w: 140, h: 78 },

  // Row 2 — Guest Suite, Home Gym, Dining, Kitchen, Balcony & Sky Resort
  { id: 'guest-bedroom', x: 188, y: 262, w: 146, h: 76 },
  { id: 'gym', x: 358, y: 262, w: 138, h: 76 },
  { id: 'dining', x: 520, y: 262, w: 140, h: 76 },
  { id: 'kitchen', x: 684, y: 262, w: 138, h: 76 },
  { id: 'balcony', x: 874, y: 26, w: 140, h: 74 },

  // Row 3 — Front Penthouse Entrance, City Boulevard & Rooftop/Pool
  { id: 'exterior', x: 528, y: 374, w: 164, h: 72 },
  { id: 'city', x: 724, y: 374, w: 156, h: 72 },
  { id: 'rooftop', x: 874, y: 262, w: 140, h: 76 },
  { id: 'pool', x: 902, y: 374, w: 130, h: 72 },
];

const NODE_BY_ID: Record<RoomId, BlueprintNode> = BLUEPRINT_NODES.reduce((acc, n) => {
  acc[n.id] = n;
  return acc;
}, {} as Record<RoomId, BlueprintNode>);

export const ApartmentMapModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const {
    state,
    selectedMapRoom,
    setSelectedMapRoom,
    activeRoute,
    fastTravelToRoom,
  } = useApartment();
  const nextRouteRoom: RoomId | null = activeRoute.length > 1 ? activeRoute[1] : null;
  const isNight = state.timeOfDay === 'night';

  const targetRoom = selectedMapRoom ? APARTMENT_ROOMS[selectedMapRoom] : null;
  const inspectedRoom = targetRoom ?? APARTMENT_ROOMS[state.currentRoom];

  // Build deduplicated undirected doorway connections from APARTMENT_ROOMS
  const doorwayEdges = useMemo(() => {
    const seen = new Set<string>();
    const edges: { a: RoomId; b: RoomId; style: string }[] = [];
    for (const room of Object.values(APARTMENT_ROOMS)) {
      for (const door of room.doors) {
        const pair = [room.id, door.targetRoom].sort().join('--');
        if (seen.has(pair)) continue;
        seen.add(pair);
        edges.push({ a: room.id, b: door.targetRoom, style: door.style ?? 'door' });
      }
    }
    return edges;
  }, []);

  const isEdgeOnRoute = (a: RoomId, b: RoomId): boolean => {
    for (let i = 0; i < activeRoute.length - 1; i++) {
      const r1 = activeRoute[i];
      const r2 = activeRoute[i + 1];
      if ((r1 === a && r2 === b) || (r1 === b && r2 === a)) return true;
    }
    return false;
  };

  return (
    <ModalShell
      title="Sriya's Apartment · APT #15 ♡ Architectural Floor Plan"
      subtitle="Every doorway & room connection is marked — click any room to highlight its entrance in-game!"
      icon={<Map className="w-5 h-5" />}
      theme={isNight ? 'night' : 'day'}
      onClose={onClose}
      maxWidthClass="max-w-5xl"
    >
      {/* Interactive SVG Architectural Blueprint with Doorway Symbols */}
      <div
        className={`rounded-3xl p-3 sm:p-4 border-2 overflow-x-auto ${
          isNight
            ? 'bg-[#1B203D] border-[#CDBBFF]/30'
            : 'bg-gradient-to-br from-[#FFF8F5] via-[#F7EFFF] to-[#EBF6FF] border-[#FF9FCB]/60'
        }`}
      >
        <svg
          viewBox="0 0 1054 468"
          className="w-full min-w-[720px] h-auto select-none"
          role="img"
          aria-label="Interactive apartment floor plan with doorways"
        >
          <defs>
            <pattern id="floorPlanGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke={isNight ? '#333C6B' : '#DFD5F5'}
                strokeWidth="0.7"
                opacity="0.5"
              />
            </pattern>
          </defs>

          <rect x="0" y="0" width="1054" height="468" rx="18" fill="url(#floorPlanGrid)" />

          {/* Connecting Doorway Corridors + Architectural Door-Swing Symbols */}
          {doorwayEdges.map(({ a, b }) => {
            const na = NODE_BY_ID[a];
            const nb = NODE_BY_ID[b];
            if (!na || !nb) return null;
            const ax = na.x + na.w / 2;
            const ay = na.y + na.h / 2;
            const bx = nb.x + nb.w / 2;
            const by = nb.y + nb.h / 2;
            const mx = (ax + bx) / 2;
            const my = (ay + by) / 2;
            const onRoute = isEdgeOnRoute(a, b);
            const touchesCurrent = a === state.currentRoom || b === state.currentRoom;

            return (
              <g key={`edge-${a}-${b}`}>
                <line
                  x1={ax}
                  y1={ay}
                  x2={bx}
                  y2={by}
                  stroke={onRoute ? '#FF5CA3' : touchesCurrent ? '#75BDF5' : isNight ? '#5C699E' : '#B7A9DC'}
                  strokeWidth={onRoute ? 5 : touchesCurrent ? 3.2 : 2.2}
                  strokeDasharray={onRoute ? '8 4' : undefined}
                  opacity={onRoute ? 1 : 0.8}
                />
                {/* Recognizable Architectural Doorway Symbol at Midpoint */}
                <g transform={`translate(${mx}, ${my})`}>
                  <rect
                    x="-9"
                    y="-9"
                    width="18"
                    height="18"
                    rx="5"
                    fill={onRoute ? '#FF5CA3' : '#FFFDF9'}
                    stroke={onRoute ? '#FFFFFF' : '#303B60'}
                    strokeWidth="1.6"
                  />
                  {/* Architectural Quarter-Arc Door Swing Icon */}
                  <line
                    x1="-4"
                    y1="4"
                    x2="-4"
                    y2="-4"
                    stroke={onRoute ? '#FFFFFF' : '#303B60'}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M -4 -4 A 8 8 0 0 1 4 4"
                    fill="none"
                    stroke={onRoute ? '#FFE6F2' : '#FF6FAD'}
                    strokeWidth="1.6"
                  />
                </g>
              </g>
            );
          })}

          {/* Interactive Room Blueprint Nodes */}
          {BLUEPRINT_NODES.map((node) => {
            const room = APARTMENT_ROOMS[node.id];
            const theme = ROOM_DOOR_THEMES[node.id];
            const isCurrent = state.currentRoom === node.id;
            const isSelected = selectedMapRoom === node.id;
            const isOnRoute = activeRoute.includes(node.id) && !isCurrent;
            const isNextDoor = nextRouteRoom === node.id;
            const cx = node.x + node.w / 2;

            return (
              <g
                key={node.id}
                onClick={() =>
                  setSelectedMapRoom(node.id === state.currentRoom ? null : node.id)
                }
                style={{ cursor: 'pointer' }}
              >
                {/* Drop Shadow */}
                <rect
                  x={node.x + 3}
                  y={node.y + 4}
                  width={node.w}
                  height={node.h}
                  rx="14"
                  fill="#1E254D"
                  opacity="0.16"
                />
                {/* Main Room Box */}
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx="14"
                  fill={
                    isCurrent
                      ? '#FFE0F0'
                      : isSelected
                      ? '#FFD2E9'
                      : isOnRoute
                      ? '#E5F4FF'
                      : isNight
                      ? '#283057'
                      : '#FFFFFF'
                  }
                  stroke={
                    isCurrent || isSelected
                      ? '#FF5CA3'
                      : isNextDoor
                      ? '#5BA4E6'
                      : theme?.accent ?? '#CDBBFF'
                  }
                  strokeWidth={isCurrent || isSelected || isNextDoor ? 3.2 : 2.2}
                />

                {/* Top Room Color Bar */}
                <rect
                  x={node.x + 10}
                  y={node.y + 7}
                  width={node.w - 20}
                  height="5"
                  rx="2.5"
                  fill={theme?.accent ?? '#FF9FCB'}
                />

                {/* Status Badge (HERE / NEXT / TARGET / DOOR COUNT) */}
                {isCurrent ? (
                  <>
                    <rect x={node.x + node.w - 48} y={node.y + 15} width="40" height="14" rx="7" fill="#1E254D" />
                    <text x={node.x + node.w - 28} y={node.y + 24.5} textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="6.5">
                      HERE
                    </text>
                  </>
                ) : isSelected ? (
                  <>
                    <rect x={node.x + node.w - 56} y={node.y + 15} width="48" height="14" rx="7" fill="#FF5CA3" />
                    <text x={node.x + node.w - 32} y={node.y + 24.5} textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="6.5">
                      TARGET
                    </text>
                  </>
                ) : isNextDoor ? (
                  <>
                    <rect x={node.x + node.w - 50} y={node.y + 15} width="42" height="14" rx="7" fill="#5BA4E6" />
                    <text x={node.x + node.w - 29} y={node.y + 24.5} textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="6.5">
                      NEXT
                    </text>
                  </>
                ) : null}

                {/* Icon & Crisp Room Name */}
                <text x={node.x + 14} y={node.y + 34} fontSize="15">
                  {room.icon}
                </text>
                <text
                  x={cx}
                  y={node.y + 50}
                  textAnchor="middle"
                  fill={isNight && !isCurrent && !isSelected && !isOnRoute ? '#FFF8F5' : '#1E254D'}
                  fontFamily="'Silkscreen', monospace"
                  fontSize="7.4"
                >
                  {(theme?.label ?? room.shortName.toUpperCase()).slice(0, 15)}
                </text>
                <text
                  x={cx}
                  y={node.y + 64}
                  textAnchor="middle"
                  fill={isNight && !isCurrent && !isSelected && !isOnRoute ? '#A8D8FF' : '#6A739C'}
                  fontFamily="sans-serif"
                  fontSize="9"
                  fontWeight="600"
                >
                  🚪 {room.doors.length} {room.doors.length === 1 ? 'door' : 'doors'}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Legend Row */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] opacity-80">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1 font-semibold">
              <DoorOpen className="w-3.5 h-3.5 text-[#FF6FAD]" /> Door Symbol = Connected Doorway
            </span>
            <span className="flex items-center gap-1 font-semibold">
              <Navigation className="w-3.5 h-3.5 text-[#5BA4E6]" /> Click any room to highlight its entrance in-game
            </span>
          </div>
          <span className="font-pixel text-[8.5px] text-[#FF6FAD]">ALL 20 ROOMS · BIDIRECTIONAL DOORS</span>
        </div>
      </div>

      {/* Connected Doorways Inspector + Route Highlighting / Walk There / Fast Travel */}
      <div className="mt-4 rounded-2xl p-4 bg-gradient-to-r from-[#FF9FCB]/20 via-[#CDBBFF]/20 to-[#A8D8FF]/20 border border-[#FF9FCB]/50 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="font-pixel text-[9.5px] text-[#FF6FAD] flex items-center gap-1.5">
              <Route className="w-3.5 h-3.5" />
              {targetRoom && targetRoom.id !== state.currentRoom
                ? `HIGHLIGHTED WALKING ROUTE TO ${targetRoom.name.toUpperCase()}`
                : `CURRENT ROOM: ${inspectedRoom.name.toUpperCase()}`}
            </div>
            {targetRoom && targetRoom.id !== state.currentRoom ? (
              <div className="text-xs sm:text-sm font-bold mt-1">
                {activeRoute
                  .map((id) => `${APARTMENT_ROOMS[id].icon} ${ROOM_DOOR_THEMES[id]?.label ?? APARTMENT_ROOMS[id].shortName}`)
                  .join('  →  ')}
              </div>
            ) : (
              <p className="text-xs opacity-85 mt-1">
                Click any room on the Floor Plan above to highlight the exact door leading there!
              </p>
            )}
          </div>

          {targetRoom && targetRoom.id !== state.currentRoom && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[9.5px] flex items-center gap-1.5 hover:brightness-105 shadow-sm"
              >
                <Footprints className="w-3.5 h-3.5" />
                Highlight Door &amp; Walk
              </button>
              <button
                type="button"
                onClick={() => fastTravelToRoom(targetRoom.id)}
                className="px-3 py-2 rounded-xl bg-[#CDBBFF]/40 hover:bg-[#CDBBFF]/65 font-pixel text-[9.5px] flex items-center gap-1"
              >
                <Zap className="w-3.5 h-3.5 text-[#FF6FAD]" />
                Fast Travel
              </button>
            </div>
          )}
        </div>

        {/* Exact Doorways List for Inspected Room */}
        <div className="pt-2 border-t border-current/10 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase opacity-75 mr-1">
            {inspectedRoom.shortName} Doors:
          </span>
          {inspectedRoom.doors.map((door) => {
            const dTheme = ROOM_DOOR_THEMES[door.targetRoom];
            return (
              <button
                key={door.id}
                type="button"
                onClick={() => setSelectedMapRoom(door.targetRoom === state.currentRoom ? null : door.targetRoom)}
                className="px-2.5 py-1 rounded-full bg-white/90 text-[#263052] border text-[10px] font-bold flex items-center gap-1.5 hover:scale-105 transition"
                style={{ borderColor: dTheme?.accent ?? '#FF9FCB' }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: dTheme?.accent ?? '#FF9FCB' }}
                />
                {dTheme?.label ?? door.label} ({door.side})
              </button>
            );
          })}
        </div>
      </div>
    </ModalShell>
  );
};
