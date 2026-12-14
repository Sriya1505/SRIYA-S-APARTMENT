import { useEffect, useState } from 'react';

/**
 * Computes an SVG viewBox width matched to the live browser viewport aspect ratio
 * so full-screen 2D interiors fill 100vw × 100dvh edge-to-edge with zero blank
 * letterbox margins, zero clipping, and zero stretching across laptop, desktop & tablet.
 */
export function useFullViewportWidth(
  worldHeight: number,
  maxWorldWidth: number,
  minWidth = 1040
): number {
  const compute = () => {
    if (typeof window === 'undefined') return Math.min(maxWorldWidth, 1440);
    const w = Math.max(320, window.innerWidth);
    const h = Math.max(320, window.innerHeight);
    const ideal = Math.round(worldHeight * (w / h));
    return Math.max(minWidth, Math.min(maxWorldWidth, ideal));
  };

  const [viewportW, setViewportW] = useState<number>(compute);

  useEffect(() => {
    const onResize = () => setViewportW(compute());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [worldHeight, maxWorldWidth, minWidth]);

  return viewportW;
}
