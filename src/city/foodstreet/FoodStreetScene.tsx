import React from 'react';
import { RectCollider } from '../../engine/collisionSystem';
import { CharacterFacing } from '../../types/apartment';
import {
  FOOD_STALLS,
  FoodInventoryItem,
  FoodStallSpec,
  FoodStreetEventMode,
} from './foodStreetData';

export const FOOD_STREET_WORLD_W = 3200;
export const FOOD_STREET_WORLD_H = 900;

export interface DiningSeatSpec {
  id: string;
  label: string;
  seatX: number;
  seatY: number;
  standX: number;
  standY: number;
  facing: CharacterFacing;
}

export interface DiningTableSpec {
  id: string;
  name: string;
  themeLabel: string;
  x: number;
  y: number;
  w: number;
  h: number;
  isSheltered?: boolean;
  collider: RectCollider;
  seats: DiningSeatSpec[];
  friendSeat: { x: number; y: number };
  platePos: { x: number; y: number };
}

export const DINING_TABLES: DiningTableSpec[] = [
  {
    id: 'garden-table',
    name: 'Outdoor Garden Dining',
    themeLabel: 'GARDEN DINING',
    x: 130,
    y: 682,
    w: 170,
    h: 82,
    collider: { id: 'fs-col-garden', label: 'Outdoor Garden Table', x: 146, y: 702, w: 138, h: 48 },
    seats: [
      { id: 'gt-left', label: 'Garden Chair Left', seatX: 156, seatY: 752, standX: 156, standY: 804, facing: 'back' },
      { id: 'gt-right', label: 'Garden Chair Right', seatX: 274, seatY: 752, standX: 274, standY: 804, facing: 'back' },
    ],
    friendSeat: { x: 266, y: 744 },
    platePos: { x: 215, y: 716 },
  },
  {
    id: 'romantic-table',
    name: 'Romantic Fairy-Light Corner',
    themeLabel: 'FAIRY-LIGHT DINING',
    x: 490,
    y: 682,
    w: 164,
    h: 82,
    collider: { id: 'fs-col-romantic', label: 'Romantic Fairy-Light Table', x: 506, y: 702, w: 132, h: 48 },
    seats: [
      { id: 'rt-1', label: 'Candlelight Seat Left', seatX: 522, seatY: 752, standX: 522, standY: 804, facing: 'back' },
      { id: 'rt-2', label: 'Candlelight Seat Right', seatX: 622, seatY: 752, standX: 622, standY: 804, facing: 'back' },
    ],
    friendSeat: { x: 618, y: 744 },
    platePos: { x: 572, y: 716 },
  },
  {
    id: 'cafe-two-top',
    name: 'Cozy Two-Person Café Table',
    themeLabel: 'COZY CAFÉ TABLE',
    x: 840,
    y: 686,
    w: 148,
    h: 78,
    collider: { id: 'fs-col-cafe2', label: 'Cozy Café Table', x: 856, y: 704, w: 116, h: 46 },
    seats: [
      { id: 'c2-1', label: 'Bistro Seat A', seatX: 870, seatY: 752, standX: 870, standY: 804, facing: 'back' },
      { id: 'c2-2', label: 'Bistro Seat B', seatX: 958, seatY: 752, standX: 958, standY: 804, facing: 'back' },
    ],
    friendSeat: { x: 954, y: 744 },
    platePos: { x: 914, y: 718 },
  },
  {
    id: 'group-table',
    name: 'Large Group Dining Table',
    themeLabel: 'GROUP BANQUET',
    x: 1160,
    y: 680,
    w: 230,
    h: 84,
    collider: { id: 'fs-col-group', label: 'Group Banquet Table', x: 1176, y: 700, w: 198, h: 48 },
    seats: [
      { id: 'gr-1', label: 'Banquet Seat 1', seatX: 1200, seatY: 754, standX: 1200, standY: 806, facing: 'back' },
      { id: 'gr-2', label: 'Banquet Seat 2', seatX: 1275, seatY: 754, standX: 1275, standY: 806, facing: 'back' },
      { id: 'gr-3', label: 'Banquet Seat 3', seatX: 1350, seatY: 754, standX: 1350, standY: 806, facing: 'back' },
    ],
    friendSeat: { x: 1338, y: 746 },
    platePos: { x: 1275, y: 714 },
  },
  {
    id: 'japanese-seating',
    name: 'Japanese Tatami Seating',
    themeLabel: 'JAPANESE TATAMI',
    x: 1740,
    y: 682,
    w: 186,
    h: 84,
    collider: { id: 'fs-col-jp', label: 'Japanese Chabudai Table', x: 1764, y: 704, w: 138, h: 44 },
    seats: [
      { id: 'jp-1', label: 'Sakura Floor Cushion Left', seatX: 1780, seatY: 754, standX: 1780, standY: 806, facing: 'back' },
      { id: 'jp-2', label: 'Sky Floor Cushion Right', seatX: 1886, seatY: 754, standX: 1886, standY: 806, facing: 'back' },
    ],
    friendSeat: { x: 1880, y: 746 },
    platePos: { x: 1833, y: 718 },
  },
  {
    id: 'sofa-lounge',
    name: 'Pastel Sofa Dining Lounge',
    themeLabel: 'PASTEL SOFA LOUNGE',
    x: 2095,
    y: 680,
    w: 196,
    h: 84,
    collider: { id: 'fs-col-sofa', label: 'Pastel Sofa Table', x: 2112, y: 702, w: 162, h: 46 },
    seats: [
      { id: 'sf-1', label: 'Plush Blush Sofa Left', seatX: 2145, seatY: 752, standX: 2145, standY: 806, facing: 'back' },
      { id: 'sf-2', label: 'Plush Sky Sofa Right', seatX: 2245, seatY: 752, standX: 2245, standY: 806, facing: 'back' },
    ],
    friendSeat: { x: 2238, y: 744 },
    platePos: { x: 2193, y: 718 },
  },
  {
    id: 'rooftop-deck',
    name: 'Rooftop-Style Skyline Deck',
    themeLabel: 'SKYLINE DECK',
    x: 2465,
    y: 680,
    w: 186,
    h: 84,
    collider: { id: 'fs-col-deck', label: 'Skyline Deck Table', x: 2482, y: 702, w: 152, h: 46 },
    seats: [
      { id: 'dk-1', label: 'Deck Bench Left', seatX: 2510, seatY: 752, standX: 2510, standY: 806, facing: 'back' },
      { id: 'dk-2', label: 'Deck Bench Right', seatX: 2606, seatY: 752, standX: 2606, standY: 806, facing: 'back' },
    ],
    friendSeat: { x: 2600, y: 744 },
    platePos: { x: 2558, y: 716 },
  },
  {
    id: 'covered-pavilion',
    name: 'Covered Rain-Shelter Pavilion',
    themeLabel: 'RAIN PAVILION ☂️',
    x: 2830,
    y: 676,
    w: 220,
    h: 88,
    isSheltered: true,
    collider: { id: 'fs-col-pavilion', label: 'Covered Pavilion Table', x: 2850, y: 702, w: 180, h: 46 },
    seats: [
      { id: 'pv-1', label: 'Sheltered Seat Left', seatX: 2886, seatY: 754, standX: 2886, standY: 808, facing: 'back' },
      { id: 'pv-2', label: 'Sheltered Seat Right', seatX: 2994, seatY: 754, standX: 2994, standY: 808, facing: 'back' },
    ],
    friendSeat: { x: 2986, y: 746 },
    platePos: { x: 2940, y: 718 },
  },
];

