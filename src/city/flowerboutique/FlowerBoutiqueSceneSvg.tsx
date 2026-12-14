import React from 'react';
import { CharacterSpriteSvg } from '../../character/CharacterSprite';
import { CharacterAnimState, CharacterAppearance, CharacterDirection } from '../../character/characterTypes';
import { TimeOfDay, WeatherMode } from '../../types/apartment';
import { FLOWER_DISPLAY_ZONES, FlowerDisplayId, FlowerDisplayZoneSpec, FlowerSpriteType } from './flowerBoutiqueData';
import { PixelFlowerArtGroup } from './PixelFlowerArt';

export interface FlowerBoutiqueNpc {
  id: string;
  name: string;
  role: string;
  hairColor: string;
  outfitColor: string;
  accentColor: string;
  skinTone: string;
  x: number;
  y: number;
  waypoints: { x: number; y: number }[];
  wpIdx: number;
  pauseTimer: number;
  stepPhase: number;
  greeting: string;
  tip: string;
  holdingBouquet?: boolean;
  actionType?: 'bouquet' | 'gifting' | 'plants' | 'workshop' | 'bag';
  actionLabel?: string;
}

interface FlowerBoutiqueSceneSvgProps {
  worldW: number;
  worldH: number;
  cameraX: number;
  viewportW: number;
  timeOfDay: TimeOfDay;
  weather: WeatherMode;
  petalTick: number;
  playerX: number;
  playerY: number;
  playerFacing: CharacterDirection;
  playerAnim: CharacterAnimState;
  playerFrame: number;
  playerBlinking: boolean;
  appearance: CharacterAppearance;
  npcs: FlowerBoutiqueNpc[];
  activeStationId: string | null;
  onFloorClick: (worldX: number, worldY: number) => void;
  onOpenDisplay: (displayId: FlowerDisplayId) => void;
  onOpenBouquetStudio: () => void;
  onOpenGifting: () => void;
  onOpenWorkshop: () => void;
  onOpenPhotoMode: () => void;
  onSitLounge: () => void;
  onSelectNpc: (npc: FlowerBoutiqueNpc) => void;
}

const FLOATING_PETALS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  baseX: 140 + i * 170,
  baseY: 110 + ((i * 73) % 360),
  color: ['#FFB3D9', '#FFD4E7', '#FFFDF9', '#DFC7FF', '#FFE6B8'][i % 5],
  speed: 0.7 + (i % 4) * 0.22,
}));

