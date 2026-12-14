import React from 'react';
import {
  APARTMENT_FOOT_SPEC,
  FootBoxSpec,
  getCharacterFootBox,
} from '../character/CharacterCollision';
import { RectCollider, RoomInteractiveAnchor, WalkBounds } from './collisionSystem';

export interface DebugDoorZone {
  id: string;
  label: string;
  x: number;
  y: number;
  spawnX: number;
  spawnY: number;
}

interface CollisionDebugOverlayProps {
  walkBounds: WalkBounds;
  colliders: RectCollider[];
  doors: DebugDoorZone[];
  anchors?: RoomInteractiveAnchor[];
  playerX: number;
  playerY: number;
  footSpec?: FootBoxSpec;
  legendOffsetX?: number;
  legendOffsetY?: number;
}

/**
 * Developer-only SVG visualization overlay for collision debugging.
 * Strictly pointer-events: none and hidden during normal gameplay unless enabled
 * in Settings -> Developer Settings -> Collision Debug Mode.
 *
 * Color Key:
 * - Emerald green dashed: Room walkable floor bounds
 * - Red solid fill: Static solid obstacles (walls, counters, built-in furniture)
 * - Orange solid fill: User-placed solid Edit-Mode furniture
 * - Mint dotted outline: Non-blocking / passable placed decor
 * - Sky blue zones: Doorway trigger & spawn clearance zones
 * - Amber dashed circles: Non-blocking interaction zones
 * - Hot pink box: Player foot collision box & (x, y) anchor
 */
export const CollisionDebugOverlay: React.FC<CollisionDebugOverlayProps> = ({
  walkBounds,
  colliders,
  doors,
  anchors = [],
  playerX,
  playerY,
  footSpec = APARTMENT_FOOT_SPEC,
  legendOffsetX = 24,
  legendOffsetY = 66,
}) => {
  const footBox = getCharacterFootBox(playerX, playerY, footSpec);

  return (
    <g style={{ pointerEvents: 'none' }} aria-hidden="true">
      {/* 1. Room Walkable Bounds (Emerald Green) */}
      <rect
        x={walkBounds.minX}
        y={walkBounds.minY}
        width={walkBounds.maxX - walkBounds.minX}
        height={walkBounds.maxY - walkBounds.minY}
        fill="#10B981"
        fillOpacity="0.08"
        stroke="#10B981"
        strokeWidth="2.5"
        strokeDasharray="10 6"
      />

      {/* 2. Non-Blocking Interaction Zones (Amber Dashed Circles) */}
      {anchors.map((a) => (
        <g key={`dbg-act-${a.id}`}>
          <circle
            cx={a.x}
            cy={a.y}
            r={a.radius}
            fill="#F59E0B"
            fillOpacity="0.06"
            stroke="#F59E0B"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
          <circle cx={a.x} cy={a.y} r="3" fill="#F59E0B" />
        </g>
      ))}

      {/* 3. Doorway Clearance & Transition Zones (Sky Blue) */}
      {doors.map((d) => (
        <g key={`dbg-door-${d.id}`}>
          <rect
            x={d.spawnX - 46}
            y={d.spawnY - 38}
            width="92"
            height="74"
            rx="8"
            fill="#0EA5E9"
            fillOpacity="0.16"
            stroke="#0EA5E9"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <line
            x1={d.x}
            y1={d.y}
            x2={d.spawnX}
            y2={d.spawnY}
            stroke="#0EA5E9"
            strokeWidth="1.5"
          />
          <circle cx={d.spawnX} cy={d.spawnY} r="4" fill="#0284C7" />
          <text
            x={d.spawnX}
            y={d.spawnY - 42}
            textAnchor="middle"
            fill="#0369A1"
            fontFamily="monospace"
            fontSize="10"
            fontWeight="bold"
          >
            DOOR: {d.label}
          </text>
        </g>
      ))}

      {/* 4. Solid & Non-Blocking Object Colliders (Red / Orange / Mint) */}
      {colliders.map((c) => {
        const isNonBlocking = Boolean(c.nonBlocking);
        const isPlaced = c.category === 'placed-solid' || c.category === 'placed-walkthrough';
        const stroke = isNonBlocking ? '#14B8A6' : isPlaced ? '#F97316' : '#EF4444';
        const fill = isNonBlocking ? '#14B8A6' : isPlaced ? '#F97316' : '#EF4444';
        return (
          <g key={`dbg-col-${c.id}`}>
            <rect
              x={c.x}
              y={c.y}
              width={c.w}
              height={c.h}
              fill={fill}
              fillOpacity={isNonBlocking ? 0.08 : 0.24}
              stroke={stroke}
              strokeWidth="2"
              strokeDasharray={isNonBlocking ? '4 4' : undefined}
            />
            <text
              x={c.x + c.w / 2}
              y={c.y + Math.min(13, c.h / 2 + 4)}
              textAnchor="middle"
              fill={isNonBlocking ? '#0F766E' : '#7F1D1D'}
              fontFamily="monospace"
              fontSize="9"
              fontWeight="bold"
            >
              {c.label}
            </text>
          </g>
        );
      })}

      {/* 5. Player Foot Collision Box (Hot Pink) */}
      <g>
        <rect
          x={footBox.left}
          y={footBox.top}
          width={footBox.right - footBox.left}
          height={footBox.bottom - footBox.top}
          fill="#EC4899"
          fillOpacity="0.32"
          stroke="#DB2777"
          strokeWidth="2.5"
        />
        <line
          x1={playerX - 6}
          y1={playerY}
          x2={playerX + 6}
          y2={playerY}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <line
          x1={playerX}
          y1={playerY - 6}
          x2={playerX}
          y2={playerY + 6}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <rect
          x={playerX - 58}
          y={footBox.bottom + 4}
          width="116"
          height="16"
          rx="4"
          fill="#1E2448"
          fillOpacity="0.88"
        />
        <text
          x={playerX}
          y={footBox.bottom + 15}
          textAnchor="middle"
          fill="#FFF8F5"
          fontFamily="monospace"
          fontSize="9"
          fontWeight="bold"
        >
          SRIYA ({Math.round(playerX)}, {Math.round(playerY)})
        </text>
      </g>

      {/* 6. Compact Color Legend */}
      <g transform={`translate(${legendOffsetX}, ${legendOffsetY})`}>
        <rect
          x="0"
          y="0"
          width="244"
          height="92"
          rx="10"
          fill="#181D38"
          fillOpacity="0.88"
          stroke="#FF9FCB"
          strokeWidth="1.5"
        />
        <text x="10" y="16" fill="#FF9FCB" fontFamily="monospace" fontSize="10" fontWeight="bold">
          COLLISION DEBUG MODE
        </text>
        <text x="10" y="32" fill="#34D399" fontFamily="monospace" fontSize="9">
          ■ Green: Walkable Room Bounds
        </text>
        <text x="10" y="45" fill="#F87171" fontFamily="monospace" fontSize="9">
          ■ Red/Orange: Solid Furniture
        </text>
        <text x="10" y="58" fill="#38BDF8" fontFamily="monospace" fontSize="9">
          ■ Blue: Door Zones · Amber: Prompts
        </text>
        <text x="10" y="71" fill="#2DD4BF" fontFamily="monospace" fontSize="9">
          ■ Mint Dashed: Passable Decor
        </text>
        <text x="10" y="84" fill="#F472B6" fontFamily="monospace" fontSize="9">
          ■ Pink: Sriya Foot Box ({footBox.right - footBox.left}×{footBox.bottom - footBox.top})
        </text>
      </g>
    </g>
  );
};
