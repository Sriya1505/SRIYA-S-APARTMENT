import React from 'react';
import { DoorAnimState, TooltipPayload } from '../types/apartment';

interface FrontDoorProps {
  x: number;
  y: number;
  animState: DoorAnimState;
  isNear: boolean;
  lightsOn?: boolean;
  doorbellRinging: boolean;
  onDoorClick: () => void;
  onRingDoorbell: () => void;
  onHover?: (tip: TooltipPayload | null) => void;
}

/**
 * Grand Luxury Pastel Penthouse Double-Door Entrance for APT 015:
 * - Oversized architectural doorway with layered pink, cream & lavender moulding.
 * - Symmetrical pastel double-door leaves that swing open smoothly on approach/entry.
 * - Brushed champagne-gold handles, arched frosted glass, botanical heart wreath,
 *   "WELCOME HOME, SRIYA ♡" header, "APT 015" plaque, and glowing gold doorbell.
 */
export const FrontDoor: React.FC<FrontDoorProps> = ({
  x,
  y,
  animState,
  isNear,
  lightsOn = true,
  doorbellRinging,
  onDoorClick,
  onRingDoorbell,
  onHover,
}) => {
  const isOpen = animState === 'open' || animState === 'opening';
  const isHandleTurn = animState === 'handle';
  const isClosing = animState === 'closing';

  // Both double-door leaves swing outward smoothly from their outer hinges
  const leafScaleX = isOpen ? 0.22 : isClosing ? 0.58 : 1;
  const welcomeGlowOpacity = isNear ? 0.72 : lightsOn ? 0.34 : 0.1;

  return (
    <g className="pixel-crisp">
      {/* Subtle Proximity Welcome Halo Behind Grand Portal */}
      <ellipse
        cx={x}
        cy={y - 160}
        rx={isNear ? 168 : 142}
        ry={isNear ? 186 : 156}
        fill="#FFE9C7"
        opacity={welcomeGlowOpacity * 0.45}
        style={{ transition: 'opacity 320ms ease-out' }}
        pointerEvents="none"
      />

      {/* Decorative Welcome Sign: "WELCOME HOME, SRIYA ♡" */}
      <g transform={`translate(${x - 156}, ${y - 434})`}>
        <rect
          x="0"
          y="0"
          width="312"
          height="34"
          rx="10"
          fill="#FFFBF8"
          stroke="#E5C090"
          strokeWidth="2.5"
        />
        <rect x="6" y="5" width="300" height="24" rx="7" fill="#FFF0F7" />
        {/* Tiny gold corner rivets */}
        <circle cx="14" cy="17" r="2.5" fill="#E5C090" />
        <circle cx="298" cy="17" r="2.5" fill="#E5C090" />
        <text
          x="156"
          y="21"
          textAnchor="middle"
          fill="#3A426B"
          fontFamily="'Silkscreen', monospace"
          fontSize="10.5"
          fontWeight="bold"
        >
          WELCOME HOME, SRIYA ♡
        </text>
      </g>

      {/* Stylish Champagne-Gold Apartment Number Plaque: APT 015 */}
      <g transform={`translate(${x - 66}, ${y - 390})`}>
        <rect
          x="0"
          y="0"
          width="132"
          height="34"
          rx="8"
          fill="#353E68"
          stroke="#ECC996"
          strokeWidth="2.8"
        />
        <rect
          x="5"
          y="5"
          width="122"
          height="24"
          rx="5"
          fill="none"
          stroke="#F5DCBA"
          strokeWidth="1.2"
          opacity="0.7"
        />
        <text
          x="66"
          y="21.5"
          textAnchor="middle"
          fill="#FFF6E6"
          fontFamily="'Silkscreen', monospace"
          fontSize="12"
          fontWeight="bold"
          letterSpacing="1.5"
        >
          APT 015
        </text>
      </g>

      {/* Grand Oversized Architectural Portal & Double-Door Assembly */}
      <g
        transform={`translate(${x - 108}, ${y - 344})`}
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onDoorClick}
        onMouseEnter={() =>
          onHover?.({
            title: "APT 015 · Luxury Penthouse Double Doors",
            hint: 'Click to open the double doors & step inside 🚪✨',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover?.(null)}
      >
        {/* Outer Lavender Architectural Surround */}
        <rect
          x="-12"
          y="-10"
          width="240"
          height="356"
          rx="14"
          fill="#E6DBFF"
          stroke={isNear ? '#FF7DB7' : '#C8B5F2'}
          strokeWidth={isNear ? '4' : '2.5'}
        />
        {/* Sculpted Cream Pediment Crown */}
        <rect x="-18" y="-18" width="252" height="18" rx="6" fill="#FFFBF8" stroke="#E5C090" strokeWidth="2" />
        <rect x="-8" y="-2" width="232" height="6" fill="#FFD4E7" />

        {/* Layered Blush-Pink & Cream Molded Frame */}
        <rect x="0" y="4" width="216" height="340" rx="10" fill="#FFF9F6" stroke="#F4BED7" strokeWidth="2.5" />
        <rect x="10" y="14" width="196" height="324" rx="6" fill="#FFE6F2" />

        {/* Upper Semi-Arched Transom Fanlight Window (Illuminated when approaching!) */}
        <rect x="18" y="20" width="180" height="50" rx="10" fill={isNear || lightsOn ? '#FFF6D6' : '#DCEEFF'} stroke="#E5C090" strokeWidth="2" />
        <line x1="108" y1="20" x2="108" y2="70" stroke="#FFFBF8" strokeWidth="3" />
        <line x1="63" y1="20" x2="63" y2="70" stroke="#FFFBF8" strokeWidth="2" />
        <line x1="153" y1="20" x2="153" y2="70" stroke="#FFFBF8" strokeWidth="2" />
        <path d="M 28 32 L 54 24 L 58 32 L 28 44 Z" fill="#FFFFFF" opacity="0.55" />

        {/* Warm Glowing Penthouse Foyer Revealed Behind Open Double Doors */}
        <rect x="18" y="78" width="180" height="258" fill="#FFF3E8" />
        <rect x="18" y="270" width="180" height="66" fill="#F6DFD6" />
        <circle cx="108" cy="176" r="64" fill="#FFEAB8" opacity="0.55" />
        <rect x="52" y="120" width="112" height="94" rx="8" fill="#FFE6F2" opacity="0.7" />

        {/* LEFT DOUBLE-DOOR LEAF (Hinged at x=18) */}
        <g
          transform={`translate(18, 78) scale(${leafScaleX}, 1)`}
          style={{ transition: 'transform 260ms ease-out' }}
        >
          <rect x="0" y="0" width="89" height="258" fill="#FFA8CE" stroke="#E589B3" strokeWidth="1.5" />
          <rect x="6" y="6" width="77" height="246" fill="#FFBCD9" />
          {/* Tall Frosted Arched Glass Pane */}
          <rect x="14" y="16" width="61" height="106" rx="14" fill="#FFFBF8" stroke="#E5C090" strokeWidth="1.8" />
          <rect x="19" y="21" width="51" height="96" rx="10" fill="#E3F2FF" />
          <polygon points="22,28 46,24 22,74" fill="#FFFFFF" opacity="0.6" />
          {/* Lower Sculpted Molding Panel */}
          <rect x="14" y="136" width="61" height="100" rx="5" fill="#FF9AC5" />
          <rect x="20" y="142" width="49" height="88" rx="4" fill="#FFCBE2" stroke="#FFF2F8" strokeWidth="1.5" />
          {/* Elegant Gold Door Handle (Right edge of Left Leaf) */}
          <rect x="74" y="128" width="9" height="36" rx="4" fill="#F2CC8F" stroke="#B98A4C" strokeWidth="1.4" />
          <rect
            x={isHandleTurn ? 66 : 69}
            y={isHandleTurn ? 146 : 142}
            width="16"
            height="6"
            rx="3"
            fill="#FFE2A3"
            stroke="#B98A4C"
            strokeWidth="1.2"
          />
        </g>

        {/* RIGHT DOUBLE-DOOR LEAF (Hinged at x=198) */}
        <g
          transform={`translate(198, 78) scale(${-leafScaleX}, 1)`}
          style={{ transition: 'transform 260ms ease-out' }}
        >
          <rect x="0" y="0" width="89" height="258" fill="#FFA8CE" stroke="#E589B3" strokeWidth="1.5" />
          <rect x="6" y="6" width="77" height="246" fill="#FFBCD9" />
          {/* Tall Frosted Arched Glass Pane */}
          <rect x="14" y="16" width="61" height="106" rx="14" fill="#FFFBF8" stroke="#E5C090" strokeWidth="1.8" />
          <rect x="19" y="21" width="51" height="96" rx="10" fill="#E3F2FF" />
          <polygon points="22,28 46,24 22,74" fill="#FFFFFF" opacity="0.6" />
          {/* Lower Sculpted Molding Panel */}
          <rect x="14" y="136" width="61" height="100" rx="5" fill="#FF9AC5" />
          <rect x="20" y="142" width="49" height="88" rx="4" fill="#FFCBE2" stroke="#FFF2F8" strokeWidth="1.5" />
          {/* Elegant Gold Door Handle */}
          <rect x="74" y="128" width="9" height="36" rx="4" fill="#F2CC8F" stroke="#B98A4C" strokeWidth="1.4" />
          <rect
            x={isHandleTurn ? 66 : 69}
            y={isHandleTurn ? 146 : 142}
            width="16"
            height="6"
            rx="3"
            fill="#FFE2A3"
            stroke="#B98A4C"
            strokeWidth="1.2"
          />
        </g>

        {/* Delicate Floral Heart Emblem Spanning Closed Center Seam */}
        {!isOpen && (
          <g transform="translate(94, 134)" pointerEvents="none">
            <circle cx="14" cy="14" r="16" fill="#FFF9F6" opacity="0.92" stroke="#E5C090" strokeWidth="1.6" />
            <circle cx="10" cy="12" r="4" fill="#FF6FAD" />
            <circle cx="18" cy="12" r="4" fill="#FF6FAD" />
            <polygon points="6,13 22,13 14,22" fill="#FF6FAD" />
          </g>
        )}

        {/* Polished Marble Threshold Step */}
        <rect x="-18" y="336" width="252" height="12" rx="4" fill="#FFFBF8" stroke="#E5C090" strokeWidth="2" />
      </g>

      {/* Interactive Brushed-Gold Doorbell Beside Left Portal Framing */}
      <g
        transform={`translate(${x - 144}, ${y - 134})`}
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={(e) => {
          e.stopPropagation();
          onRingDoorbell();
        }}
        onMouseEnter={() =>
          onHover?.({
            title: 'Champagne-Gold Doorbell',
            hint: 'Click to ring doorbell! Ding-dong ♫',
            accent: 'blue',
          })
        }
        onMouseLeave={() => onHover?.(null)}
      >
        <rect x="0" y="0" width="24" height="44" rx="7" fill="#FFFBF8" stroke="#E5C090" strokeWidth="2.4" />
        <rect x="4" y="4" width="16" height="36" rx="4" fill="#FFEFF6" />
        <circle
          cx="12"
          cy="22"
          r="6.5"
          fill={doorbellRinging ? '#FF6FAD' : '#ECC996'}
          className={doorbellRinging ? 'animate-ping' : ''}
        />
        <circle cx="12" cy="22" r="3" fill="#FFFBF8" />
        {doorbellRinging && (
          <g className="animate-bounce">
            <text
              x="12"
              y="-10"
              textAnchor="middle"
              fill="#FF6FAD"
              fontFamily="'Silkscreen', monospace"
              fontSize="11"
            >
              DING-DONG ♪
            </text>
          </g>
        )}
      </g>
    </g>
  );
};