export const FlowerBoutiqueSceneSvg: React.FC<FlowerBoutiqueSceneSvgProps> = ({
  worldW,
  worldH,
  cameraX,
  viewportW,
  timeOfDay,
  weather,
  petalTick,
  playerX,
  playerY,
  playerFacing,
  playerAnim,
  playerFrame,
  playerBlinking,
  appearance,
  npcs,
  activeStationId,
  onFloorClick,
  onOpenDisplay,
  onOpenBouquetStudio,
  onOpenGifting,
  onOpenWorkshop,
  onOpenPhotoMode,
  onSitLounge,
  onSelectNpc,
}) => {
  const skyColors: Record<TimeOfDay, { top: string; bot: string; sun: string; tint: string; opacity: number }> = {
    morning: { top: '#FFE8F2', bot: '#FFF5E1', sun: '#FFE8A3', tint: '#FFF1D6', opacity: 0.14 },
    evening: { top: '#FFB8CE', bot: '#FFD7A8', sun: '#FFB482', tint: '#FFCE9E', opacity: 0.22 },
    night: { top: '#273157', bot: '#4A437A', sun: '#FFF3C4', tint: '#2B2B59', opacity: 0.28 },
  };
  const sky = skyColors[timeOfDay];

  const handleSvgFloorClick = (e: React.MouseEvent<SVGRectElement>) => {
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const clickRatioX = (e.clientX - rect.left) / rect.width;
    const clickRatioY = (e.clientY - rect.top) / rect.height;
    const worldX = cameraX + clickRatioX * viewportW;
    const worldY = clickRatioY * worldH;
    onFloorClick(worldX, worldY);
  };

  const renderDisplayZone = (z: FlowerDisplayZoneSpec) => {
    const highlighted = activeStationId === z.id;
    return (
      <g
        key={z.id}
        className="interactive-hotspot cursor-pointer"
        role="button"
        tabIndex={0}
        onClick={() => onOpenDisplay(z.id)}
      >
        {/* Champagne Gold Framed Back Panel */}
        <rect
          x={z.x}
          y={246}
          width={z.w}
          height={298}
          rx={16}
          fill={z.style === 'glass-cabinet' ? '#EEF8FF' : z.style === 'conservatory' ? '#F1FFF6' : '#FFFDF9'}
          stroke={highlighted ? '#E8669E' : '#DFC088'}
          strokeWidth={highlighted ? 4 : 2.6}
        />
        {/* Header Brass Plaque */}
        <rect x={z.x + 14} y={260} width={z.w - 28} height={26} rx={8} fill={z.accent} />
        <text
          x={z.x + z.w / 2}
          y={277}
          textAnchor="middle"
          fill={z.accent === '#DFC088' || z.accent === '#A8D8FF' ? '#263052' : '#FFFFFF'}
          fontFamily="'Silkscreen', monospace"
          fontSize="8"
        >
          {z.shortLabel}
        </text>

        {/* Distinct per-zone artwork rendered with recognizable PixelFlowerArtGroup sprites */}
        {z.style === 'rose-table' && (
          <g>
            <rect x={z.x + 18} y={462} width={z.w - 36} height={68} rx={10} fill="#FFF4E6" stroke="#DFC088" strokeWidth="2" />
            {['#E13B63', '#FF85B8', '#FFF8F0', '#FFB49A', '#C6A8FF', '#FFE082'].map((hex, i) => {
              const col = i % 3;
              const row = Math.floor(i / 3);
              const bx = z.x + 22 + col * 62;
              const by = 294 + row * 94;
              return (
                <g key={hex}>
                  <rect x={bx + 8} y={by + 44} width={44} height={26} rx={6} fill="#F4E3C9" stroke="#263052" strokeWidth="1.2" />
                  <g transform={`translate(${bx + 4}, ${by}) scale(1.32)`}>
                    <PixelFlowerArtGroup type="rose" color={hex} />
                  </g>
                </g>
              );
            })}
          </g>
        )}

        {z.style === 'buckets' && (
          <g>
            {(
              [
                ['tulip', '#FF9FCB'],
                ['peony', '#FF85B8'],
                ['hydrangea', '#8CCBFF'],
                ['lily', '#FFFDF9'],
                ['sunflower', '#FFE082'],
                ['cherry-blossom', '#FFB3D9'],
              ] as [FlowerSpriteType, string][]
            ).map(([ftype, hex], i) => {
              const col = i % 3;
              const row = Math.floor(i / 3);
              const bx = z.x + 22 + col * 62;
              const by = 304 + row * 104;
              return (
                <g key={i}>
                  <polygon
                    points={`${bx + 10},${by + 44} ${bx + 48},${by + 44} ${bx + 43},${by + 74} ${bx + 15},${by + 74}`}
                    fill="#DFEFE5"
                    stroke="#58C482"
                    strokeWidth="1.6"
                  />
                  <g transform={`translate(${bx + 4}, ${by - 2}) scale(1.28)`}>
                    <PixelFlowerArtGroup type={ftype} color={hex} />
                  </g>
                </g>
              );
            })}
          </g>
        )}

        {z.style === 'glass-cabinet' && (
          <g>
            <rect x={z.x + 16} y={298} width={z.w - 32} height={228} rx={10} fill="#E4F4FF" stroke="#8CCBFF" strokeWidth="2" />
            <line x1={z.x + z.w / 2} y1={298} x2={z.x + z.w / 2} y2={526} stroke="#8CCBFF" strokeWidth="2.5" />
            {[368, 442, 514].map((sy) => (
              <line key={sy} x1={z.x + 20} y1={sy} x2={z.x + z.w - 20} y2={sy} stroke="#B8DEFF" strokeWidth="3" />
            ))}
            {(
              [
                [24, 316, 'orchid', '#FFFDF9'], [86, 316, 'hydrangea', '#CDBBFF'], [148, 316, 'peony', '#FF9FCB'],
                [24, 390, 'rose', '#F29BB8'], [86, 390, 'lily', '#FFFFFF'], [148, 390, 'tulip', '#FFD166'],
                [24, 462, 'bouquet', '#FFD4E7'], [86, 462, 'bouquet', '#A8D8FF'], [148, 462, 'orchid', '#FFFDF9'],
              ] as [number, number, FlowerSpriteType, string][]
            ).map(([dx, dy, ftype, hex], i) => (
              <g key={i} transform={`translate(${z.x + dx}, ${dy}) scale(1.24)`}>
                <PixelFlowerArtGroup type={ftype} color={hex} />
              </g>
            ))}
            <line x1={z.x + 28} y1={314} x2={z.x + 68} y2={374} stroke="#FFFFFF" strokeWidth="4" opacity="0.45" />
          </g>
        )}

        {z.style === 'showcase' && (
          <g>
            {[
              { dx: 24, dy: 340, hex: '#8CCBFF' },
              { dx: 88, dy: 334, hex: '#FF85B8' },
              { dx: 152, dy: 340, hex: '#FFFDF9' },
              { dx: 48, dy: 438, hex: '#FF9FCB' },
              { dx: 128, dy: 438, hex: '#CDBBFF' },
            ].map((b, i) => (
              <g key={i} transform={`translate(${z.x + b.dx}, ${b.dy}) scale(1.48)`}>
                <PixelFlowerArtGroup type="bouquet" color={b.hex} />
              </g>
            ))}
            <rect x={z.x + 20} y={406} width={z.w - 40} height={8} rx={4} fill="#DFC088" />
            <rect x={z.x + 20} y={504} width={z.w - 40} height={10} rx={4} fill="#DFC088" />
          </g>
        )}

        {z.style === 'boxes' && (
          <g>
            {[386, 482].map((sy) => (
              <rect key={sy} x={z.x + 18} y={sy} width={z.w - 36} height={8} rx={4} fill="#DFC088" />
            ))}
            {[24, 88, 152].map((dx, i) => (
              <g key={dx} transform={`translate(${z.x + dx}, 326) scale(1.42)`}>
                <PixelFlowerArtGroup type="rose-box" color={['#E13B63', '#FF85B8', '#CDBBFF'][i]} />
              </g>
            ))}
            {[24, 88, 152].map((dx, i) => (
              <g key={dx} transform={`translate(${z.x + dx}, 422) scale(1.42)`}>
                <PixelFlowerArtGroup type={i === 2 ? 'seeds' : 'vase'} color={['#FFB3D9', '#A8D8FF', '#78C7A5'][i]} />
              </g>
            ))}
          </g>
        )}

        {z.style === 'floral-wall' && (
          <g>
            <rect x={z.x + 18} y={298} width={z.w - 36} height={224} rx={12} fill="#FFF2F8" stroke="#E8B4CC" strokeWidth="2" />
            {(
              [
                ['cherry-blossom', '#FFB3D9'], ['rose', '#FF85B8'], ['hydrangea', '#CDBBFF'],
                ['peony', '#FFD4E7'], ['daisy', '#FFFDF9'], ['tulip', '#FFB49A'],
              ] as [FlowerSpriteType, string][]
            ).map(([ftype, hex], i) => {
              const col = i % 3;
              const row = Math.floor(i / 3);
              return (
                <g key={i} transform={`translate(${z.x + 26 + col * 62}, ${304 + row * 56}) scale(1.24)`}>
                  <PixelFlowerArtGroup type={ftype} color={hex} />
                </g>
              );
            })}
            {[28, 90, 152].map((dx, i) => (
              <g key={dx} transform={`translate(${z.x + dx}, 442) scale(1.38)`}>
                <PixelFlowerArtGroup type="dried" color={['#B89BF5', '#F6E8D5', '#F4B8CC'][i]} />
              </g>
            ))}
          </g>
        )}

        {z.style === 'conservatory' && (
          <g>
            {/* Terraced Botanical Plant Conservatory */}
            {[388, 488].map((sy) => (
              <rect key={sy} x={z.x + 18} y={sy} width={z.w - 36} height={9} rx={4} fill="#D9B382" stroke="#8F6A44" strokeWidth="1" />
            ))}
            {[
              [48, 356, '#FFC9E2', '#48A868'],
              [124, 356, '#FFF6EB', '#FF9FCB'],
              [200, 356, '#D9EEFF', '#58C482'],
              [52, 456, '#DF9B78', '#4E9E6E'],
              [124, 456, '#FFF6EB', '#58C482'],
              [196, 456, '#E4D8FF', '#78C7A5'],
            ].map(([dx, dy, potHex, leafHex], i) => (
              <g key={i}>
                <circle cx={z.x + Number(dx)} cy={Number(dy) - 16} r={18} fill={String(leafHex)} stroke="#263052" strokeWidth="1.3" />
                <circle cx={z.x + Number(dx) - 10} cy={Number(dy) - 8} r={11} fill="#70C48D" stroke="#263052" strokeWidth="1.1" />
                <circle cx={z.x + Number(dx) + 10} cy={Number(dy) - 8} r={11} fill="#4FA670" stroke="#263052" strokeWidth="1.1" />
                <polygon
                  points={`${z.x + Number(dx) - 14},${dy} ${z.x + Number(dx) + 14},${dy} ${z.x + Number(dx) + 10},${Number(dy) + 30} ${z.x + Number(dx) - 10},${Number(dy) + 30}`}
                  fill={String(potHex)}
                  stroke="#263052"
                  strokeWidth="1.4"
                />
              </g>
            ))}
          </g>
        )}
      </g>
    );
  };

  // Depth-sorted entities (Sriya + Boutique NPCs)
  const renderNpcSprite = (npc: FlowerBoutiqueNpc) => (
    <g
      key={npc.id}
      transform={`translate(${npc.x}, ${npc.y})`}
      className="cursor-pointer interactive-hotspot"
      onClick={() => onSelectNpc(npc)}
    >
      <ellipse cx={0} cy={4} rx={22} ry={8} fill="#263052" opacity="0.16" />
      {/* Dress / Apron */}
      <rect x={-16} y={-50} width={32} height={42} rx={9} fill={npc.outfitColor} stroke="#263052" strokeWidth="2" />
      <rect x={-10} y={-44} width={20} height={32} rx={5} fill={npc.accentColor} opacity="0.85" />
      {/* Head & Hair */}
      <circle cx={0} cy={-68} r={17} fill={npc.hairColor} stroke="#263052" strokeWidth="2" />
      <rect x={-12} y={-74} width={24} height={22} rx={8} fill={npc.skinTone} />
      <circle cx={-5} cy={-64} r={2} fill="#263052" />
      <circle cx={5} cy={-64} r={2} fill="#263052" />
      <circle cx={-8} cy={-59} r={2.2} fill="#FF9FCB" opacity="0.7" />
      <circle cx={8} cy={-59} r={2.2} fill="#FF9FCB" opacity="0.7" />
      {npc.holdingBouquet && (
        <g transform="translate(14, -38)">
          <polygon points="-6,4 6,4 3,16 -3,16" fill="#FFF4E6" stroke="#263052" strokeWidth="1.1" />
          <circle cx={-3} cy={0} r={5} fill="#FF85B8" stroke="#263052" strokeWidth="1" />
          <circle cx={4} cy={0} r={5} fill="#8CCBFF" stroke="#263052" strokeWidth="1" />
        </g>
      )}
      <rect x={-34} y={-106} width={68} height={16} rx={6} fill="#FFFDF9" stroke="#DFC088" strokeWidth="1.2" opacity="0.94" />
      <text x={0} y={-95} textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="6.5">
        {npc.name.toUpperCase()}
      </text>
    </g>
  );

  const depthEntities = [
    ...npcs.map((n) => ({ key: n.id, y: n.y, render: () => renderNpcSprite(n) })),
    {
      key: 'player-sriya',
      y: playerY,
      render: () => (
        <CharacterSpriteSvg
          key="player-sriya"
          x={playerX}
          y={playerY}
          appearance={appearance}
          animState={playerAnim}
          direction={playerFacing}
          frame={playerFrame}
          blinking={playerBlinking}
          scale={3}
        />
      ),
    },
  ].sort((a, b) => a.y - b.y);

  return (
    <svg
      viewBox={`${cameraX} 0 ${viewportW} ${worldH}`}
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full block select-none pixel-crisp"
    >
      <defs>
        {/* Cream Marble Floor Pattern with Subtle Gold Veins */}
        <pattern id="marbleFloorPattern" width="96" height="96" patternUnits="userSpaceOnUse">
          <rect width="96" height="96" fill="#FFFDF9" />
          <rect width="48" height="48" fill="#FFF8F4" opacity="0.7" />
          <rect x="48" y="48" width="48" height="48" fill="#F9F4EF" opacity="0.65" />
          <path d="M 6 18 Q 36 30 78 14" stroke="#E9D7C0" strokeWidth="1" fill="none" opacity="0.55" />
          <path d="M 18 74 Q 52 60 90 82" stroke="#F0D4E0" strokeWidth="1" fill="none" opacity="0.45" />
          <line x1="0" y1="0" x2="96" y2="0" stroke="#EFE4D6" strokeWidth="1" />
          <line x1="0" y1="0" x2="0" y2="96" stroke="#EFE4D6" strokeWidth="1" />
        </pattern>

        {/* Pastel Floral Wallpaper Pattern */}
        <pattern id="floralWallpaperPattern" width="80" height="80" patternUnits="userSpaceOnUse">
          <rect width="80" height="80" fill="#FFF5F9" />
          <line x1="20" y1="0" x2="20" y2="80" stroke="#FFE6F1" strokeWidth="2" />
          <line x1="60" y1="0" x2="60" y2="80" stroke="#FFE6F1" strokeWidth="2" />
          <circle cx="40" cy="40" r="6" fill="#FFD9E9" opacity="0.55" />
          <circle cx="40" cy="34" r="3" fill="#E6F5EC" opacity="0.7" />
        </pattern>

        <linearGradient id="boutiqueSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sky.top} />
          <stop offset="100%" stopColor={sky.bot} />
        </linearGradient>

        <linearGradient id="sunBeamGrad" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor={sky.sun} stopOpacity="0.34" />
          <stop offset="100%" stopColor={sky.sun} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Pastel Floral Damask Wall */}
      <rect x="0" y="0" width={worldW} height="552" fill="url(#floralWallpaperPattern)" />
      {/* Gold Wainscoting & Crown Molding */}
      <rect x="0" y="0" width={worldW} height="22" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2" />
      <rect x="0" y="538" width={worldW} height="16" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.5" />

      {/* Large Sunlit Arched Glass Conservatory Windows (sync with TimeOfDay & Weather!) */}
      {[120, 960, 1800, 2480, 2910].map((wx) => (
        <g key={wx}>
          <path
            d={`M ${wx} 228 V 112 A 84 68 0 0 1 ${wx + 168} 112 V 228 Z`}
            fill="url(#boutiqueSkyGrad)"
            stroke="#DFC088"
            strokeWidth="4.5"
          />
          <line x1={wx + 84} y1={44} x2={wx + 84} y2={228} stroke="#DFC088" strokeWidth="3" />
          <line x1={wx} y1={142} x2={wx + 168} y2={142} stroke="#DFC088" strokeWidth="3" />
          {timeOfDay === 'night' && (
            <>
              <circle cx={wx + 42} cy={92} r={2.5} fill="#FFFDF9" />
              <circle cx={wx + 124} cy={78} r={3} fill="#FFE082" />
              <circle cx={wx + 136} cy={116} r={2} fill="#FFFDF9" />
            </>
          )}
          {weather === 'rain' && (
            <g stroke="#A8D8FF" strokeWidth="2" opacity="0.72">
              {[24, 58, 96, 130].map((rx, idx) => (
                <line
                  key={rx}
                  x1={wx + rx}
                  y1={70 + ((petalTick * 6 + idx * 25) % 80)}
                  x2={wx + rx - 10}
                  y2={94 + ((petalTick * 6 + idx * 25) % 80)}
                />
              ))}
            </g>
          )}
          {/* Diagonal Sunlight Shafts */}
          {timeOfDay !== 'night' && weather !== 'rain' && (
            <polygon
              points={`${wx + 12},228 ${wx + 156},228 ${wx + 240},552 ${wx + 66},552`}
              fill="url(#sunBeamGrad)"
              pointerEvents="none"
            />
          )}
        </g>
      ))}

      {/* Framed Botanical Art & Arched Gold Mirrors */}
      {[420, 1280, 2240].map((mx, i) => (
        <g key={mx}>
          <rect x={mx} y={84} width={92} height={124} rx={44} fill="#FFFDF9" stroke="#DFC088" strokeWidth="4" />
          <rect x={mx + 8} y={92} width={76} height={108} rx={36} fill={i === 1 ? '#EEF8FF' : '#FFF6FA'} />
          <circle cx={mx + 46} cy={138} r={18} fill={['#FF9FCB', '#A8D8FF', '#CDBBFF'][i]} opacity="0.75" />
          <line x1={mx + 46} y1={156} x2={mx + 46} y2={184} stroke="#58C482" strokeWidth="3" />
        </g>
      ))}

      {/* Elegant Crystal Chandeliers & Hanging Cascading Plants */}
      {[320, 740, 1180, 1620, 2060, 2500, 2940].map((cx, i) => (
        <g key={cx}>
          <line x1={cx} y1="22" x2={cx} y2="76" stroke="#DFC088" strokeWidth="2.5" />
          {i % 2 === 0 ? (
            /* Crystal & Champagne Chandelier */
            <g>
              <ellipse cx={cx} cy={88} rx={36} ry={10} fill="#FFF4E0" stroke="#DFC088" strokeWidth="2" />
              <circle cx={cx - 24} cy={82} r={5} fill="#FFE8A3" />
              <circle cx={cx} cy={78} r={6} fill="#FFFDF9" />
              <circle cx={cx + 24} cy={82} r={5} fill="#FFE8A3" />
              <circle cx={cx} cy={92} r={34} fill="#FFE8A3" opacity={timeOfDay === 'night' ? 0.25 : 0.1} />
            </g>
          ) : (
            /* Cascading Hanging Plant & Blossoms */
            <g>
              <ellipse cx={cx} cy={86} rx={28} ry={14} fill="#63B884" stroke="#263052" strokeWidth="1.4" />
              <path d={`M ${cx - 18} 94 Q ${cx - 24} 118 ${cx - 14} 134`} stroke="#4FA670" strokeWidth="3" fill="none" />
              <path d={`M ${cx + 16} 94 Q ${cx + 24} 120 ${cx + 12} 138`} stroke="#4FA670" strokeWidth="3" fill="none" />
              <circle cx={cx - 12} cy={84} r={6} fill="#FFB3D9" />
              <circle cx={cx + 10} cy={88} r={6} fill="#FFFDF9" />
            </g>
          )}
        </g>
      ))}

      {/* Boutique Name Crest Sign */}
      <g transform="translate(1390, 62)">
        <rect x="0" y="0" width="420" height="62" rx="20" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3.5" />
        <text x="210" y="29" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="13">
          PETAL &amp; BLOOM BOUTIQUE
        </text>
        <text x="210" y="48" textAnchor="middle" fill="#E8669E" fontFamily="'Silkscreen', monospace" fontSize="8">
          PARISIAN FLORAL ATELIER · SEOUL STUDIO ♡
        </text>
      </g>

      {/* Cream Marble Floor (Interactive Click-to-Walk) */}
      <rect
        x="0"
        y="552"
        width={worldW}
        height={worldH - 552}
        fill="url(#marbleFloorPattern)"
        onClick={handleSvgFloorClick}
        style={{ cursor: 'pointer' }}
      />

      {/* Soft Pastel Rugs Under Studios & Lounge */}
      <ellipse cx="975" cy="738" rx="195" ry="64" fill="#FFE6F1" stroke="#DFC088" strokeWidth="2" opacity="0.82" pointerEvents="none" />
      <ellipse cx="1605" cy="738" rx="185" ry="62" fill="#EFE8FF" stroke="#CDBBFF" strokeWidth="2" opacity="0.82" pointerEvents="none" />
      <ellipse cx="2535" cy="734" rx="200" ry="66" fill="#E6F8EE" stroke="#9CE0B6" strokeWidth="2" opacity="0.82" pointerEvents="none" />

      {/* All 7 Back-Wall Flower Display Zones */}
      {FLOWER_DISPLAY_ZONES.map(renderDisplayZone)}

      {/* Curved Checkout & Floral Gifting Counter (Left — Florist Priya) */}
      <g
        className="interactive-hotspot cursor-pointer"
        role="button"
        tabIndex={0}
        onClick={onOpenGifting}
      >
        <path
          d="M 68 470 Q 192 442 316 470 V 554 H 68 Z"
          fill="#FFFDF9"
          stroke={activeStationId === 'gifting-counter' ? '#E8669E' : '#DFC088'}
          strokeWidth={activeStationId === 'gifting-counter' ? 4 : 3}
        />
        <rect x="86" y="484" width="212" height="22" rx="8" fill="#FFE4F0" />
        <text x="192" y="499" textAnchor="middle" fill="#C8437C" fontFamily="'Silkscreen', monospace" fontSize="7.5">
          GIFTING &amp; CHECKOUT COUNTER
        </text>
        {/* Gift Boxes & Vase on Counter */}
        <rect x="96" y="446" width="28" height="22" rx="4" fill="#FFD4E7" stroke="#263052" strokeWidth="1.2" />
        <rect x="108" y="446" width="5" height="22" fill="#DFC088" />
        <circle cx="272" cy="442" r="13" fill="#FF85B8" stroke="#263052" strokeWidth="1.2" />
        <rect x="264" y="452" width="16" height="16" rx="3" fill="#D4EEFF" stroke="#263052" strokeWidth="1.2" />
      </g>

      {/* Dedicated Floral Photo Arch Corner (Far Right Back Wall) */}
      <g
        className="interactive-hotspot cursor-pointer"
        role="button"
        tabIndex={0}
        onClick={onOpenPhotoMode}
      >
        <path
          d="M 2816 544 V 352 A 118 106 0 0 1 3052 352 V 544 Z"
          fill="#FFF3F8"
          stroke={activeStationId === 'photo-arch' ? '#58C482' : '#DFC088'}
          strokeWidth="4"
        />
        {Array.from({ length: 11 }, (_, i) => {
          const angle = Math.PI + (i / 10) * Math.PI;
          const ax = 2934 + Math.cos(angle) * 116;
          const ay = 352 + Math.sin(angle) * 104;
          return (
            <circle
              key={i}
              cx={ax}
              cy={ay}
              r={13}
              fill={['#FF9FCB', '#FFFDF9', '#CDBBFF', '#FFE082', '#8CCBFF'][i % 5]}
              stroke="#263052"
              strokeWidth="1.1"
            />
          );
        })}
        <rect x="2858" y="492" width="152" height="26" rx="8" fill="#58C482" />
        <text x="2934" y="509" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="8">
          📸 FLORAL PHOTO ARCH
        </text>
      </g>

      {/* Depth-Sorted Sriya + Boutique NPCs */}
      {depthEntities.map((ent) => ent.render())}

      {/* Foreground Curved Bouquet Wrapping Studio Bar */}
      <g
        className="interactive-hotspot cursor-pointer"
        role="button"
        tabIndex={0}
        onClick={onOpenBouquetStudio}
      >
        <rect
          x="820"
          y="690"
          width="310"
          height="74"
          rx="22"
          fill="#FFFDF9"
          stroke={activeStationId === 'bouquet-studio' ? '#E8669E' : '#DFC088'}
          strokeWidth={activeStationId === 'bouquet-studio' ? 4 : 3}
        />
        {/* Silk Wrapping Rolls & Ribbons */}
        {['#FFD4E7', '#FFF4E6', '#CBEBD6', '#E4D8FF', '#F3E1BE'].map((hex, i) => (
          <rect
            key={hex}
            x={844 + i * 36}
            y={704}
            width={26}
            height={22}
            rx={6}
            fill={hex}
            stroke="#263052"
            strokeWidth="1.2"
          />
        ))}
        <circle cx="1064" cy="712" r="12" fill="#FF85B8" stroke="#263052" strokeWidth="1.2" />
        <circle cx="1084" cy="714" r="11" fill="#8CCBFF" stroke="#263052" strokeWidth="1.2" />
        <text x="975" y="750" textAnchor="middle" fill="#E8669E" fontFamily="'Silkscreen', monospace" fontSize="8">
          💐 BOUQUET WRAPPING &amp; CRAFTING BAR
        </text>
      </g>

      {/* Foreground Wooden Floral Workshop Table (Scissors, Foam, Vases, Ribbons, Cards) */}
      <g
        className="interactive-hotspot cursor-pointer"
        role="button"
        tabIndex={0}
        onClick={onOpenWorkshop}
      >
        <rect
          x="1460"
          y="692"
          width="290"
          height="74"
          rx="18"
          fill="#F5E4CC"
          stroke={activeStationId === 'floral-workshop' ? '#8F70DB' : '#B5895A'}
          strokeWidth={activeStationId === 'floral-workshop' ? 4 : 3}
        />
        {/* Floral Foam, Vase, Scissors, Greeting Card */}
        <rect x="1484" y="706" width="38" height="22" rx="4" fill="#63B884" stroke="#263052" strokeWidth="1.2" />
        <rect x="1536" y="704" width="24" height="24" rx="6" fill="#D4EEFF" stroke="#263052" strokeWidth="1.2" />
        <line x1="1584" y1="708" x2="1610" y2="726" stroke="#8C94A8" strokeWidth="3" />
        <line x1="1610" y1="708" x2="1584" y2="726" stroke="#8C94A8" strokeWidth="3" />
        <rect x="1634" y="706" width="36" height="22" rx="4" fill="#FFFDF9" stroke="#DFC088" strokeWidth="1.4" />
        <circle cx="1698" cy="716" r="10" fill="#CDBBFF" stroke="#263052" strokeWidth="1.2" />
        <text x="1605" y="752" textAnchor="middle" fill="#6E4E2E" fontFamily="'Silkscreen', monospace" fontSize="8">
          ✂️ FLORAL WORKSHOP &amp; CHALLENGES
        </text>
      </g>

      {/* Cozy Pastel Velvet Seating Lounge */}
      <g
        className="interactive-hotspot cursor-pointer"
        role="button"
        tabIndex={0}
        onClick={onSitLounge}
      >
        <rect x="2390" y="684" width="166" height="68" rx="22" fill="#FFD4E7" stroke="#DFC088" strokeWidth="2.8" />
        <rect x="2406" y="694" width="134" height="26" rx="10" fill="#FFB8D8" />
        <circle cx="2624" cy="722" r="34" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.5" />
        <circle cx="2624" cy="718" r="11" fill="#FF9FCB" stroke="#263052" strokeWidth="1.2" />
        <text x="2525" y="772" textAnchor="middle" fill="#4A7E5E" fontFamily="'Silkscreen', monospace" fontSize="7.5">
          ☕ COZY VELVET SEATING LOUNGE
        </text>
      </g>

      {/* Gentle Floating Flower Petals Ambient Layer */}
      <g pointerEvents="none">
        {FLOATING_PETALS.map((p) => {
          const px = (p.baseX + petalTick * 18 * p.speed) % worldW;
          const py = p.baseY + Math.sin(petalTick * 0.6 + p.id) * 28;
          return (
            <ellipse
              key={p.id}
              cx={px}
              cy={py}
              rx="6"
              ry="3.5"
              transform={`rotate(${(petalTick * 24 + p.id * 40) % 360} ${px} ${py})`}
              fill={p.color}
              opacity="0.72"
            />
          );
        })}
      </g>

      {/* Time-of-Day Ambient Lighting Overlay */}
      <rect
        x="0"
        y="0"
        width={worldW}
        height={worldH}
        fill={sky.tint}
        opacity={sky.opacity}
        pointerEvents="none"
      />
    </svg>
  );
};