export const CENTRAL_FOUNTAIN_COLLIDER: RectCollider = {
  id: 'fs-col-fountain',
  label: 'Sakura Night Market Fountain',
  x: 1506,
  y: 668,
  w: 148,
  h: 84,
};

export const FOOD_STREET_COLLIDERS: RectCollider[] = [
  ...FOOD_STALLS.map((s) => ({
    id: `fs-col-stall-${s.id}`,
    label: s.name,
    x: s.x + 6,
    y: 500,
    w: s.w - 12,
    h: 48,
  })),
  CENTRAL_FOUNTAIN_COLLIDER,
  ...DINING_TABLES.map((t) => t.collider),
];

export interface MarketNpcAgent {
  id: string;
  name: string;
  role: 'Friend' | 'Customer' | 'Couple' | 'Delivery Worker' | 'Market Visitor';
  canInviteToDine?: boolean;
  hairColor: string;
  outfitColor: string;
  accentColor: string;
  skinTone: string;
  x: number;
  y: number;
  waypoints: { x: number; y: number }[];
  waypointIdx: number;
  pauseTimer: number;
  stepPhase: number;
  facingLeft: boolean;
  greeting: string;
  diningQuote: string;
  isCouplePartner?: boolean;
  isDelivery?: boolean;
}

export function createInitialMarketNpcs(): MarketNpcAgent[] {
  return [
    {
      id: 'npc-maya',
      name: 'Maya',
      role: 'Friend',
      canInviteToDine: true,
      hairColor: '#4A2B24',
      outfitColor: '#FF9FCB',
      accentColor: '#FFF0F7',
      skinTone: '#F6CFB6',
      x: 410,
      y: 616,
      waypoints: [
        { x: 260, y: 610 },
        { x: 640, y: 620 },
        { x: 960, y: 616 },
      ],
      waypointIdx: 0,
      pauseTimer: 2,
      stepPhase: 0,
      facingLeft: false,
      greeting: 'Sriya!! The crispy masala dosa and strawberry waffles smell heavenly tonight!',
      diningQuote: 'Sharing fairy-light dinner at Blossom Food Street is the coziest night ever ♡',
    },
    {
      id: 'npc-ananya',
      name: 'Ananya',
      role: 'Friend',
      canInviteToDine: true,
      hairColor: '#2B2233',
      outfitColor: '#A8D8FF',
      accentColor: '#EBF6FF',
      skinTone: '#F2C5A8',
      x: 1860,
      y: 614,
      waypoints: [
        { x: 1790, y: 610 },
        { x: 2180, y: 618 },
        { x: 2540, y: 614 },
      ],
      waypointIdx: 0,
      pauseTimer: 2.5,
      stepPhase: 1,
      facingLeft: true,
      greeting: 'Hey Sriya! I just tried the mango shake and Japanese tatami corner — want to grab a table together?',
      diningQuote: 'This pastel night market feels straight out of a dreamy movie ✨',
    },
    {
      id: 'npc-dev',
      name: 'Dev',
      role: 'Friend',
      canInviteToDine: true,
      hairColor: '#1E254D',
      outfitColor: '#CDBBFF',
      accentColor: '#F3EBFF',
      skinTone: '#E8B899',
      x: 2740,
      y: 620,
      waypoints: [
        { x: 2920, y: 612 },
        { x: 2560, y: 624 },
        { x: 2240, y: 616 },
      ],
      waypointIdx: 0,
      pauseTimer: 2,
      stepPhase: 2,
      facingLeft: false,
      greeting: 'Yo Sriya! Chef Raju’s sizzling noodles and pani puri are unbeatable tonight!',
      diningQuote: 'Best street food feast in Blossom City — save room for a Sakura Sundae!',
    },
    {
      id: 'npc-rohan-delivery',
      name: 'Rohan',
      role: 'Delivery Worker',
      isDelivery: true,
      hairColor: '#262C3F',
      outfitColor: '#58C482',
      accentColor: '#E9FFF4',
      skinTone: '#E6B696',
      x: 1080,
      y: 604,
      waypoints: [
        { x: 1320, y: 598 },
        { x: 600, y: 606 },
        { x: 2150, y: 604 },
      ],
      waypointIdx: 0,
      pauseTimer: 3,
      stepPhase: 0,
      facingLeft: false,
      greeting: 'Picking up fresh takeaway orders from Burger Club & Indian Kitchen — hot delivery on the way!',
      diningQuote: 'Always busy at night market peak hour!',
    },
    {
      id: 'npc-customer-tara',
      name: 'Tara',
      role: 'Customer',
      hairColor: '#5C382B',
      outfitColor: '#FFD166',
      accentColor: '#FFFDF5',
      skinTone: '#F4C8AC',
      x: 980,
      y: 590,
      waypoints: [
        { x: 980, y: 590 },
        { x: 1340, y: 592 },
        { x: 1580, y: 632 },
      ],
      waypointIdx: 0,
      pauseTimer: 4,
      stepPhase: 1,
      facingLeft: false,
      greeting: 'Waiting for my wood-fired Margherita pizza — you can actually see the mozzarella bubbling!',
      diningQuote: 'Love the cherry blossom lanterns!',
    },
    {
      id: 'npc-couple-riya',
      name: 'Riya & Aarav',
      role: 'Couple',
      isCouplePartner: true,
      hairColor: '#4E2E2B',
      outfitColor: '#FF85B8',
      accentColor: '#FFE6F2',
      skinTone: '#F5CBB1',
      x: 562,
      y: 676,
      waypoints: [{ x: 562, y: 676 }],
      waypointIdx: 0,
      pauseTimer: 99,
      stepPhase: 0,
      facingLeft: false,
      greeting: 'The fairy-light romantic dining corner is our favorite date spot in Blossom City ♡',
      diningQuote: 'Cheers under the glowing lanterns!',
    },
    {
      id: 'npc-visitor-kenji',
      name: 'Kenji',
      role: 'Market Visitor',
      hairColor: '#1B223C',
      outfitColor: '#75BDF5',
      accentColor: '#EBF6FF',
      skinTone: '#F5D6C0',
      x: 1580,
      y: 626,
      waypoints: [
        { x: 1470, y: 630 },
        { x: 1690, y: 630 },
        { x: 1840, y: 622 },
      ],
      waypointIdx: 0,
      pauseTimer: 3.5,
      stepPhase: 2,
      facingLeft: false,
      greeting: 'The blend of Japanese night-market lanterns and Indian street food aroma here is magical!',
      diningQuote: 'Snapping photos by the central cherry blossom fountain!',
    },
  ];
}

