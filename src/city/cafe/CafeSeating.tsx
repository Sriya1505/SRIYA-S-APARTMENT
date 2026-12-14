import React from 'react';
import { ActiveCafeOrder } from './CafeData';

export interface CafeSeatSpot {
  id: string;
  label: string;
  kind: 'table' | 'sofa' | 'booth' | 'window';
  seatX: number;
  seatY: number;
  standX: number;
  standY: number;
  tableItemX: number;
  tableItemY: number;
  friendX: number;
  friendY: number;
}

export const CAFE_SEAT_SPOTS: CafeSeatSpot[] = [
  {
    id: 'table-left',
    label: 'Round Marble Table',
    kind: 'table',
    seatX: 204,
    seatY: 742,
    standX: 204,
    standY: 794,
    tableItemX: 258,
    tableItemY: 734,
    friendX: 312,
    friendY: 742,
  },
  {
    id: 'sofa-center',
    label: 'Cozy Lavender Café Sofa',
    kind: 'sofa',
    seatX: 474,
    seatY: 744,
    standX: 474,
    standY: 800,
    tableItemX: 500,
    tableItemY: 766,
    friendX: 534,
    friendY: 744,
  },
  {
    id: 'booth-right',
    label: 'Plush Pink Café Booth',
    kind: 'booth',
    seatX: 988,
    seatY: 736,
    standX: 988,
    standY: 794,
    tableItemX: 1054,
    tableItemY: 730,
    friendX: 1118,
    friendY: 736,
  },
  {
    id: 'window-1',
    label: 'Window-Side Seat 1',
    kind: 'window',
    seatX: 1148,
    seatY: 644,
    standX: 1148,
    standY: 688,
    tableItemX: 1148,
    tableItemY: 604,
    friendX: 1252,
    friendY: 644,
  },
  {
    id: 'window-2',
    label: 'Window-Side Seat 2',
    kind: 'window',
    seatX: 1252,
    seatY: 644,
    standX: 1252,
    standY: 688,
    tableItemX: 1252,
    tableItemY: 604,
    friendX: 1148,
    friendY: 644,
  },
];

interface CafeSeatingProps {
  activeSeatId: string | null;
  placedOrder: ActiveCafeOrder | null;
  invitedFriendName: string | null;
  onSelectSeat: (seat: CafeSeatSpot) => void;
}

