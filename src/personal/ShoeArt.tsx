import React from 'react';
import { CharacterShoeId } from '../character/characterTypes';

interface ShoeArtProps {
  shoeId: CharacterShoeId;
  size?: number;
  className?: string;
}

/**
 * Detailed Pixel-Art Footwear Illustrations with recognizable Nike Swoosh detailing
 * for Nike Sneakers, White Nike Sneakers, Pink Nike Sneakers, Sandals, Bunny Slippers, Flip-Flops & Barefoot.
 */
export const ShoeArt: React.FC<ShoeArtProps> = ({ shoeId, size = 64, className = '' }) => {
  const renderNikeSneaker = (
    upper: string,
    panel: string,
    swoosh: string,
    sole: string,
    outsole: string,
    laces: string
  ) => (
    <g>
      {/* Shadow */}
      <rect x="6" y="48" width="52" height="5" fill="#303B60" opacity="0.16" />
      {/* Outsole & White Air Midsole */}
      <rect x="8" y="45" width="48" height="4" fill={outsole} />
      <rect x="8" y="40" width="48" height="6" fill={sole} />
      {/* Air unit accent */}
      <rect x="13" y="42" width="12" height="2" fill="#A8D8FF" opacity="0.7" />
      {/* Main Upper Silhouette */}
      <rect x="10" y="22" width="22" height="18" fill={upper} />
      <rect x="28" y="28" width="24" height="12" fill={upper} />
      {/* Toe Box & Heel Overlay Panels */}
      <rect x="40" y="30" width="14" height="10" fill={panel} />
      <rect x="10" y="24" width="10" height="16" fill={panel} />
      {/* Collar & Tongue */}
      <rect x="12" y="18" width="14" height="5" fill={panel} />
      <rect x="24" y="20" width="8" height="8" fill={laces} />
      {/* Crisp Pixel Laces */}
      <rect x="29" y="25" width="6" height="2" fill={laces} />
      <rect x="33" y="28" width="6" height="2" fill={laces} />
      <rect x="37" y="31" width="5" height="2" fill={laces} />
      {/* Authentic Recognizable Nike Swoosh Check */}
      <path
        d="M17 31 C20 36, 29 36, 44 29 C32 38, 22 39, 15 34 C14 33, 15 30, 17 31 Z"
        fill={swoosh}
        stroke="#303B60"
        strokeWidth="0.9"
      />
      {/* Crisp pixel outline highlights */}
      <rect x="10" y="40" width="46" height="1" fill="#303B60" opacity="0.25" />
    </g>
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`pixel-crisp ${className}`}
      aria-label={`Footwear: ${shoeId}`}
    >
      {shoeId === 'nike-sneakers' &&
        renderNikeSneaker('#FFFFFF', '#1F2430', '#1F2430', '#FFFFFF', '#1F2430', '#FFFFFF')}

      {shoeId === 'nike-white' &&
        renderNikeSneaker('#FFFFFF', '#F1F5F9', '#65A9E8', '#FFFFFF', '#CBD5E1', '#FFFFFF')}

      {shoeId === 'nike-pink' &&
        renderNikeSneaker('#FFF8FC', '#FF9FCB', '#FF569D', '#FFFFFF', '#FF9FCB', '#FFFFFF')}

      {shoeId === 'casual-sandals' && (
        <g>
          <rect x="8" y="47" width="48" height="4" fill="#303B60" opacity="0.16" />
          {/* Cork footbed sole */}
          <rect x="10" y="40" width="44" height="7" rx="2" fill="#D49A6A" />
          <rect x="12" y="38" width="40" height="3" fill="#E8C594" />
          {/* Double pastel rose straps with gold buckles */}
          <rect x="16" y="28" width="12" height="11" fill="#FF9FCB" />
          <rect x="34" y="30" width="12" height="9" fill="#FF9FCB" />
          <rect x="19" y="30" width="6" height="4" fill="#FFD166" />
          <rect x="37" y="32" width="6" height="4" fill="#FFD166" />
          {/* Ankle heel strap */}
          <rect x="11" y="26" width="6" height="14" fill="#FFC1DA" />
        </g>
      )}

      {shoeId === 'cute-slippers' && (
        <g>
          <rect x="8" y="47" width="48" height="4" fill="#303B60" opacity="0.14" />
          {/* Soft pink cushioned sole */}
          <rect x="10" y="42" width="44" height="6" rx="2" fill="#FF8FBA" />
          {/* Fluffy bunny slipper body */}
          <rect x="14" y="28" width="38" height="15" rx="4" fill="#FFC1DA" />
          <rect x="16" y="30" width="34" height="10" fill="#FFE6F2" />
          {/* Cute Bunny Ears */}
          <rect x="26" y="14" width="6" height="15" rx="2" fill="#FFC1DA" />
          <rect x="28" y="17" width="2" height="10" fill="#FF6FAD" />
          <rect x="35" y="14" width="6" height="15" rx="2" fill="#FFC1DA" />
          <rect x="37" y="17" width="2" height="10" fill="#FF6FAD" />
          {/* Kawaii Bunny Face */}
          <rect x="36" y="33" width="3" height="3" fill="#303B60" />
          <rect x="44" y="33" width="3" height="3" fill="#303B60" />
          <rect x="40" y="36" width="3" height="2" fill="#FF6FAD" />
        </g>
      )}

      {shoeId === 'flip-flops' && (
        <g>
          <rect x="8" y="47" width="48" height="4" fill="#303B60" opacity="0.14" />
          {/* Baby-blue foam sole */}
          <rect x="10" y="41" width="44" height="6" rx="2" fill="#75BDF5" />
          <rect x="10" y="38" width="44" height="4" fill="#A8D8FF" />
          {/* Pastel Pink Y-Strap */}
          <polygon points="24,38 38,26 44,26 48,38 43,38 40,30 30,38" fill="#FF6FAD" />
          <circle cx="40" cy="27" r="3" fill="#FFF8F5" />
        </g>
      )}

      {shoeId === 'barefoot' && (
        <g>
          <rect x="12" y="38" width="38" height="10" rx="4" fill="#FFD6C5" />
          <rect x="46" y="36" width="6" height="10" rx="2" fill="#EFAE9F" />
          <rect x="16" y="28" width="12" height="14" fill="#FFD6C5" />
          <rect x="20" y="22" width="4" height="4" fill="#FF9FCB" />
          <rect x="44" y="24" width="4" height="4" fill="#A8D8FF" />
        </g>
      )}

      {/* Fallback for legacy wardrobe shoes */}
      {![
        'nike-sneakers',
        'nike-white',
        'nike-pink',
        'casual-sandals',
        'cute-slippers',
        'flip-flops',
        'barefoot',
      ].includes(shoeId) &&
        renderNikeSneaker('#FF9FCB', '#FFC1DA', '#FFFFFF', '#FFFFFF', '#FF6FAD', '#FFFFFF')}
    </svg>
  );
};
