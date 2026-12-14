import React from 'react';
import { GrocerySpriteKind } from './supermarketData';

interface PixelGrocerySpriteProps {
  kind: GrocerySpriteKind;
  color?: string;
  size?: number;
}

/**
 * Inline SVG group (40x40 coordinate space) rendering individually recognizable
 * pixel-art grocery products directly on supermarket shelves, islands, baskets & modals.
 */
export const PixelGroceryArtGroup: React.FC<{ kind: GrocerySpriteKind; color?: string }> = ({
  kind,
  color = '#FF6FAD',
}) => {
  const ink = '#263052';
  const leaf = '#58C482';

  switch (kind) {
    case 'apple':
      return (
        <g>
          <path d="M 11 21 C 11 13 18 12 20 15 C 22 12 29 13 29 21 C 29 29 24 33 20 32 C 16 33 11 29 11 21 Z" fill={color} stroke={ink} strokeWidth="1.6" />
          <circle cx="15.5" cy="18.5" r="2.6" fill="#FFFFFF" opacity="0.38" />
          <line x1="20" y1="14" x2="20" y2="7" stroke="#6E4E2E" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="25" cy="10" rx="4.6" ry="2.4" transform="rotate(-24 25 10)" fill={leaf} stroke={ink} strokeWidth="1" />
        </g>
      );
    case 'tomato':
      return (
        <g>
          <ellipse cx="20" cy="23" rx="11.5" ry="9.5" fill={color} stroke={ink} strokeWidth="1.6" />
          <polygon points="15,14 20,10 25,14 22,16 20,13 18,16" fill={leaf} stroke={ink} strokeWidth="1" />
          <circle cx="15" cy="20" r="2.5" fill="#FFFFFF" opacity="0.35" />
        </g>
      );
    case 'orange':
      return (
        <g>
          <circle cx="20" cy="22" r="11" fill={color} stroke={ink} strokeWidth="1.6" />
          <circle cx="16" cy="18" r="2.4" fill="#FFF8DC" opacity="0.45" />
          <circle cx="24" cy="24" r="1" fill="#D97706" />
          <circle cx="22" cy="27" r="1" fill="#D97706" />
          <ellipse cx="24" cy="10" rx="4.5" ry="2.2" transform="rotate(-20 24 10)" fill={leaf} stroke={ink} strokeWidth="1" />
        </g>
      );
    case 'mango':
      return (
        <g>
          <path d="M 13 16 C 17 10 28 11 30 19 C 31 27 23 34 15 32 C 11 30 9 22 13 16 Z" fill={color} stroke={ink} strokeWidth="1.6" />
          <path d="M 22 13 C 26 14 29 19 28 24" fill="none" stroke="#FF6B6B" strokeWidth="2.4" opacity="0.55" />
          <line x1="20" y1="12" x2="22" y2="7" stroke="#6E4E2E" strokeWidth="2.2" />
          <ellipse cx="26" cy="9" rx="4.2" ry="2" transform="rotate(-18 26 9)" fill={leaf} stroke={ink} strokeWidth="1" />
        </g>
      );
    case 'banana':
      return (
        <g>
          <path d="M 8 24 Q 20 34 32 13 Q 26 23 8 24 Z" fill={color} stroke={ink} strokeWidth="1.6" />
          <path d="M 11 28 Q 23 35 33 17 Q 26 27 11 28 Z" fill="#FCD34D" stroke={ink} strokeWidth="1.3" />
          <rect x="30" y="10" width="3.5" height="5" rx="1" fill="#6E4E2E" />
        </g>
      );
    case 'strawberry':
      return (
        <g>
          <path d="M 11 16 Q 20 38 29 16 Q 20 12 11 16 Z" fill={color} stroke={ink} strokeWidth="1.6" />
          <polygon points="13,14 20,8 27,14 20,17" fill={leaf} stroke={ink} strokeWidth="1.1" />
          <circle cx="17" cy="21" r="1.1" fill="#FFE082" />
          <circle cx="23" cy="22" r="1.1" fill="#FFE082" />
          <circle cx="20" cy="27" r="1.1" fill="#FFE082" />
        </g>
      );
    case 'grapes':
      return (
        <g>
          <line x1="20" y1="6" x2="20" y2="12" stroke="#6E4E2E" strokeWidth="2.4" />
          <ellipse cx="25" cy="9" rx="4" ry="2.2" fill={leaf} stroke={ink} strokeWidth="1" />
          {[[14, 16], [20, 16], [26, 16], [17, 22], [23, 22], [20, 28]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="4.4" fill={color} stroke={ink} strokeWidth="1.2" />
          ))}
        </g>
      );
    case 'carrot':
      return (
        <g>
          <polygon points="13,14 27,14 20,35" fill={color} stroke={ink} strokeWidth="1.6" />
          <line x1="16" y1="20" x2="22" y2="20" stroke="#C2410C" strokeWidth="1.1" opacity="0.6" />
          <line x1="18" y1="26" x2="22" y2="26" stroke="#C2410C" strokeWidth="1.1" opacity="0.6" />
          <line x1="20" y1="14" x2="14" y2="6" stroke={leaf} strokeWidth="2.4" />
          <line x1="20" y1="14" x2="20" y2="5" stroke={leaf} strokeWidth="2.4" />
          <line x1="20" y1="14" x2="26" y2="6" stroke={leaf} strokeWidth="2.4" />
        </g>
      );
    case 'broccoli':
    case 'spinach':
      return (
        <g>
          <rect x="17" y="23" width="6" height="12" rx="2" fill="#8CD790" stroke={ink} strokeWidth="1.3" />
          <circle cx="14" cy="18" r="7" fill={color} stroke={ink} strokeWidth="1.4" />
          <circle cx="26" cy="18" r="7" fill={color} stroke={ink} strokeWidth="1.4" />
          <circle cx="20" cy="13" r="7.5" fill={color} stroke={ink} strokeWidth="1.4" />
        </g>
      );
    case 'potato':
    case 'onion':
      return (
        <g>
          <ellipse cx="20" cy="23" rx="11.5" ry="9" fill={color} stroke={ink} strokeWidth="1.6" />
          {kind === 'onion' ? (
            <>
              <path d="M 16 15 Q 20 24 16 31" fill="none" stroke="#FFFFFF" strokeWidth="1.1" opacity="0.45" />
              <line x1="20" y1="14" x2="20" y2="6" stroke={leaf} strokeWidth="2.4" />
            </>
          ) : (
            <>
              <circle cx="16" cy="21" r="1.2" fill="#8C6239" />
              <circle cx="24" cy="25" r="1.2" fill="#8C6239" />
            </>
          )}
        </g>
      );
    case 'milk':
      // Classic gabled milk carton with blue label!
      return (
        <g>
          <polygon points="12,13 20,7 28,13" fill="#A8D8FF" stroke={ink} strokeWidth="1.5" />
          <rect x="12" y="13" width="16" height="22" rx="2" fill="#FFFDF9" stroke={ink} strokeWidth="1.6" />
          <rect x="12" y="20" width="16" height="9" fill="#75BDF5" />
          <circle cx="20" cy="24.5" r="2.6" fill="#FFFDF9" />
        </g>
      );
    case 'drink':
    case 'oil':
    case 'toiletries':
    case 'household':
      // Bottled water / soft drink / golden oil bottle
      return (
        <g>
          <rect x="13" y="14" width="14" height="21" rx="4" fill={color} stroke={ink} strokeWidth="1.6" />
          <rect x="16" y="7" width="8" height="7" rx="2" fill="#DFC088" stroke={ink} strokeWidth="1.3" />
          <rect x="14.5" y="20" width="11" height="8" rx="1.5" fill="#FFFDF9" opacity="0.82" />
        </g>
      );
    case 'cheese':
      return (
        <g>
          <polygon points="7,27 20,12 33,27" fill={color} stroke={ink} strokeWidth="1.6" />
          <rect x="7" y="25" width="26" height="8.5" rx="2" fill="#F59E0B" stroke={ink} strokeWidth="1.5" />
          <circle cx="18" cy="22" r="2.3" fill="#D97706" />
          <circle cx="25" cy="24" r="1.8" fill="#D97706" />
        </g>
      );
    case 'butter':
    case 'paneer':
      return (
        <g>
          <rect x="7" y="24" width="26" height="9" rx="2" fill="#FFFDF9" stroke={ink} strokeWidth="1.4" />
          <rect x="10" y="15" width="20" height="11" rx="2.5" fill={color} stroke={ink} strokeWidth="1.6" />
          <line x1="15" y1="15" x2="15" y2="26" stroke="#DFC088" strokeWidth="1.4" />
        </g>
      );
    case 'eggs':
      return (
        <g>
          <rect x="7" y="19" width="26" height="14" rx="4" fill={color} stroke={ink} strokeWidth="1.5" />
          {[13, 20, 27].map((ex) => (
            <ellipse key={ex} cx={ex} cy="17" rx="3.8" ry="5.5" fill="#FFFDF9" stroke={ink} strokeWidth="1.3" />
          ))}
        </g>
      );
    case 'meat':
    case 'fish':
      return (
        <g>
          <rect x="7" y="12" width="26" height="20" rx="5" fill="#FFFDF9" stroke="#75BDF5" strokeWidth="1.6" />
          <ellipse cx="20" cy="22" rx="9" ry="5.5" fill={color} stroke={ink} strokeWidth="1.4" />
          <line x1="15" y1="22" x2="25" y2="22" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.7" />
        </g>
      );
    case 'bread':
      // Artisan golden bread loaf with diagonal scoring
      return (
        <g>
          <path d="M 7 28 Q 8 12 20 12 Q 32 12 33 28 Z" fill={color} stroke={ink} strokeWidth="1.6" />
          <rect x="8" y="26" width="24" height="6" rx="2" fill="#B4733B" stroke={ink} strokeWidth="1.3" />
          <line x1="14" y1="16" x2="17" y2="22" stroke="#FFF4E0" strokeWidth="2" />
          <line x1="20" y1="15" x2="23" y2="21" stroke="#FFF4E0" strokeWidth="2" />
          <line x1="26" y1="16" x2="28" y2="22" stroke="#FFF4E0" strokeWidth="2" />
        </g>
      );
    case 'croissant':
      return (
        <g>
          <path d="M 7 27 Q 20 8 33 27 Q 20 23 7 27 Z" fill={color} stroke={ink} strokeWidth="1.6" />
          <line x1="15" y1="17" x2="14" y2="25" stroke="#B4733B" strokeWidth="1.5" />
          <line x1="25" y1="17" x2="26" y2="25" stroke="#B4733B" strokeWidth="1.5" />
        </g>
      );
    case 'cake':
    case 'icecream':
    case 'yogurt':
      // Frosted tub / muffin / yogurt cup
      return (
        <g>
          <rect x="10" y="18" width="20" height="15" rx="4" fill={color} stroke={ink} strokeWidth="1.6" />
          <path d="M 10 20 Q 15 13 20 18 Q 25 13 30 20" fill="#FFFDF9" stroke={ink} strokeWidth="1.4" />
          <circle cx="20" cy="12" r="3" fill="#FF5C8A" stroke={ink} strokeWidth="1" />
        </g>
      );
    case 'chocolate':
      return (
        <g>
          <rect x="10" y="9" width="20" height="25" rx="3" fill={color} stroke={ink} strokeWidth="1.6" />
          <rect x="10" y="21" width="20" height="13" rx="2" fill="#DFC088" stroke={ink} strokeWidth="1.3" />
          <line x1="17" y1="10" x2="17" y2="21" stroke="#4D2D23" strokeWidth="1.2" />
          <line x1="23" y1="10" x2="23" y2="21" stroke="#4D2D23" strokeWidth="1.2" />
        </g>
      );
    case 'chips':
    case 'rice':
    case 'coffee':
    case 'pet':
      // Crinkled snack packet / rice bag / cereal box with decorative band
      return (
        <g>
          <polygon points="10,9 30,9 28,34 12,34" fill={color} stroke={ink} strokeWidth="1.6" />
          <rect x="10" y="8" width="20" height="4" rx="1" fill="#FFFDF9" stroke={ink} strokeWidth="1.2" />
          <rect x="13" y="16" width="14" height="10" rx="2" fill="#FFFDF9" stroke={ink} strokeWidth="1" />
          <circle cx="20" cy="21" r="3" fill={color} />
        </g>
      );
    case 'juice':
      return (
        <g>
          <polygon points="12,13 28,13 25,35 15,35" fill={color} stroke={ink} strokeWidth="1.6" />
          <line x1="22" y1="13" x2="26" y2="5" stroke="#FF6FAD" strokeWidth="2.4" />
          <circle cx="14" cy="13" r="4" fill="#FFE082" stroke={ink} strokeWidth="1.1" />
        </g>
      );
    case 'flowers':
      return (
        <g>
          <polygon points="12,21 28,21 23,35 17,35" fill="#DFC088" stroke={ink} strokeWidth="1.5" />
          <circle cx="16" cy="16" r="5" fill={color} stroke={ink} strokeWidth="1.2" />
          <circle cx="24" cy="16" r="5" fill="#FFB3D9" stroke={ink} strokeWidth="1.2" />
          <circle cx="20" cy="12" r="5.5" fill="#FFE082" stroke={ink} strokeWidth="1.2" />
        </g>
      );
    default:
      return (
        <g>
          <rect x="9" y="10" width="22" height="24" rx="4" fill={color} stroke={ink} strokeWidth="1.6" />
          <rect x="13" y="15" width="14" height="9" rx="2" fill="#FFFDF9" opacity="0.88" />
        </g>
      );
  }
};

/**
 * Recognizable bespoke pixel-art SVG sprites for Blossom Fresh Organic Market products.
 */
export const PixelGrocerySprite: React.FC<PixelGrocerySpriteProps> = ({
  kind,
  color = '#FF6FAD',
  size = 40,
}) => (
  <svg width={size} height={size} viewBox="0 0 40 40" className="pixel-crisp shrink-0">
    <PixelGroceryArtGroup kind={kind} color={color} />
  </svg>
);