export function stepMarketNpcs(npcs: MarketNpcAgent[], dtSec: number): MarketNpcAgent[] {
  return npcs.map((npc) => {
    if (npc.waypoints.length <= 1) {
      return { ...npc, stepPhase: npc.stepPhase + dtSec * 2 };
    }
    if (npc.pauseTimer > 0) {
      return {
        ...npc,
        pauseTimer: npc.pauseTimer - dtSec,
        stepPhase: npc.stepPhase + dtSec * 1.5,
      };
    }
    const target = npc.waypoints[npc.waypointIdx];
    const dx = target.x - npc.x;
    const dy = target.y - npc.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 6) {
      return {
        ...npc,
        waypointIdx: (npc.waypointIdx + 1) % npc.waypoints.length,
        pauseTimer: 3 + Math.random() * 2.5,
      };
    }
    const speed = npc.isDelivery ? 76 : 52;
    const step = Math.min(dist, speed * dtSec);
    return {
      ...npc,
      x: npc.x + (dx / dist) * step,
      y: npc.y + (dy / dist) * step,
      facingLeft: dx < -0.5,
      stepPhase: npc.stepPhase + dtSec * 7,
    };
  });
}

interface FoodStallSvgProps {
  stall: FoodStallSpec;
  isNearest: boolean;
  isCookingHere: boolean;
  tick: number;
  isNight: boolean;
  onSelect: (stall: FoodStallSpec) => void;
}

