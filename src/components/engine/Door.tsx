import React from 'react';
import { DoorAnimState, DoorConnection, RoomId, TooltipPayload } from '../../types/apartment';
import { RoomThemeTokens } from './EnvironmentDefs';

export interface RoomDoorTheme {
  label: string;
  accent: string;
  frameTrim: string;
  panelFill: string;
  panelInner: string;
  panelNight: string;
  handleColor: string;
  promptVerb: 'OPEN' | 'ENTER' | 'EXIT TO';
}

export const ROOM_DOOR_THEMES: Record<RoomId, RoomDoorTheme> = {
  bedroom: {
    label: 'BEDROOM',
    accent: '#9B7CF6',
    frameTrim: '#CDBBFF',
    panelFill: '#E9DDFF',
    panelInner: '#F9F5FF',
    panelNight: '#5B4B8A',
    handleColor: '#F5C469',
    promptVerb: 'OPEN',
  },
  'guest-bedroom': {
    label: 'GUEST BEDROOM',
    accent: '#F06EA8',
    frameTrim: '#FFB3D5',
    panelFill: '#FFD9EB',
    panelInner: '#FFF4FA',
    panelNight: '#6B4366',
    handleColor: '#F5C469',
    promptVerb: 'OPEN',
  },
  kitchen: {
    label: 'KITCHEN',
    accent: '#4C9CE8',
    frameTrim: '#A8D8FF',
    panelFill: '#D4ECFF',
    panelInner: '#F3FAFF',
    panelNight: '#3C5882',
    handleColor: '#F5C469',
    promptVerb: 'ENTER',
  },
  dining: {
    label: 'DINING ROOM',
    accent: '#F07A9E',
    frameTrim: '#FFB6C9',
    panelFill: '#FFE0EA',
    panelInner: '#FFF6F9',
    panelNight: '#6A445C',
    handleColor: '#F5C469',
    promptVerb: 'ENTER',
  },
  bathroom: {
    label: 'BATHROOM',
    accent: '#49B3D6',
    frameTrim: '#9CE3F7',
    panelFill: '#D5F4FC',
    panelInner: '#F2FCFF',
    panelNight: '#355D75',
    handleColor: '#E5E7EB',
    promptVerb: 'OPEN',
  },
  living: {
    label: 'LIVING ROOM',
    accent: '#FF6FAD',
    frameTrim: '#FF9FCB',
    panelFill: '#FFD2E7',
    panelInner: '#FFF4FA',
    panelNight: '#68436A',
    handleColor: '#F5C469',
    promptVerb: 'ENTER',
  },
  study: {
    label: 'STUDY ROOM',
    accent: '#8E6DE0',
    frameTrim: '#C5B0FF',
    panelFill: '#E5DBFF',
    panelInner: '#F7F3FF',
    panelNight: '#4F437E',
    handleColor: '#F5C469',
    promptVerb: 'ENTER',
  },
  developer: {
    label: 'DEV STUDIO',
    accent: '#4E8EE8',
    frameTrim: '#9AC6FF',
    panelFill: '#CFE4FF',
    panelInner: '#F0F7FF',
    panelNight: '#384F7D',
    handleColor: '#9AE6FF',
    promptVerb: 'ENTER',
  },
  gym: {
    label: 'HOME GYM',
    accent: '#E85D9C',
    frameTrim: '#FF9AC6',
    panelFill: '#FFD4E6',
    panelInner: '#FFF2F8',
    panelNight: '#663D5E',
    handleColor: '#A8D8FF',
    promptVerb: 'ENTER',
  },
  beauty: {
    label: 'BEAUTY STUDIO',
    accent: '#F46CA8',
    frameTrim: '#FFAAD0',
    panelFill: '#FFD9EB',
    panelInner: '#FFF5FA',
    panelNight: '#6D4364',
    handleColor: '#F5C469',
    promptVerb: 'OPEN',
  },
  wardrobe: {
    label: 'WALK-IN WARDROBE',
    accent: '#E865A5',
    frameTrim: '#FFA8D2',
    panelFill: '#FFD6EA',
    panelInner: '#FFF4FA',
    panelNight: '#6A4064',
    handleColor: '#F5C469',
    promptVerb: 'OPEN',
  },
  balcony: {
    label: 'BALCONY',
    accent: '#58A7EB',
    frameTrim: '#A8D8FF',
    panelFill: '#D4EEFF',
    panelInner: '#F2FAFF',
    panelNight: '#37537D',
    handleColor: '#F5C469',
    promptVerb: 'OPEN',
  },
  garden: {
    label: 'INDOOR GARDEN',
    accent: '#4BB886',
    frameTrim: '#9BE5C2',
    panelFill: '#D4F7E6',
    panelInner: '#F2FFF9',
    panelNight: '#325E53',
    handleColor: '#F5C469',
    promptVerb: 'ENTER',
  },
  laundry: {
    label: 'LAUNDRY ROOM',
    accent: '#5BA4E6',
    frameTrim: '#AAD6FF',
    panelFill: '#D8ECFF',
    panelInner: '#F3F9FF',
    panelNight: '#3A557D',
    handleColor: '#E5E7EB',
    promptVerb: 'OPEN',
  },
  theatre: {
    label: 'HOME THEATRE',
    accent: '#7D60D9',
    frameTrim: '#C2AEFF',
    panelFill: '#E1D6FF',
    panelInner: '#F5F0FF',
    panelNight: '#4A3C7A',
    handleColor: '#F5C469',
    promptVerb: 'ENTER',
  },
  lounge: {
    label: 'RELAX LOUNGE',
    accent: '#E97CB3',
    frameTrim: '#FFB3D9',
    panelFill: '#FFE0F0',
    panelInner: '#FFF6FB',
    panelNight: '#674463',
    handleColor: '#F5C469',
    promptVerb: 'ENTER',
  },
  rooftop: {
    label: 'ROOFTOP GARDEN',
    accent: '#52B788',
    frameTrim: '#9CE3C1',
    panelFill: '#D6F5E7',
    panelInner: '#F2FFF9',
    panelNight: '#345E55',
    handleColor: '#F5C469',
    promptVerb: 'OPEN',
  },
  pool: {
    label: 'INFINITY POOL',
    accent: '#3B9AE1',
    frameTrim: '#94D2FF',
    panelFill: '#CBEBFF',
    panelInner: '#EFFAFF',
    panelNight: '#2F557D',
    handleColor: '#F5C469',
    promptVerb: 'ENTER',
  },
  exterior: {
    label: 'FRONT ENTRANCE',
    accent: '#FF6FAD',
    frameTrim: '#FFA4CC',
    panelFill: '#FFD6E9',
    panelInner: '#FFF4FA',
    panelNight: '#6B4265',
    handleColor: '#F5C469',
    promptVerb: 'EXIT TO',
  },
  city: {
    label: 'CITY BOULEVARD',
    accent: '#5BA4E6',
    frameTrim: '#A8D8FF',
    panelFill: '#D6EDFF',
    panelInner: '#F3FAFF',
    panelNight: '#3A5580',
    handleColor: '#F5C469',
    promptVerb: 'EXIT TO',
  },
};

