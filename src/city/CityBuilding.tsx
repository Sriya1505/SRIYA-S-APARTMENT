import React from 'react';
import { CityLocationDef } from './cityTypes';

interface CityBuildingProps {
  loc: CityLocationDef;
  isNear: boolean;
  isGuided: boolean;
  isNight: boolean;
  onClick: () => void;
}

/**
 * Detailed Pastel Pixel-Art City Building / Public Park / Bus Shelter Renderer
 * Includes balconies, flower boxes, glowing night windows, patio tables & crisp signs.
 */
export const CityBuilding: React.FC<CityBuildingProps> = ({
  loc,
  isNear,
  isGuided,
  isNight,
  onClick,
}) => {
  // Special Open-Air Sakura Park & Pond
  if (loc.id === 'park') {
    return (
      <g
        className="interactive-hotspot pixel-crisp"
        role="button"
        tabIndex={0}
        onClick={onClick}
      >
        <rect
          x={loc.x}
          y={loc.y}
          width={loc.w}
          height={loc.h}
          rx="28"
          fill={isNight ? '#1E3C3B' : '#C2F2D8'}
          stroke={isGuided || isNear ? '#FF6FAD' : '#7CE0B8'}
          strokeWidth={isGuided || isNear ? '5' : '3'}
        />
        {/* Winding Pastel Stone Park Paths */}
        <rect x={loc.x + 250} y={loc.y} width="76" height={loc.h} fill={isNight ? '#35406B' : '#FFF8F5'} opacity="0.85" />
        <rect x={loc.x + 40} y={loc.y + 84} width={loc.w - 80} height="42" rx="18" fill={isNight ? '#35406B' : '#FFF8F5'} opacity="0.75" />

        {/* Shimmering Koi Pond */}
        <ellipse cx={loc.x + 235} cy={loc.y + 165} rx="98" ry="52" fill="#75BDF5" stroke="#FFF8F5" strokeWidth="4" />
        <ellipse cx={loc.x + 235} cy={loc.y + 165} rx="78" ry="38" fill="#A8D8FF" />
        <circle cx={loc.x + 210} cy={loc.y + 158} r="10" fill="#6BD490" />
        <circle cx={loc.x + 266} cy={loc.y + 174} r="8" fill="#FF9FCB" />

        {/* Pastel Picnic Blanket & Basket */}
        <rect x={loc.x + 410} y={loc.y + 130} width="108" height="78" rx="8" fill="#FF9FCB" stroke="#FFF8F5" strokeWidth="3" />
        <rect x={loc.x + 422} y={loc.y + 142} width="84" height="54" fill="#FFE6F2" />
        <rect x={loc.x + 452} y={loc.y + 154} width="26" height="22" rx="4" fill="#E5B98A" />

        {/* Cherry Blossom Trees & Animated Butterflies */}
        {[
          { tx: loc.x + 64, ty: loc.y + 72 },
          { tx: loc.x + 514, ty: loc.y + 66 },
          { tx: loc.x + 86, ty: loc.y + 245 },
          { tx: loc.x + 510, ty: loc.y + 252 },
        ].map((t, i) => (
          <g key={i} className="animate-leaf-sway">
            <rect x={t.tx - 8} y={t.ty + 18} width="16" height="34" fill="#8C5A46" />
            <circle cx={t.tx} cy={t.ty} r="32" fill="#FF9FCB" />
            <circle cx={t.tx - 16} cy={t.ty + 8} r="22" fill="#FFC1DA" />
            <circle cx={t.tx + 18} cy={t.ty + 6} r="20" fill="#FF85B8" />
          </g>
        ))}

        {/* Cute Arched Stone Bridge & Park Sign */}
        <path
          d={`M ${loc.x + 178} ${loc.y + 168} Q ${loc.x + 210} ${loc.y + 132} ${loc.x + 242} ${loc.y + 168}`}
          fill="none"
          stroke="#FFF4EC"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <rect x={loc.x + 186} y={loc.y - 16} width="208" height="28" rx="10" fill="#FFF8F5" stroke="#FF6FAD" strokeWidth="2.5" />
        <text
          x={loc.x + 290}
          y={loc.y + 2}
          textAnchor="middle"
          fill="#303B60"
          fontFamily="'Silkscreen', monospace"
          fontSize="8.5"
          fontWeight="bold"
        >
          🌸 SRIYA PARK ♡ · ENTER
        </text>
      </g>
    );
  }

  // Bus & Taxi Transit Shelters
  if (loc.category === 'transit') {
    return (
      <g
        transform={`translate(${loc.x}, ${loc.y})`}
        className="interactive-hotspot pixel-crisp"
        role="button"
        tabIndex={0}
        onClick={onClick}
      >
        <rect
          x="0"
          y="0"
          width={loc.w}
          height={loc.h}
          rx="10"
          fill={loc.roofColor}
          stroke={isNear || isGuided ? '#FF6FAD' : '#FFF8F5'}
          strokeWidth="3"
        />
        <rect x="8" y="14" width={loc.w - 16} height={loc.h - 20} rx="4" fill="#EBF6FF" opacity="0.88" />
        <text
          x={loc.w / 2}
          y="33"
          textAnchor="middle"
          fill="#303B60"
          fontFamily="'Silkscreen', monospace"
          fontSize="8.5"
        >
          {loc.icon} BUS
        </text>
      </g>
    );
  }

  const isSouthRow = loc.y > 700;
  const windowFill = isNight ? '#FFE082' : '#D9EEFF';

  return (
    <g
      className="interactive-hotspot pixel-crisp"
      role="button"
      tabIndex={0}
      onClick={onClick}
    >
      {/* Building Drop Shadow */}
      <rect x={loc.x + 8} y={loc.y + 14} width={loc.w} height={loc.h} rx="14" fill="#303B60" opacity="0.16" />

      {/* Main Facade */}
      <rect
        x={loc.x}
        y={loc.y + 28}
        width={loc.w}
        height={loc.h - 28}
        rx="10"
        fill={isNight && loc.id !== 'cinema' ? '#363D69' : loc.wallColor}
        stroke={isNear || isGuided ? '#FF6FAD' : loc.accentColor}
        strokeWidth={isNear || isGuided ? '4.5' : '3'}
      />

      {/* Scalloped Pastel Roof / Awning */}
      <rect x={loc.x - 8} y={loc.y} width={loc.w + 16} height="42" rx="10" fill={loc.roofColor} stroke="#FFF8F5" strokeWidth="2.5" />
      <rect x={loc.x + 12} y={loc.y + 8} width={loc.w - 24} height="24" rx="8" fill="#FFF8F5" fillOpacity="0.92" />
      <text
        x={loc.x + loc.w / 2}
        y={loc.y + 24}
        textAnchor="middle"
        fill="#303B60"
        fontFamily="'Silkscreen', monospace"
        fontSize="11"
        fontWeight="bold"
      >
        {loc.icon} {loc.shortName.toUpperCase()}
      </text>

      {/* Upper Balconies & Windows with Flower Boxes */}
      <g>
        <rect x={loc.x + 24} y={loc.y + 62} width={Math.min(96, loc.w * 0.28)} height="66" rx="8" fill={windowFill} stroke="#FFF8F5" strokeWidth="3" />
        <rect x={loc.x + loc.w - Math.min(96, loc.w * 0.28) - 24} y={loc.y + 62} width={Math.min(96, loc.w * 0.28)} height="66" rx="8" fill={windowFill} stroke="#FFF8F5" strokeWidth="3" />
        {/* Tiny Flower Boxes under windows */}
        <rect x={loc.x + 20} y={loc.y + 124} width={Math.min(104, loc.w * 0.3)} height="12" rx="4" fill={loc.accentColor} />
        <rect x={loc.x + loc.w - Math.min(104, loc.w * 0.3) - 20} y={loc.y + 124} width={Math.min(104, loc.w * 0.3)} height="12" rx="4" fill={loc.accentColor} />
      </g>

      {/* Entrance Doorway & Glowing Mat */}
      <rect
        x={loc.x + loc.w / 2 - 34}
        y={isSouthRow ? loc.y + 58 : loc.y + loc.h - 94}
        width="68"
        height="94"
        rx="8"
        fill={loc.accentColor}
        stroke="#FFF8F5"
        strokeWidth="3"
      />
      <rect
        x={loc.x + loc.w / 2 - 22}
        y={(isSouthRow ? loc.y + 58 : loc.y + loc.h - 94) + 12}
        width="44"
        height="42"
        rx="6"
        fill={windowFill}
      />
      <circle
        cx={loc.x + loc.w / 2 + 20}
        cy={(isSouthRow ? loc.y + 58 : loc.y + loc.h - 94) + 64}
        r="4"
        fill="#FFD166"
      />

      {/* Cafe Outdoor Patio Seating & Animated Interior Badge */}
      {loc.id === 'cafe' && (
        <g>
          {/* Window reflection glints */}
          <polygon
            points={`${loc.x + 30},${loc.y + 66} ${loc.x + 56},${loc.y + 66} ${loc.x + 42},${loc.y + 122} ${loc.x + 26},${loc.y + 122}`}
            fill="#FFFFFF"
            opacity="0.32"
          />
          <g transform={`translate(${loc.x + 18}, ${loc.y + loc.h - 46})`}>
            <circle cx="24" cy="24" r="18" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="2.5" />
            <circle cx="24" cy="24" r="6" fill="#FF6FAD" />
            <circle cx="298" cy="24" r="18" fill="#FFF8F5" stroke="#A8D8FF" strokeWidth="2.5" />
            <circle cx="298" cy="24" r="6" fill="#75BDF5" />
          </g>
          <rect
            x={loc.x + loc.w / 2 - 58}
            y={loc.y + 42}
            width="116"
            height="17"
            rx="8"
            fill="#FF6FAD"
            className="animate-pulse"
          />
          <text
            x={loc.x + loc.w / 2}
            y={loc.y + 53.5}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="'Silkscreen', monospace"
            fontSize="7"
          >
            OPEN · WALK INSIDE ☕
          </text>
        </g>
      )}

      {/* Shopping Mall Animated Signboard & Glass Atrium Window Reflection */}
      {loc.id === 'mall' && (
        <g>
          <polygon
            points={`${loc.x + 32},${loc.y + 66} ${loc.x + 68},${loc.y + 66} ${loc.x + 52},${loc.y + 122} ${loc.x + 28},${loc.y + 122}`}
            fill="#FFFFFF"
            opacity="0.34"
          />
          <rect
            x={loc.x + loc.w / 2 - 74}
            y={loc.y + 42}
            width="148"
            height="18"
            rx="9"
            fill="#5BA4E6"
            className="animate-pulse"
          />
          <text
            x={loc.x + loc.w / 2}
            y={loc.y + 54}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="'Silkscreen', monospace"
            fontSize="7"
          >
            7 FREE STORES · ENTER 🛍️
          </text>
        </g>
      )}

      {/* Walkable Interior Open Badge for All Interactive City Shops & City Gym */}
      {['bookstore', 'grocery', 'salon', 'flower-shop', 'cinema', 'food-street', 'tea-house', 'city-gym'].includes(
        loc.id
      ) && (
        <g>
          <rect
            x={loc.x + loc.w / 2 - 58}
            y={loc.y + 42}
            width="116"
            height="17"
            rx="8"
            fill={loc.accentColor}
          />
          <text
            x={loc.x + loc.w / 2}
            y={loc.y + 53.5}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="'Silkscreen', monospace"
            fontSize="7"
          >
            OPEN · ENTER {loc.icon}
          </text>
        </g>
      )}

      {/* Guided Destination Floating Beacon */}
      {isGuided && (
        <g transform={`translate(${loc.doorX}, ${loc.y - 24})`} className="animate-bounce">
          <rect x="-54" y="-16" width="108" height="24" rx="12" fill="#FF6FAD" stroke="#FFFFFF" strokeWidth="2" />
          <text
            x="0"
            y="0"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="'Silkscreen', monospace"
            fontSize="8.5"
          >
            ★ TARGET
          </text>
        </g>
      )}
    </g>
  );
};
