import React, { useEffect, useRef } from 'react';
import { RoomId, TimeOfDay, WeatherMode } from '../../types/apartment';

interface EnvironmentCanvasProps {
  timeOfDay: TimeOfDay;
  weather: WeatherMode;
  roomId: RoomId;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
}

export const EnvironmentCanvas: React.FC<EnvironmentCanvasProps> = ({
  timeOfDay,
  weather,
  roomId,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors =
      timeOfDay === 'night'
        ? ['#FF9FCB', '#A8D8FF', '#CDBBFF', '#FF6FAD']
        : timeOfDay === 'evening'
        ? ['#FF9FCB', '#FF6FAD', '#FFF8F5', '#CDBBFF']
        : ['#FF9FCB', '#A8D8FF', '#FFF8F5', '#D9EEFF'];

    const moteCount = roomId === 'garden' || roomId === 'balcony' ? 32 : 18;
    const motes: Particle[] = Array.from({ length: moteCount }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.2 - Math.random() * 0.35,
      size: 3 + Math.floor(Math.random() * 4),
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.35 + Math.random() * 0.45,
    }));

    const rainCount = roomId === 'balcony' ? 110 : 40;
    const raindrops = Array.from({ length: rainCount }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: 10 + Math.random() * 14,
      speed: 6 + Math.random() * 5,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Floating pixel dust motes / blossoms
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = canvas.height + 10;
          m.x = Math.random() * canvas.width;
        }
        if (m.x < -10) m.x = canvas.width + 10;
        if (m.x > canvas.width + 10) m.x = -10;

        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = m.color;
        ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
      }

      // Rain overlay (heavier on Balcony, soft ambient sheen indoors)
      if (weather === 'rain') {
        ctx.strokeStyle = timeOfDay === 'night' ? '#A8D8FF' : '#D9EEFF';
        ctx.lineWidth = roomId === 'balcony' ? 2 : 1.25;
        ctx.globalAlpha = roomId === 'balcony' ? 0.65 : 0.16;
        ctx.beginPath();
        for (const r of raindrops) {
          r.x -= r.speed * 0.25;
          r.y += r.speed;
          if (r.y > canvas.height) {
            r.y = -20;
            r.x = Math.random() * (canvas.width + 120);
          }
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x - r.len * 0.25, r.y + r.len);
        }
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [timeOfDay, weather, roomId]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-20 w-full h-full"
    />
  );
};