export function getDoorBoxCoords(door: DoorConnection): { dx: number; dy: number; w: number; h: number } {
  if (door.side === 'bottom') {
    const cx = Math.max(122, Math.min(1318, door.x));
    return { dx: cx - 94, dy: 816, w: 188, h: 68 };
  }
  const w = 104;
  const h = 202;
  const dx =
    door.side === 'left'
      ? 54
      : door.side === 'right'
      ? 1282
      : Math.max(176, Math.min(1160, door.x - w / 2));
  // Sit ALL wall doors (left, right & top) cleanly flush on the y=628 floor baseboard so none float or clip!
  const dy = 426;
  return { dx, dy, w, h };
}

export function getDoorDisplayLabel(door: DoorConnection): string {
  const theme = ROOM_DOOR_THEMES[door.targetRoom];
  return theme?.label ?? door.label.toUpperCase();
}

export function getDoorPromptText(door: DoorConnection): string {
  if (door.locked) return '🔒 LOCKED DOOR';
  const theme = ROOM_DOOR_THEMES[door.targetRoom];
  const label = getDoorDisplayLabel(door);
  if (door.side === 'bottom' && door.targetRoom !== 'exterior') {
    return `EXIT TO ${label}`;
  }
  const verb = theme?.promptVerb ?? 'OPEN';
  return `${verb} ${label}`;
}