export const CafeSeating: React.FC<CafeSeatingProps> = ({
  activeSeatId,
  placedOrder,
  invitedFriendName,
  onSelectSeat,
}) => {
  const activeSeat = CAFE_SEAT_SPOTS.find((s) => s.id === activeSeatId) ?? null;

  return (
    <g className="pixel-crisp">
      {/* ==================== 1. WINDOW-SIDE BAR COUNTER & STOOLS (RIGHT WALL) ==================== */}
      <g>
        {/* Long Oak Window-Side Seating Bar */}
        <rect x="1086" y="592" width="236" height="24" rx="6" fill="#E8C39E" stroke="#303B60" strokeWidth="2" />
        <rect x="1094" y="596" width="220" height="8" rx="3" fill="#FFF8F5" opacity="0.6" />
        {/* Tiny Bud Vases on Window Bar */}
        <rect x="1194" y="576" width="14" height="16" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
        <circle cx="1201" cy="570" r="6" fill="#FFE6F2" />
        <circle cx="1201" cy="570" r="2.5" fill="#FF6FAD" />

        {/* Two Clickable Window-Side Chairs */}
        {[CAFE_SEAT_SPOTS[3], CAFE_SEAT_SPOTS[4]].map((seat) => (
          <g
            key={seat.id}
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => onSelectSeat(seat)}
          >
            <rect
              x={seat.seatX - 24}
              y={seat.seatY - 22}
              width="48"
              height="32"
              rx="10"
              fill={activeSeatId === seat.id ? '#FF6FAD' : '#FF9FCB'}
              stroke="#303B60"
              strokeWidth="1.8"
            />
            <rect x={seat.seatX - 18} y={seat.seatY - 16} width="36" height="18" rx="6" fill="#FFF8F5" />
            <rect x={seat.seatX - 14} y={seat.seatY + 10} width="6" height="16" fill="#303B60" />
            <rect x={seat.seatX + 8} y={seat.seatY + 10} width="6" height="16" fill="#303B60" />
          </g>
        ))}
      </g>

      {/* ==================== 2. LEFT ROUND MARBLE TABLE & TWO PASTEL CHAIRS ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onSelectSeat(CAFE_SEAT_SPOTS[0])}
      >
        {/* Cozy Pastel Rug Underneath */}
        <ellipse cx="258" cy="752" rx="112" ry="44" fill="#FFE6F2" opacity="0.82" />
        {/* Left & Right Pastel Chairs */}
        <rect x="176" y="714" width="48" height="44" rx="12" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.8" />
        <rect x="184" y="722" width="32" height="24" rx="6" fill="#FFF8F5" />
        <rect x="292" y="714" width="48" height="44" rx="12" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.8" />
        <rect x="300" y="722" width="32" height="24" rx="6" fill="#FFF8F5" />
        {/* Small Round Marble Table */}
        <rect x="252" y="748" width="12" height="28" fill="#E8C58E" stroke="#303B60" strokeWidth="1.4" />
        <ellipse cx="258" cy="740" rx="44" ry="22" fill="#FFFDF9" stroke="#303B60" strokeWidth="2" />
        <ellipse cx="258" cy="738" rx="34" ry="15" fill="#FFF5FA" />
        {/* Mini Pink Flower Vase */}
        <circle cx="242" cy="732" r="5" fill="#FF9FCB" />
        <circle cx="242" cy="728" r="3" fill="#FFFDF9" />
      </g>

      {/* ==================== 3. COZY LAVENDER SOFA & LOW COFFEE TABLE (CENTER-LEFT) ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onSelectSeat(CAFE_SEAT_SPOTS[1])}
      >
        <rect x="406" y="710" width="188" height="84" rx="22" fill="#F3EBFF" opacity="0.82" />
        {/* Plush Lavender Sofa */}
        <rect x="424" y="694" width="152" height="58" rx="14" fill="#CDBBFF" stroke="#303B60" strokeWidth="2" />
        <rect x="436" y="704" width="128" height="36" rx="8" fill="#EFE6FF" />
        {/* Plush Cushions */}
        <rect x="444" y="708" width="28" height="22" rx="6" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.1" />
        <rect x="528" y="708" width="28" height="22" rx="6" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.1" />
        {/* Low Oak Café Table */}
        <rect x="454" y="756" width="92" height="26" rx="8" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.8" />
      </g>

      {/* ==================== 4. COMFORTABLE BLUSH-PINK CAFÉ BOOTH (BOTTOM-RIGHT) ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onSelectSeat(CAFE_SEAT_SPOTS[2])}
      >
        <rect x="928" y="702" width="250" height="92" rx="22" fill="#FFF0F7" opacity="0.86" />
        {/* Left & Right Upholstered Booth Benches */}
        <rect x="954" y="704" width="58" height="62" rx="14" fill="#FF9FCB" stroke="#303B60" strokeWidth="2" />
        <rect x="962" y="714" width="42" height="38" rx="8" fill="#FFE6F2" />
        <rect x="1096" y="704" width="58" height="62" rx="14" fill="#FF9FCB" stroke="#303B60" strokeWidth="2" />
        <rect x="1104" y="714" width="42" height="38" rx="8" fill="#FFE6F2" />
        {/* Booth Dining Table */}
        <rect x="1018" y="712" width="72" height="54" rx="8" fill="#E8C39E" stroke="#303B60" strokeWidth="2" />
        <rect x="1024" y="718" width="60" height="42" rx="5" fill="#FFF8EC" />
        {/* Table Candle & Flower */}
        <circle cx="1054" cy="726" r="5" fill="#FFD166" className="animate-twinkle" />
      </g>

      {/* ==================== 5. INVITED FRIEND NPC SITTING WITH SRIYA ==================== */}
      {activeSeat && invitedFriendName && (
        <g style={{ pointerEvents: 'none' }}>
          <rect
            x={activeSeat.friendX - 18}
            y={activeSeat.friendY - 56}
            width="36"
            height="34"
            rx="10"
            fill="#5B3A29"
            stroke="#303B60"
            strokeWidth="1.5"
          />
          <rect
            x={activeSeat.friendX - 12}
            y={activeSeat.friendY - 48}
            width="24"
            height="20"
            rx="6"
            fill="#FFE0C8"
          />
          <circle cx={activeSeat.friendX - 5} cy={activeSeat.friendY - 38} r="2" fill="#303B60" />
          <circle cx={activeSeat.friendX + 5} cy={activeSeat.friendY - 38} r="2" fill="#303B60" />
          <rect
            x={activeSeat.friendX - 16}
            y={activeSeat.friendY - 24}
            width="32"
            height="28"
            rx="8"
            fill="#A8D8FF"
            stroke="#303B60"
            strokeWidth="1.5"
          />
          <rect
            x={activeSeat.friendX - 58}
            y={activeSeat.friendY - 82}
            width="116"
            height="20"
            rx="10"
            fill="#FFFFFF"
            stroke="#FF9FCB"
            strokeWidth="1.4"
          />
          <text
            x={activeSeat.friendX}
            y={activeSeat.friendY - 69}
            textAnchor="middle"
            fill="#303B60"
            fontFamily="sans-serif"
            fontSize="8"
            fontWeight="bold"
          >
            {invitedFriendName}: So fun here! ♡
          </text>
        </g>
      )}

      {/* ==================== 6. PLACED ORDER VISUALLY ON SRIYA'S TABLE ==================== */}
      {activeSeat && placedOrder && placedOrder.bitesLeft > 0 && (
        <g style={{ pointerEvents: 'none' }}>
          <ellipse
            cx={activeSeat.tableItemX}
            cy={activeSeat.tableItemY + 4}
            rx="18"
            ry="8"
            fill="#FFFDF9"
            stroke="#FF9FCB"
            strokeWidth="1.4"
          />
          {placedOrder.item.isDrink ? (
            <g>
              <rect
                x={activeSeat.tableItemX - 7}
                y={activeSeat.tableItemY - 14}
                width="14"
                height="18"
                rx="3"
                fill={placedOrder.item.liquidColor}
                stroke="#303B60"
                strokeWidth="1.3"
              />
              <rect
                x={activeSeat.tableItemX - 8}
                y={activeSeat.tableItemY - 16}
                width="16"
                height="5"
                rx="2"
                fill={placedOrder.item.foamColor}
                stroke="#303B60"
                strokeWidth="1"
              />
              <line
                x1={activeSeat.tableItemX + 3}
                y1={activeSeat.tableItemY - 23}
                x2={activeSeat.tableItemX + 1}
                y2={activeSeat.tableItemY - 15}
                stroke="#FF6FAD"
                strokeWidth="2.2"
              />
            </g>
          ) : (
            <text
              x={activeSeat.tableItemX}
              y={activeSeat.tableItemY + 4}
              textAnchor="middle"
              fontSize="16"
            >
              {placedOrder.item.emoji}
            </text>
          )}
        </g>
      )}
    </g>
  );
};
