import React from 'react';
import { ThemeMode } from '../../types/workspace';

interface FloatingParticlesProps {
  theme: ThemeMode;
}

const PARTICLES = [
  { x: 140, y: 520, size: 6, color: '#FF8FB8', dur: '8s', delay: '0s' },
  { x: 290, y: 290, size: 5, color: '#A8D8FF', dur: '10s', delay: '1.2s' },
  { x: 430, y: 460, size: 7, color: '#FFD1E3', dur: '9.5s', delay: '2.4s' },
  { x: 560, y: 240, size: 5, color: '#C8B6FF', dur: '11s', delay: '0.6s' },
  { x: 680, y: 310, size: 6, color: '#FF8FB8', dur: '8.8s', delay: '3.1s' },
  { x: 840, y: 260, size: 5, color: '#75BDF5', dur: '10.4s', delay: '1.8s' },
  { x: 990, y: 440, size: 7, color: '#FFD1E3', dur: '9s', delay: '0.9s' },
  { x: 1140, y: 340, size: 5, color: '#A8D8FF', dur: '12s', delay: '2.7s' },
  { x: 1290, y: 520, size: 6, color: '#FF6FAE', dur: '8.5s', delay: '1.5s' },
  { x: 370, y: 690, size: 5, color: '#A8D8FF', dur: '9.8s', delay: '3.6s' },
  { x: 1060, y: 680, size: 6, color: '#FF8FB8', dur: '10.8s', delay: '0.4s' },
  { x: 740, y: 180, size: 4, color: '#FFFFFF', dur: '7.5s', delay: '2.0s' },
  { x: 210, y: 140, size: 5, color: '#C8B6FF', dur: '9.2s', delay: '4.1s' },
  { x: 1210, y: 140, size: 5, color: '#FFD1E3', dur: '8.9s', delay: '2.9s' },
];

export const FloatingParticles: React.FC<FloatingParticlesProps> = ({ theme }) => {
  const isNight = theme === 'night';

  return (
    <g className="pixel-crisp" style={{ pointerEvents: 'none' }}>
      {PARTICLES.map((p, idx) => (
        <g
          key={idx}
          className="animate-particle"
          style={
            {
              '--dur': p.dur,
              '--delay': p.delay,
            } as React.CSSProperties
          }
        >
          {/* Pixel diamond / sparkle cross */}
          <rect
            x={p.x}
            y={p.y}
            width={p.size}
            height={p.size}
            fill={p.color}
            opacity={isNight ? 0.92 : 0.72}
          />
          {idx % 3 === 0 && (
            <>
              <rect
                x={p.x + p.size / 2 - 1}
                y={p.y - 4}
                width="2"
                height={p.size + 8}
                fill="#FFFFFF"
                opacity={isNight ? 0.8 : 0.6}
              />
              <rect
                x={p.x - 4}
                y={p.y + p.size / 2 - 1}
                width={p.size + 8}
                height="2"
                fill="#FFFFFF"
                opacity={isNight ? 0.8 : 0.6}
              />
            </>
          )}
        </g>
      ))}
    </g>
  );
};
