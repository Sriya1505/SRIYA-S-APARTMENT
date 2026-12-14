import React from 'react';
import { BeautyProductDef } from './MakeupInventory';

interface BeautyProductIconProps {
  product: BeautyProductDef;
  size?: number;
  activeShadeHex?: string;
}

/**
 * Packaging-inspired crisp SVG product illustration for every real-world beauty item
 * (MAC bullet, Charlotte Tilbury rose-gold fluted bullet, Fenty prism Gloss Bomb,
 * Rare Beauty gold-ball blush, Dior Rosy Glow compact, Huda 9-pan palette, Cetaphil pump,
 * CeraVe tub, Neutrogena Hydro Boost jar, Minimalist/Plum/The Ordinary droppers,
 * Miss Dior bow flacon, Chanel Chance disc, YSL Libre gold, Good Girl stiletto, etc.)
 */
export const BeautyProductIcon: React.FC<BeautyProductIconProps> = ({
  product,
  size = 44,
  activeShadeHex,
}) => {
  const fill = activeShadeHex ?? product.primaryColor;
  const accent = product.accentColor;
  const cap = product.capColor;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className="pixel-crisp shrink-0"
      aria-hidden="true"
    >
      {product.silhouette === 'mac-bullet' && (
        <g>
          <rect x="17" y="20" width="14" height="22" rx="3" fill="#1E1D26" stroke="#303B60" strokeWidth="1.5" />
          <rect x="18" y="16" width="12" height="5" fill="#CBD5E1" />
          <path d="M 19 16 L 19 8 Q 24 4 29 10 L 29 16 Z" fill={fill} stroke="#303B60" strokeWidth="1.2" />
          <rect x="20" y="28" width="8" height="3" rx="1" fill="#E2E8F0" />
        </g>
      )}

      {product.silhouette === 'ct-fluted-bullet' && (
        <g>
          <rect x="16" y="19" width="16" height="23" rx="3" fill="#E2B39B" stroke="#8C5A46" strokeWidth="1.5" />
          <line x1="20" y1="20" x2="20" y2="41" stroke="#F7D7C2" strokeWidth="1.5" />
          <line x1="24" y1="20" x2="24" y2="41" stroke="#F7D7C2" strokeWidth="1.5" />
          <line x1="28" y1="20" x2="28" y2="41" stroke="#F7D7C2" strokeWidth="1.5" />
          <path d="M 19 19 L 19 9 L 29 12 L 29 19 Z" fill={fill} stroke="#8C5A46" strokeWidth="1.2" />
        </g>
      )}

      {product.silhouette === 'gloss-square' && (
        <g>
          <rect x="14" y="18" width="20" height="24" rx="4" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="15" y="7" width="18" height="12" rx="3" fill={cap} stroke="#303B60" strokeWidth="1.5" />
          <rect x="18" y="22" width="12" height="14" rx="2" fill="#FFFFFF" opacity="0.35" />
        </g>
      )}

      {product.silhouette === 'fenty-prism' && (
        <g>
          <polygon points="16,18 32,18 35,38 24,43 13,38" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="17" y="7" width="14" height="11" rx="2" fill="#1E1D26" stroke="#303B60" strokeWidth="1.4" />
          <line x1="24" y1="18" x2="24" y2="42" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.5" />
        </g>
      )}

      {product.silhouette === 'lip-wand' && (
        <g>
          <rect x="17" y="19" width="14" height="23" rx="3" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="18" y="7" width="12" height="12" rx="2" fill={cap} stroke="#303B60" strokeWidth="1.4" />
          <rect x="20" y="24" width="8" height="12" rx="1" fill="#FFFFFF" opacity="0.3" />
        </g>
      )}

      {(product.silhouette === 'foundation-bottle' || product.silhouette === 'fenty-foundation') && (
        <g>
          <rect x="14" y="16" width="20" height="26" rx="4" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="17" y="7" width="14" height="9" rx="2" fill={cap} stroke="#303B60" strokeWidth="1.4" />
          <rect x="17" y="22" width="14" height="12" rx="2" fill={accent} opacity="0.85" />
        </g>
      )}

      {product.silhouette === 'concealer-wand' && (
        <g>
          <rect x="19" y="18" width="10" height="24" rx="2" fill={fill} stroke="#303B60" strokeWidth="1.4" />
          <rect x="19" y="6" width="10" height="12" rx="2" fill={cap} stroke="#303B60" strokeWidth="1.4" />
        </g>
      )}

      {product.silhouette === 'rare-blush' && (
        <g>
          <rect x="16" y="19" width="16" height="23" rx="6" fill={fill} stroke="#303B60" strokeWidth="1.4" />
          <circle cx="24" cy="12" r="6" fill={cap} stroke="#8C5A46" strokeWidth="1.4" />
          <rect x="19" y="16" width="10" height="4" fill={accent} />
        </g>
      )}

      {product.silhouette === 'dior-compact' && (
        <g>
          <rect x="9" y="11" width="30" height="26" rx="5" fill={cap} stroke="#303B60" strokeWidth="1.5" />
          <rect x="13" y="15" width="22" height="18" rx="3" fill={fill} />
          <rect x="16" y="19" width="16" height="10" rx="2" fill="#FFFFFF" opacity="0.28" />
        </g>
      )}

      {product.silhouette === 'round-compact' && (
        <g>
          <circle cx="24" cy="24" r="16" fill={cap} stroke="#303B60" strokeWidth="1.6" />
          <circle cx="24" cy="24" r="11" fill={fill} />
          <circle cx="21" cy="21" r="3" fill="#FFFFFF" opacity="0.35" />
        </g>
      )}

      {product.silhouette === 'fenty-octagon' && (
        <g>
          <polygon points="16,8 32,8 40,16 40,32 32,40 16,40 8,32 8,16" fill="#FFFFFF" stroke="#303B60" strokeWidth="1.6" />
          <polygon points="18,13 30,13 35,18 35,30 30,35 18,35 13,30 13,18" fill={fill} />
        </g>
      )}

      {product.silhouette === 'palette-9pan' && (
        <g>
          <rect x="8" y="8" width="32" height="32" rx="4" fill={cap} stroke="#303B60" strokeWidth="1.6" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={12 + c * 9}
                y={12 + r * 9}
                width="7"
                height="7"
                rx="1.5"
                fill={['#F39EC0', '#E8A5B8', '#F2C98A', '#D689A0', '#B987B8', '#F7D2C4', '#C69A8E', '#9E6278', '#FFE4B8'][r * 3 + c]}
              />
            ))
          )}
        </g>
      )}

      {product.silhouette === 'palette-12pan' && (
        <g>
          <rect x="5" y="13" width="38" height="22" rx="4" fill={cap} stroke="#303B60" strokeWidth="1.6" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={8 + i * 5.5}
              y={17}
              width="4.5"
              height="14"
              rx="1"
              fill={['#FCE3D8', '#DF9F92', '#C69A8E', '#B37C84', '#946374', '#7A5678'][i]}
            />
          ))}
        </g>
      )}

      {product.silhouette === 'mascara-tube' && (
        <g>
          <rect x="19" y="8" width="10" height="34" rx="4" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="19" y="19" width="10" height="2" fill={accent} />
          <line x1="24" y1="10" x2="24" y2="17" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.6" />
        </g>
      )}

      {product.silhouette === 'liner-pencil' && (
        <g transform="rotate(30 24 24)">
          <rect x="21" y="6" width="6" height="32" rx="2" fill={fill} stroke="#303B60" strokeWidth="1.2" />
          <polygon points="21,38 27,38 24,44" fill={accent} />
        </g>
      )}

      {product.silhouette === 'spray-mist' && (
        <g>
          <rect x="15" y="16" width="18" height="26" rx="5" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="19" y="9" width="10" height="7" rx="2" fill={cap} stroke="#303B60" strokeWidth="1.3" />
          <rect x="22" y="6" width="4" height="3" fill={accent} />
          <rect x="18" y="23" width="12" height="10" rx="2" fill="#FFFFFF" opacity="0.7" />
        </g>
      )}

      {product.silhouette === 'beauty-sponge' && (
        <path
          d="M 24 7 C 32 16 36 25 36 31 C 36 38 31 42 24 42 C 17 42 12 38 12 31 C 12 25 16 16 24 7 Z"
          fill={fill}
          stroke="#303B60"
          strokeWidth="1.6"
        />
      )}

      {product.silhouette === 'brush-set' && (
        <g>
          {[14, 24, 34].map((bx, i) => (
            <g key={bx}>
              <rect x={bx - 2} y="20" width="4" height="22" rx="2" fill={fill} stroke="#303B60" strokeWidth="1" />
              <rect x={bx - 2} y="16" width="4" height="4" fill={cap} />
              <ellipse cx={bx} cy={12 + (i === 1 ? -1 : 1)} rx="4" ry="5" fill={accent} stroke="#303B60" strokeWidth="1" />
            </g>
          ))}
        </g>
      )}

      {product.silhouette === 'lash-curler' && (
        <g>
          <path d="M 14 14 Q 24 8 34 14" fill="none" stroke={fill} strokeWidth="4" strokeLinecap="round" />
          <line x1="16" y1="14" x2="18" y2="32" stroke="#303B60" strokeWidth="2.5" />
          <line x1="32" y1="14" x2="30" y2="32" stroke="#303B60" strokeWidth="2.5" />
          <circle cx="17" cy="36" r="5" fill="none" stroke={accent} strokeWidth="2.5" />
          <circle cx="31" cy="36" r="5" fill="none" stroke={accent} strokeWidth="2.5" />
        </g>
      )}

      {product.silhouette === 'cetaphil-pump' && (
        <g>
          <rect x="13" y="16" width="22" height="26" rx="6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.6" />
          <rect x="19" y="10" width="10" height="6" fill={cap} />
          <rect x="22" y="6" width="12" height="3.5" rx="1.5" fill={cap} />
          <rect x="16" y="22" width="16" height="8" rx="2" fill="#DBEAFE" />
          <rect x="17" y="24" width="14" height="3" fill={accent} />
        </g>
      )}

      {product.silhouette === 'cerave-tub' && (
        <g>
          <rect x="8" y="17" width="32" height="23" rx="5" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.6" />
          <rect x="7" y="12" width="34" height="7" rx="3" fill={cap} />
          <rect x="12" y="23" width="24" height="9" rx="2" fill="#DBEAFE" />
          <rect x="14" y="26" width="16" height="3" fill={accent} />
        </g>
      )}

      {product.silhouette === 'hydro-jar' && (
        <g>
          <rect x="10" y="18" width="28" height="22" rx="6" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="11" y="12" width="26" height="7" rx="3" fill={cap} stroke="#303B60" strokeWidth="1.4" />
          <rect x="15" y="24" width="18" height="7" rx="2" fill="#FFFFFF" opacity="0.6" />
        </g>
      )}

      {product.silhouette === 'serum-dropper' && (
        <g>
          <rect x="15" y="19" width="18" height="23" rx="4" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="18" y="13" width="12" height="6" rx="1.5" fill={cap} stroke="#303B60" strokeWidth="1.3" />
          <rect x="21" y="6" width="6" height="8" rx="3" fill={accent} />
          <rect x="17" y="24" width="14" height="11" rx="1.5" fill="#FFFFFF" opacity="0.75" />
        </g>
      )}

      {product.silhouette === 'sunscreen-tube' && (
        <g>
          <polygon points="14,10 34,10 31,34 17,34" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="18" y="34" width="12" height="7" rx="2" fill={cap} stroke="#303B60" strokeWidth="1.4" />
          <circle cx="24" cy="20" r="4.5" fill={accent} />
        </g>
      )}

      {product.silhouette === 'sheet-mask' && (
        <g>
          <rect x="10" y="8" width="28" height="32" rx="4" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <circle cx="24" cy="23" r="8" fill="#FFFFFF" stroke={accent} strokeWidth="1.4" />
          <circle cx="21" cy="22" r="1.4" fill="#303B60" />
          <circle cx="27" cy="22" r="1.4" fill="#303B60" />
        </g>
      )}

      {product.silhouette === 'lip-balm' && (
        <g>
          <rect x="17" y="13" width="14" height="28" rx="6" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="17" y="24" width="14" height="10" fill={cap} opacity="0.8" />
        </g>
      )}

      {(product.silhouette === 'hair-bottle' || product.silhouette === 'hair-tub') && (
        <g>
          {product.silhouette === 'hair-tub' ? (
            <>
              <rect x="9" y="18" width="30" height="22" rx="6" fill={fill} stroke="#303B60" strokeWidth="1.5" />
              <rect x="9" y="12" width="30" height="7" rx="3" fill={cap} stroke="#303B60" strokeWidth="1.4" />
            </>
          ) : (
            <>
              <rect x="15" y="15" width="18" height="27" rx="6" fill={fill} stroke="#303B60" strokeWidth="1.5" />
              <rect x="19" y="8" width="10" height="7" rx="2" fill={cap} stroke="#303B60" strokeWidth="1.3" />
              <rect x="18" y="22" width="12" height="12" rx="2" fill="#FFFFFF" opacity="0.65" />
            </>
          )}
        </g>
      )}

      {product.silhouette === 'hair-brush' && (
        <g>
          <ellipse cx="24" cy="18" rx="11" ry="12" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <ellipse cx="24" cy="18" rx="7" ry="8" fill={accent} />
          <rect x="21" y="29" width="6" height="14" rx="3" fill={cap} stroke="#303B60" strokeWidth="1.4" />
        </g>
      )}

      {product.silhouette === 'perfume-bow' && (
        <g>
          <rect x="12" y="17" width="24" height="24" rx="4" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="19" y="9" width="10" height="8" rx="2" fill={cap} stroke="#303B60" strokeWidth="1.3" />
          <polygon points="15,15 24,18 15,21" fill={accent} stroke="#303B60" strokeWidth="1" />
          <polygon points="33,15 24,18 33,21" fill={accent} stroke="#303B60" strokeWidth="1" />
          <rect x="17" y="24" width="14" height="9" rx="1.5" fill="#FFFFFF" opacity="0.88" />
        </g>
      )}

      {product.silhouette === 'perfume-round' && (
        <g>
          <circle cx="24" cy="27" r="14" fill={fill} stroke="#94A3B8" strokeWidth="2.2" />
          <rect x="19" y="7" width="10" height="7" rx="2" fill={cap} stroke="#303B60" strokeWidth="1.3" />
          <rect x="17" y="23" width="14" height="8" rx="2" fill="#FFFFFF" opacity="0.85" />
        </g>
      )}

      {product.silhouette === 'perfume-gold' && (
        <g>
          <rect x="13" y="16" width="22" height="26" rx="3" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="17" y="7" width="14" height="9" rx="1.5" fill={cap} />
          <rect x="13" y="24" width="22" height="6" fill={accent} opacity="0.9" />
        </g>
      )}

      {product.silhouette === 'perfume-heel' && (
        <g>
          <path d="M 11 36 L 26 36 Q 35 36 37 22 L 32 10 L 26 24 L 11 31 Z" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="33" y="22" width="4" height="19" rx="1" fill={accent} />
        </g>
      )}

      {product.silhouette === 'body-mist' && (
        <g>
          <rect x="15" y="14" width="18" height="28" rx="4" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="17" y="7" width="14" height="7" rx="2" fill={cap} stroke="#303B60" strokeWidth="1.3" />
          <rect x="18" y="20" width="12" height="16" rx="2" fill={accent} opacity="0.4" />
        </g>
      )}

      {product.silhouette === 'nail-polish' && (
        <g>
          <rect x="14" y="21" width="20" height="20" rx="5" fill={fill} stroke="#303B60" strokeWidth="1.5" />
          <rect x="19" y="7" width="10" height="14" rx="2" fill={cap} stroke="#303B60" strokeWidth="1.4" />
          <rect x="17" y="25" width="4" height="11" rx="2" fill="#FFFFFF" opacity="0.45" />
        </g>
      )}

      {product.silhouette === 'nail-tool' && (
        <g>
          <rect x="12" y="10" width="6" height="28" rx="3" fill={fill} stroke="#303B60" strokeWidth="1.3" />
          <rect x="24" y="12" width="12" height="24" rx="4" fill={accent} stroke="#303B60" strokeWidth="1.3" />
          <circle cx="30" cy="20" r="2.5" fill="#FFFFFF" />
          <circle cx="30" cy="28" r="2.5" fill="#FFD166" />
        </g>
      )}
    </svg>
  );
};
