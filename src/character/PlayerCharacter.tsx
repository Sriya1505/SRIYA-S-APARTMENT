import React, { useEffect, useRef, useState } from 'react';
import { CharacterFacing, CharacterPose } from '../types/apartment';
import {
  CharacterAnimationController,
  normalizeDirection,
  resolveCharacterAnimState,
} from './CharacterAnimationController';
import { WORLD_SPRITE_SCALE } from './CharacterCollision';
import { CharacterSpriteSvg } from './CharacterSprite';
import { useCharacterState } from './CharacterStateManager';

interface PlayerCharacterProps {
  x: number;
  y: number;
  facing: CharacterFacing;
  pose: CharacterPose;
  isRunning?: boolean;
  scale?: number;
  opacity?: number;
  showShadow?: boolean;
  showNameTag?: boolean;
  carryingPhone?: boolean;
  onClick?: () => void;
}

/**
 * Main protagonist character rendered in every apartment room.
 * Runs a smooth rAF animation state machine at exact spec FPS (4/8/12/6-8 FPS)
 * without resetting frames unnecessarily.
 */
export const PlayerCharacter: React.FC<PlayerCharacterProps> = ({
  x,
  y,
  facing,
  pose,
  isRunning = false,
  scale = WORLD_SPRITE_SCALE,
  opacity = 1,
  showShadow = true,
  showNameTag = false,
  carryingPhone = false,
  onClick,
}) => {
  const { appearance, overrideAnim } = useCharacterState();
  const animState = resolveCharacterAnimState(pose, isRunning, overrideAnim);
  const direction = normalizeDirection(facing);

  const controllerRef = useRef(new CharacterAnimationController());
  const animStateRef = useRef(animState);
  animStateRef.current = animState;

  const [renderTick, setRenderTick] = useState({ frame: 0, blinking: false });

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dtMs = Math.min(80, now - last);
      last = now;
      const next = controllerRef.current.update(dtMs, animStateRef.current);
      setRenderTick((prev) =>
        prev.frame === next.frame && prev.blinking === next.blinking ? prev : next
      );
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <g>
      <CharacterSpriteSvg
        x={x}
        y={y}
        appearance={appearance}
        animState={animState}
        direction={direction}
        frame={renderTick.frame}
        blinking={renderTick.blinking}
        scale={scale}
        opacity={opacity}
        showShadow={showShadow}
        onClick={onClick}
      />
      {/* Miniature carried Blue iPhone 15 visual in Sriya's hand when walking/idle */}
      {carryingPhone && animState !== 'USING_PHONE' && animState !== 'SLEEPING' && (
        <g transform={`translate(${x + 22}, ${y - 44})`} style={{ pointerEvents: 'none' }}>
          <rect x="0" y="0" width="9" height="14" rx="2" fill="#303B60" />
          <rect x="1" y="1" width="7" height="12" rx="1.5" fill="#93C5FD" />
          <rect x="2" y="2" width="2.5" height="2.5" rx="1" fill="#1D4ED8" />
          <rect x="4.5" y="4.5" width="2.5" height="2.5" rx="1" fill="#1D4ED8" />
        </g>
      )}
      {/* Cute floating "Sriya ♡" pixel name badge */}
      {showNameTag && (
        <g transform={`translate(${x}, ${y - 122})`} style={{ pointerEvents: 'none' }}>
          <rect
            x="-40"
            y="-14"
            width="80"
            height="22"
            rx="11"
            fill="#FFF8F5"
            fillOpacity="0.94"
            stroke="#FF9FCB"
            strokeWidth="2"
          />
          <text
            x="0"
            y="1"
            textAnchor="middle"
            fill="#303B60"
            fontFamily="'Silkscreen', monospace"
            fontSize="10"
            fontWeight="bold"
          >
            Sriya ♡
          </text>
        </g>
      )}
    </g>
  );
};
