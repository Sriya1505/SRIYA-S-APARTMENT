import React from 'react';
import { FlagshipArtKey } from './luxuryMallData';

interface FlagshipProductArtProps {
  artKey: FlagshipArtKey;
  colorHex: string;
  secondaryHex?: string;
}

/**
 * Reusable Nike Swoosh path scaled cleanly for flagship banners, shelves & sneakers.
 */
export const NikeSwooshPath: React.FC<{ fill?: string; stroke?: string; transform?: string }> = ({
  fill = '#18191F',
  stroke = 'none',
  transform,
}) => (
  <path
    d="M 10 34 C 4 32 4 24 11 19 C 8 24 10 27 16 26 L 42 18 L 16 33 C 13.5 34.4 11.5 34.5 10 34 Z"
    fill={fill}
    stroke={stroke}
    strokeWidth={stroke === 'none' ? 0 : 0.8}
    transform={transform}
  />
);

/**
 * Individually recognizable 64x64 coordinate-space SVG product artwork for
 * SRIYA BOUTIQUE ♡ clothing, NIKE ♡ sneakers, and SEPHORA cosmetics.
 * Zero generic colored boxes or repeated rectangles!
 */
export const FlagshipProductArtGroup: React.FC<FlagshipProductArtProps> = ({
  artKey,
  colorHex,
  secondaryHex = '#FFFDF9',
}) => {
  const ink = '#1F2540';
  const gold = '#DFC088';

  switch (artKey) {
    // ==================== SRIYA BOUTIQUE ♡ CLOTHING SILHOUETTES ====================
    case 'dress-gown':
      // Floor-sweeping draped silk evening gown on gold hanger/mannequin
      return (
        <g>
          {/* Hanger hook */}
          <path d="M 30 6 A 2.5 2.5 0 1 1 34 8 L 32 10" fill="none" stroke={gold} strokeWidth="2" strokeLinecap="round" />
          <path d="M 22 14 L 32 9 L 42 14" fill="none" stroke={gold} strokeWidth="2" />
          {/* Sweetheart bodice */}
          <path d="M 24 15 Q 28 19 32 16 Q 36 19 40 15 L 38 28 H 26 Z" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          {/* Waist sash */}
          <rect x="25" y="26" width="14" height="3.5" rx="1.5" fill={gold} stroke={ink} strokeWidth="0.9" />
          {/* Flowing pleated floor skirt */}
          <path d="M 26 29.5 H 38 L 49 58 Q 32 61 15 58 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          {/* Draped silk folds */}
          <line x1="29" y1="30" x2="22" y2="57" stroke={secondaryHex} strokeWidth="1.4" opacity="0.7" />
          <line x1="32" y1="30" x2="32" y2="58" stroke={secondaryHex} strokeWidth="1.4" opacity="0.7" />
          <line x1="35" y1="30" x2="42" y2="57" stroke={secondaryHex} strokeWidth="1.4" opacity="0.7" />
        </g>
      );

    case 'dress-midi':
      // Puff-sleeve Parisian pleated midi dress with pearl buttons
      return (
        <g>
          <path d="M 30 6 A 2.5 2.5 0 1 1 34 8 L 32 10" fill="none" stroke={gold} strokeWidth="2" />
          {/* Puff sleeves */}
          <ellipse cx="19" cy="21" rx="5.5" ry="7" fill={colorHex} stroke={ink} strokeWidth="1.4" />
          <ellipse cx="45" cy="21" rx="5.5" ry="7" fill={colorHex} stroke={ink} strokeWidth="1.4" />
          {/* Bodice & square neckline */}
          <path d="M 22 15 H 27 L 28 19 H 36 L 37 15 H 42 L 39 30 H 25 Z" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          {/* Pearl buttons */}
          <circle cx="32" cy="22" r="1.2" fill="#FFFDF9" />
          <circle cx="32" cy="26" r="1.2" fill="#FFFDF9" />
          {/* Ribbon belt */}
          <rect x="24" y="29" width="16" height="3.2" rx="1.4" fill={secondaryHex} stroke={ink} strokeWidth="1" />
          {/* Knife-pleated midi skirt */}
          <path d="M 25 32 H 39 L 47 54 H 17 Z" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          {[24, 29, 35, 40].map((px) => (
            <line key={px} x1={32 + (px - 32) * 0.55} y1="33" x2={px} y2="53" stroke={ink} strokeWidth="0.9" opacity="0.35" />
          ))}
        </g>
      );

    case 'dress-couture':
      // Tiered tulle haute couture runway gown with sparkling waist
      return (
        <g>
          <circle cx="32" cy="9" r="3" fill="#FFFDF9" stroke={gold} strokeWidth="1.4" />
          <path d="M 24 14 Q 32 20 40 14 L 37 28 H 27 Z" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <path d="M 27 28 H 37 L 43 39 Q 32 42 21 39 Z" fill={colorHex} stroke={ink} strokeWidth="1.4" />
          <path d="M 21 39 Q 32 42 43 39 L 48 49 Q 32 53 16 49 Z" fill={secondaryHex} stroke={ink} strokeWidth="1.4" />
          <path d="M 16 49 Q 32 53 48 49 L 52 58 Q 32 62 12 58 Z" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <circle cx="29" cy="28" r="1.6" fill="#FFE8A3" />
          <circle cx="32" cy="28" r="1.8" fill="#FFE8A3" />
          <circle cx="35" cy="28" r="1.6" fill="#FFE8A3" />
        </g>
      );

    case 'dress-coord':
      // Pastel bow cropped top + flared mini skirt two-piece set
      return (
        <g>
          <path d="M 21 15 L 32 10 L 43 15" fill="none" stroke={gold} strokeWidth="2" />
          {/* Cropped bow top */}
          <path d="M 18 17 L 24 15 H 40 L 46 17 L 43 26 L 39 24 V 31 H 25 V 24 L 21 26 Z" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          {/* Satin bow detail */}
          <polygon points="28,22 32,25 28,28" fill={secondaryHex} stroke={ink} strokeWidth="0.9" />
          <polygon points="36,22 32,25 36,28" fill={secondaryHex} stroke={ink} strokeWidth="0.9" />
          {/* Flared matching skirt */}
          <path d="M 24 35 H 40 L 47 55 H 17 Z" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <rect x="24" y="35" width="16" height="3.5" fill={secondaryHex} stroke={ink} strokeWidth="1" />
        </g>
      );

    case 'top-blouse':
      // Puff-sleeve square-neck lace blouse
      return (
        <g>
          <path d="M 22 14 L 32 9 L 42 14" fill="none" stroke={gold} strokeWidth="2" />
          <ellipse cx="16" cy="27" rx="7" ry="11" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <ellipse cx="48" cy="27" rx="7" ry="11" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <path d="M 21 17 H 26 L 27 23 H 37 L 38 17 H 43 L 41 48 H 23 Z" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          {/* Lace ruffle hem & collar */}
          <path d="M 26 23 Q 29 26 32 23 Q 35 26 38 23" fill="none" stroke={secondaryHex} strokeWidth="1.6" />
          <line x1="23" y1="44" x2="41" y2="44" stroke={secondaryHex} strokeWidth="2" strokeDasharray="3 2" />
        </g>
      );

    case 'top-shirt':
      // Tailored collared button-down silk shirt
      return (
        <g>
          <path d="M 22 13 L 32 8 L 42 13" fill="none" stroke={gold} strokeWidth="2" />
          {/* Long sleeves */}
          <polygon points="21,16 11,40 18,43 24,25" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <polygon points="43,16 53,40 46,43 40,25" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          {/* Main shirt body */}
          <rect x="21" y="16" width="22" height="34" rx="2.5" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          {/* Crisp pointed collar */}
          <polygon points="25,15 32,23 28,15" fill={secondaryHex} stroke={ink} strokeWidth="1.1" />
          <polygon points="39,15 32,23 36,15" fill={secondaryHex} stroke={ink} strokeWidth="1.1" />
          {/* Center placket + buttons */}
          <line x1="32" y1="22" x2="32" y2="49" stroke={ink} strokeWidth="1" opacity="0.45" />
          {[27, 33, 39, 45].map((by) => (
            <circle key={by} cx="32" cy={by} r="1.2" fill={gold} stroke={ink} strokeWidth="0.6" />
          ))}
        </g>
      );

    case 'top-sweater':
      // Cozy cable-knit ribbed cashmere sweater
      return (
        <g>
          <path d="M 22 14 L 32 9 L 42 14" fill="none" stroke={gold} strokeWidth="2" />
          <polygon points="20,17 10,43 17,46 23,28" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <polygon points="44,17 54,43 47,46 41,28" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <rect x="20" y="16" width="24" height="34" rx="4" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          {/* Ribbed neckline & hem */}
          <path d="M 26 16 Q 32 22 38 16" fill="none" stroke={ink} strokeWidth="2" />
          <rect x="20" y="45" width="24" height="5" rx="1" fill={secondaryHex} stroke={ink} strokeWidth="1.2" />
          {/* Vertical cable-knit ribs */}
          {[25, 32, 39].map((kx) => (
            <line key={kx} x1={kx} y1="22" x2={kx} y2="44" stroke={secondaryHex} strokeWidth="1.8" strokeDasharray="4 2" />
          ))}
        </g>
      );

    case 'bottom-skirt':
      // Pleated high-waisted skirt on clip hanger
      return (
        <g>
          <line x1="19" y1="15" x2="45" y2="15" stroke={gold} strokeWidth="2.4" />
          <rect x="22" y="13" width="4" height="6" rx="1" fill={gold} stroke={ink} strokeWidth="0.9" />
          <rect x="38" y="13" width="4" height="6" rx="1" fill={gold} stroke={ink} strokeWidth="0.9" />
          {/* Waistband */}
          <rect x="21" y="19" width="22" height="5" rx="1.5" fill={colorHex} stroke={ink} strokeWidth="1.4" />
          {/* Flared pleated skirt body */}
          <path d="M 21 24 H 43 L 50 51 H 14 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          {/* Crisp stitched pleats */}
          {[21, 27, 32, 37, 43].map((px) => (
            <line key={px} x1={32 + (px - 32) * 0.65} y1="24" x2={px} y2="51" stroke={ink} strokeWidth="1.1" opacity="0.55" />
          ))}
          <rect x="29" y="20" width="6" height="3" rx="1" fill={gold} />
        </g>
      );

    case 'bottom-trousers':
      // Tailored wide-leg palazzo trousers with pressed creases & belt
      return (
        <g>
          <line x1="20" y1="12" x2="44" y2="12" stroke={gold} strokeWidth="2.4" />
          {/* Waistband & belt */}
          <rect x="21" y="15" width="22" height="5" rx="1.2" fill={colorHex} stroke={ink} strokeWidth="1.4" />
          <rect x="29" y="15.5" width="6" height="4" rx="1" fill={gold} stroke={ink} strokeWidth="0.8" />
          {/* Two tailored legs */}
          <path d="M 21 20 H 43 L 46 57 H 35 L 32 33 L 29 57 H 18 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          {/* Pressed front pleats */}
          <line x1="25" y1="22" x2="23" y2="55" stroke={ink} strokeWidth="1" opacity="0.35" />
          <line x1="39" y1="22" x2="41" y2="55" stroke={ink} strokeWidth="1" opacity="0.35" />
        </g>
      );

    case 'bottom-jeans':
      // Straight-leg denim jeans with stitched pockets, fly & rivets
      return (
        <g>
          <line x1="20" y1="12" x2="44" y2="12" stroke={gold} strokeWidth="2.4" />
          <rect x="21" y="15" width="22" height="5" rx="1" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <path d="M 21 20 H 43 L 45 57 H 35 L 32 32 L 29 57 H 19 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          {/* Denim pockets & contrast stitching */}
          <path d="M 21 24 Q 26 26 27 20" fill="none" stroke={secondaryHex} strokeWidth="1.4" />
          <path d="M 43 24 Q 38 26 37 20" fill="none" stroke={secondaryHex} strokeWidth="1.4" />
          <line x1="32" y1="20" x2="32" y2="29" stroke={secondaryHex} strokeWidth="1.4" />
          <circle cx="32" cy="17.5" r="1.3" fill={gold} />
          <line x1="20" y1="53" x2="29" y2="53" stroke={secondaryHex} strokeWidth="1.3" />
          <line x1="35" y1="53" x2="44" y2="53" stroke={secondaryHex} strokeWidth="1.3" />
        </g>
      );

    case 'outer-jacket':
      // Seoul bouclé tweed cropped blazer with lapels, pockets & gold buttons
      return (
        <g>
          <path d="M 21 13 L 32 8 L 43 13" fill="none" stroke={gold} strokeWidth="2" />
          {/* Structured sleeves */}
          <polygon points="19,16 10,42 18,45 23,28" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <polygon points="45,16 54,42 46,45 41,28" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          {/* Jacket body */}
          <rect x="19" y="16" width="26" height="31" rx="3" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          {/* Contrasting braided lapel trim */}
          <path d="M 27 16 L 32 28 L 37 16" fill="#FFFDF9" stroke={ink} strokeWidth="1.2" />
          <line x1="32" y1="28" x2="32" y2="47" stroke={ink} strokeWidth="1.3" />
          {/* Tweed flap pockets + 4 gold buttons */}
          <rect x="21.5" y="36" width="8" height="6" rx="1.2" fill={colorHex} stroke={gold} strokeWidth="1.3" />
          <rect x="34.5" y="36" width="8" height="6" rx="1.2" fill={colorHex} stroke={gold} strokeWidth="1.3" />
          <circle cx="29" cy="31" r="1.6" fill={gold} stroke={ink} strokeWidth="0.7" />
          <circle cx="35" cy="31" r="1.6" fill={gold} stroke={ink} strokeWidth="0.7" />
          <circle cx="29" cy="40" r="1.6" fill={gold} stroke={ink} strokeWidth="0.7" />
          <circle cx="35" cy="40" r="1.6" fill={gold} stroke={ink} strokeWidth="0.7" />
        </g>
      );

    case 'acc-handbag':
      // Quilted designer flap bag with woven gold chain & heart clasp
      return (
        <g>
          <path d="M 21 25 Q 32 7 43 25" fill="none" stroke={gold} strokeWidth="2.8" strokeDasharray="3 1.5" />
          <rect x="13" y="24" width="38" height="27" rx="6" fill={colorHex} stroke={ink} strokeWidth="1.7" />
          {/* Diamond quilting lines */}
          <line x1="18" y1="36" x2="26" y2="50" stroke={secondaryHex} strokeWidth="1" opacity="0.6" />
          <line x1="28" y1="36" x2="36" y2="50" stroke={secondaryHex} strokeWidth="1" opacity="0.6" />
          <line x1="38" y1="36" x2="46" y2="50" stroke={secondaryHex} strokeWidth="1" opacity="0.6" />
          {/* Envelope flap & gold clasp */}
          <path d="M 13 30 L 32 39 L 51 30" fill="none" stroke={ink} strokeWidth="1.5" />
          <rect x="28" y="35" width="8" height="6" rx="2" fill={gold} stroke={ink} strokeWidth="1.2" />
        </g>
      );

    case 'acc-accessories':
      // Pearl headband & designer pastel cat-eye sunglasses
      return (
        <g>
          <path d="M 16 28 A 16 15 0 0 1 48 28" fill="none" stroke={colorHex} strokeWidth="4.5" />
          {[19, 25, 32, 39, 45].map((px, i) => (
            <circle key={px} cx={px} cy={22 - (i === 2 ? 9 : i === 1 || i === 3 ? 6 : 0)} r="2.6" fill="#FFFDF9" stroke={gold} strokeWidth="1" />
          ))}
          {/* Cat-eye sunglasses */}
          <path d="M 12 37 L 28 39 L 25 48 Q 16 49 12 37 Z" fill="#232949" stroke={colorHex} strokeWidth="2" />
          <path d="M 52 37 L 36 39 L 39 48 Q 48 49 52 37 Z" fill="#232949" stroke={colorHex} strokeWidth="2" />
          <line x1="28" y1="40" x2="36" y2="40" stroke={gold} strokeWidth="2.2" />
        </g>
      );

    case 'shoe-heels':
      // Pointed satin designer slingback heel with crystal bow
      return (
        <g>
          <ellipse cx="32" cy="52" rx="22" ry="3.5" fill="#1F2540" opacity="0.14" />
          {/* Sculpted kitten heel */}
          <polygon points="15,38 20,38 18,50 15,50" fill={gold} stroke={ink} strokeWidth="1.3" />
          {/* Satin pointed shoe silhouette */}
          <path d="M 14 26 Q 16 37 26 42 L 52 46 Q 53 49 48 50 H 25 Q 19 45 14 38 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          {/* Ankle slingback strap */}
          <path d="M 14 26 Q 21 20 26 32" fill="none" stroke={colorHex} strokeWidth="2.5" />
          {/* Satin bow + crystal */}
          <polygon points="36,36 42,39 36,42" fill={secondaryHex} stroke={ink} strokeWidth="1" />
          <polygon points="46,36 40,39 46,42" fill={secondaryHex} stroke={ink} strokeWidth="1" />
          <circle cx="41" cy="39" r="2" fill="#FFE8A3" />
        </g>
      );

    // ==================== NIKE ♡ – JUST DO IT (10 RECOGNIZABLE SNEAKER SILHOUETTES) ====================
    case 'nike-af1':
      // Nike Air Force 1 '07: chunky iconic AF1 midsole, perforated toe box, crisp Swoosh
      return (
        <g>
          <ellipse cx="32" cy="51" rx="24" ry="3.5" fill="#000" opacity="0.16" />
          {/* Chunky AF1 white rubber sole + AIR heel embossing */}
          <path d="M 9 41 H 55 Q 56 48 51 49 H 11 Q 8 48 9 41 Z" fill="#FFFFFF" stroke={ink} strokeWidth="1.6" />
          <line x1="12" y1="45" x2="21" y2="45" stroke="#94A3B8" strokeWidth="1.3" />
          {/* Leather upper silhouette */}
          <path d="M 10 41 L 12 24 L 22 25 L 28 20 L 38 29 L 52 32 Q 56 35 55 41 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          {/* Toe box perforations & laces */}
          <circle cx="44" cy="34" r="0.9" fill="#94A3B8" />
          <circle cx="47" cy="35.5" r="0.9" fill="#94A3B8" />
          <line x1="27" y1="24" x2="32" y2="27" stroke={secondaryHex} strokeWidth="1.8" />
          <line x1="30" y1="27" x2="35" y2="30" stroke={secondaryHex} strokeWidth="1.8" />
          {/* Signature Nike Swoosh */}
          <NikeSwooshPath fill={secondaryHex} transform="translate(15, 22) scale(0.68)" />
        </g>
      );

    case 'nike-airmax':
      // Nike Air Max 270: oversized translucent Air Max heel window + sporty runner upper
      return (
        <g>
          <ellipse cx="32" cy="51" rx="24" ry="3.5" fill="#000" opacity="0.16" />
          {/* Sculpted foam forefoot + oversized translucent Air Max 270 heel unit */}
          <path d="M 9 40 H 55 Q 56 47 50 48 H 10 Q 8 47 9 40 Z" fill="#FFFFFF" stroke={ink} strokeWidth="1.5" />
          <rect x="11" y="40.5" width="16" height="6.8" rx="3" fill={secondaryHex} stroke={ink} strokeWidth="1.2" opacity="0.9" />
          <rect x="14" y="42.2" width="10" height="3.2" rx="1.5" fill="#FFFDF9" opacity="0.65" />
          {/* Mesh sporty upper & heel tab */}
          <path d="M 10 40 L 13 22 L 23 24 L 29 19 L 39 28 L 53 33 Q 56 36 55 40 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <path d="M 12 22 L 10 18 L 15 19" fill={secondaryHex} stroke={ink} strokeWidth="1.1" />
          <line x1="28" y1="23" x2="33" y2="26" stroke={secondaryHex} strokeWidth="1.7" />
          <line x1="31" y1="26" x2="36" y2="29" stroke={secondaryHex} strokeWidth="1.7" />
          <NikeSwooshPath fill={secondaryHex} transform="translate(17, 21) scale(0.62)" />
        </g>
      );

    case 'nike-dunk':
      // Nike Dunk Low Retro: iconic two-tone colorblock toe overlay, heel cap & flat court sole
      return (
        <g>
          <ellipse cx="32" cy="51" rx="24" ry="3.5" fill="#000" opacity="0.16" />
          {/* Flat stitched court sole */}
          <rect x="9" y="42" width="46" height="6" rx="2.5" fill="#FFFFFF" stroke={ink} strokeWidth="1.5" />
          <rect x="9" y="46" width="46" height="2.4" rx="1" fill={secondaryHex} />
          {/* Base white leather quarter panel */}
          <path d="M 10 42 L 12 25 L 22 27 L 28 21 L 39 30 L 53 33 Q 56 37 55 42 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          {/* Contrasting Dunk colorblock heel overlay + toe mudguard */}
          <path d="M 10 42 L 12 25 L 21 27 L 19 42 Z" fill={secondaryHex} stroke={ink} strokeWidth="1.2" />
          <path d="M 41 42 L 42 32 L 53 33 Q 56 37 55 42 Z" fill={secondaryHex} stroke={ink} strokeWidth="1.2" />
          <NikeSwooshPath fill={secondaryHex} transform="translate(15, 22) scale(0.66)" />
        </g>
      );

    case 'nike-jordan1':
      // Nike Air Jordan 1 High OG: tall ankle collar, colorblocked panels, wing logo & Swoosh
      return (
        <g>
          <ellipse cx="32" cy="52" rx="24" ry="3.5" fill="#000" opacity="0.16" />
          {/* Cupsole */}
          <rect x="9" y="43" width="46" height="5.5" rx="2" fill="#FFFFFF" stroke={ink} strokeWidth="1.5" />
          <rect x="9" y="47" width="46" height="2.5" rx="1" fill={colorHex} />
          {/* High-top silhouette */}
          <path d="M 10 43 L 12 13 L 24 14 L 29 22 L 39 30 L 53 34 Q 56 38 55 43 Z" fill="#FFFFFF" stroke={ink} strokeWidth="1.6" />
          {/* Black ankle collar + colorblocked heel & toe overlay */}
          <path d="M 12 13 L 24 14 L 26 21 L 11 21 Z" fill={secondaryHex} stroke={ink} strokeWidth="1.2" />
          <path d="M 10 43 L 11 24 L 22 25 L 20 43 Z" fill={colorHex} stroke={ink} strokeWidth="1.2" />
          <path d="M 42 43 L 43 32 L 53 34 Q 56 38 55 43 Z" fill={colorHex} stroke={ink} strokeWidth="1.2" />
          {/* Wing emblem on high collar */}
          <circle cx="19" cy="21" r="2.2" fill="#FFE082" stroke={ink} strokeWidth="0.8" />
          {/* Crisp Swoosh */}
          <NikeSwooshPath fill={secondaryHex} transform="translate(16, 23) scale(0.66)" />
        </g>
      );

    case 'nike-pegasus':
      // Nike Pegasus Running Shoe: sleek aerodynamic beveled heel & forward speed silhouette
      return (
        <g>
          <ellipse cx="32" cy="51" rx="24" ry="3.5" fill="#000" opacity="0.16" />
          {/* Sculpted beveled ReactX speed foam */}
          <path d="M 6 41 L 12 39 H 54 Q 57 45 50 47 H 12 Q 7 46 6 41 Z" fill="#FFFFFF" stroke={ink} strokeWidth="1.5" />
          <path d="M 12 43 H 48" stroke={secondaryHex} strokeWidth="2.4" strokeLinecap="round" />
          {/* Sleek low aerodynamic mesh upper */}
          <path d="M 11 39 L 15 24 L 24 27 L 31 22 L 42 30 L 54 35 Q 56 38 54 40 Z" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <line x1="29" y1="25" x2="35" y2="28" stroke={secondaryHex} strokeWidth="1.6" />
          <line x1="33" y1="28" x2="39" y2="31" stroke={secondaryHex} strokeWidth="1.6" />
          <NikeSwooshPath fill={secondaryHex} transform="translate(16, 21) scale(0.66)" />
        </g>
      );

    case 'nike-revolution':
      // Nike Revolution 7: lightweight knit everyday trainer with sculpted soft midsole
      return (
        <g>
          <ellipse cx="32" cy="51" rx="24" ry="3.5" fill="#000" opacity="0.16" />
          <path d="M 9 40 H 54 Q 56 47 49 48 H 11 Q 8 46 9 40 Z" fill="#FFFFFF" stroke={ink} strokeWidth="1.5" />
          <path d="M 10 40 L 14 25 L 24 27 L 30 22 L 41 30 L 53 34 Q 56 37 54 40 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          {/* Breathable knit dashes */}
          <line x1="40" y1="34" x2="48" y2="36" stroke={secondaryHex} strokeWidth="1.2" strokeDasharray="2 2" />
          <NikeSwooshPath fill={secondaryHex} transform="translate(16, 22) scale(0.65)" />
        </g>
      );

    case 'nike-blazer':
      // Nike Blazer Mid '77: vintage mid-top vulcanized sole, suede toe cap & oversized Swoosh
      return (
        <g>
          <ellipse cx="32" cy="52" rx="24" ry="3.5" fill="#000" opacity="0.16" />
          {/* Sail autoclave herringbone sole */}
          <rect x="9" y="42" width="46" height="6" rx="2" fill="#F5EFE2" stroke={ink} strokeWidth="1.5" />
          {/* Mid-top vintage silhouette */}
          <path d="M 10 42 L 12 17 L 23 18 L 28 24 L 39 31 L 53 35 Q 56 38 55 42 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          {/* Suede vintage toe overlay */}
          <path d="M 43 42 L 44 34 L 53 35 Q 56 38 55 42 Z" fill="#D5D0C8" stroke={ink} strokeWidth="1.2" />
          {/* Oversized retro Swoosh */}
          <NikeSwooshPath fill={secondaryHex} transform="translate(13, 19) scale(0.75)" />
        </g>
      );

    case 'nike-metcon':
      // Nike Metcon 9 Training: flat stable gym sole + Hyperlift heel plate + rope wrap
      return (
        <g>
          <ellipse cx="32" cy="51" rx="24" ry="3.5" fill="#000" opacity="0.16" />
          {/* Flat gym-stable outsole + Hyperlift heel clip */}
          <rect x="9" y="41" width="46" height="7" rx="2" fill="#E5E7EB" stroke={ink} strokeWidth="1.5" />
          <polygon points="9,41 20,41 18,48 9,48" fill={secondaryHex} stroke={ink} strokeWidth="1.2" />
          {/* Rope-wrap rubber mid-guard */}
          <path d="M 10 41 L 13 25 L 24 26 L 30 21 L 40 30 L 53 34 Q 56 37 55 41 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <polygon points="27,41 37,41 34,33 30,33" fill={secondaryHex} opacity="0.75" />
          <NikeSwooshPath fill={secondaryHex} transform="translate(17, 21) scale(0.62)" />
        </g>
      );

    case 'nike-slides':
      // Nike Victori One Slides: contoured foam footbed + wide padded Swoosh strap
      return (
        <g>
          <ellipse cx="32" cy="50" rx="24" ry="3.5" fill="#000" opacity="0.16" />
          {/* Contoured ergonomic foam footbed */}
          <path d="M 8 38 Q 20 42 36 40 L 55 38 Q 57 45 50 47 H 12 Q 7 46 8 38 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          {/* Wide padded slide strap */}
          <path d="M 22 40 L 26 24 Q 36 21 46 26 L 44 40 Z" fill={colorHex} stroke={ink} strokeWidth="1.7" />
          <NikeSwooshPath fill={secondaryHex} transform="translate(23, 21) scale(0.5)" />
        </g>
      );

    case 'nike-basketball':
      // Nike Court Pro Basketball: high-support sculpted ankle collar, traction pods & electric Swoosh
      return (
        <g>
          <ellipse cx="32" cy="52" rx="24" ry="3.5" fill="#000" opacity="0.16" />
          {/* Performance wavy traction midsole */}
          <path d="M 8 41 Q 22 39 36 41 L 55 40 Q 57 48 50 49 H 10 Q 7 47 8 41 Z" fill="#FFFFFF" stroke={ink} strokeWidth="1.5" />
          <path d="M 12 45 Q 28 42 48 46" fill="none" stroke={secondaryHex} strokeWidth="2.4" />
          {/* High-support sculpted performance upper */}
          <path d="M 10 41 L 11 16 Q 18 14 25 20 L 31 23 L 41 30 L 54 34 Q 56 38 55 41 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          {/* Lockdown forefoot strap */}
          <path d="M 33 25 L 38 41" stroke={secondaryHex} strokeWidth="2.5" />
          <NikeSwooshPath fill={secondaryHex} transform="translate(15, 22) scale(0.68)" />
        </g>
      );

    // ==================== SEPHORA RECOGNIZABLE BEAUTY & COSMETICS SILHOUETTES ====================
    case 'seph-lipstick':
      // Couture lipstick tube with clearly visible angled colored bullet!
      return (
        <g>
          <ellipse cx="32" cy="56" rx="13" ry="3" fill="#000" opacity="0.15" />
          {/* Sleek matte-black lower case */}
          <rect x="22" y="34" width="20" height="21" rx="2.5" fill="#18191F" stroke={ink} strokeWidth="1.6" />
          {/* Gold engraved collar */}
          <rect x="24" y="25" width="16" height="9" rx="1" fill={gold} stroke={ink} strokeWidth="1.3" />
          {/* Angled colored lipstick bullet */}
          <path d="M 26 25 V 13 Q 30 7 38 14 V 25 Z" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <ellipse cx="32.5" cy="13" rx="4.5" ry="2.2" fill="#FFFDF9" opacity="0.35" transform="rotate(24 32.5 13)" />
        </g>
      );

    case 'seph-lipgloss':
      // Clear gloss vial with glossy shade inside + black cap + wand
      return (
        <g>
          <ellipse cx="32" cy="56" rx="11" ry="2.8" fill="#000" opacity="0.15" />
          <rect x="24" y="10" width="16" height="14" rx="2.5" fill="#18191F" stroke={ink} strokeWidth="1.5" />
          <rect x="23" y="24" width="18" height="31" rx="4" fill="#FFFDF9" stroke={ink} strokeWidth="1.5" />
          <rect x="25.5" y="27" width="13" height="25" rx="2.5" fill={colorHex} />
          <line x1="28" y1="29" x2="28" y2="49" stroke="#FFFFFF" strokeWidth="2" opacity="0.55" />
        </g>
      );

    case 'seph-foundation':
      // Frosted luxury glass foundation bottle with matte-black dispenser pump!
      return (
        <g>
          <ellipse cx="32" cy="56" rx="15" ry="3" fill="#000" opacity="0.15" />
          {/* Pump nozzle & neck */}
          <path d="M 27 11 H 40 V 15 H 35 V 20 H 29 V 15 H 27 Z" fill="#18191F" stroke={ink} strokeWidth="1.3" />
          <rect x="26" y="19" width="12" height="5" rx="1" fill={gold} stroke={ink} strokeWidth="1.2" />
          {/* Heavy frosted glass square bottle */}
          <rect x="19" y="24" width="26" height="31" rx="4" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          {/* Minimalist Sephora-style white label */}
          <rect x="23" y="31" width="18" height="16" rx="1.5" fill="#FFFDF9" stroke="#E5E7EB" strokeWidth="1" />
          <line x1="26" y1="36" x2="38" y2="36" stroke="#18191F" strokeWidth="1.5" />
          <line x1="27" y1="41" x2="37" y2="41" stroke="#64748B" strokeWidth="1.1" />
        </g>
      );

    case 'seph-concealer':
      // Tall square glass concealer vial with black cap
      return (
        <g>
          <rect x="25" y="10" width="14" height="16" rx="2" fill="#18191F" stroke={ink} strokeWidth="1.4" />
          <rect x="24" y="26" width="16" height="29" rx="3" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <line x1="27.5" y1="29" x2="27.5" y2="51" stroke="#FFFFFF" strokeWidth="2" opacity="0.55" />
        </g>
      );

    case 'seph-perfume-rose':
    case 'seph-perfume-vanilla':
      // Faceted crystal luxury perfume flacon with bow / crystal stopper
      return (
        <g>
          <ellipse cx="32" cy="56" rx="17" ry="3" fill="#000" opacity="0.15" />
          {/* Faceted crystal cap */}
          <rect x="25" y="10" width="14" height="10" rx="2.5" fill="#EBF6FF" stroke={ink} strokeWidth="1.4" />
          {/* Ribbon bow around atomizer neck */}
          <rect x="28" y="20" width="8" height="4" fill={gold} stroke={ink} strokeWidth="1" />
          {artKey === 'seph-perfume-rose' && (
            <>
              <polygon points="22,20 28,22 22,25" fill="#DCE4EE" stroke={ink} strokeWidth="1" />
              <polygon points="42,20 36,22 42,25" fill="#DCE4EE" stroke={ink} strokeWidth="1" />
            </>
          )}
          {/* Heavy crystal glass flacon */}
          <rect x="16" y="24" width="32" height="31" rx="6" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <rect x="21" y="30" width="22" height="17" rx="2" fill="#FFFDF9" stroke={gold} strokeWidth="1.3" />
          <line x1="25" y1="36" x2="39" y2="36" stroke={ink} strokeWidth="1.4" />
          <line x1="27" y1="41" x2="37" y2="41" stroke={gold} strokeWidth="1.2" />
        </g>
      );

    case 'seph-cleanser':
    case 'seph-sunscreen':
      // Squeezable skincare cleanser / SPF tube standing on flip-cap
      return (
        <g>
          <ellipse cx="32" cy="56" rx="13" ry="2.8" fill="#000" opacity="0.14" />
          <polygon points="20,12 44,12 41,46 23,46" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <rect x="20" y="10" width="24" height="4" rx="1" fill="#FFFDF9" stroke={ink} strokeWidth="1.2" />
          <rect x="25" y="46" width="14" height="9" rx="2" fill="#FFFDF9" stroke={ink} strokeWidth="1.5" />
          <rect x="24" y="21" width="16" height="15" rx="2" fill="#FFFDF9" opacity="0.88" />
          <text x="32" y="31" textAnchor="middle" fill={ink} fontFamily="'Silkscreen', monospace" fontSize="6">
            {artKey === 'seph-sunscreen' ? 'SPF' : 'CLN'}
          </text>
        </g>
      );

    case 'seph-serum':
      // Apothecary glass dropper serum bottle
      return (
        <g>
          <ellipse cx="32" cy="56" rx="13" ry="2.8" fill="#000" opacity="0.15" />
          {/* Rubber pipette bulb + white ring */}
          <path d="M 29 15 V 10 A 3 3 0 0 1 35 10 V 15 Z" fill="#FFFDF9" stroke={ink} strokeWidth="1.3" />
          <rect x="26" y="15" width="12" height="5" rx="1" fill={gold} stroke={ink} strokeWidth="1.2" />
          {/* Rounded glass serum vial */}
          <path d="M 27 20 H 37 L 43 27 V 54 H 21 V 27 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <rect x="24" y="32" width="16" height="16" rx="2" fill="#FFFDF9" opacity="0.9" />
          <circle cx="32" cy="40" r="3.5" fill={colorHex} />
        </g>
      );

    case 'seph-moisturizer':
      // Frosted ceramic luxury moisturizer cream jar
      return (
        <g>
          <ellipse cx="32" cy="55" rx="18" ry="3.2" fill="#000" opacity="0.15" />
          <rect x="16" y="21" width="32" height="9" rx="3" fill="#FFFDF9" stroke={ink} strokeWidth="1.5" />
          <rect x="15" y="30" width="34" height="24" rx="6" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <rect x="21" y="36" width="22" height="11" rx="2" fill="#FFFDF9" stroke={gold} strokeWidth="1.1" />
        </g>
      );

    case 'seph-mascara':
      // Volume mascara tube + bristle wand side by side
      return (
        <g>
          <rect x="18" y="12" width="13" height="42" rx="4" fill="#18191F" stroke={ink} strokeWidth="1.5" />
          <rect x="18" y="23" width="13" height="4" fill="#FF6FAD" />
          {/* Pulled-out bristle spoolie wand */}
          <rect x="38" y="12" width="9" height="14" rx="2" fill="#18191F" stroke={ink} strokeWidth="1.3" />
          <line x1="42.5" y1="26" x2="42.5" y2="52" stroke={ink} strokeWidth="1.8" />
          <ellipse cx="42.5" cy="46" rx="4.2" ry="7" fill="#18191F" />
        </g>
      );

    case 'seph-eyeliner':
      // Sleek precision felt-tip liquid eyeliner pen
      return (
        <g>
          <rect x="28" y="18" width="8" height="36" rx="2.5" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <polygon points="29,18 35,18 32,7" fill={colorHex} stroke={ink} strokeWidth="1.2" />
          <rect x="28" y="27" width="8" height="3" fill={gold} />
        </g>
      );

    case 'seph-blush':
      // Open mirrored round blush compact with embossed pastel blush pan
      return (
        <g>
          <ellipse cx="32" cy="56" rx="17" ry="3" fill="#000" opacity="0.15" />
          {/* Open mirrored upper lid */}
          <ellipse cx="32" cy="21" rx="15" ry="11" fill="#18191F" stroke={ink} strokeWidth="1.6" />
          <ellipse cx="32" cy="21" rx="11.5" ry="8" fill="#DFF2FF" />
          <line x1="25" y1="16" x2="31" y2="25" stroke="#FFFFFF" strokeWidth="2" opacity="0.7" />
          {/* Lower blush pan */}
          <ellipse cx="32" cy="43" rx="16" ry="12" fill="#18191F" stroke={ink} strokeWidth="1.6" />
          <ellipse cx="32" cy="43" rx="12" ry="8.5" fill={colorHex} />
          <path d="M 24 43 Q 32 39 40 43" fill="none" stroke="#FFFDF9" strokeWidth="1.2" opacity="0.55" />
        </g>
      );

    case 'seph-palette':
      // 12-pan luxury mirrored eyeshadow palette
      return (
        <g>
          {/* Mirrored top lid */}
          <rect x="11" y="10" width="42" height="19" rx="3" fill="#18191F" stroke={ink} strokeWidth="1.6" />
          <rect x="15" y="13" width="34" height="13" rx="1.5" fill="#E3F2FF" />
          {/* 12 distinct colored eyeshadow pans */}
          <rect x="11" y="31" width="42" height="24" rx="3" fill="#18191F" stroke={ink} strokeWidth="1.6" />
          {[
            '#FFF0F5', '#FFB3D9', '#FF85B8', '#D94A78',
            '#F5E4C8', '#DFC088', '#D49A79', '#8B5A4C',
            '#E6DCFF', '#CDBBFF', '#9B7CF6', '#3A355C',
          ].map((shade, idx) => (
            <rect
              key={idx}
              x={15 + (idx % 4) * 9}
              y={34 + Math.floor(idx / 4) * 6.5}
              width="7.2"
              height="5"
              rx="1"
              fill={shade}
            />
          ))}
        </g>
      );

    case 'seph-brushes':
      // 3-piece plush makeup brush set with gold ferrules
      return (
        <g>
          {[20, 32, 44].map((bx, i) => (
            <g key={bx}>
              <ellipse cx={bx} cy={17 + (i === 1 ? -3 : 1)} rx={i === 1 ? 6 : 4.5} ry={i === 1 ? 9 : 7} fill="#E6C9D8" stroke={ink} strokeWidth="1.3" />
              <rect x={bx - 3} y="24" width="6" height="8" fill={gold} stroke={ink} strokeWidth="1" />
              <rect x={bx - 2.5} y="32" width="5" height="23" rx="2" fill={colorHex} stroke={ink} strokeWidth="1.3" />
            </g>
          ))}
        </g>
      );

    case 'seph-sponge':
    default:
      // Teardrop velvet blending sponge on mini gold holder
      return (
        <g>
          <ellipse cx="32" cy="54" rx="12" ry="3" fill="#000" opacity="0.14" />
          <path d="M 32 12 C 42 25 46 38 43 46 C 40 52 24 52 21 46 C 18 38 22 25 32 12 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <path d="M 27 28 Q 25 38 28 44" fill="none" stroke="#FFFDF9" strokeWidth="2" opacity="0.45" strokeLinecap="round" />
          <ellipse cx="32" cy="51" rx="10" ry="3.5" fill="none" stroke={gold} strokeWidth="2.2" />
        </g>
      );
  }
};

export const FlagshipProductSprite: React.FC<{
  artKey: FlagshipArtKey;
  colorHex: string;
  secondaryHex?: string;
  size?: number;
}> = ({ artKey, colorHex, secondaryHex, size = 72 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" className="pixel-crisp shrink-0">
    <FlagshipProductArtGroup artKey={artKey} colorHex={colorHex} secondaryHex={secondaryHex} />
  </svg>
);
