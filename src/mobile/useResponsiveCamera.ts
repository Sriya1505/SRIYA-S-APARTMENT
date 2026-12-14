import { useEffect, useRef, useState } from 'react';
import { useMobile } from './MobileContext';

export interface ResponsiveCameraFrame {
  camX: number;
  camY: number;
  viewW: number;
  viewH: number;
  isZoomedMobile: boolean;
}

interface UseResponsiveCameraOptions {
  worldW: number;
  worldH: number;
  targetX: number;
  targetY: number;
  /** Keep full desktop framing on desktop/laptop screens (default true) */
  keepDesktopFullRoom?: boolean;
  /** Vertical world height shown on mobile portrait (default 860 so Sriya & furniture are large & clear!) */
  mobilePortraitViewH?: number;
  /** Vertical world height shown on mobile landscape (default 760) */
  mobileLandscapeViewH?: number;
}

/**
 * Smooth responsive camera that preserves full desktop framing while zooming in
 * proportionally on mobile portrait, mobile landscape, and portrait tablets so
 * Sriya and room furniture stay large, crisp, and centered with zero empty voids.
 */
export function useResponsiveCamera({
  worldW,
  worldH,
  targetX,
  targetY,
  keepDesktopFullRoom = true,
  mobilePortraitViewH = 860,
  mobileLandscapeViewH = 760,
}: UseResponsiveCameraOptions): ResponsiveCameraFrame {
  const { viewportWidth, viewportHeight, deviceLayout } = useMobile();

  const aspect = Math.max(0.38, Math.min(2.6, viewportWidth / Math.max(1, viewportHeight)));

  let viewW = worldW;
  let viewH = worldH;
  let isZoomedMobile = false;

  if (deviceLayout === 'mobile-portrait') {
    isZoomedMobile = true;
    viewH = Math.min(worldH, mobilePortraitViewH);
    viewW = Math.min(worldW, Math.max(430, Math.round(viewH * aspect)));
  } else if (deviceLayout === 'mobile-landscape') {
    isZoomedMobile = true;
    viewH = Math.min(worldH, mobileLandscapeViewH);
    viewW = Math.min(worldW, Math.max(680, Math.round(viewH * aspect)));
  } else if (deviceLayout === 'tablet' && aspect < 1.15) {
    isZoomedMobile = true;
    viewH = Math.min(worldH, 900);
    viewW = Math.min(worldW, Math.max(680, Math.round(viewH * aspect)));
  } else if (!keepDesktopFullRoom) {
    viewH = Math.min(worldH, 900);
    viewW = Math.min(worldW, Math.max(1040, Math.round(viewH * aspect)));
  }

  // Bias vertical focus slightly downward on mobile so Sriya & walkable floor sit cleanly above bottom touch controls
  const verticalFocusY = isZoomedMobile ? targetY - 68 : targetY;
  const desiredCamX = Math.max(0, Math.min(worldW - viewW, targetX - viewW / 2));
  const desiredCamY = Math.max(0, Math.min(worldH - viewH, verticalFocusY - viewH * 0.56));

  const [cam, setCam] = useState({ x: desiredCamX, y: desiredCamY });
  const desiredRef = useRef({ x: desiredCamX, y: desiredCamY });
  desiredRef.current = { x: desiredCamX, y: desiredCamY };

  // Snap immediately when switching between desktop/mobile or world dimensions change
  useEffect(() => {
    setCam({ x: desiredRef.current.x, y: desiredRef.current.y });
  }, [worldW, worldH, viewW, viewH]);

  // Smooth exponential camera follow on zoomed mobile/tablet viewports
  useEffect(() => {
    if (!isZoomedMobile) {
      setCam({ x: desiredCamX, y: desiredCamY });
      return;
    }
    let rafId = 0;
    const step = () => {
      setCam((prev) => {
        const dx = desiredRef.current.x - prev.x;
        const dy = desiredRef.current.y - prev.y;
        if (Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6) {
          return prev.x === desiredRef.current.x && prev.y === desiredRef.current.y
            ? prev
            : { x: desiredRef.current.x, y: desiredRef.current.y };
        }
        return {
          x: prev.x + dx * 0.16,
          y: prev.y + dy * 0.16,
        };
      });
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isZoomedMobile, desiredCamX, desiredCamY]);

  return {
    camX: Math.round(cam.x * 10) / 10,
    camY: Math.round(cam.y * 10) / 10,
    viewW,
    viewH,
    isZoomedMobile,
  };
}
