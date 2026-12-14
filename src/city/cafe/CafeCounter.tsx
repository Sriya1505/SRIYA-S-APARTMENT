import React from 'react';
import { CafeCategory } from './CafeData';

interface CafeCounterProps {
  isNight: boolean;
  isBrewing: boolean;
  hasPickupOrder: boolean;
  onOpenMenu: (cat?: CafeCategory) => void;
  onPickupClick: () => void;
}

export const CafeCounter: React.FC<CafeCounterProps> = ({
  isNight,
  isBrewing,
  hasPickupOrder,
  onOpenMenu,
  onPickupClick,
}) => {
  return (
    <g className="pixel-crisp">
      {/* ==================== 1. MENU BOARD & CAFÉ SIGNAGE ABOVE COUNTER ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onOpenMenu('coffee')}
      >
        {/* Warm Back Wall Floating Shelf with Coffee Jars & Plants */}
        <rect x="242" y="294" width="698" height="12" rx="4" fill="#E8C39E" stroke="#303B60" strokeWidth="1.6" />
        {/* Coffee Bean Jars, Ceramic Cups & Trailing Pothos */}
        {[262, 294, 326].map((jx, i) => (
          <g key={jx}>
            <rect x={jx} y="266" width="22" height="28" rx="4" fill="#FFFDF9" stroke="#303B60" strokeWidth="1.3" />
            <rect x={jx + 3} y="274" width="16" height="16" rx="2" fill={i === 0 ? '#7A4928' : i === 1 ? '#88D498' : '#FF9FCB'} />
            <rect x={jx + 2} y="262" width="18" height="5" rx="2" fill="#E8C58E" stroke="#303B60" strokeWidth="1" />
          </g>
        ))}
        {/* Stacked Pastel Ceramic Mugs */}
        {[830, 862, 894].map((mx, i) => (
          <g key={mx}>
            <rect x={mx} y="276" width="20" height="18" rx="3" fill={i === 0 ? '#FF9FCB' : i === 1 ? '#A8D8FF' : '#CDBBFF'} stroke="#303B60" strokeWidth="1.2" />
            <rect x={mx + 2} y="262" width="16" height="14" rx="3" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
          </g>
        ))}

        {/* Illuminated Dreamy Cloud Sign Behind Counter: ☁️ SRIYA CLOUD CAFE ♡ */}
        <g>
          {/* Soft Warm Cloud Glow Halo */}
          <ellipse cx="584" cy="96" rx="228" ry="42" fill="#A8D8FF" opacity={isNight ? 0.34 : 0.22} />
          <ellipse cx="584" cy="96" rx="184" ry="30" fill="#FFE6F2" opacity={isNight ? 0.36 : 0.28} />
          {/* Fluffy Cloud Silhouette Plaque with Champagne-Gold Border */}
          <path
            d="M 412 114 Q 388 114 388 94 Q 388 76 410 74 Q 422 54 452 56 Q 486 42 536 52 Q 584 36 632 52 Q 682 42 716 56 Q 746 54 758 74 Q 780 76 780 94 Q 780 114 756 114 Z"
            fill="#FFFDF9"
            stroke="#DFC088"
            strokeWidth="3.2"
          />
          <text
            x="584"
            y="84"
            textAnchor="middle"
            fill="#303B60"
            fontFamily="'Silkscreen', monospace"
            fontSize="12.5"
            fontWeight="bold"
          >
            ☁️ SRIYA CLOUD CAFE ♡
          </text>
          <text
            x="584"
            y="102"
            textAnchor="middle"
            fill="#C85D90"
            fontFamily="'Nunito', sans-serif"
            fontSize="9.2"
            fontStyle="italic"
            fontWeight="bold"
          >
            “A little cloud of happiness in every cup.”
          </text>
        </g>

        {/* Cloud-Accented Illustrated Pastel Menu Board */}
        <rect x="372" y="122" width="424" height="148" rx="18" fill="#2A3359" stroke="#DFC088" strokeWidth="3.5" />
        <rect x="382" y="131" width="404" height="130" rx="12" fill="#232B4D" stroke="#A8D8FF" strokeWidth="1.2" strokeOpacity="0.45" />
        <text
          x="584"
          y="152"
          textAnchor="middle"
          fill="#FFE6F2"
          fontFamily="'Silkscreen', monospace"
          fontSize="10.5"
          fontWeight="bold"
        >
          ☁️ SRIYA CLOUD CAFE · MENU ♡
        </text>
        <line x1="402" y1="160" x2="766" y2="160" stroke="#DFC088" strokeWidth="1.4" opacity="0.65" />

        {/* Menu Columns */}
        <text x="410" y="177" fill="#FFE082" fontFamily="'Silkscreen', monospace" fontSize="8">
          COFFEE
        </text>
        <text x="410" y="192" fill="#FFF8F5" fontFamily="monospace" fontSize="8">
          Espresso · Latte
        </text>
        <text x="410" y="206" fill="#FFF8F5" fontFamily="monospace" fontSize="8">
          Cappuccino · Mocha
        </text>
        <text x="410" y="220" fill="#FFF8F5" fontFamily="monospace" fontSize="8">
          Iced &amp; Caramel
        </text>

        <text x="546" y="177" fill="#A8D8FF" fontFamily="'Silkscreen', monospace" fontSize="8">
          DRINKS
        </text>
        <text x="546" y="192" fill="#FFF8F5" fontFamily="monospace" fontSize="8">
          Matcha · Hot Cocoa
        </text>
        <text x="546" y="206" fill="#FFF8F5" fontFamily="monospace" fontSize="8">
          Berry &amp; Vanilla Shake
        </text>
        <text x="546" y="220" fill="#FFF8F5" fontFamily="monospace" fontSize="8">
          Orange · Iced Tea
        </text>

        <text x="676" y="177" fill="#FF9FCB" fontFamily="'Silkscreen', monospace" fontSize="8">
          BAKERY
        </text>
        <text x="676" y="192" fill="#FFF8F5" fontFamily="monospace" fontSize="8">
          Croissant · Donuts
        </text>
        <text x="676" y="206" fill="#FFF8F5" fontFamily="monospace" fontSize="8">
          Cheesecake · Brownie
        </text>
        <text x="676" y="220" fill="#FFF8F5" fontFamily="monospace" fontSize="8">
          Pasta · Waffles
        </text>

        <rect x="482" y="233" width="204" height="19" rx="9.5" fill="#FF6FAD" stroke="#FFFDF9" strokeWidth="1.2" />
        <text
          x="584"
          y="245.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="'Silkscreen', monospace"
          fontSize="7.3"
        >
          CLICK TO ORDER ♡
        </text>
      </g>

      {/* ==================== 2. BARISTA MIA BEHIND THE COUNTER ==================== */}
      <g>
        {/* Hair & Head */}
        <rect x="492" y="388" width="40" height="38" rx="12" fill="#4A2E20" stroke="#303B60" strokeWidth="1.6" />
        <rect x="498" y="398" width="28" height="24" rx="8" fill="#FFE0C8" />
        {/* Cute Café Visor / Beret */}
        <rect x="494" y="380" width="36" height="12" rx="6" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.4" />
        {/* Eyes & Smile */}
        <circle cx="506" cy="410" r="2.2" fill="#303B60" />
        <circle cx="518" cy="410" r="2.2" fill="#303B60" />
        <path d="M 508 416 Q 512 420 516 416" fill="none" stroke="#FF6FAD" strokeWidth="1.6" />
        {/* Barista Pastel Apron Torso */}
        <rect x="490" y="424" width="44" height="44" rx="8" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.6" />
        <rect x="498" y="430" width="28" height="36" rx="4" fill="#FF9FCB" />
        <text x="512" y="451" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">
          ☕
        </text>
        {/* Speech Tag */}
        <rect x="454" y="352" width="118" height="22" rx="10" fill="#FFFFFF" stroke="#FF9FCB" strokeWidth="1.5" />
        <text x="513" y="366" textAnchor="middle" fill="#303B60" fontFamily="sans-serif" fontSize="8.5" fontWeight="bold">
          {isBrewing ? 'Brewing fresh! ✨' : 'Barista Mia ♡'}
        </text>
      </g>

      {/* ==================== 3. MAIN PASTEL PINK & CREAM CAFÉ COUNTER ==================== */}
      <g>
        {/* Main Counter Front Body */}
        <rect x="242" y="468" width="700" height="148" rx="10" fill="#FFE6F2" stroke="#303B60" strokeWidth="2.4" />
        {/* Vertical Fluted Pastel Paneling */}
        {Array.from({ length: 24 }).map((_, i) => (
          <line
            key={i}
            x1={264 + i * 28}
            y1="486"
            x2={264 + i * 28}
            y2="606"
            stroke="#FFC4DE"
            strokeWidth="2"
          />
        ))}
        {/* Branded Sriya Cloud Cafe Front Plaque */}
        <rect x="336" y="516" width="236" height="38" rx="14" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.4" />
        <text x="454" y="534" textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="8">
          ☁️ SRIYA CLOUD CAFE ♡
        </text>
        <text x="454" y="547" textAnchor="middle" fill="#C85D90" fontFamily="'Nunito', sans-serif" fontSize="7.2" fontStyle="italic" fontWeight="bold">
          A little cloud of happiness in every cup.
        </text>

        {/* Cream Marble Countertop */}
        <rect x="234" y="458" width="716" height="18" rx="6" fill="#FFFDF9" stroke="#303B60" strokeWidth="2" />
        <line x1="242" y1="464" x2="942" y2="464" stroke="#E8C58E" strokeWidth="2" opacity="0.7" />
        {/* Brass Baseboard */}
        <rect x="242" y="604" width="700" height="12" rx="3" fill="#E8C58E" stroke="#303B60" strokeWidth="1.4" />

        {/* ESPRESSO MACHINE, COFFEE GRINDER & MILK FROTHER (LEFT COUNTER) */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={() => onOpenMenu('coffee')}
        >
          {/* Coffee Bean Grinder */}
          <rect x="262" y="418" width="32" height="40" rx="5" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.6" />
          <polygon points="266,396 290,396 284,418 272,418" fill="#6F4E37" stroke="#303B60" strokeWidth="1.4" />
          {/* Professional Pastel Pink Espresso Machine */}
          <rect x="304" y="394" width="116" height="64" rx="8" fill="#FF9FCB" stroke="#303B60" strokeWidth="2" />
          <rect x="314" y="402" width="96" height="20" rx="4" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
          <circle cx="332" cy="412" r="6" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.2" />
          <circle cx="388" cy="412" r="4" fill="#7CE0B8" />
          <circle cx="400" cy="412" r="4" fill="#FFD166" />
          {/* Portafilters & Steaming Cups */}
          <rect x="328" y="422" width="26" height="10" rx="2" fill="#94A3B8" stroke="#303B60" strokeWidth="1.2" />
          <rect x="366" y="422" width="26" height="10" rx="2" fill="#94A3B8" stroke="#303B60" strokeWidth="1.2" />
          <rect x="334" y="440" width="14" height="14" rx="2" fill="#FFFDF9" stroke="#303B60" strokeWidth="1.1" />
          <rect x="372" y="440" width="14" height="14" rx="2" fill="#FFFDF9" stroke="#303B60" strokeWidth="1.1" />
          {/* Milk Frother Pitcher & Smoothie Blender */}
          <rect x="430" y="426" width="28" height="32" rx="5" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.5" />
          <polygon points="434,404 454,404 450,426 438,426" fill="#FFA6C9" stroke="#303B60" strokeWidth="1.3" />
          {/* Rising Steam Glow */}
          <path d="M 341 434 Q 338 426 342 420" fill="none" stroke="#FFFFFF" strokeWidth="1.8" className="animate-twinkle" />
        </g>

        {/* GLASS REFRIGERATED CAKE & PASTRY DISPLAY COUNTER (CENTER-RIGHT) */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={() => onOpenMenu('food')}
        >
          <rect
            x="556"
            y="386"
            width="234"
            height="76"
            rx="8"
            fill={isNight ? '#FFF8E8' : '#EBF6FF'}
            fillOpacity="0.88"
            stroke="#303B60"
            strokeWidth="2"
          />
          {/* Inner Glass Shelves */}
          <line x1="562" y1="424" x2="784" y2="424" stroke="#A8D8FF" strokeWidth="2.5" />
          {/* Top Shelf: Cupcakes, Pink Donuts & Strawberry Cheesecake */}
          {[580, 608, 636].map((cx) => (
            <g key={cx}>
              <rect x={cx} y="410" width="16" height="12" rx="2" fill="#E8C39E" stroke="#303B60" strokeWidth="1" />
              <circle cx={cx + 8} cy="408" r="7" fill="#FF9FCB" stroke="#303B60" strokeWidth="1" />
              <circle cx={cx + 8} cy="401" r="2.5" fill="#FF6FAD" />
            </g>
          ))}
          {/* Pink Frosted Donuts */}
          {[670, 694].map((dx) => (
            <g key={dx}>
              <circle cx={dx} cy="412" r="9" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
              <circle cx={dx} cy="412" r="3" fill="#FFFDF9" />
            </g>
          ))}
          {/* Whole Strawberry Cheesecake */}
          <rect x="722" y="402" width="48" height="20" rx="5" fill="#FFF3E0" stroke="#303B60" strokeWidth="1.2" />
          <rect x="722" y="400" width="48" height="7" rx="3" fill="#FF6FAD" />
          {/* Bottom Shelf: Golden Croissants, Fudge Brownies & Blueberry Muffins */}
          {[580, 616].map((cx) => (
            <ellipse key={cx} cx={cx + 12} cy="448" rx="14" ry="8" fill="#E3A857" stroke="#303B60" strokeWidth="1.2" />
          ))}
          {[658, 684].map((bx) => (
            <rect key={bx} x={bx} y="440" width="18" height="16" rx="2" fill="#5C3322" stroke="#303B60" strokeWidth="1.2" />
          ))}
          {[718, 748].map((mx) => (
            <g key={mx}>
              <rect x={mx} y="444" width="18" height="12" rx="2" fill="#F3D6A4" stroke="#303B60" strokeWidth="1" />
              <circle cx={mx + 9} cy="442" r="9" fill="#E8C39E" stroke="#303B60" strokeWidth="1.1" />
              <circle cx={mx + 6} cy="440" r="1.8" fill="#6C5CE7" />
              <circle cx={mx + 12} cy="442" r="1.8" fill="#6C5CE7" />
            </g>
          ))}
          {/* Label Badge */}
          <rect x="614" y="476" width="118" height="18" rx="9" fill="#FFFDF9" stroke="#FF9FCB" strokeWidth="1.3" />
          <text x="673" y="488" textAnchor="middle" fill="#FF6FAD" fontFamily="'Silkscreen', monospace" fontSize="6.5">
            PASTRY DISPLAY 🍰
          </text>
        </g>

        {/* CUTE TAKEAWAY & ORDER PICKUP COUNTER (RIGHT END) */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onPickupClick}
        >
          <rect x="812" y="438" width="112" height="22" rx="6" fill="#FFF8F5" stroke="#FF6FAD" strokeWidth="1.6" />
          <text x="868" y="452" textAnchor="middle" fill="#FF6FAD" fontFamily="'Silkscreen', monospace" fontSize="7">
            TAKEAWAY ♡
          </text>
          {/* Pastel Takeaway Bags */}
          <rect x="822" y="410" width="22" height="28" rx="3" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.3" />
          <path d="M 828 410 Q 833 400 838 410" fill="none" stroke="#FFFDF9" strokeWidth="1.8" />
          <rect x="852" y="414" width="22" height="24" rx="3" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.3" />
          {/* Order Ready Bell / Glowing Tray */}
          <circle cx="898" cy="432" r="8" fill={hasPickupOrder ? '#FFD166' : '#E8C58E'} stroke="#303B60" strokeWidth="1.3" />
          {hasPickupOrder && (
            <circle cx="898" cy="432" r="15" fill="#FFD166" opacity="0.35" className="animate-ping" />
          )}
        </g>
      </g>
    </g>
  );
};
