import { useEffect, useState } from 'react';

/**
 * Computes an SVG viewBox width matched to the live browser viewport aspect ratio
 * so full-screen 2D interiors fill 100vw × 100dvh edge-to-edge with zero blank
 * letterbox margins, zero clipping, and large, clear pixel-art sprites across
 * mobile portrait, mobile landscape, tablet, laptop, and desktop.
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
    // On portrait phones & narrow tablets, allow a true zoomed-in portrait camera width
    // so characters, storefronts, gym machines, and stalls stay large & crisp!
    const adaptiveMin =
      w < 768 && h >= w
        ? Math.min(minWidth, 440)
        : w < 1024 && h >= w
          ? Math.min(minWidth, 680)
          : minWidth;
    return Math.max(adaptiveMin, Math.min(maxWorldWidth, ideal));
  };

  const [viewportW, setViewportW] = useState<number>(compute);

  useEffect(() => {
    const onResize = () => setViewportW(compute());
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [worldHeight, maxWorldWidth, minWidth]);

  return viewportW;
}