export const FoodStallSvg: React.FC<FoodStallSvgProps> = ({
  stall,
  isNearest,
  isCookingHere,
  tick,
  isNight,
  onSelect,
}) => {
  const { x, w } = stall;
  const cx = x + w / 2;
  const steamShift = (tick % 4) * 3;
  const vendorBob = tick % 2 === 0 ? 0 : -1.5;

  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onSelect(stall);
      }}
      style={{ cursor: 'pointer' }}
    >
      {/* Stall Exterior Drop Shadow */}
      <rect x={x + 6} y="352" width={w} height="196" rx="12" fill="#141830" opacity="0.28" />

      {/* Main Stall Body & Interior Warm Backdrop */}
      <rect
        x={x}
        y="348"
        width={w}
        height="196"
        rx="10"
        fill="#FFF8F5"
        stroke={isNearest || isCookingHere ? '#FF6FAD' : '#263052'}
        strokeWidth={isNearest || isCookingHere ? 3.2 : 2.2}
      />
      <rect x={x + 12} y="410" width={w - 24} height="86" rx="6" fill={isNight ? '#2B244D' : '#3A3159'} />

      {/* Warm Overhead Interior Stall Lighting */}
      <rect x={x + 24} y="414" width={w - 48} height="8" rx="4" fill="#FFE8A3" opacity="0.88" />
      <polygon
        points={`${x + 30},422 ${x + w - 30},422 ${x + w - 12},492 ${x + 12},492`}
        fill="#FFE8A3"
        opacity="0.14"
      />

      {/* Illuminated Hanging Menu Board inside Stall */}
      <rect x={x + 22} y="428" width="90" height="44" rx="5" fill="#1E254D" stroke={stall.accentColor} strokeWidth="1.6" />
      <line x1={x + 30} y1="440" x2={x + 102} y2="440" stroke="#FF9FCB" strokeWidth="2.5" />
      <line x1={x + 30} y1="450" x2={x + 92} y2="450" stroke="#A8D8FF" strokeWidth="2" />
      <line x1={x + 30} y1="460" x2={x + 98} y2="460" stroke="#FFE082" strokeWidth="2" />

      {/* Animated Cooking Station Inside Stall */}
      <rect x={x + w - 112} y="446" width="90" height="44" rx="6" fill="#463E6B" stroke="#A8D8FF" strokeWidth="1.4" />
      <ellipse cx={x + w - 67} cy="470" rx="28" ry="8" fill={isCookingHere ? '#FF8C42' : stall.accentColor} opacity="0.85" />
      <circle cx={x + w - 76} cy={444 - steamShift} r="4.5" fill="#FFFFFF" opacity="0.45" />
      <circle cx={x + w - 56} cy={438 - steamShift} r="5.5" fill="#FFFFFF" opacity="0.38" />

      {/* Animated Vendor NPC behind the Counter */}
      <g transform={`translate(${cx}, ${486 + vendorBob})`}>
        <rect x="-10" y="-22" width="20" height="22" rx="5" fill={stall.vendorOutfit} stroke="#263052" strokeWidth="1.5" />
        {/* White Chef Apron */}
        <rect x="-6" y="-14" width="12" height="14" rx="2" fill="#FFFDF9" />
        <rect x="-9" y="-39" width="18" height="17" rx="6" fill="#F5CCB2" stroke="#263052" strokeWidth="1.5" />
        <rect x="-9" y="-42" width="18" height="7" rx="3.5" fill={stall.vendorHair} />
        {/* Cute Chef Hat */}
        <rect x="-8" y="-50" width="16" height="9" rx="4" fill="#FFFFFF" stroke="#263052" strokeWidth="1.2" />
        <rect x="-4.5" y="-32" width="2.2" height="2.6" rx="1" fill="#1E254D" />
        <rect x="2.3" y="-32" width="2.2" height="2.6" rx="1" fill="#1E254D" />
      </g>

      {/* Front Serving Counter + Glass Display Case */}
      <rect x={x + 6} y="490" width={w - 12} height="54" rx="6" fill={stall.awningB} stroke="#263052" strokeWidth="2" />
      <rect x={x + 12} y="496" width={w - 24} height="12" rx="4" fill={stall.accentColor} opacity="0.85" />
      <text x={cx} y="528" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="7.4">
        {stall.tagline.toUpperCase()}
      </text>

      {/* Striped Pastel Awning Canopy */}
      <rect x={x - 8} y="346" width={w + 16} height="48" rx="8" fill={stall.awningA} stroke="#263052" strokeWidth="2.2" />
      {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
        <rect
          key={idx}
          x={x - 4 + idx * ((w + 8) / 7)}
          y="348"
          width={(w + 8) / 14}
          height="44"
          rx="3"
          fill={stall.awningB}
          opacity="0.85"
        />
      ))}

      {/* Glowing Neon Stall Signboard */}
      <rect
        x={cx - 124}
        y="314"
        width="248"
        height="34"
        rx="12"
        fill="#1E254D"
        stroke={stall.accentColor}
        strokeWidth="2.6"
      />
      <text
        x={cx}
        y="335"
        textAnchor="middle"
        fill="#FFFDF9"
        fontFamily="'Silkscreen', monospace"
        fontSize="10"
      >
        {stall.name.toUpperCase()}
      </text>

      {/* Hanging Glowing Stall Lanterns */}
      {[x + 18, x + w - 18].map((lx) => (
        <g key={lx} transform={`translate(${lx}, ${398 + (tick % 2 === 0 ? 0 : 1)})`}>
          <line x1="0" y1="-6" x2="0" y2="2" stroke="#263052" strokeWidth="1.5" />
          <ellipse cx="0" cy="11" rx="8" ry="10" fill={stall.accentColor} stroke="#263052" strokeWidth="1.4" />
          <ellipse cx="0" cy="11" rx="4" ry="6" fill="#FFF4C2" opacity="0.85" />
        </g>
      ))}

      {/* Contextual Ordering Prompt Right Above Counter */}
      {isNearest && (
        <g style={{ pointerEvents: 'none' }}>
          <rect
            x={cx - 124}
            y="278"
            width="248"
            height="27"
            rx="13"
            fill="#1E254D"
            stroke="#FF9FCB"
            strokeWidth="2"
          />
          <text
            x={cx}
            y="295"
            textAnchor="middle"
            fill="#FFFDF9"
            fontFamily="'Silkscreen', monospace"
            fontSize="7.8"
          >
            ORDER · {stall.name.toUpperCase().slice(0, 14)}
          </text>
        </g>
      )}
    </g>
  );
};

