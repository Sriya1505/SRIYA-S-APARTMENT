import React from 'react';
import { BeautyProductSpriteKind } from './beautySalonData';

export type ExtendedBeautyArtKind =
  | BeautyProductSpriteKind
  | 'foundation'
  | 'sunscreen'
  | 'brush';

interface PixelBeautyArtGroupProps {
  kind: ExtendedBeautyArtKind;
  color?: string;
  accent?: string;
}

/**
 * Inline 40x40 pixel-art SVG <g> for LUXURY SALON ♡ products & tools.
 * Rendered both directly on in-world salon shelves/vanities AND inside station modals.
 */
export const PixelBeautyArtGroup: React.FC<PixelBeautyArtGroupProps> = ({
  kind,
  color = '#FFB3D9',
  accent = '#DFC088',
}) => {
  const ink = '#263052';

  switch (kind) {
    case 'shampoo':
    case 'body-lotion':
      return (
        <g>
          <rect x="11" y="13" width="18" height="23" rx="5" fill={color} stroke={ink} strokeWidth="1.5" />
          <rect x="16.5" y="7" width="7" height="6" rx="1.5" fill={accent} stroke={ink} strokeWidth="1.2" />
          <line x1="20" y1="7" x2="28" y2="7" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="14" y="19" width="12" height="10" rx="2" fill="#FFFDF9" stroke={accent} strokeWidth="0.9" />
          <circle cx="20" cy="24" r="2.2" fill={accent} opacity="0.8" />
        </g>
      );
    case 'foundation':
      return (
        <g>
          <rect x="12" y="14" width="16" height="22" rx="4" fill={color} stroke={ink} strokeWidth="1.5" />
          <rect x="15" y="9" width="10" height="5" rx="1.5" fill={accent} stroke={ink} strokeWidth="1.2" />
          <rect x="17" y="5" width="6" height="4" rx="1.5" fill="#263052" />
          <rect x="15" y="19" width="10" height="10" rx="2" fill="#FFFDF9" opacity="0.88" />
          <line x1="17" y1="24" x2="23" y2="24" stroke={ink} strokeWidth="1.2" />
        </g>
      );
    case 'sunscreen':
      return (
        <g>
          <path d="M 11 8 H 29 L 26 30 H 14 Z" fill={color} stroke={ink} strokeWidth="1.5" />
          <rect x="15" y="30" width="10" height="6" rx="2" fill="#FFFDF9" stroke={ink} strokeWidth="1.3" />
          <circle cx="20" cy="17" r="4" fill="#FFE082" stroke={ink} strokeWidth="1" />
          <line x1="15" y1="24" x2="25" y2="24" stroke={ink} strokeWidth="1.2" />
        </g>
      );
    case 'brush':
      return (
        <g>
          <rect x="18" y="18" width="4" height="18" rx="2" fill={color} stroke={ink} strokeWidth="1.3" />
          <rect x="17" y="13" width="6" height="5" fill={accent} stroke={ink} strokeWidth="1.2" />
          <path d="M 14 13 Q 20 3 26 13 Z" fill="#FFD4E7" stroke={ink} strokeWidth="1.4" />
        </g>
      );
    case 'hair-oil':
    case 'skincare':
      return (
        <g>
          <rect x="12" y="16" width="16" height="19" rx="4" fill={color} stroke={ink} strokeWidth="1.5" />
          <rect x="16" y="11" width="8" height="5" fill={accent} stroke={ink} strokeWidth="1.2" />
          <rect x="18" y="5" width="4" height="6" rx="1.5" fill={ink} />
          <circle cx="20" cy="25" r="3.6" fill="#FFFDF9" opacity="0.72" />
          <circle cx="20" cy="25" r="1.5" fill={accent} />
        </g>
      );
    case 'sheet-mask':
      return (
        <g>
          <rect x="9" y="7" width="22" height="28" rx="3.5" fill={color} stroke={ink} strokeWidth="1.5" />
          <ellipse cx="20" cy="21" rx="6.5" ry="8" fill="#FFFDF9" stroke={accent} strokeWidth="1.2" />
          <circle cx="17.5" cy="19" r="1.3" fill={ink} />
          <circle cx="22.5" cy="19" r="1.3" fill={ink} />
          <line x1="18" y1="24" x2="22" y2="24" stroke={ink} strokeWidth="1.1" />
        </g>
      );
    case 'hair-mask':
    case 'lip-care':
      return (
        <g>
          <rect x="9" y="17" width="22" height="16" rx="5" fill={color} stroke={ink} strokeWidth="1.5" />
          <rect x="8" y="11" width="24" height="6.5" rx="3" fill={accent} stroke={ink} strokeWidth="1.4" />
          <rect x="13" y="21" width="14" height="7" rx="2" fill="#FFFDF9" opacity="0.82" />
        </g>
      );
    case 'perfume':
      return (
        <g>
          <rect x="10" y="15" width="20" height="20" rx="5" fill={color} stroke={ink} strokeWidth="1.5" />
          <rect x="15" y="8" width="10" height="7" rx="2" fill={accent} stroke={ink} strokeWidth="1.4" />
          <rect x="17.5" y="5" width="5" height="3" rx="1" fill="#FFFDF9" stroke={ink} strokeWidth="1" />
          <rect x="14" y="20" width="12" height="10" rx="2" fill="#FFFDF9" stroke={accent} strokeWidth="1.1" />
          <circle cx="20" cy="25" r="2" fill="#FF6FAD" opacity="0.7" />
        </g>
      );
    case 'lipstick':
      return (
        <g>
          <rect x="14" y="21" width="12" height="15" rx="2" fill={accent} stroke={ink} strokeWidth="1.5" />
          <rect x="16" y="15" width="8" height="6" fill="#F2F2F7" stroke={ink} strokeWidth="1.2" />
          <polygon points="16,15 24,15 24,9 18,6 16,11" fill={color} stroke={ink} strokeWidth="1.4" />
        </g>
      );
    case 'palette':
      return (
        <g>
          <rect x="5" y="10" width="30" height="22" rx="4" fill="#FFF4F9" stroke={ink} strokeWidth="1.6" />
          <circle cx="12" cy="17" r="3.4" fill={color} stroke={ink} strokeWidth="1" />
          <circle cx="20" cy="17" r="3.4" fill={accent} stroke={ink} strokeWidth="1" />
          <circle cx="28" cy="17" r="3.4" fill="#FFE082" stroke={ink} strokeWidth="1" />
          <circle cx="12" cy="25" r="3.4" fill="#FF6FAD" stroke={ink} strokeWidth="1" />
          <circle cx="20" cy="25" r="3.4" fill="#FFB49A" stroke={ink} strokeWidth="1" />
          <circle cx="28" cy="25" r="3.4" fill="#A8D8FF" stroke={ink} strokeWidth="1" />
        </g>
      );
    case 'hair-accessory':
      return (
        <g>
          <ellipse cx="13" cy="20" rx="8" ry="6" fill={color} stroke={ink} strokeWidth="1.5" />
          <ellipse cx="27" cy="20" rx="8" ry="6" fill={color} stroke={ink} strokeWidth="1.5" />
          <circle cx="20" cy="20" r="4.5" fill={accent} stroke={ink} strokeWidth="1.4" />
        </g>
      );
    case 'styling-tool':
      return (
        <g>
          <rect x="8" y="10" width="23" height="11" rx="5" fill={color} stroke={ink} strokeWidth="1.6" />
          <rect x="18" y="21" width="6" height="14" rx="2" fill={accent} stroke={ink} strokeWidth="1.5" />
          <circle cx="13.5" cy="15.5" r="3" fill="#FFFDF9" />
          <rect x="30" y="12" width="3" height="7" rx="1" fill="#263052" />
        </g>
      );
    case 'jade-roller':
      return (
        <g>
          <line x1="20" y1="14" x2="20" y2="33" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
          <rect x="11" y="9" width="18" height="7" rx="3.5" fill={color} stroke={ink} strokeWidth="1.5" />
          <rect x="15" y="30" width="10" height="5" rx="2.5" fill={color} stroke={ink} strokeWidth="1.3" />
        </g>
      );
    case 'nail-polish':
    default:
      return (
        <g>
          <rect x="12" y="17" width="16" height="17" rx="4" fill={color} stroke={ink} strokeWidth="1.5" />
          <rect x="16" y="7" width="8" height="10" rx="2" fill={ink} />
          <line x1="16" y1="21" x2="16" y2="30" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.68" />
        </g>
      );
  }
};

interface PixelBeautySpriteProps {
  kind: ExtendedBeautyArtKind;
  color?: string;
  accent?: string;
  size?: number;
}

/**
 * Bespoke luxury pixel-art SVG sprites for LUXURY SALON ♡ products & tools.
 */
export const PixelBeautySprite: React.FC<PixelBeautySpriteProps> = ({
  kind,
  color = '#FFB3D9',
  accent = '#DFC088',
  size = 42,
}) => (
  <svg width={size} height={size} viewBox="0 0 40 40" className="pixel-crisp shrink-0">
    <PixelBeautyArtGroup kind={kind} color={color} accent={accent} />
  </svg>
);