interface DoorProps {
  door: DoorConnection;
  pal: RoomThemeTokens;
  animState: DoorAnimState;
  isNear: boolean;
  isRouteNext: boolean;
  showHotspots: boolean;
  onClickDoor: (door: DoorConnection) => void;
  onHover: (info: TooltipPayload | null) => void;
}

export const Door: React.FC<DoorProps> = ({
  door,
  pal,
  animState,
  isNear,
  isRouteNext,
  showHotspots,
  onClickDoor,
  onHover,
}) => {
  const theme = ROOM_DOOR_THEMES[door.targetRoom] ?? ROOM_DOOR_THEMES.living;
  const displayLabel = getDoorDisplayLabel(door);
  const isOpen = animState === 'open' || animState === 'opening';
  const isClosing = animState === 'closing';
  const isHandleMoving = animState === 'handle';
  const isGlass = door.style === 'glass';
  const isArch = door.style === 'arch';
  const { dx, dy, w, h } = getDoorBoxCoords(door);
  const cx = dx + w / 2;

  const outlineColor = isRouteNext ? '#FF4F9A' : isNear ? theme.accent : '#263052';
  const frameFill = isRouteNext
    ? '#FFE0F0'
    : isNear
    ? theme.frameTrim
    : pal.isNight
    ? '#3D4873'
    : '#FFF8F5';

  // ==================== BOTTOM FOREGROUND DOORWAY PORTAL ====================
  if (door.side === 'bottom') {
    const slideGap = isOpen ? 68 : isClosing ? 34 : 0;
    const halfPanelW = Math.max(12, 86 - slideGap);

    return (
      <g
        className="interactive-hotspot pixel-crisp"
        role="button"
        tabIndex={0}
        aria-label={`Door to ${displayLabel}`}
        onClick={() => onClickDoor(door)}
        onMouseEnter={() =>
          onHover({
            title: `Door → ${displayLabel}`,
            hint: door.locked
              ? `Locked: ${door.lockReason ?? 'Cannot open right now'}`
              : getDoorPromptText(door),
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Subtle Floor Depth Shadow */}
        <rect
          x={dx - 6}
          y={dy + 4}
          width={w + 12}
          height={h}
          rx="14"
          fill="#1B223C"
          opacity="0.22"
        />

        {/* Outer Architectural Threshold Frame */}
        <rect
          x={dx}
          y={dy}
          width={w}
          height={h}
          rx="12"
          fill={frameFill}
          stroke={outlineColor}
          strokeWidth={isNear || isRouteNext ? '3.2' : '2.5'}
        />

        {/* Contrasting Inner Pastel Border */}
        <rect
          x={dx + 5}
          y={dy + 5}
          width={w - 10}
          height={h - 10}
          rx="9"
          fill={isOpen ? '#FFF2C8' : '#263052'}
          stroke={theme.accent}
          strokeWidth="2"
        />

        {/* Animated Left & Right Sliding Doorway Panels */}
        <rect
          x={dx + 8}
          y={dy + 8}
          width={halfPanelW}
          height={h - 16}
          rx="6"
          fill={pal.isNight ? theme.panelNight : theme.panelFill}
          stroke="#263052"
          strokeWidth="1.4"
          style={{ transition: 'all 0.25s ease' }}
        />
        <rect
          x={dx + w - 8 - halfPanelW}
          y={dy + 8}
          width={halfPanelW}
          height={h - 16}
          rx="6"
          fill={pal.isNight ? theme.panelNight : theme.panelFill}
          stroke="#263052"
          strokeWidth="1.4"
          style={{ transition: 'all 0.25s ease' }}
        />

        {/* Visible Gold Door Handles on Center Seam */}
        {!isOpen && (
          <>
            <circle cx={cx - 6} cy={dy + h / 2} r="3.2" fill={theme.handleColor} stroke="#263052" strokeWidth="1" />
            <circle cx={cx + 6} cy={dy + h / 2} r="3.2" fill={theme.handleColor} stroke="#263052" strokeWidth="1" />
          </>
        )}

        {/* Left & Right Door-Jamb Architectural Pillars */}
        <rect x={dx - 4} y={dy - 4} width="14" height={h + 6} rx="4" fill={theme.frameTrim} stroke="#263052" strokeWidth="2" />
        <rect x={dx + w - 10} y={dy - 4} width="14" height={h + 6} rx="4" fill={theme.frameTrim} stroke="#263052" strokeWidth="2" />
        <rect x={dx - 1} y={dy - 1} width="8" height="6" rx="2" fill={theme.handleColor} />
        <rect x={dx + w - 7} y={dy - 1} width="8" height="6" rx="2" fill={theme.handleColor} />

        {/* Brass Threshold Strip */}
        <rect x={dx + 14} y={dy + h - 7} width={w - 28} height="4" rx="2" fill={theme.handleColor} opacity="0.9" />

        {/* Crisp High-Contrast Label Plaque Inside Portal */}
        <rect
          x={dx + 16}
          y={dy + 16}
          width={w - 32}
          height="28"
          rx="8"
          fill={isRouteNext ? '#FF6FAD' : '#FFFDF9'}
          fillOpacity="0.96"
          stroke={theme.accent}
          strokeWidth="1.8"
        />
        <circle cx={dx + 28} cy={dy + 30} r="4" fill={isRouteNext ? '#FFFFFF' : theme.accent} />
        <text
          x={cx + 4}
          y={dy + 33.5}
          textAnchor="middle"
          fill={isRouteNext ? '#FFFFFF' : '#263052'}
          fontFamily="'Silkscreen', monospace"
          fontSize="8.8"
        >
          ▼ {displayLabel}
        </text>
      </g>
    );
  }

  // ==================== WALL DOORS (TOP, LEFT, RIGHT) ====================
  const innerW = w - 20; // 84
  const innerH = h - 14; // 184
  const leafWidth = isOpen ? 22 : isClosing ? 52 : innerW;
  const leafX = door.side === 'right' ? dx + 10 + (innerW - leafWidth) : dx + 10;

  return (
    <g
      className="interactive-hotspot pixel-crisp"
      role="button"
      tabIndex={0}
      aria-label={`Door to ${displayLabel}`}
      onClick={() => onClickDoor(door)}
      onMouseEnter={() =>
        onHover({
          title: `Door → ${displayLabel}`,
          hint: door.locked
            ? `Locked: ${door.lockReason ?? 'Requires key'}`
            : getDoorPromptText(door),
          accent: isGlass ? 'blue' : 'pink',
        })
      }
      onMouseLeave={() => onHover(null)}
    >
      {/* Welcoming Floor Threshold Sill, Mat, Swing Direction Arc & Soft Ground Shadow */}
      <ellipse cx={cx} cy={dy + h + 10} rx="62" ry="12" fill="#1C2340" opacity="0.18" />
      {/* Subtle architectural floor swing-direction arc (clearly shows door opening swing!) */}
      {(isNear || isOpen || isRouteNext) && (
        <path
          d={
            door.side === 'right'
              ? `M ${dx + w - 10} ${dy + h} Q ${dx + w - 10} ${dy + h + 38} ${dx + 10} ${dy + h + 20}`
              : `M ${dx + 10} ${dy + h} Q ${dx + 10} ${dy + h + 38} ${dx + w - 10} ${dy + h + 20}`
          }
          fill="none"
          stroke={theme.accent}
          strokeWidth="2.2"
          strokeDasharray="5 4"
          opacity="0.72"
          style={{ pointerEvents: 'none' }}
        />
      )}
      <rect
        x={dx + 2}
        y={dy + h - 2}
        width={w - 4}
        height="18"
        rx="6"
        fill={theme.frameTrim}
        stroke="#263052"
        strokeWidth="2"
      />
      {/* Brass Threshold Strip */}
      <rect x={dx + 10} y={dy + h - 1} width={w - 20} height="5" rx="2" fill={theme.handleColor} stroke="#263052" strokeWidth="0.9" />
      <rect x={dx + 16} y={dy + h + 6} width={w - 32} height="7" rx="3" fill="#FFFDF9" opacity="0.78" />

      {/* 3D Architectural Drop Shadow behind Frame */}
      <rect
        x={dx + 6}
        y={dy + 5}
        width={w}
        height={h}
        rx="6"
        fill="#1C2340"
        opacity="0.26"
      />

      {/* Decorative Top Cornice Header Molding */}
      <rect
        x={dx - 6}
        y={dy - 9}
        width={w + 12}
        height="14"
        rx="4"
        fill={theme.frameTrim}
        stroke="#263052"
        strokeWidth="2.4"
      />
      <rect x={dx} y={dy - 5} width={w} height="5" rx="2" fill="#FFFDF9" opacity="0.6" />

      {/* Outer Rectangular Door Frame with Crisp Contrasting Border */}
      <rect
        x={dx}
        y={dy}
        width={w}
        height={h}
        rx="4"
        fill={frameFill}
        stroke={outlineColor}
        strokeWidth={isNear || isRouteNext ? '3.2' : '2.6'}
      />

      {/* Inner Colored Trim Accent */}
      <rect
        x={dx + 5}
        y={dy + 5}
        width={w - 10}
        height={h - 7}
        rx="2"
        fill="none"
        stroke={theme.accent}
        strokeWidth="2.2"
      />

      {/* Recessed Interior Passageway (Glows Warm Pastel when Door Opens!) */}
      <rect
        x={dx + 10}
        y={dy + 10}
        width={innerW}
        height={innerH}
        fill={isOpen ? '#FFF3D6' : '#1E2547'}
        stroke="#263052"
        strokeWidth="1.4"
        style={{ transition: 'fill 0.25s ease' }}
      />
      {isOpen && (
        <>
          {/* Warm light spill onto floor when door is open */}
          <polygon
            points={`${dx + 10},${dy + h - 4} ${dx + w - 10},${dy + h - 4} ${dx + w + 24},${dy + h + 38} ${dx - 24},${dy + h + 38}`}
            fill="#FFF2C6"
            opacity="0.38"
            style={{ pointerEvents: 'none' }}
          />
          <rect
            x={dx + 22}
            y={dy + 22}
            width={innerW - 24}
            height={innerH - 22}
            fill={theme.panelInner}
            opacity="0.55"
          />
        </>
      )}

      {/* ==================== ANIMATED DOOR LEAF BY STYLE ==================== */}
      {isArch ? (
        <g>
          {/* Sculpted Arch Header */}
          <path
            d={`M ${dx + 10} ${dy + 56} Q ${cx} ${dy + 2} ${dx + w - 10} ${dy + 56} L ${dx + w - 10} ${dy + 10} L ${dx + 10} ${dy + 10} Z`}
            fill={theme.frameTrim}
            stroke="#263052"
            strokeWidth="1.6"
          />
          {/* Keystone Crest */}
          <rect x={cx - 7} y={dy + 6} width="14" height="14" rx="3" fill={theme.handleColor} stroke="#263052" strokeWidth="1.2" />
          {/* Double Pocket Pastel Arch Doors (part smoothly when open!) */}
          <rect
            x={dx + 10}
            y={dy + 34}
            width={isOpen ? 14 : isClosing ? 26 : innerW / 2}
            height={innerH - 24}
            fill={pal.isNight ? theme.panelNight : theme.panelFill}
            stroke="#263052"
            strokeWidth="1.5"
            style={{ transition: 'all 0.26s ease' }}
          />
          <rect
            x={dx + w - 10 - (isOpen ? 14 : isClosing ? 26 : innerW / 2)}
            y={dy + 34}
            width={isOpen ? 14 : isClosing ? 26 : innerW / 2}
            height={innerH - 24}
            fill={pal.isNight ? theme.panelNight : theme.panelFill}
            stroke="#263052"
            strokeWidth="1.5"
            style={{ transition: 'all 0.26s ease' }}
          />
          {!isOpen && (
            <>
              <rect x={dx + 17} y={dy + 50} width="26" height="54" rx="3" fill={theme.panelInner} stroke={theme.accent} strokeWidth="1.2" />
              <rect x={dx + 17} y={dy + 114} width="26" height="62" rx="3" fill={theme.panelInner} stroke={theme.accent} strokeWidth="1.2" />
              <rect x={cx + 5} y={dy + 50} width="26" height="54" rx="3" fill={theme.panelInner} stroke={theme.accent} strokeWidth="1.2" />
              <rect x={cx + 5} y={dy + 114} width="26" height="62" rx="3" fill={theme.panelInner} stroke={theme.accent} strokeWidth="1.2" />
              {/* Double Brass Handles */}
              <circle cx={cx - 6} cy={dy + 110 + (isHandleMoving ? 4 : 0)} r="3.5" fill={theme.handleColor} stroke="#263052" strokeWidth="1.2" />
              <circle cx={cx + 6} cy={dy + 110 + (isHandleMoving ? 4 : 0)} r="3.5" fill={theme.handleColor} stroke="#263052" strokeWidth="1.2" />
            </>
          )}
        </g>
      ) : isGlass ? (
        <g>
          {/* Pastel French Glass Door Leaf */}
          <rect
            x={leafX}
            y={dy + 10}
            width={leafWidth}
            height={innerH}
            fill={pal.isNight ? '#354878' : '#EBF7FF'}
            stroke="#263052"
            strokeWidth="1.8"
            style={{ transition: 'all 0.26s ease' }}
          />
          {leafWidth > 36 && (
            <>
              {/* Upper & Lower Glass Window Panes with Diagonal Shine */}
              <rect x={leafX + 9} y={dy + 20} width={leafWidth - 18} height="74" rx="3" fill="#A8D8FF" opacity="0.72" stroke={theme.accent} strokeWidth="1.4" />
              <polygon
                points={`${leafX + 14},${dy + 22} ${leafX + 32},${dy + 22} ${leafX + 18},${dy + 92} ${leafX + 10},${dy + 92}`}
                fill="#FFFFFF"
                opacity="0.55"
              />
              <rect x={leafX + 9} y={dy + 104} width={leafWidth - 18} height="76" rx="3" fill={theme.panelFill} opacity="0.88" stroke={theme.accent} strokeWidth="1.4" />
              {/* Mullion Grid Crossbars */}
              <line x1={leafX + leafWidth / 2} y1={dy + 20} x2={leafX + leafWidth / 2} y2={dy + 94} stroke="#FFFDF9" strokeWidth="2" />
              <line x1={leafX + 9} y1={dy + 57} x2={leafX + leafWidth - 9} y2={dy + 57} stroke="#FFFDF9" strokeWidth="2" />
              {/* 3 Visible Metallic Hinges on Glass Door Hinge Edge */}
              {[32, 98, 158].map((hy) => (
                <rect
                  key={`gh-${hy}`}
                  x={door.side === 'right' ? leafX + leafWidth - 5 : leafX + 1}
                  y={dy + hy}
                  width="5"
                  height="13"
                  rx="1.5"
                  fill={theme.handleColor}
                  stroke="#263052"
                  strokeWidth="1"
                />
              ))}
            </>
          )}
          {/* Brass Lever Handle & Plate */}
          <rect
            x={door.side === 'right' ? leafX + 5 : leafX + leafWidth - 15}
            y={dy + 96}
            width="9"
            height="20"
            rx="3"
            fill="#FFFDF9"
            stroke="#263052"
            strokeWidth="1.1"
          />
          <rect
            x={door.side === 'right' ? leafX + 7 : leafX + leafWidth - 19}
            y={isHandleMoving ? dy + 107 : dy + 102}
            width="13"
            height="5"
            rx="2.5"
            fill={theme.handleColor}
            stroke="#263052"
            strokeWidth="1.1"
            style={{ transition: 'all 0.12s ease' }}
          />
        </g>
      ) : (
        <g>
          {/* Solid Luxury Pastel Panelled Door Leaf */}
          <rect
            x={leafX}
            y={dy + 10}
            width={leafWidth}
            height={innerH}
            fill={pal.isNight ? theme.panelNight : theme.panelFill}
            stroke="#263052"
            strokeWidth="1.8"
            style={{ transition: 'all 0.26s ease' }}
          />
          {/* 3D Door Edge Bevel when Swinging Open */}
          {isOpen && (
            <rect
              x={door.side === 'right' ? leafX - 4 : leafX + leafWidth}
              y={dy + 10}
              width="5"
              height={innerH}
              fill={theme.accent}
              stroke="#263052"
              strokeWidth="1"
            />
          )}
          {leafWidth > 38 && (
            <>
              {/* Upper Raised Molded Panel */}
              <rect
                x={leafX + 11}
                y={dy + 22}
                width={leafWidth - 22}
                height="66"
                rx="4"
                fill={pal.isNight ? '#443766' : theme.panelInner}
                stroke={theme.accent}
                strokeWidth="1.6"
              />
              <rect
                x={leafX + 15}
                y={dy + 26}
                width={leafWidth - 30}
                height="58"
                rx="2"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1"
                opacity="0.7"
              />
              {/* Lower Raised Molded Panel */}
              <rect
                x={leafX + 11}
                y={dy + 102}
                width={leafWidth - 22}
                height="78"
                rx="4"
                fill={pal.isNight ? '#443766' : theme.panelInner}
                stroke={theme.accent}
                strokeWidth="1.6"
              />
              {/* 3 Clearly Visible Metallic Hinges on Hinge Edge */}
              {[32, 98, 158].map((hy) => (
                <rect
                  key={`sh-${hy}`}
                  x={door.side === 'right' ? leafX + leafWidth - 5 : leafX + 1}
                  y={dy + hy}
                  width="5"
                  height="13"
                  rx="1.5"
                  fill={theme.handleColor}
                  stroke="#263052"
                  strokeWidth="1"
                />
              ))}
            </>
          )}

          {/* Clearly Visible Brass/Pastel Door Handle Backplate & Animated Lever */}
          <rect
            x={door.side === 'right' ? leafX + 5 : leafX + leafWidth - 15}
            y={dy + 95}
            width="10"
            height="24"
            rx="3"
            fill="#FFFDF9"
            stroke="#263052"
            strokeWidth="1.2"
          />
          <circle
            cx={door.side === 'right' ? leafX + 10 : leafX + leafWidth - 10}
            cy={dy + 113}
            r="1.8"
            fill="#263052"
          />
          <rect
            x={door.side === 'right' ? leafX + 7 : leafX + leafWidth - 20}
            y={isHandleMoving ? dy + 106 : dy + 101}
            width="14"
            height="5.5"
            rx="2.5"
            fill={door.locked ? '#CDBBFF' : theme.handleColor}
            stroke="#263052"
            strokeWidth="1.2"
            style={{ transition: 'all 0.12s ease' }}
          />
        </g>
      )}

      {/* Optional Hotspot Indicator Ring */}
      {showHotspots && (
        <circle
          cx={cx}
          cy={dy + h / 2}
          r="26"
          fill="none"
          stroke={theme.accent}
          strokeWidth="3"
          strokeDasharray="6 4"
          className="animate-hotspot-ring"
        />
      )}
    </g>
  );
};

interface DoorOverlayLayerProps {
  doors: DoorConnection[];
  doorAnimStates: Record<string, DoorAnimState>;
  nearestDoorId: string | null;
  nextRouteRoom: RoomId | null;
  isNight: boolean;
  onClickDoor: (door: DoorConnection) => void;
}

/**
 * Always-on-top door room-label plaques, Floor Plan route beacons, and contextual
 * "PRESS E TO ..." prompts so furniture, decorations, or character sprites NEVER obscure them!
 */
export const DoorOverlayLayer: React.FC<DoorOverlayLayerProps> = ({
  doors,
  doorAnimStates,
  nearestDoorId,
  nextRouteRoom,
  isNight,
  onClickDoor,
}) => {
  return (
    <g className="pixel-crisp">
      {doors.map((door) => {
        const theme = ROOM_DOOR_THEMES[door.targetRoom] ?? ROOM_DOOR_THEMES.living;
        const displayLabel = getDoorDisplayLabel(door);
        const animState = doorAnimStates[door.id] ?? 'closed';
        const isOpen = animState === 'open' || animState === 'opening';
        const isNear = nearestDoorId === door.id;
        const isRouteNext = nextRouteRoom === door.targetRoom;
        const { dx, dy, w } = getDoorBoxCoords(door);
        const cx = dx + w / 2;

        // Calculate readable pill width cleanly fitting full room names without awkward clipping
        const labelW = Math.max(114, Math.min(182, displayLabel.length * 8.2 + 30));
        const labelX = Math.max(14, Math.min(1426 - labelW, cx - labelW / 2));
        const labelY = door.side === 'bottom' ? dy - 30 : dy - 38;

        const promptText = getDoorPromptText(door);
        const promptW = Math.max(198, Math.min(312, promptText.length * 7.6 + 34));
        const promptX = Math.max(14, Math.min(1426 - promptW, cx - promptW / 2));
        const promptY = door.side === 'bottom' ? dy - 64 : dy + 204;

        return (
          <g key={`door-overlay-${door.id}`}>
            {/* Floor Plan Highlighted Entrance Beacon */}
            {isRouteNext && (
              <g
                onClick={() => onClickDoor(door)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={Math.max(14, Math.min(1268, cx - 78))}
                  y={door.side === 'bottom' ? dy - 62 : dy - 66}
                  width="156"
                  height="23"
                  rx="11"
                  fill="#FF5CA3"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  className="animate-bounce"
                />
                <text
                  x={Math.max(14, Math.min(1268, cx - 78)) + 78}
                  y={door.side === 'bottom' ? dy - 47 : dy - 51}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily="'Silkscreen', monospace"
                  fontSize="8.5"
                >
                  ★ ROUTE NEXT
                </text>
              </g>
            )}

            {/* Clear Pastel Room Label Plaque Above Wall Doors */}
            {door.side !== 'bottom' && (
              <g
                onClick={() => onClickDoor(door)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={labelX}
                  y={labelY}
                  width={labelW}
                  height="24"
                  rx="10"
                  fill={isRouteNext ? theme.accent : isNear ? theme.accent : isNight ? '#263052' : '#FFFDF9'}
                  fillOpacity="0.96"
                  stroke={isNear || isRouteNext ? '#FFFFFF' : theme.accent}
                  strokeWidth="2"
                />
                <circle
                  cx={labelX + 12}
                  cy={labelY + 12}
                  r="4"
                  fill={isNear || isRouteNext ? '#FFFFFF' : theme.accent}
                />
                <text
                  x={labelX + labelW / 2 + 5}
                  y={labelY + 15.5}
                  textAnchor="middle"
                  fill={isNear || isRouteNext ? '#FFFFFF' : isNight ? '#F3F7FF' : '#263052'}
                  fontFamily="'Silkscreen', monospace"
                  fontSize="8.2"
                >
                  {displayLabel}
                </text>
              </g>
            )}

            {/* Contextual Interaction Prompt (Only When Sriya Approaches Door!) */}
            {isNear && !isOpen && (
              <g
                onClick={() => onClickDoor(door)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={promptX}
                  y={promptY}
                  width={promptW}
                  height="29"
                  rx="14"
                  fill="#1E254D"
                  fillOpacity="0.96"
                  stroke={theme.frameTrim}
                  strokeWidth="2.2"
                />
                <text
                  x={promptX + promptW / 2}
                  y={promptY + 18.5}
                  textAnchor="middle"
                  fill="#FFFDF9"
                  fontFamily="'Silkscreen', monospace"
                  fontSize="8.5"
                >
                  {promptText}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};
