import React from 'react';
import { LuxuryStoreId } from './luxuryMallData';

interface PixelMallProductSpriteProps {
  storeId: LuxuryStoreId;
  colorHex: string;
  productName?: string;
  size?: number;
}

/**
 * Recognizable bespoke pixel-art SVG product illustrations tailored to each of the
 * 12 luxury Dreamlight Mall stores and specific product types.
 */
export const PixelMallProductArtGroup: React.FC<{
  storeId: LuxuryStoreId;
  colorHex: string;
  productName?: string;
}> = ({ storeId, colorHex, productName }) => {
  const ink = '#263052';
  const gold = '#DFC088';
  const lower = (productName ?? '').toLowerCase();

  // ==================== SPECIFIC PRODUCT SILHOUETTES ====================
  if (lower.includes('iphone') || lower.includes('phone')) {
    return (
      <g>
        <rect x="15" y="7" width="18" height="34" rx="4" fill={colorHex} stroke={ink} strokeWidth="1.8" />
        <rect x="17.5" y="11" width="13" height="25" rx="2" fill="#EBF6FF" />
        <rect x="21" y="9" width="6" height="1.5" rx="0.8" fill={ink} />
        <circle cx="24" cy="38.5" r="1.4" fill={ink} />
      </g>
    );
  }
  if (lower.includes('ipad') || lower.includes('tablet')) {
    return (
      <g>
        <rect x="10" y="10" width="28" height="30" rx="4" fill={colorHex} stroke={ink} strokeWidth="1.8" />
        <rect x="13" y="13" width="22" height="24" rx="2" fill="#EBF6FF" />
        <line x1="34" y1="9" x2="40" y2="35" stroke={gold} strokeWidth="2.5" strokeLinecap="round" />
      </g>
    );
  }
  if (lower.includes('headphone') || lower.includes('airpods') || lower.includes('earbud')) {
    return (
      <g>
        <path d="M 12 27 A 12 12 0 0 1 36 27" fill="none" stroke={ink} strokeWidth="3.2" />
        <rect x="9" y="25" width="7" height="13" rx="3" fill={colorHex} stroke={ink} strokeWidth="1.5" />
        <rect x="32" y="25" width="7" height="13" rx="3" fill={colorHex} stroke={ink} strokeWidth="1.5" />
      </g>
    );
  }
  if (lower.includes('camera') || lower.includes('vlog')) {
    return (
      <g>
        <rect x="8" y="16" width="32" height="22" rx="4" fill={colorHex} stroke={ink} strokeWidth="1.7" />
        <rect x="17" y="11" width="11" height="5" rx="2" fill={ink} />
        <circle cx="24" cy="27" r="7.5" fill="#263052" stroke={gold} strokeWidth="1.8" />
        <circle cx="24" cy="27" r="3.5" fill="#93C5FD" />
      </g>
    );
  }
  if (lower.includes('speaker')) {
    return (
      <g>
        <rect x="14" y="10" width="20" height="29" rx="9" fill={colorHex} stroke={ink} strokeWidth="1.7" />
        <ellipse cx="24" cy="14" rx="7" ry="2.5" fill="#93C5FD" />
        <line x1="17" y1="22" x2="31" y2="22" stroke={ink} strokeWidth="1.2" opacity="0.35" />
        <line x1="17" y1="28" x2="31" y2="28" stroke={ink} strokeWidth="1.2" opacity="0.35" />
      </g>
    );
  }
  if (lower.includes('keyboard')) {
    return (
      <g>
        <rect x="6" y="17" width="36" height="17" rx="3.5" fill={colorHex} stroke={ink} strokeWidth="1.6" />
        {[10, 16, 22, 28, 34].map((kx) => (
          <g key={kx}>
            <rect x={kx} y="21" width="4" height="4" rx="1" fill="#FFFFFF" />
            <rect x={kx} y="27" width="4" height="4" rx="1" fill="#FFFFFF" />
          </g>
        ))}
      </g>
    );
  }
  if (lower.includes('sofa') || lower.includes('armchair')) {
    return (
      <g>
        <rect x="8" y="21" width="32" height="16" rx="5" fill={colorHex} stroke={ink} strokeWidth="1.6" />
        <rect x="12" y="15" width="24" height="10" rx="4" fill={colorHex} stroke={ink} strokeWidth="1.5" />
        <line x1="12" y1="37" x2="12" y2="41" stroke={gold} strokeWidth="2.5" />
        <line x1="36" y1="37" x2="36" y2="41" stroke={gold} strokeWidth="2.5" />
      </g>
    );
  }
  if (lower.includes('bed') || lower.includes('bedding')) {
    return (
      <g>
        <rect x="10" y="12" width="28" height="12" rx="4" fill={colorHex} stroke={gold} strokeWidth="1.6" />
        <rect x="8" y="22" width="32" height="15" rx="3" fill="#FFFDF9" stroke={ink} strokeWidth="1.5" />
        <rect x="8" y="28" width="32" height="9" rx="2" fill={colorHex} stroke={ink} strokeWidth="1.4" />
      </g>
    );
  }
  if (lower.includes('mirror')) {
    return (
      <g>
        <path d="M 14 40 V 18 A 10 10 0 0 1 34 18 V 40 Z" fill="#EBF7FF" stroke={gold} strokeWidth="2.8" />
        <line x1="18" y1="20" x2="26" y2="30" stroke="#FFFFFF" strokeWidth="2.5" />
      </g>
    );
  }
  if (lower.includes('vase') || lower.includes('rose') || lower.includes('plant') || lower.includes('olive')) {
    return (
      <g>
        <polygon points="16,25 32,25 28,41 20,41" fill="#FFF4E6" stroke={gold} strokeWidth="1.6" />
        <circle cx="19" cy="18" r="6" fill={colorHex} stroke={ink} strokeWidth="1.2" />
        <circle cx="29" cy="18" r="6" fill="#77D49A" stroke={ink} strokeWidth="1.2" />
        <circle cx="24" cy="12" r="6.5" fill={colorHex} stroke={ink} strokeWidth="1.2" />
      </g>
    );
  }
  if (lower.includes('dollhouse')) {
    return (
      <g>
        <polygon points="10,20 24,8 38,20" fill="#FF85B8" stroke={ink} strokeWidth="1.5" />
        <rect x="12" y="20" width="24" height="20" rx="2" fill={colorHex} stroke={ink} strokeWidth="1.5" />
        <rect x="16" y="24" width="6" height="6" fill="#FFFFFF" />
        <rect x="26" y="24" width="6" height="6" fill="#FFFFFF" />
        <rect x="21" y="32" width="6" height="8" fill={gold} />
      </g>
    );
  }
  if (lower.includes('gift') || lower.includes('box') || lower.includes('block') || lower.includes('board')) {
    return (
      <g>
        <rect x="10" y="18" width="28" height="22" rx="4" fill={colorHex} stroke={ink} strokeWidth="1.6" />
        <rect x="21" y="18" width="6" height="22" fill={gold} />
        <rect x="10" y="25" width="28" height="5" fill={gold} />
        <circle cx="20" cy="14" r="4" fill="#FF6FAD" stroke={ink} strokeWidth="1.2" />
        <circle cx="28" cy="14" r="4" fill="#FF6FAD" stroke={ink} strokeWidth="1.2" />
      </g>
    );
  }
  if (lower.includes('ring') || lower.includes('earring') || lower.includes('bracelet') || lower.includes('bangle') || lower.includes('anklet')) {
    return (
      <g>
        <circle cx="24" cy="28" r="10" fill="none" stroke={gold} strokeWidth="3.5" />
        <polygon points="24,10 30,17 24,23 18,17" fill={colorHex} stroke={ink} strokeWidth="1.4" />
      </g>
    );
  }
  if (lower.includes('pizza')) {
    return (
      <g>
        <polygon points="24,8 40,39 8,39" fill="#FFE082" stroke="#D97706" strokeWidth="1.8" />
        <rect x="7" y="36" width="34" height="5" rx="2.5" fill="#E6A15C" stroke={ink} strokeWidth="1.3" />
        <circle cx="24" cy="21" r="3" fill="#EF4444" />
        <circle cx="18" cy="30" r="3" fill="#EF4444" />
        <circle cx="30" cy="30" r="3" fill="#EF4444" />
      </g>
    );
  }
  if (lower.includes('juice') || lower.includes('mocktail') || lower.includes('coffee') || lower.includes('chocolate') && storeId === 'dining' || lower.includes('milkshake')) {
    return (
      <g>
        <polygon points="16,14 32,14 29,39 19,39" fill={colorHex} stroke={ink} strokeWidth="1.6" />
        <line x1="27" y1="8" x2="25" y2="20" stroke="#FF6FAD" strokeWidth="2.4" />
        <rect x="16" y="14" width="16" height="5" rx="2" fill="#FFFDF9" />
      </g>
    );
  }
  if (lower.includes('cone') || lower.includes('sundae') || lower.includes('waffle')) {
    return (
      <g>
        <polygon points="16,25 32,25 24,42" fill="#E8B87D" stroke="#9E7835" strokeWidth="1.5" />
        <circle cx="20" cy="21" r="6" fill={colorHex} stroke={ink} strokeWidth="1.2" />
        <circle cx="28" cy="21" r="6" fill="#FF9FCB" stroke={ink} strokeWidth="1.2" />
        <circle cx="24" cy="14" r="6.5" fill="#FFF6E0" stroke={ink} strokeWidth="1.2" />
        <circle cx="24" cy="8" r="2.5" fill="#FF4D79" />
      </g>
    );
  }

  // ==================== DEFAULT PER-STORE SILHOUETTES (12 STORES) ====================
  switch (storeId) {
    case 'fashion':
      return (
        <g>
          <line x1="24" y1="38" x2="24" y2="45" stroke={gold} strokeWidth="2.6" />
          <line x1="17" y1="45" x2="31" y2="45" stroke={gold} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="24" cy="9" r="3.5" fill="#FFFDF9" stroke={gold} strokeWidth="1.5" />
          <polygon points="18,14 30,14 27,23 34,39 14,39 21,23" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <rect x="20" y="21" width="8" height="3" rx="1" fill={gold} />
        </g>
      );
    case 'shoes':
      return (
        <g>
          <rect x="7" y="36" width="34" height="5" rx="2" fill="#E5E7EB" stroke={gold} strokeWidth="1.4" />
          <path d="M 11 26 L 19 26 L 23 19 L 29 25 Q 37 26 37 33 H 11 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <line x1="11" y1="33" x2="37" y2="33" stroke="#FFFDF9" strokeWidth="2.5" />
        </g>
      );
    case 'handbags':
      return (
        <g>
          <path d="M 16 19 Q 24 7 32 19" fill="none" stroke={gold} strokeWidth="2.4" />
          <rect x="10" y="19" width="28" height="20" rx="5" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <path d="M 10 24 L 24 30 L 38 24" fill="none" stroke={ink} strokeWidth="1.4" />
          <rect x="21" y="28" width="6" height="4" rx="1.5" fill={gold} stroke={ink} strokeWidth="1" />
        </g>
      );
    case 'jewellery':
      return (
        <g>
          <polygon points="15,42 33,42 29,21 19,21" fill="#2A335C" stroke={gold} strokeWidth="1.5" />
          <path d="M 17 24 Q 24 34 31 24" fill="none" stroke="#FFFDF9" strokeWidth="2.5" strokeDasharray="3 2" />
          <polygon points="24,27 28,32 24,37 20,32" fill={colorHex} stroke={gold} strokeWidth="1.3" />
        </g>
      );
    case 'beauty':
      return (
        <g>
          <rect x="10" y="24" width="11" height="16" rx="2" fill={gold} stroke={ink} strokeWidth="1.5" />
          <polygon points="12,24 19,24 19,14 14,11 12,16" fill={colorHex} stroke={ink} strokeWidth="1.4" />
          <circle cx="31" cy="31" r="8" fill="#FFF4F8" stroke={ink} strokeWidth="1.5" />
          <circle cx="31" cy="31" r="5" fill={colorHex} />
        </g>
      );
    case 'perfume':
      return (
        <g>
          <rect x="13" y="18" width="22" height="22" rx="5" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <rect x="18" y="10" width="12" height="8" rx="2" fill={gold} stroke={ink} strokeWidth="1.4" />
          <rect x="17" y="23" width="14" height="11" rx="2" fill="#FFFDF9" stroke={gold} strokeWidth="1.2" />
        </g>
      );
    case 'watches':
      // Rolex-Inspired Fluted Bezel Watch on Emerald Cushion
      return (
        <g>
          <rect x="19" y="6" width="10" height="36" rx="3" fill={gold} stroke={ink} strokeWidth="1.5" />
          <circle cx="24" cy="24" r="11" fill={gold} stroke={ink} strokeWidth="1.6" />
          <circle cx="24" cy="24" r="8" fill={colorHex} />
          <line x1="24" y1="24" x2="24" y2="18" stroke="#FFFDF9" strokeWidth="1.8" />
          <line x1="24" y1="24" x2="29" y2="24" stroke="#FFFDF9" strokeWidth="1.6" />
        </g>
      );
    case 'electronics':
      return (
        <g>
          <rect x="9" y="14" width="30" height="20" rx="3" fill="#1E293B" stroke={colorHex} strokeWidth="2.2" />
          <rect x="12" y="17" width="24" height="14" rx="1.5" fill="#EBF6FF" />
          <polygon points="5,34 43,34 40,39 8,39" fill={colorHex} stroke={ink} strokeWidth="1.5" />
        </g>
      );
    case 'decor':
      return (
        <g>
          <polygon points="13,22 35,22 30,11 18,11" fill={colorHex} stroke={ink} strokeWidth="1.5" />
          <line x1="24" y1="22" x2="24" y2="38" stroke={gold} strokeWidth="3.5" />
          <ellipse cx="24" cy="39" rx="10" ry="3.5" fill={gold} stroke={ink} strokeWidth="1.4" />
        </g>
      );
    case 'toys':
      return (
        <g>
          <circle cx="16" cy="14" r="5" fill={colorHex} stroke={ink} strokeWidth="1.4" />
          <circle cx="32" cy="14" r="5" fill={colorHex} stroke={ink} strokeWidth="1.4" />
          <circle cx="24" cy="26" r="12" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <circle cx="20" cy="24" r="1.8" fill={ink} />
          <circle cx="28" cy="24" r="1.8" fill={ink} />
          <ellipse cx="24" cy="29" rx="4.5" ry="3" fill="#FFFDF9" />
          <circle cx="24" cy="28" r="1.6" fill="#FF6FAD" />
        </g>
      );
    case 'dining':
      return (
        <g>
          <ellipse cx="24" cy="36" rx="17" ry="4.5" fill="#FFFDF9" stroke={gold} strokeWidth="1.6" />
          <path d="M 10 34 A 14 14 0 0 1 38 34 Z" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <circle cx="24" cy="18" r="3" fill={gold} stroke={ink} strokeWidth="1.2" />
        </g>
      );
    case 'icecream':
    default:
      return (
        <g>
          <rect x="11" y="23" width="26" height="16" rx="4" fill={colorHex} stroke={ink} strokeWidth="1.6" />
          <path d="M 11 25 Q 17 17 24 23 Q 31 17 37 25" fill="#FFFDF9" stroke={ink} strokeWidth="1.4" />
          <circle cx="24" cy="15" r="4" fill="#FF5C8A" stroke={ink} strokeWidth="1.2" />
        </g>
      );
  }
};

export const PixelMallProductSprite: React.FC<PixelMallProductSpriteProps> = ({
  storeId,
  colorHex,
  productName,
  size = 56,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" className="pixel-crisp shrink-0">
    <PixelMallProductArtGroup storeId={storeId} colorHex={colorHex} productName={productName} />
  </svg>
);
