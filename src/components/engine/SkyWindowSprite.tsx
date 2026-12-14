import React from 'react';
import { TimeOfDay, TooltipPayload, WeatherMode } from '../../types/apartment';

interface SkyWindowSpriteProps {
  x: number;
  y: number;
  width: number;
  height: number;
  timeOfDay: TimeOfDay;
  weather: WeatherMode;
  curtainsOpen: boolean;
  onToggleCurtains?: () => void;
  onHover?: (info: TooltipPayload | null) => void;
  clipId: string;
}

export const SkyWindowSprite: React.FC<SkyWindowSpriteProps> = ({
  x,
  y,
  width,
  height,
  timeOfDay,
  weather,
  curtainsOpen,
  onToggleCurtains,
  onHover,
  clipId,
}) => {
  const isNight = timeOfDay === 'night';
  const isEvening = timeOfDay === 'evening';
  const skyFill = isNight
    ? 'url(#skyNightGrad)'
    : isEvening
    ? 'url(#skyEveningGrad)'
    : 'url(#skyMorningGrad)';

  const curtainW = curtainsOpen ? Math.round(width * 0.16) : Math.round(width * 0.49);

  return (
    <g
      className={onToggleCurtains ? 'interactive-hotspot pixel-crisp' : 'pixel-crisp'}
      role={onToggleCurtains ? 'button' : undefined}
      tabIndex={onToggleCurtains ? 0 : undefined}
      onClick={onToggleCurtains}
      onKeyDown={(e) => {
        if (onToggleCurtains && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onToggleCurtains();
        }
      }}
      onMouseEnter={() =>
        onToggleCurtains &&
        onHover?.({
          title: 'Pastel Window & Curtains',
          hint: curtainsOpen ? 'Click to draw curtains closed' : 'Click to open curtains',
          accent: 'blue',
        })
      }
      onMouseLeave={() => onHover?.(null)}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={x + 8} y={y + 8} width={width - 16} height={height - 16} />
        </clipPath>
      </defs>

      {/* Outer Frame */}
      <rect x={x} y={y} width={width} height={height} fill={isNight ? '#4A5587' : '#FFF8F5'} />
      <rect
        x={x + 5}
        y={y + 5}
        width={width - 10}
        height={height - 10}
        fill={isNight ? '#303B60' : '#FF9FCB'}
      />

      {/* Clipped Sky View */}
      <g clipPath={`url(#${clipId})`}>
        <rect x={x + 8} y={y + 8} width={width - 16} height={height - 16} fill={skyFill} />

        {/* Sun / Sunset Orb / Crescent Moon */}
        {isNight ? (
          <g>
            <rect x={x + width - 64} y={y + 28} width="22" height="22" fill="#FFF4CC" />
            <rect x={x + width - 56} y={y + 26} width="16" height="16" fill="#232B52" />
            {/* Stars */}
            {[0.18, 0.36, 0.54, 0.72].map((p, idx) => (
              <rect
                key={idx}
                x={x + Math.round(width * p)}
                y={y + 24 + (idx % 2) * 18}
                width="4"
                height="4"
                fill="#FFF8F5"
                className="animate-twinkle"
              />
            ))}
          </g>
        ) : (
          <g>
            <rect
              x={x + width - 74}
              y={isEvening ? y + Math.round(height * 0.42) : y + 26}
              width="34"
              height="34"
              fill={isEvening ? '#FF9FCB' : '#FFF4C8'}
              opacity="0.45"
            />
            <rect
              x={x + width - 68}
              y={isEvening ? y + Math.round(height * 0.42) + 6 : y + 32}
              width="22"
              height="22"
              fill={isEvening ? '#FFE5F1' : '#FFF8F5'}
            />
          </g>
        )}

        {/* Animated Pixel Clouds */}
        <g className="animate-cloud-slow" opacity={isNight ? 0.32 : 0.88}>
          <rect x={x + 12} y={y + 38} width="54" height="12" fill="#FFF8F5" />
          <rect x={x + 22} y={y + 30} width="32" height="10" fill="#FFF8F5" />
          <rect x={x + 16} y={y + 46} width="46" height="5" fill="#FFD6EB" />
        </g>
        <g
          className="animate-cloud-mid"
          style={{ animationDelay: '-9s' }}
          opacity={isNight ? 0.28 : 0.8}
        >
          <rect x={x + 20} y={y + 68} width="64" height="12" fill="#FFF8F5" />
          <rect x={x + 34} y={y + 60} width="34" height="10" fill="#D9EEFF" />
        </g>

        {/* Distant Pastel City Skyline */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const bw = Math.ceil((width - 16) / 7);
          const bh = 42 + ((i * 23) % 44);
          return (
            <g key={i}>
              <rect
                x={x + 8 + i * bw}
                y={y + height - 8 - bh}
                width={bw - 3}
                height={bh}
                fill={
                  isNight
                    ? '#1C2240'
                    : isEvening
                    ? i % 2 === 0
                      ? '#7967B0'
                      : '#B37BB5'
                    : i % 2 === 0
                    ? '#A8D8FF'
                    : '#F2B1D2'
                }
              />
              {isNight && (
                <>
                  <rect
                    x={x + 14 + i * bw}
                    y={y + height - bh + 4}
                    width="6"
                    height="6"
                    fill="#FF9FCB"
                  />
                  <rect
                    x={x + 26 + i * bw}
                    y={y + height - bh + 16}
                    width="6"
                    height="6"
                    fill="#A8D8FF"
                  />
                </>
              )}
            </g>
          );
        })}

        {/* Rain Streaks inside Window */}
        {weather === 'rain' && (
          <g opacity="0.72">
            {[0.12, 0.28, 0.44, 0.6, 0.76, 0.88].map((p, i) => (
              <line
                key={i}
                x1={x + Math.round(width * p)}
                y1={y + 14}
                x2={x + Math.round(width * p) - 18}
                y2={y + height - 14}
                stroke="#D9EEFF"
                strokeWidth="2"
                strokeDasharray="8 10"
              />
            ))}
          </g>
        )}

        {/* Muntins */}
        <rect
          x={x + Math.round(width / 2) - 4}
          y={y + 6}
          width="8"
          height={height - 12}
          fill={isNight ? '#4A5587' : '#FFF8F5'}
        />
        <rect
          x={x + 6}
          y={y + Math.round(height / 2) - 4}
          width={width - 12}
          height="8"
          fill={isNight ? '#4A5587' : '#FFF8F5'}
        />

        {/* Animated Sliding Pastel Curtains */}
        <rect
          x={x + 8}
          y={y + 8}
          width={curtainW}
          height={height - 16}
          fill={isNight ? '#6E508A' : '#FF9FCB'}
          style={{ transition: 'width 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        />
        <rect
          x={x + width - 8 - curtainW}
          y={y + 8}
          width={curtainW}
          height={height - 16}
          fill={isNight ? '#6E508A' : '#FF9FCB'}
          style={{ transition: 'all 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        />
      </g>

      {/* Curtain Rod & Sill */}
      <rect x={x - 14} y={y - 10} width={width + 28} height="8" fill="#CDBBFF" />
      <rect x={x - 16} y={y - 12} width="10" height="12" fill="#FF6FAD" />
      <rect x={x + width + 6} y={y - 12} width="10" height="12" fill="#FF6FAD" />
      <rect x={x - 10} y={y + height - 4} width={width + 20} height="12" fill={isNight ? '#5C679E' : '#FFF8F5'} />
    </g>
  );
};
