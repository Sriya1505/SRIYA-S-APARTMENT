import React, { useMemo } from 'react';
import {
  CharacterAnimState,
  CharacterAppearance,
  CharacterDirection,
} from './characterTypes';
import {
  SPRITE_HEIGHT,
  SPRITE_WIDTH,
  getSpriteFramePng,
} from './pixelSpriteRenderer';

interface CharacterSpriteSvgProps {
  x: number;
  y: number;
  appearance: CharacterAppearance;
  animState: CharacterAnimState;
  direction: CharacterDirection;
  frame: number;
  blinking?: boolean;
  scale?: number; // Integer scale: 3 or 4 recommended
  opacity?: number;
  showShadow?: boolean;
  onClick?: () => void;
}

/**
 * Crisp integer-scaled 48x64 transparent PNG character sprite inside SVG rooms.
 * Anchored precisely at bottom-center foot origin (x, y).
 */
export const CharacterSpriteSvg: React.FC<CharacterSpriteSvgProps> = ({
  x,
  y,
  appearance,
  animState,
  direction,
  frame,
  blinking = false,
  scale = 3,
  opacity = 1,
  showShadow = true,
  onClick,
}) => {
  const pngUrl = useMemo(
    () => getSpriteFramePng(appearance, animState, direction, frame, blinking),
    [appearance, animState, direction, frame, blinking]
  );

  const renderW = SPRITE_WIDTH * scale;
  const renderH = SPRITE_HEIGHT * scale;
  // Foot baseline inside the 48x64 sprite sits at y = 62
  const drawX = Math.round(x - renderW / 2);
  const drawY = Math.round(y - 62 * scale);

  return (
    <g
      opacity={opacity}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {showShadow && animState !== 'SLEEPING' && (
        <ellipse
          cx={Math.round(x)}
          cy={Math.round(y)}
          rx={Math.round(11 * scale)}
          ry={Math.round(3.6 * scale)}
          fill="#30202A"
          opacity="0.22"
        />
      )}
      <image
        href={pngUrl}
        x={drawX}
        y={drawY}
        width={renderW}
        height={renderH}
        preserveAspectRatio="none"
        style={{ imageRendering: 'pixelated' }}
      />
    </g>
  );
};

interface CharacterSpriteHtmlProps {
  appearance: CharacterAppearance;
  animState: CharacterAnimState;
  direction: CharacterDirection;
  frame: number;
  blinking?: boolean;
  scale?: number; // 3 or 4 integer scaling
  alt?: string;
}

/**
 * Crisp integer-scaled HTML preview of the actual 48x64 character sprite
 * used in Wardrobe, Mirror, and Character Customization panels.
 */
export const CharacterSpriteHtml: React.FC<CharacterSpriteHtmlProps> = ({
  appearance,
  animState,
  direction,
  frame,
  blinking = false,
  scale = 4,
  alt = 'Protagonist pixel-art sprite',
}) => {
  const pngUrl = useMemo(
    () => getSpriteFramePng(appearance, animState, direction, frame, blinking),
    [appearance, animState, direction, frame, blinking]
  );

  return (
    <img
      src={pngUrl}
      alt={alt}
      width={SPRITE_WIDTH * scale}
      height={SPRITE_HEIGHT * scale}
      draggable={false}
      style={{
        width: SPRITE_WIDTH * scale,
        height: SPRITE_HEIGHT * scale,
        imageRendering: 'pixelated',
      }}
      className="select-none pointer-events-none"
    />
  );
};
