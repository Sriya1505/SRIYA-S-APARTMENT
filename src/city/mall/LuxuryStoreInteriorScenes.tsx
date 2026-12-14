import React from 'react';
import { LuxuryStoreSpec } from './luxuryMallData';

interface LuxuryStoreBackdropProps {
  store: LuxuryStoreSpec;
  onFloorClick: (e: React.MouseEvent<SVGRectElement>) => void;
}

/**
 * Unique architectural luxury interior scenes for the 9 specialty luxury flagship stores
 * (complementing SRIYA BOUTIQUE ♡, NIKE ♡, and SEPHORA in LuxuryStoreInteriorView.tsx).
 * Covers: handbags, jewellery, perfume, watches (ROLEX), electronics (LUMINA TECH),
 * decor (MAISON LUXURY HOME), toys (CLOUD PLUSH), dining (ÉTOILE FIVE-STAR), icecream (GELATO CLOUD).
 */
export const LuxuryStoreCustomBackdrop: React.FC<LuxuryStoreBackdropProps> = ({
  store,
  onFloorClick,
}) => {
  const id = store.id;
  const isRolex = id === 'watches';
  const isDining = id === 'dining';
  const isDarkTheme = isRolex || isDining;

  const wallBg = isRolex
    ? '#0B3B2B'
    : isDining
      ? '#1E2442'
      : id === 'electronics'
        ? '#F2F7FD'
        : id === 'handbags'
          ? '#FAF5EE'
          : id === 'jewellery'
            ? '#FFFBF2'
            : id === 'perfume'
              ? '#FFF8F0'
              : id === 'decor'
                ? '#FCF7F0'
                : id === 'toys'
                  ? '#FAF2FF'
                  : id === 'icecream'
                    ? '#F2FFF9'
                    : store.wallTint;

  const floorFill = isRolex
    ? 'url(#storeRolexEmeraldFloor)'
    : isDining
      ? 'url(#storeDiningMarble)'
      : id === 'electronics'
        ? 'url(#storeTechFloor)'
        : id === 'icecream'
          ? 'url(#storeGelatoCheck)'
          : id === 'handbags'
            ? 'url(#storeNoirIvoryMarble)'
            : 'url(#storeMarble)';

  const signBg = isRolex
    ? '#07271C'
    : isDining
      ? '#141933'
      : id === 'handbags'
        ? '#14151A'
        : id === 'electronics'
          ? '#FFFFFF'
          : '#FFFDF9';

  const signText = isRolex || isDining || id === 'handbags' ? '#F3D695' : '#263052';
  const signSub = isRolex
    ? '#9CEAD0'
    : isDining || id === 'handbags'
      ? '#E2E8F0'
      : id === 'electronics'
        ? '#3B82F6'
        : '#8A6D43';
  const borderAccent = isRolex
    ? '#DFC088'
    : id === 'electronics'
      ? '#93C5FD'
      : id === 'handbags'
        ? '#14151A'
        : '#DFC088';

  const subtitleByStore: Record<string, string> = {
    handbags: 'DIOR · CHANEL · LV · GUCCI · PRADA · YSL · HERMÈS INSPIRED ATELIER',
    jewellery: 'DIAMOND NECKLACES · 22K GOLD · ENGAGEMENT RINGS · PEARLS',
    perfume: 'CHANEL · DIOR · YSL · GUCCI · PRADA · TOM FORD · FRAGRANCE BAR',
    watches: 'GENÈVE · DATEJUST · SUBMARINER · DAYTONA · GMT-MASTER II · DAY-DATE',
    electronics: 'LAPTOPS · 5K DISPLAYS · IPHONES · IPADS · AIRPODS · CAMERAS',
    decor: 'LUXURY LIVING · BEDROOM · DINING · CHANDELIERS · FLORALS & ART',
    toys: 'GIANT TEDDY BEARS · KAWAII PLUSHIES · DOLLHOUSES · COLLECTIBLES',
    dining: 'FIVE-STAR STARTERS · ROYAL INDIAN & ITALIAN MAINS · DESSERTS · DRINKS',
    icecream: '18 ARTISAN GELATO FLAVOURS · WAFFLE CONES · SUNDAES · CUSTOM TUBS',
  };

  const centerIslandLabel: Record<string, string> = {
    handbags: '👜 DESIGNER PEDESTAL & GLASS CABINET LOUNGE',
    jewellery: '💎 VELVET JEWELLERY GLASS COUNTER',
    perfume: '🌸 CHAMPAGNE-GOLD FRAGRANCE TESTING BAR',
    watches: '👑 ROLEX PRIVATE HOROLOGY PRESENTATION TABLE',
    electronics: '💻 GLASS APPLE-INSPIRED DEMO TABLE',
    decor: '🛋️ CURATED LUXURY ROOM DISPLAY GALLERY',
    toys: '🧸 FAIRY-LIT PLUSH & GIFT SHOWCASE',
    dining: '🍽️ CANDLELIT FIVE-STAR DINING TABLE',
    icecream: '🍨 ILLUMINATED 18-FLAVOUR GELATO CASE',
  };

  return (
    <g>
      <defs>
        <pattern id="storeRolexEmeraldFloor" width="96" height="96" patternUnits="userSpaceOnUse">
          <rect width="96" height="96" fill="#0B2E22" />
          <rect width="48" height="48" fill="#072219" />
          <rect x="48" y="48" width="48" height="48" fill="#072219" />
          <path d="M 6 24 Q 48 12 90 34" stroke="#DFC088" strokeWidth="1" opacity="0.32" fill="none" />
        </pattern>
        <pattern id="storeDiningMarble" width="96" height="96" patternUnits="userSpaceOnUse">
          <rect width="96" height="96" fill="#FBF7F0" />
          <rect width="48" height="48" fill="#F3EAE0" opacity="0.7" />
          <rect x="48" y="48" width="48" height="48" fill="#EFE4D6" opacity="0.55" />
          <path d="M 8 20 Q 50 10 90 28" stroke="#DFC088" strokeWidth="1.2" opacity="0.45" fill="none" />
        </pattern>
        <pattern id="storeNoirIvoryMarble" width="96" height="96" patternUnits="userSpaceOnUse">
          <rect width="96" height="96" fill="#FFFDF9" />
          <rect width="48" height="48" fill="#F3ECE3" />
          <rect x="48" y="48" width="48" height="48" fill="#F3ECE3" />
          <line x1="0" y1="0" x2="96" y2="0" stroke="#DFC088" strokeWidth="0.9" opacity="0.5" />
        </pattern>
        <pattern id="storeTechFloor" width="88" height="88" patternUnits="userSpaceOnUse">
          <rect width="88" height="88" fill="#F8FBFF" />
          <rect width="44" height="44" fill="#EAF3FC" opacity="0.75" />
          <rect x="44" y="44" width="44" height="44" fill="#EAF3FC" opacity="0.75" />
          <line x1="0" y1="0" x2="88" y2="0" stroke="#CFE3FA" strokeWidth="1" />
        </pattern>
        <pattern id="storeGelatoCheck" width="76" height="76" patternUnits="userSpaceOnUse">
          <rect width="76" height="76" fill="#FFFDF9" />
          <rect width="38" height="38" fill="#DFFAF0" opacity="0.88" />
          <rect x="38" y="38" width="38" height="38" fill="#FFE7F2" opacity="0.82" />
        </pattern>
      </defs>

      {/* Full-bleed edge extension */}
      <rect x="-320" y="0" width="2080" height="584" fill={wallBg} />
      <rect x="-320" y="584" width="2080" height="316" fill={floorFill} />

      {/* Main Architectural Back Wall */}
      <rect x="0" y="0" width="1440" height="584" fill={wallBg} />
      <rect x="0" y="0" width="1440" height="18" fill={signBg} stroke={borderAccent} strokeWidth="2.5" />
      <rect x="0" y="570" width="1440" height="16" fill={signBg} stroke={borderAccent} strokeWidth="2.5" />

      {/* ==================== STORE-SPECIFIC CEILING LIGHTING & ATMOSPHERE ==================== */}
      {isRolex ? (
        <g>
          {/* Emerald Fluted Wall Panels & Golden Spotlights */}
          {[70, 140, 210, 1230, 1300, 1370].map((px) => (
            <line key={px} x1={px} y1="18" x2={px} y2="570" stroke="#13563F" strokeWidth="4" opacity="0.6" />
          ))}
          {[260, 560, 880, 1180].map((lx) => (
            <g key={lx}>
              <polygon points={`${lx - 14},18 ${lx + 14},18 ${lx + 76},190 ${lx - 76},190`} fill="#FFE8A3" opacity="0.09" />
              <rect x={lx - 20} y="18" width="40" height="10" rx="4" fill="#DFC088" />
            </g>
          ))}
        </g>
      ) : id === 'electronics' ? (
        <g>
          {/* Modern White, Silver & Baby-Blue Linear Architectural Light Bars */}
          {[240, 560, 880, 1200].map((lx) => (
            <g key={lx}>
              <rect x={lx - 90} y="24" width="180" height="8" rx="4" fill="#93C5FD" />
              <ellipse cx={lx} cy="52" rx="112" ry="18" fill="#BFDBFE" opacity="0.28" />
            </g>
          ))}
        </g>
      ) : id === 'toys' ? (
        <g>
          {/* Magical Warm Fairy Lights & Pastel Lavender/Pink Garlands */}
          <path d="M 30 34 Q 360 88 720 40 Q 1080 88 1410 34" fill="none" stroke="#DFC088" strokeWidth="2.5" />
          {[90, 180, 270, 360, 450, 540, 900, 990, 1080, 1170, 1260, 1350].map((bx, i) => (
            <g key={bx}>
              <circle cx={bx} cy={46 + Math.sin(i) * 14} r="10" fill="#FFE8A3" opacity="0.28" />
              <circle cx={bx} cy={46 + Math.sin(i) * 14} r="4.5" fill={i % 2 === 0 ? '#FFE8A3' : '#FFAED4'} />
            </g>
          ))}
        </g>
      ) : id === 'icecream' ? (
        <g>
          {/* Scalloped Pastel Mint & Strawberry Dessert Boutique Awning */}
          {Array.from({ length: 18 }).map((_, i) => (
            <path
              key={i}
              d={`M ${i * 80} 18 H ${(i + 1) * 80} V 64 Q ${i * 80 + 40} 82 ${i * 80} 64 Z`}
              fill={i % 3 === 0 ? '#9CEAD0' : i % 3 === 1 ? '#FFB6D5' : '#FFFDF9'}
              stroke="#DFC088"
              strokeWidth="1.2"
            />
          ))}
        </g>
      ) : isDining ? (
        <g>
          {/* Grand Five-Star Chandeliers & Starry Vaulted Dome */}
          <path d="M 380 18 A 340 85 0 0 0 1060 18 Z" fill="#131832" stroke="#DFC088" strokeWidth="2.5" />
          {[260, 560, 880, 1180].map((lx) => (
            <g key={lx}>
              <line x1={lx} y1="18" x2={lx} y2="62" stroke="#DFC088" strokeWidth="2.5" />
              <ellipse cx={lx} cy="70" rx="34" ry="11" fill="#FFF7DF" stroke="#DFC088" strokeWidth="2" />
              <circle cx={lx} cy="74" r="40" fill="#FFE8A3" opacity="0.16" />
            </g>
          ))}
        </g>
      ) : (
        <g>
          {/* Luxury Crystal Chandeliers & Warm Ambient Glow */}
          {[260, 560, 880, 1180].map((lx) => (
            <g key={lx}>
              <line x1={lx} y1="18" x2={lx} y2="62" stroke="#DFC088" strokeWidth="2.4" />
              <ellipse cx={lx} cy="70" rx="30" ry="10" fill="#FFF7E0" stroke="#DFC088" strokeWidth="2" />
              <circle cx={lx} cy="74" r="32" fill="#FFE8A3" opacity="0.22" />
            </g>
          ))}
        </g>
      )}

      {/* ==================== BESPOKE SIDE-WING ARCHITECTURE & SHOWROOM DISPLAYS ==================== */}
      {isRolex && (
        <g>
          {/* Left & Right Illuminated Emerald-and-Gold Rolex Watch Vitrines */}
          {[44, 1254].map((vx, side) => (
            <g key={vx}>
              <rect x={vx} y="188" width="144" height="190" rx="14" fill="#072219" stroke="#DFC088" strokeWidth="3.2" />
              <rect x={vx + 16} y="206" width="112" height="118" rx="10" fill="#0F4634" stroke="#DFC088" strokeWidth="1.5" />
              <circle cx={vx + 72} cy="264" r="32" fill="#09291E" stroke="#DFC088" strokeWidth="3.5" />
              <circle cx={vx + 72} cy="264" r="24" fill={side === 0 ? '#0F7653' : '#14161D'} />
              <line x1={vx + 72} y1="264" x2={vx + 72} y2="246" stroke="#FFE8A3" strokeWidth="2.8" />
              <line x1={vx + 72} y1="264" x2={vx + 88} y2="264" stroke="#FFE8A3" strokeWidth="2.4" />
              <text x={vx + 72} y="356" textAnchor="middle" fill="#F3D695" fontFamily="'Silkscreen', monospace" fontSize="6.5">
                {side === 0 ? 'OYSTER VAULT' : 'SWISS CHRONO'}
              </text>
            </g>
          ))}
        </g>
      )}

      {id === 'electronics' && (
        <g>
          {/* Apple-Inspired Wall Product Displays & Illuminated Stand */}
          <rect x="40" y="188" width="150" height="126" rx="14" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="3" />
          <rect x="54" y="202" width="122" height="72" rx="8" fill="#0F172A" />
          <text x="115" y="236" textAnchor="middle" fill="#93C5FD" fontFamily="'Silkscreen', monospace" fontSize="8">LUMINA M4</text>
          <text x="115" y="254" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="5.8">5K OLED · STUDIO</text>
          <text x="115" y="298" textAnchor="middle" fill="#1E293B" fontFamily="'Silkscreen', monospace" fontSize="6">TECH WALL</text>
          {/* Right Wing Illuminated AirPods Max & iPhone Stand */}
          <rect x="1254" y="192" width="144" height="176" rx="14" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="3" />
          <path d="M 1296 266 A 30 30 0 0 1 1356 266" fill="none" stroke="#1E293B" strokeWidth="6" />
          <rect x="1288" y="262" width="14" height="28" rx="6" fill="#93C5FD" />
          <rect x="1350" y="262" width="14" height="28" rx="6" fill="#93C5FD" />
          <rect x="1276" y="308" width="100" height="8" rx="4" fill="#E2E8F0" />
          <text x="1326" y="346" textAnchor="middle" fill="#1E293B" fontFamily="'Silkscreen', monospace" fontSize="6.5">AUDIO STUDIO</text>
        </g>
      )}

      {id === 'decor' && (
        <g>
          {/* Left Wing: Luxury Living Room Vignette (Sofa + Lamp + Wall Art) */}
          <rect x="40" y="188" width="152" height="184" rx="14" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.8" />
          <rect x="64" y="204" width="104" height="54" rx="8" fill="#FFE6F0" stroke="#DFC088" strokeWidth="2" />
          <circle cx="96" cy="232" r="14" fill="#FFB8D2" opacity="0.8" />
          <circle cx="132" cy="228" r="16" fill="#CFE8FF" opacity="0.75" />
          <rect x="58" y="282" width="116" height="42" rx="12" fill="#F9EFE4" stroke="#DFC088" strokeWidth="2.2" />
          <rect x="70" y="290" width="28" height="22" rx="6" fill="#FFD4E7" />
          <rect x="134" y="290" width="28" height="22" rx="6" fill="#E3D7FF" />
          <text x="116" y="352" textAnchor="middle" fill="#8A6D43" fontFamily="'Silkscreen', monospace" fontSize="6">LIVING SUITE</text>
          {/* Right Wing: Bedroom & Botanical Florals Vignette */}
          <rect x="1252" y="188" width="150" height="184" rx="14" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.8" />
          <path d="M 1294 316 V 230 A 32 28 0 0 1 1358 230 V 316 Z" fill="#EBF7FF" stroke="#DFC088" strokeWidth="3" />
          <circle cx="1300" cy="306" r="12" fill="#77D49A" />
          <circle cx="1352" cy="304" r="10" fill="#FF9FCB" />
          <text x="1327" y="352" textAnchor="middle" fill="#8A6D43" fontFamily="'Silkscreen', monospace" fontSize="6">BED &amp; FLORALS</text>
        </g>
      )}

      {id === 'toys' && (
        <g>
          {/* Left Wing: Giant 6ft Teddy Bear Showcase */}
          <rect x="42" y="188" width="148" height="184" rx="16" fill="#FFF7FC" stroke="#CDBBFF" strokeWidth="3" />
          <circle cx="96" cy="236" r="12" fill="#F4D7B8" stroke="#8C5A3C" strokeWidth="1.8" />
          <circle cx="136" cy="236" r="12" fill="#F4D7B8" stroke="#8C5A3C" strokeWidth="1.8" />
          <circle cx="116" cy="256" r="26" fill="#F4D7B8" stroke="#8C5A3C" strokeWidth="2" />
          <circle cx="107" cy="252" r="3" fill="#263052" />
          <circle cx="125" cy="252" r="3" fill="#263052" />
          <ellipse cx="116" cy="262" rx="8" ry="5" fill="#FFFDF9" />
          <rect x="102" y="284" width="28" height="10" rx="4" fill="#FF85B8" />
          <text x="116" y="352" textAnchor="middle" fill="#8F70DB" fontFamily="'Silkscreen', monospace" fontSize="6">GIANT TEDDY</text>
          {/* Right Wing: Pastel Dollhouse & Plush Cubbies */}
          <rect x="1254" y="188" width="146" height="184" rx="16" fill="#FFF7FC" stroke="#FF9FCB" strokeWidth="3" />
          <polygon points="1272,246 1327,204 1382,246" fill="#FF9FCB" stroke="#DFC088" strokeWidth="2" />
          <rect x="1280" y="246" width="94" height="82" rx="6" fill="#FFE6F2" stroke="#DFC088" strokeWidth="2" />
          <rect x="1294" y="260" width="24" height="24" rx="4" fill="#FFFFFF" />
          <rect x="1336" y="260" width="24" height="24" rx="4" fill="#FFFFFF" />
          <text x="1327" y="352" textAnchor="middle" fill="#C8437C" fontFamily="'Silkscreen', monospace" fontSize="6">DOLLHOUSE</text>
        </g>
      )}

      {isDining && (
        <g>
          {/* Left Wing: Five-Star Wine & Mocktail Display + Velvet Booth */}
          <rect x="42" y="188" width="148" height="182" rx="14" fill="#141933" stroke="#DFC088" strokeWidth="3" />
          <text x="116" y="216" textAnchor="middle" fill="#FFE8A3" fontFamily="'Silkscreen', monospace" fontSize="6.8">FIVE-STAR MENU</text>
          <line x1="60" y1="228" x2="172" y2="228" stroke="#DFC088" strokeWidth="1.4" />
          <text x="116" y="254" textAnchor="middle" fill="#FFFFFF" fontFamily="sans-serif" fontSize="10" fontWeight="bold">✦ Truffle Starters</text>
          <text x="116" y="278" textAnchor="middle" fill="#FFAED4" fontFamily="sans-serif" fontSize="10" fontWeight="bold">✦ Royal Indian &amp; Pasta</text>
          <text x="116" y="302" textAnchor="middle" fill="#FFE8A3" fontFamily="sans-serif" fontSize="10" fontWeight="bold">✦ Molten Desserts</text>
          <text x="116" y="326" textAnchor="middle" fill="#9CEAD0" fontFamily="sans-serif" fontSize="10" fontWeight="bold">✦ Artisan Mocktails</text>
          {/* Right Wing: Live Executive Chef Counter */}
          <rect x="1252" y="188" width="150" height="182" rx="14" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3.2" />
          <rect x="1264" y="200" width="126" height="96" rx="10" fill="#2A3254" />
          {/* Chef Arjun with White Chef Toque Hat */}
          <rect x="1312" y="210" width="30" height="18" rx="6" fill="#FFFFFF" />
          <circle cx="1327" cy="238" r="14" fill="#E6B89C" />
          <circle cx="1322" cy="238" r="1.8" fill="#263052" />
          <circle cx="1332" cy="238" r="1.8" fill="#263052" />
          <rect x="1308" y="252" width="38" height="36" rx="8" fill="#FFFFFF" stroke="#DFC088" strokeWidth="1.5" />
          <rect x="1268" y="296" width="118" height="14" rx="4" fill="#DFC088" />
          <text x="1327" y="346" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="6.5">LIVE CHEF PASS</text>
        </g>
      )}

      {id === 'icecream' && (
        <g>
          {/* Left Wing: 18-Flavour Glass Gelato Showcase Preview */}
          <rect x="42" y="188" width="148" height="182" rx="16" fill="#FFFDF9" stroke="#FF9FCB" strokeWidth="3" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={56 + c * 42}
                y={208 + r * 40}
                width="34"
                height="30"
                rx="6"
                fill={['#6E473B', '#FFF6E0', '#FF9FCB', '#B392F0', '#FFC857', '#A7E8C2', '#93D5FF', '#D49A6A', '#D94A64'][r * 3 + c]}
                stroke="#DFC088"
                strokeWidth="1.5"
              />
            ))
          )}
          <text x="116" y="352" textAnchor="middle" fill="#C8437C" fontFamily="'Silkscreen', monospace" fontSize="6">18 FLAVOURS</text>
          {/* Right Wing: Neon Waffle Cone & Sundae Bar */}
          <rect x="1254" y="188" width="146" height="182" rx="16" fill="#FFF7FB" stroke="#9CEAD0" strokeWidth="3" />
          <polygon points="1308,274 1346,274 1327,328" fill="#E8B87D" stroke="#C99438" strokeWidth="2" />
          <circle cx="1316" cy="264" r="15" fill="#FF9FCB" />
          <circle cx="1338" cy="264" r="15" fill="#9CEAD0" />
          <circle cx="1327" cy="246" r="16" fill="#FFF6E0" />
          <circle cx="1327" cy="228" r="5" fill="#FF4D79" />
          <text x="1327" y="352" textAnchor="middle" fill="#2F855A" fontFamily="'Silkscreen', monospace" fontSize="6">SUNDAE BAR</text>
        </g>
      )}

      {(id === 'handbags' || id === 'jewellery' || id === 'perfume') && (
        <g>
          {/* Luxury Illuminated Pedestals & Mirrors */}
          {[44, 1254].map((px) => (
            <g key={px}>
              <rect
                x={px}
                y="188"
                width="144"
                height="182"
                rx="16"
                fill={id === 'handbags' ? '#181A22' : '#FFFDF9'}
                stroke="#DFC088"
                strokeWidth="3"
              />
              <path
                d={`M ${px + 30} 322 V 236 A 42 36 0 0 1 ${px + 114} 236 V 322 Z`}
                fill={id === 'jewellery' ? '#263052' : id === 'perfume' ? '#FFF2F7' : '#262936'}
                stroke="#DFC088"
                strokeWidth="2.2"
              />
              <text x={px + 72} y="278" textAnchor="middle" fontSize="26">
                {id === 'handbags' ? '👜' : id === 'jewellery' ? '💎' : '🌸'}
              </text>
              <text
                x={px + 72}
                y="352"
                textAnchor="middle"
                fill={id === 'handbags' ? '#F3D695' : '#8A6D43'}
                fontFamily="'Silkscreen', monospace"
                fontSize="6.2"
              >
                {id === 'handbags' ? 'HAUTE LEATHER' : id === 'jewellery' ? 'VELVET VAULT' : 'PARFUM BAR'}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* ==================== STORE-SPECIFIC ILLUMINATED HEADER SIGN ==================== */}
      <rect x="374" y="88" width="692" height="68" rx="16" fill={signBg} stroke={borderAccent} strokeWidth="3.6" />
      {isRolex && (
        /* Golden 5-Point Rolex-Inspired Crown Crest */
        <path
          d="M 702 104 L 708 94 L 714 102 L 720 91 L 726 102 L 732 94 L 738 104 Z"
          fill="#DFC088"
        />
      )}
      <text x="720" y={isRolex ? 126 : 122} textAnchor="middle" fill={signText} fontFamily="'Silkscreen', monospace" fontSize="14">
        ✦ {store.name.toUpperCase()} ✦
      </text>
      <text x="720" y="144" textAnchor="middle" fill={signSub} fontFamily="'Silkscreen', monospace" fontSize="6.5">
        {subtitleByStore[id] ?? `${store.category.toUpperCase()} BOUTIQUE · LUXURY COLLECTION`}
      </text>

      {/* ==================== INTERACTIVE WALKABLE FLOOR ==================== */}
      <rect
        x="0"
        y="584"
        width="1440"
        height="316"
        fill={floorFill}
        style={{ cursor: 'pointer' }}
        onClick={onFloorClick}
      />

      {/* ==================== UNIQUE CENTER SHOWCASE ISLAND / LOUNGE ==================== */}
      <ellipse
        cx="720"
        cy="764"
        rx="196"
        ry="46"
        fill={isDarkTheme ? '#13241D' : store.wallTint}
        stroke={borderAccent}
        strokeWidth="2.4"
        opacity="0.92"
      />
      <rect
        x="546"
        y="740"
        width="348"
        height="42"
        rx="16"
        fill={signBg}
        stroke={borderAccent}
        strokeWidth="3"
      />
      <text x="720" y="765" textAnchor="middle" fill={signText} fontFamily="'Silkscreen', monospace" fontSize="7.2">
        {centerIslandLabel[id] ?? `✨ ${store.shortName} SHOWCASE ✨`}
      </text>
    </g>
  );
};