interface DiningTableSvgProps {
  table: DiningTableSpec;
  isNearest: boolean;
  isActiveTable: boolean;
  placedFood: FoodInventoryItem | null;
  eventMode: FoodStreetEventMode;
  tick: number;
  isRaining: boolean;
  onSelect: (table: DiningTableSpec) => void;
}

export const DiningTableSvg: React.FC<DiningTableSvgProps> = ({
  table,
  isNearest,
  isActiveTable,
  placedFood,
  eventMode,
  tick,
  isRaining,
  onSelect,
}) => {
  const { x, y, w, h } = table;
  const cx = x + w / 2;
  const strokeCol = isActiveTable ? '#FF6FAD' : isNearest ? '#75BDF5' : '#263052';

  const clothFill =
    eventMode === 'romantic-dinner'
      ? '#FFD4E7'
      : eventMode === 'birthday-setup'
      ? '#E5DBFF'
      : table.id === 'japanese-seating'
      ? '#E9C89B'
      : table.id === 'sofa-lounge'
      ? '#FFE6F2'
      : table.id === 'covered-pavilion'
      ? '#D9EEFF'
      : '#FFF8F5';

  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onSelect(table);
      }}
      style={{ cursor: 'pointer' }}
    >
      {/* Covered Pavilion Roof for Rainy Weather */}
      {table.isSheltered && (
        <g>
          <rect x={x - 10} y={y - 54} width={w + 20} height="22" rx="10" fill="#A8D8FF" stroke="#263052" strokeWidth="2" opacity="0.92" />
          <line x1={x} y1={y - 34} x2={x} y2={y + h} stroke="#FFFDF9" strokeWidth="5" />
          <line x1={x + w} y1={y - 34} x2={x + w} y2={y + h} stroke="#FFFDF9" strokeWidth="5" />
          {isRaining && (
            <text x={cx} y={y - 40} textAnchor="middle" fill="#1E254D" fontFamily="'Silkscreen', monospace" fontSize="6.8">
              ☂️ DRY SHELTERED SEATING
            </text>
          )}
        </g>
      )}

      {/* Romantic Fairy-Light Arch or Event Bunting */}
      {(table.id === 'romantic-table' || eventMode === 'birthday-setup' || eventMode === 'romantic-dinner') && (
        <g style={{ pointerEvents: 'none' }}>
          <path
            d={`M ${x} ${y + 10} Q ${cx} ${y - 42} ${x + w} ${y + 10}`}
            fill="none"
            stroke="#FFE082"
            strokeWidth="2.5"
            strokeDasharray="6 6"
          />
          {[0.2, 0.4, 0.6, 0.8].map((t, i) => (
            <circle
              key={i}
              cx={x + w * t}
              cy={y - 14 + Math.abs(t - 0.5) * 32}
              r={tick % 2 === i % 2 ? 4 : 3}
              fill={i % 2 === 0 ? '#FF9FCB' : '#FFE082'}
            />
          ))}
        </g>
      )}

      {/* Tatami Floor Mat or Pastel Rug Under Seating */}
      <rect
        x={x - 8}
        y={y + 8}
        width={w + 16}
        height={h - 2}
        rx="16"
        fill={table.id === 'japanese-seating' ? '#D4E8C1' : '#FFE6F2'}
        opacity="0.52"
        stroke={isActiveTable || isNearest ? '#FF6FAD' : '#CDBBFF'}
        strokeWidth="1.5"
      />

      {/* Chairs / Cushions / Pastel Sofa */}
      {table.seats.map((seat) => (
        <g key={seat.id}>
          {table.id === 'japanese-seating' ? (
            <ellipse cx={seat.seatX} cy={seat.seatY - 4} rx="18" ry="10" fill="#FF9FCB" stroke="#263052" strokeWidth="1.5" />
          ) : table.id === 'sofa-lounge' ? (
            <rect x={seat.seatX - 24} y={seat.seatY - 14} width="48" height="22" rx="8" fill="#FF9FCB" stroke="#263052" strokeWidth="1.6" />
          ) : (
            <rect x={seat.seatX - 15} y={seat.seatY - 12} width="30" height="18" rx="6" fill="#A8D8FF" stroke="#263052" strokeWidth="1.5" />
          )}
        </g>
      ))}

      {/* Main Dining Table with Tablecloth & Shadow */}
      <ellipse cx={cx} cy={y + 52} rx={w * 0.44} ry="12" fill="#141830" opacity="0.22" />
      <rect
        x={x + 14}
        y={y + 14}
        width={w - 28}
        height="40"
        rx={table.id === 'cafe-two-top' ? 20 : 10}
        fill={clothFill}
        stroke={strokeCol}
        strokeWidth={isActiveTable || isNearest ? 2.6 : 1.8}
      />

      {/* Flower Vase, Candle & Decorative Tableware */}
      <circle cx={cx} cy={y + 30} r="5.5" fill="#FF9FCB" stroke="#263052" strokeWidth="1.2" />
      <circle cx={cx} cy={y + 26} r={tick % 2 === 0 ? 3 : 2.2} fill="#FFE082" />
      <circle cx={x + 36} cy={y + 34} r="6" fill="#FFFFFF" stroke="#CDBBFF" strokeWidth="1.2" />
      <circle cx={x + w - 36} cy={y + 34} r="6" fill="#FFFFFF" stroke="#A8D8FF" strokeWidth="1.2" />

      {/* Placed Food on Table when Sriya is Dining! */}
      {isActiveTable && placedFood && (
        <g>
          <circle cx={cx - 14} cy={y + 34} r="10" fill="#FFFDF9" stroke="#FF6FAD" strokeWidth="1.8" />
          <circle cx={cx - 14} cy={y + 34} r="6" fill="#FFD166" />
          <circle cx={cx - 14} cy={y + 18 - (tick % 3) * 2} r="3" fill="#FFFFFF" opacity="0.65" />
        </g>
      )}

      {/* Clean Zone Badge Below Table */}
      <rect x={cx - 64} y={y + h - 8} width="128" height="16" rx="8" fill="#1E254D" opacity="0.9" />
      <text x={cx} y={y + h + 3} textAnchor="middle" fill="#FFE6F2" fontFamily="'Silkscreen', monospace" fontSize="6.4">
        {table.themeLabel}
      </text>

      {/* Proximity Sit Prompt */}
      {isNearest && !isActiveTable && (
        <g style={{ pointerEvents: 'none' }}>
          <rect x={cx - 102} y={y - 26} width="204" height="22" rx="11" fill="#1E254D" stroke="#FF9FCB" strokeWidth="1.8" />
          <text x={cx} y={y - 12} textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7">
            SIT · {table.themeLabel}
          </text>
        </g>
      )}
    </g>
  );
};

