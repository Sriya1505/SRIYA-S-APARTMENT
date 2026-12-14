import React from 'react';
import { StationerySpriteKey } from './artBoutiqueData';

export type ExtendedStationeryArtKey =
  | StationerySpriteKey
  | 'pencil'
  | 'crayon'
  | 'eraser'
  | 'glue'
  | 'ruler'
  | 'stapler'
  | 'sticky-note';

interface StationeryPixelArtGroupProps {
  spriteKey: ExtendedStationeryArtKey;
  color?: string;
}

/**
 * Inline 40x40 pixel-art SVG <g> for ART & STATIONERY products.
 * Rendered directly on in-world wooden/pastel shelves, display tables AND inspection modals!
 */
export const StationeryPixelArtGroup: React.FC<StationeryPixelArtGroupProps> = ({
  spriteKey,
  color = '#FF9FCB',
}) => {
  const gold = '#DFC088';
  const outline = '#263052';

  switch (spriteKey) {
    case 'sketchbook':
    case 'journal':
    case 'korean-planner':
    case 'scrapbook':
      return (
        <g>
          <rect x="11" y="7" width="22" height="29" rx="3" fill="#FFF8F0" stroke={outline} strokeWidth="1.5" />
          <rect x="8" y="6" width="22" height="28" rx="3" fill={color} stroke={outline} strokeWidth="1.6" />
          <rect x="8" y="6" width="5" height="28" rx="1.5" fill={gold} stroke={outline} strokeWidth="1.2" />
          <rect x="15" y="13" width="11" height="8" rx="2" fill="#FFFDF9" stroke={gold} strokeWidth="1.2" />
          <circle cx="20.5" cy="17" r="2" fill={gold} />
          <polygon points="24,34 27,34 27,39 25.5,37 24,39" fill="#FF6FAD" stroke={outline} strokeWidth="0.9" />
        </g>
      );
    case 'watercolor':
      return (
        <g>
          <rect x="4" y="10" width="32" height="22" rx="4" fill="#FFFDF9" stroke={outline} strokeWidth="1.6" />
          <rect x="6" y="12" width="28" height="18" rx="2" fill="#FFF4FA" stroke={gold} strokeWidth="1.2" />
          {[
            ['#FF85B8', 9, 14],
            ['#A8D8FF', 16, 14],
            ['#CDBBFF', 23, 14],
            ['#FFE082', 9, 22],
            ['#7CE0B8', 16, 22],
            [color, 23, 22],
          ].map(([c, x, y], i) => (
            <rect
              key={i}
              x={Number(x)}
              y={Number(y)}
              width="5.5"
              height="5.5"
              rx="1.2"
              fill={String(c)}
              stroke={outline}
              strokeWidth="0.9"
            />
          ))}
        </g>
      );
    case 'paint-tubes':
      return (
        <g>
          {[0, 1, 2].map((i) => {
            const c = i === 0 ? color : i === 1 ? '#A8D8FF' : '#CDBBFF';
            return (
              <g key={i} transform={`translate(${7 + i * 10}, 0)`}>
                <rect x="0" y="9" width="7" height="21" rx="2" fill={c} stroke={outline} strokeWidth="1.4" />
                <rect x="1.5" y="6" width="4" height="3.5" fill={gold} stroke={outline} strokeWidth="1" />
                <rect x="-0.5" y="29" width="8" height="3" rx="1" fill="#FFF8F5" stroke={outline} strokeWidth="1" />
              </g>
            );
          })}
        </g>
      );
    case 'brushes':
      return (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${10 + i * 8}, 0)`}>
              <path d="M 2 6 Q 4 12 2 14 Q 0 12 2 6 Z" fill={color} stroke={outline} strokeWidth="1.1" />
              <rect x="0.5" y="13" width="3" height="5" fill={gold} stroke={outline} strokeWidth="1" />
              <rect x="1" y="18" width="2" height="16" rx="1" fill="#FFE6F2" stroke={outline} strokeWidth="1" />
            </g>
          ))}
        </g>
      );
    case 'pencil':
      return (
        <g transform="rotate(-24 20 20)">
          <rect x="16" y="7" width="8" height="22" rx="1.5" fill={color} stroke={outline} strokeWidth="1.4" />
          <rect x="16" y="4" width="8" height="4" rx="1.5" fill="#FF85B8" stroke={outline} strokeWidth="1.2" />
          <rect x="16" y="7.5" width="8" height="2.5" fill={gold} />
          <polygon points="16,29 24,29 20,37" fill="#FFE6C9" stroke={outline} strokeWidth="1.3" />
          <polygon points="18.6,34 21.4,34 20,37" fill={outline} />
        </g>
      );
    case 'crayon':
      return (
        <g>
          {['#FF6FAD', '#75BDF5', '#FFE082', '#7CE0B8'].map((c, i) => (
            <g key={c} transform={`translate(${5 + i * 8}, 0)`}>
              <polygon points="3,6 6,12 0,12" fill={c} stroke={outline} strokeWidth="1.1" />
              <rect x="0" y="12" width="6" height="21" rx="1.2" fill={c} stroke={outline} strokeWidth="1.2" />
              <rect x="0" y="16" width="6" height="9" fill="#FFFDF9" opacity="0.55" />
            </g>
          ))}
        </g>
      );
    case 'eraser':
      return (
        <g transform="rotate(-14 20 20)">
          <rect x="7" y="13" width="26" height="14" rx="3" fill="#FFFDF9" stroke={outline} strokeWidth="1.5" />
          <rect x="16" y="13" width="17" height="14" rx="2.5" fill={color} stroke={outline} strokeWidth="1.4" />
          <line x1="16" y1="13" x2="16" y2="27" stroke={outline} strokeWidth="1.4" />
        </g>
      );
    case 'glue':
      return (
        <g>
          <rect x="12" y="14" width="16" height="22" rx="4" fill="#FFFDF9" stroke={outline} strokeWidth="1.5" />
          <rect x="14" y="19" width="12" height="11" rx="2" fill={color} opacity="0.85" />
          <polygon points="16,14 24,14 21,6 19,6" fill="#FF85B8" stroke={outline} strokeWidth="1.3" />
        </g>
      );
    case 'ruler':
      return (
        <g transform="rotate(-20 20 20)">
          <rect x="5" y="14" width="30" height="11" rx="2" fill={color} stroke={outline} strokeWidth="1.5" />
          {[9, 13, 17, 21, 25, 29, 32].map((rx, i) => (
            <line key={rx} x1={rx} y1="14" x2={rx} y2={i % 2 === 0 ? '20' : '18'} stroke={outline} strokeWidth="1.2" />
          ))}
        </g>
      );
    case 'stapler':
      return (
        <g>
          <rect x="6" y="25" width="28" height="6" rx="2" fill="#E8EBF5" stroke={outline} strokeWidth="1.4" />
          <path d="M 8 25 L 12 14 Q 20 11 33 17 L 31 24 Z" fill={color} stroke={outline} strokeWidth="1.5" />
        </g>
      );
    case 'sticky-note':
      return (
        <g>
          <rect x="8" y="8" width="24" height="24" rx="2" fill={color} stroke={outline} strokeWidth="1.5" />
          <polygon points="24,32 32,24 24,24" fill="#FFFDF9" stroke={outline} strokeWidth="1.2" />
          <line x1="12" y1="14" x2="26" y2="14" stroke={outline} strokeWidth="1.2" opacity="0.6" />
          <line x1="12" y1="19" x2="24" y2="19" stroke={outline} strokeWidth="1.2" opacity="0.6" />
        </g>
      );
    case 'easel':
      return (
        <g>
          <line x1="20" y1="6" x2="10" y2="35" stroke={gold} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="20" y1="6" x2="30" y2="35" stroke={gold} strokeWidth="2.6" strokeLinecap="round" />
          <rect x="10" y="10" width="20" height="16" rx="2" fill="#FFFDF9" stroke={outline} strokeWidth="1.5" />
          <circle cx="17" cy="18" r="4" fill={color} opacity="0.85" />
          <circle cx="24" cy="17" r="3" fill="#A8D8FF" opacity="0.85" />
          <line x1="8" y1="27" x2="32" y2="27" stroke={outline} strokeWidth="2.2" />
        </g>
      );
    case 'canvas':
      return (
        <g>
          <rect x="6" y="7" width="28" height="26" rx="3" fill={gold} stroke={outline} strokeWidth="1.6" />
          <rect x="9" y="10" width="22" height="20" rx="1.5" fill="#FFFDF9" stroke={outline} strokeWidth="1" />
          <path d="M 11 26 Q 17 16 23 22 T 29 18" fill="none" stroke={color} strokeWidth="2.5" />
          <circle cx="15" cy="15" r="3" fill="#FFE082" />
        </g>
      );
    case 'markers':
      return (
        <g>
          {[0, 1, 2, 3].map((i) => {
            const c = [color, '#A8D8FF', '#CDBBFF', '#FFE082'][i];
            return (
              <g key={i} transform={`translate(${6 + i * 7.5}, 0)`}>
                <rect x="0" y="12" width="6" height="20" rx="2" fill="#FFFDF9" stroke={outline} strokeWidth="1.3" />
                <rect x="0" y="7" width="6" height="7" rx="2" fill={c} stroke={outline} strokeWidth="1.3" />
                <rect x="1.5" y="31" width="3" height="3" fill={c} />
              </g>
            );
          })}
        </g>
      );
    case 'fountain-pen':
    case 'calligraphy':
      return (
        <g transform="rotate(-32 20 20)">
          <rect x="17" y="4" width="6" height="24" rx="3" fill={color} stroke={outline} strokeWidth="1.5" />
          <rect x="17" y="15" width="6" height="3" fill={gold} />
          <polygon points="17,28 23,28 20,37" fill={gold} stroke={outline} strokeWidth="1.3" />
          <circle cx="20" cy="31" r="1" fill={outline} />
        </g>
      );
    case 'washi':
      return (
        <g>
          <circle cx="16" cy="22" r="10" fill={color} stroke={outline} strokeWidth="1.6" />
          <circle cx="16" cy="22" r="4.5" fill="#FFFDF9" stroke={outline} strokeWidth="1.2" />
          <circle cx="27" cy="16" r="8" fill="#A8D8FF" stroke={outline} strokeWidth="1.5" />
          <circle cx="27" cy="16" r="3.5" fill="#FFFDF9" stroke={outline} strokeWidth="1.1" />
        </g>
      );
    case 'stickers':
      return (
        <g>
          <rect x="7" y="6" width="26" height="28" rx="4" fill="#FFFDF9" stroke={outline} strokeWidth="1.5" />
          <circle cx="15" cy="14" r="4" fill={color} />
          <rect x="22" y="10" width="7" height="7" rx="2" fill="#A8D8FF" />
          <polygon points="15,21 19,29 11,29" fill="#FFE082" stroke={outline} strokeWidth="0.9" />
          <circle cx="25" cy="25" r="4" fill="#CDBBFF" />
        </g>
      );
    case 'wax-seal':
      return (
        <g>
          <rect x="17" y="7" width="6" height="12" rx="3" fill={color} stroke={outline} strokeWidth="1.4" />
          <rect x="14" y="18" width="12" height="5" rx="2" fill={gold} stroke={outline} strokeWidth="1.3" />
          <circle cx="20" cy="29" r="7" fill="#FF6FAD" stroke={outline} strokeWidth="1.5" />
          <circle cx="20" cy="29" r="4" fill="none" stroke={gold} strokeWidth="1.3" />
        </g>
      );
    case 'scissors':
      return (
        <g>
          <line x1="14" y1="26" x2="28" y2="8" stroke={gold} strokeWidth="3" strokeLinecap="round" />
          <line x1="26" y1="26" x2="12" y2="8" stroke={gold} strokeWidth="3" strokeLinecap="round" />
          <circle cx="13" cy="29" r="5" fill="none" stroke={color} strokeWidth="2.5" />
          <circle cx="27" cy="29" r="5" fill="none" stroke={color} strokeWidth="2.5" />
        </g>
      );
    case 'jewellery':
      return (
        <g>
          <circle cx="20" cy="21" r="11" fill="none" stroke={gold} strokeWidth="2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={20 + Math.cos(rad) * 11}
                cy={21 + Math.sin(rad) * 11}
                r="3"
                fill={idx % 2 === 0 ? color : '#FFFDF9'}
                stroke={outline}
                strokeWidth="1"
              />
            );
          })}
        </g>
      );
    case 'gift-box':
    case 'ribbon':
      return (
        <g>
          <rect x="8" y="14" width="24" height="20" rx="3" fill={color} stroke={outline} strokeWidth="1.6" />
          <rect x="6" y="11" width="28" height="6" rx="2" fill="#FFFDF9" stroke={outline} strokeWidth="1.5" />
          <rect x="18" y="11" width="4" height="23" fill={gold} />
          <ellipse cx="16" cy="9" rx="5" ry="3" fill={gold} stroke={outline} strokeWidth="1.1" />
          <ellipse cx="24" cy="9" rx="5" ry="3" fill={gold} stroke={outline} strokeWidth="1.1" />
        </g>
      );
    case 'collectible':
      return (
        <g>
          <ellipse cx="16" cy="11" rx="3" ry="7" fill="#FFFDF9" stroke={outline} strokeWidth="1.3" />
          <ellipse cx="24" cy="11" rx="3" ry="7" fill="#FFFDF9" stroke={outline} strokeWidth="1.3" />
          <circle cx="20" cy="22" r="9.5" fill="#FFFDF9" stroke={outline} strokeWidth="1.5" />
          <circle cx="16.5" cy="21" r="1.4" fill={outline} />
          <circle cx="23.5" cy="21" r="1.4" fill={outline} />
          <circle cx="14" cy="24" r="2" fill={color} opacity="0.8" />
          <circle cx="26" cy="24" r="2" fill={color} opacity="0.8" />
        </g>
      );
    case 'desk-organizer':
    default:
      return (
        <g>
          <rect x="6" y="16" width="28" height="17" rx="4" fill={color} stroke={outline} strokeWidth="1.6" />
          <rect x="9" y="19" width="22" height="5" rx="1.5" fill="#FFFDF9" stroke={gold} strokeWidth="1.1" />
          <rect x="9" y="26" width="22" height="5" rx="1.5" fill="#FFFDF9" stroke={gold} strokeWidth="1.1" />
          <circle cx="20" cy="21.5" r="1.3" fill={gold} />
          <circle cx="20" cy="28.5" r="1.3" fill={gold} />
          <rect x="11" y="7" width="3" height="9" rx="1" fill="#A8D8FF" stroke={outline} strokeWidth="1" />
          <rect x="16" y="5" width="3" height="11" rx="1" fill={gold} stroke={outline} strokeWidth="1" />
        </g>
      );
  }
};

interface StationeryPixelSpriteProps {
  spriteKey: ExtendedStationeryArtKey;
  color?: string;
  size?: number;
  rotationDeg?: number;
}

export const StationeryPixelSprite: React.FC<StationeryPixelSpriteProps> = ({
  spriteKey,
  color = '#FF9FCB',
  size = 44,
  rotationDeg = 0,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    className="pixel-crisp shrink-0 transition-transform duration-300"
    style={rotationDeg ? { transform: `rotate(${rotationDeg}deg)` } : undefined}
  >
    <StationeryPixelArtGroup spriteKey={spriteKey} color={color} />
  </svg>
);
