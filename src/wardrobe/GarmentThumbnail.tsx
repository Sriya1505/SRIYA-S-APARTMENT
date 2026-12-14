import React from 'react';
import { ClothingItem } from './ClothingCatalog';
import { shadeHex } from './CharacterLayerRenderer';

export const GarmentThumbnail: React.FC<{ item: ClothingItem; color?: string }> = ({
  item,
  color,
}) => {
  const c = color || item.defaultColor;
  const dark = shadeHex(c, -28);
  const accent = item.secondaryColor || '#F2C14E';

  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 pixel-crisp">
      {item.slot === 'top' && (
        <g>
          <path d="M12 10 L18 8 L30 8 L36 10 L42 18 L35 23 L33 19 L33 40 L15 40 L15 19 L13 23 L6 18 Z" fill={c} stroke="#303B60" strokeWidth="2" />
          <rect x="20" y="9" width="8" height="4" rx="2" fill="#FFF8F5" />
          {item.pattern && <circle cx="24" cy="24" r="4" fill={accent} />}
        </g>
      )}
      {item.slot === 'bottom' && (
        <g>
          {item.style.includes('skirt') ? (
            <polygon points="14,10 34,10 40,38 8,38" fill={c} stroke="#303B60" strokeWidth="2" />
          ) : (
            <path d="M13 10 H35 L37 40 H26 L24 22 L22 40 H11 Z" fill={c} stroke="#303B60" strokeWidth="2" />
          )}
          <rect x="13" y="10" width="22" height="4" fill={dark} />
        </g>
      )}
      {item.slot === 'dress' && (
        <g>
          <path d="M16 8 H32 L34 18 L40 41 H8 L14 18 Z" fill={c} stroke="#303B60" strokeWidth="2" />
          <rect x="14" y="19" width="20" height="3" fill={accent} />
          {(item.style === 'saree' || item.style === 'lehenga' || item.style === 'anarkali') && (
            <line x1="16" y1="9" x2="34" y2="38" stroke="#F2C14E" strokeWidth="3" />
          )}
        </g>
      )}
      {item.slot === 'outerwear' && (
        <g>
          <path d="M10 10 L18 8 H30 L38 10 L42 36 H34 L34 40 H26 V16 H22 V40 H14 L14 36 H6 Z" fill={c} stroke="#303B60" strokeWidth="2" />
          <circle cx="19" cy="24" r="2" fill={accent} />
          <circle cx="29" cy="24" r="2" fill={accent} />
        </g>
      )}
      {item.slot === 'shoe' && (
        <g>
          {item.style === 'boot-tall' || item.style === 'ankle-boot' ? (
            <path d="M14 10 H26 V28 L38 32 V38 H12 Z" fill={c} stroke="#303B60" strokeWidth="2" />
          ) : item.style === 'stiletto' || item.style === 'heel' ? (
            <path d="M10 20 L20 28 L38 30 V35 H22 L16 28 V38 H12 V22 Z" fill={c} stroke="#303B60" strokeWidth="2" />
          ) : (
            <path d="M8 28 L14 18 H24 L30 24 L40 28 V35 H8 Z" fill={c} stroke="#303B60" strokeWidth="2" />
          )}
          <rect x="8" y="34" width="32" height="4" rx="1" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
        </g>
      )}
      {item.slot === 'bag' && (
        <g>
          <path d="M18 16 C18 9 30 9 30 16" fill="none" stroke={dark} strokeWidth="3" />
          <rect x="10" y="16" width="28" height="23" rx="5" fill={c} stroke="#303B60" strokeWidth="2" />
          <rect x="21" y="23" width="6" height="5" rx="1" fill="#F2C14E" />
        </g>
      )}
      {item.slot === 'watch' && (
        <g>
          <rect x="19" y="5" width="10" height="38" rx="3" fill={c} stroke="#303B60" strokeWidth="1.8" />
          <circle cx="24" cy="24" r="9" fill={item.style === 'smart-watch' ? '#A8D8FF' : '#FFF8F5'} stroke="#303B60" strokeWidth="2" />
          <line x1="24" y1="24" x2="24" y2="19" stroke="#303B60" strokeWidth="2" />
          <line x1="24" y1="24" x2="28" y2="24" stroke="#FF6FAD" strokeWidth="2" />
        </g>
      )}
      {item.slot === 'necklace' && (
        <g>
          <path d="M11 12 Q24 34 37 12" fill="none" stroke={c} strokeWidth="3" />
          <circle cx="24" cy="28" r="5" fill={accent} stroke="#303B60" strokeWidth="1.5" />
        </g>
      )}
      {item.slot === 'earrings' && (
        <g>
          <circle cx="16" cy="24" r="6" fill={c} stroke="#303B60" strokeWidth="1.8" />
          <circle cx="32" cy="24" r="6" fill={c} stroke="#303B60" strokeWidth="1.8" />
          {item.style === 'jhumka-earrings' && (
            <>
              <polygon points="10,30 22,30 16,22" fill={c} stroke="#303B60" strokeWidth="1.4" />
              <polygon points="26,30 38,30 32,22" fill={c} stroke="#303B60" strokeWidth="1.4" />
            </>
          )}
        </g>
      )}
      {item.slot === 'ring' && (
        <g>
          <circle cx="24" cy="27" r="10" fill="none" stroke={c} strokeWidth="4" />
          <polygon points="24,10 30,16 24,22 18,16" fill={accent} stroke="#303B60" strokeWidth="1.5" />
        </g>
      )}
      {item.slot === 'bracelet' && (
        <g>
          <ellipse cx="24" cy="25" rx="14" ry="10" fill="none" stroke={c} strokeWidth="4.5" />
          <circle cx="24" cy="35" r="3" fill={accent} />
        </g>
      )}
      {item.slot === 'accessory' && (
        <g>
          {item.style === 'sunglasses' ? (
            <>
              <rect x="6" y="18" width="15" height="12" rx="4" fill="#1E243B" stroke={c} strokeWidth="2.5" />
              <rect x="27" y="18" width="15" height="12" rx="4" fill="#1E243B" stroke={c} strokeWidth="2.5" />
              <line x1="21" y1="22" x2="27" y2="22" stroke={c} strokeWidth="2.5" />
            </>
          ) : (
            <>
              <circle cx="24" cy="24" r="13" fill={c} stroke="#303B60" strokeWidth="2" />
              <circle cx="24" cy="24" r="5" fill="#FFF8F5" />
            </>
          )}
        </g>
      )}
    </svg>
  );
};