interface MarketNpcSpriteProps {
  npc: MarketNpcAgent;
  isNearest: boolean;
  isRaining: boolean;
  onTalk: (npc: MarketNpcAgent) => void;
}

export const MarketNpcSprite: React.FC<MarketNpcSpriteProps> = ({
  npc,
  isNearest,
  isRaining,
  onTalk,
}) => {
  const phase = Math.floor(npc.stepPhase) % 4;
  const bob = phase % 2 === 0 ? 0 : -1.5;

  return (
    <g
      transform={`translate(${npc.x}, ${npc.y})`}
      onClick={(e) => {
        e.stopPropagation();
        onTalk(npc);
      }}
      style={{ cursor: 'pointer' }}
    >
      <ellipse cx="0" cy="4" rx="14" ry="4.5" fill="#141830" opacity="0.25" />
      {/* Legs */}
      <rect x="-7" y={-13 + (phase % 2 === 0 ? -1 : 0)} width="5" height="13" rx="2" fill="#263052" />
      <rect x="2" y={-13 + (phase % 2 === 1 ? -1 : 0)} width="5" height="13" rx="2" fill="#263052" />
      {/* Delivery Backpack if Delivery Worker */}
      {npc.isDelivery && (
        <rect x={npc.facingLeft ? 7 : -17} y={-33 + bob} width="10" height="16" rx="3" fill="#FF6FAD" stroke="#263052" strokeWidth="1.3" />
      )}
      {/* Torso */}
      <rect x="-10" y={-32 + bob} width="20" height="20" rx="5" fill={npc.outfitColor} stroke="#263052" strokeWidth="1.5" />
      <rect x="-4" y={-31 + bob} width="8" height="17" fill={npc.accentColor} opacity="0.7" />
      {/* Head */}
      <rect x="-9" y={-50 + bob} width="18" height="18" rx="6" fill={npc.skinTone} stroke="#263052" strokeWidth="1.5" />
      <rect x="-9" y={-52 + bob} width="18" height="7" rx="3.5" fill={npc.hairColor} />
      <rect x="-4.5" y={-42 + bob} width="2.2" height="2.6" rx="1" fill="#1E254D" />
      <rect x="2.3" y={-42 + bob} width="2.2" height="2.6" rx="1" fill="#1E254D" />

      {/* Partner next to Couple NPC */}
      {npc.isCouplePartner && (
        <g transform="translate(24, 0)">
          <ellipse cx="0" cy="4" rx="13" ry="4" fill="#141830" opacity="0.22" />
          <rect x="-9" y={-31} width="18" height="19" rx="5" fill="#A8D8FF" stroke="#263052" strokeWidth="1.5" />
          <rect x="-8.5" y={-49} width="17" height="17" rx="6" fill="#E9BB9C" stroke="#263052" strokeWidth="1.5" />
          <rect x="-8.5" y={-51} width="17" height="7" rx="3.5" fill="#1E254D" />
          <circle cx="-12" cy="-54" r="3" fill="#FF6FAD" />
        </g>
      )}

      {/* Cute Pastel Umbrella When Raining */}
      {isRaining && (
        <g transform={`translate(0, ${-56 + bob})`}>
          <line x1="8" y1="24" x2="8" y2="-4" stroke="#263052" strokeWidth="2" />
          <path d="M -14 -2 Q 8 -20 30 -2 Z" fill="#FF9FCB" stroke="#263052" strokeWidth="1.5" />
        </g>
      )}

      {/* Nameplate */}
      <rect x="-26" y="7" width="52" height="13" rx="6" fill="#1E254D" opacity="0.86" />
      <text x="0" y="16" textAnchor="middle" fill="#FFF8F5" fontFamily="'Silkscreen', monospace" fontSize="6">
        {npc.name.toUpperCase().slice(0, 9)}
      </text>

      {isNearest && (
        <g style={{ pointerEvents: 'none' }}>
          <rect x="-78" y="-78" width="156" height="21" rx="10" fill="#FF6FAD" stroke="#FFFFFF" strokeWidth="1.6" />
          <text x="0" y="-64.5" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="6.8">
            TALK TO {npc.name.toUpperCase().slice(0, 9)}
          </text>
        </g>
      )}
    </g>
  );
};
