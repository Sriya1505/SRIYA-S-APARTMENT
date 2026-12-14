import React from 'react';
import { FlowerSpriteType, PlantSpeciesId, PotStyleId } from './flowerBoutiqueData';

interface PixelFlowerArtGroupProps {
  type: FlowerSpriteType;
  color?: string;
}

/**
 * Inline 40x40 pixel-art SVG <g> for flowers, bouquets, rose boxes, vases & dried bundles.
 */
export const PixelFlowerArtGroup: React.FC<PixelFlowerArtGroupProps> = ({
  type,
  color = '#FF85B8',
}) => {
  const stem = '#4FA670';
  const leaf = '#70C48D';
  const outline = '#263052';
  const gold = '#DFC088';

  const renderArt = () => {
    switch (type) {
      case 'rose':
        return (
          <g>
            <line x1="20" y1="18" x2="20" y2="36" stroke={stem} strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="14" cy="28" rx="5" ry="2.6" transform="rotate(-25 14 28)" fill={leaf} stroke={outline} strokeWidth="1.1" />
            <ellipse cx="26" cy="26" rx="5" ry="2.6" transform="rotate(25 26 26)" fill={leaf} stroke={outline} strokeWidth="1.1" />
            {/* Multi-layered sculpted rose petals */}
            <circle cx="20" cy="14" r="9" fill={color} stroke={outline} strokeWidth="1.5" />
            <circle cx="17" cy="12" r="5" fill="#FFFFFF" opacity="0.28" />
            <path d="M 15 14 Q 20 8 25 14 Q 20 19 15 14 Z" fill="none" stroke={outline} strokeWidth="1.2" opacity="0.55" />
            <circle cx="20" cy="13.5" r="2.6" fill={color} stroke={outline} strokeWidth="1.1" />
          </g>
        );
      case 'tulip':
        return (
          <g>
            <line x1="20" y1="20" x2="20" y2="36" stroke={stem} strokeWidth="3" strokeLinecap="round" />
            <path d="M 20 33 Q 11 26 14 19" fill="none" stroke={leaf} strokeWidth="3" strokeLinecap="round" />
            <path d="M 13 11 Q 13 22 20 22 Q 27 22 27 11 L 23 15 L 20 9 L 17 15 Z" fill={color} stroke={outline} strokeWidth="1.5" />
          </g>
        );
      case 'peony':
        return (
          <g>
            <line x1="20" y1="20" x2="20" y2="36" stroke={stem} strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="26" cy="29" rx="5" ry="2.5" transform="rotate(20 26 29)" fill={leaf} stroke={outline} strokeWidth="1" />
            <circle cx="14" cy="15" r="6" fill={color} stroke={outline} strokeWidth="1.3" />
            <circle cx="26" cy="15" r="6" fill={color} stroke={outline} strokeWidth="1.3" />
            <circle cx="20" cy="11" r="6.5" fill={color} stroke={outline} strokeWidth="1.3" />
            <circle cx="20" cy="17" r="6.5" fill={color} stroke={outline} strokeWidth="1.3" />
            <circle cx="20" cy="14" r="4.5" fill="#FFF8FA" opacity="0.55" />
          </g>
        );
      case 'hydrangea':
        return (
          <g>
            <line x1="20" y1="22" x2="20" y2="36" stroke={stem} strokeWidth="3" strokeLinecap="round" />
            {[
              [14, 14], [26, 14], [20, 10], [15, 20], [25, 20], [20, 16],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="5.2" fill={color} stroke={outline} strokeWidth="1.2" />
            ))}
            <circle cx="20" cy="15" r="2.2" fill="#FFFDF9" />
          </g>
        );
      case 'lily':
        return (
          <g>
            <line x1="20" y1="20" x2="20" y2="36" stroke={stem} strokeWidth="2.8" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse
                key={deg}
                cx="20"
                cy="10"
                rx="3.4"
                ry="7.5"
                transform={`rotate(${deg} 20 15)`}
                fill={color}
                stroke={outline}
                strokeWidth="1.2"
              />
            ))}
            <circle cx="20" cy="15" r="3" fill="#FFD166" stroke={outline} strokeWidth="1" />
          </g>
        );
      case 'orchid':
        return (
          <g>
            <path d="M 20 36 Q 23 24 18 10" fill="none" stroke={stem} strokeWidth="2.8" strokeLinecap="round" />
            {[12, 22].map((oy, idx) => (
              <g key={oy} transform={`translate(${idx === 0 ? 18 : 22}, ${oy})`}>
                <ellipse cx="-5" cy="0" rx="4.5" ry="3.2" fill={color} stroke={outline} strokeWidth="1.2" />
                <ellipse cx="5" cy="0" rx="4.5" ry="3.2" fill={color} stroke={outline} strokeWidth="1.2" />
                <ellipse cx="0" cy="-4.5" rx="3.2" ry="4" fill={color} stroke={outline} strokeWidth="1.2" />
                <circle cx="0" cy="1" r="2.4" fill="#FF6FAD" />
              </g>
            ))}
          </g>
        );
      case 'carnation':
      case 'daisy':
      case 'sunflower':
        return (
          <g>
            <line x1="20" y1="20" x2="20" y2="36" stroke={stem} strokeWidth="3" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <ellipse
                key={deg}
                cx="20"
                cy="9"
                rx="3.2"
                ry="6"
                transform={`rotate(${deg} 20 15)`}
                fill={color}
                stroke={outline}
                strokeWidth="1.1"
              />
            ))}
            <circle
              cx="20"
              cy="15"
              r="4.8"
              fill={type === 'sunflower' ? '#5E3D2E' : '#FFD166'}
              stroke={outline}
              strokeWidth="1.2"
            />
          </g>
        );
      case 'babys-breath':
      case 'cherry-blossom':
        return (
          <g>
            <path d="M 10 34 Q 20 22 30 10" fill="none" stroke={type === 'cherry-blossom' ? '#7D5346' : stem} strokeWidth="2.5" strokeLinecap="round" />
            {[
              [14, 24], [20, 18], [26, 12], [17, 13], [27, 22],
            ].map(([bx, by], i) => (
              <g key={i}>
                <circle cx={bx} cy={by} r="4.2" fill={color} stroke={outline} strokeWidth="1.1" />
                <circle cx={bx} cy={by} r="1.4" fill="#FFE082" />
              </g>
            ))}
          </g>
        );
      case 'bouquet':
        return (
          <g>
            <polygon points="10,20 30,20 23,36 17,36" fill="#FFF4E6" stroke={outline} strokeWidth="1.5" />
            <circle cx="14" cy="16" r="5.5" fill={color} stroke={outline} strokeWidth="1.3" />
            <circle cx="26" cy="16" r="5.5" fill="#FF9FCB" stroke={outline} strokeWidth="1.3" />
            <circle cx="20" cy="12" r="6" fill={color} stroke={outline} strokeWidth="1.3" />
            <circle cx="20" cy="18" r="5" fill="#FFFDF9" stroke={outline} strokeWidth="1.2" />
            <rect x="16" y="25" width="8" height="3.5" rx="1.5" fill="#FF6FAD" stroke={outline} strokeWidth="1" />
          </g>
        );
      case 'rose-box':
        return (
          <g>
            <rect x="8" y="18" width="24" height="16" rx="4" fill="#FFF4E6" stroke={outline} strokeWidth="1.5" />
            <rect x="8" y="24" width="24" height="4" fill={gold} />
            {[13, 20, 27].map((rx) => (
              <circle key={rx} cx={rx} cy="15" r="5.5" fill={color} stroke={outline} strokeWidth="1.3" />
            ))}
            <circle cx="17" cy="11" r="4.5" fill="#FFB3D9" stroke={outline} strokeWidth="1.2" />
            <circle cx="24" cy="11" r="4.5" fill={color} stroke={outline} strokeWidth="1.2" />
          </g>
        );
      case 'dried':
        return (
          <g>
            <line x1="16" y1="35" x2="14" y2="10" stroke="#C9A87C" strokeWidth="2.2" />
            <line x1="20" y1="35" x2="20" y2="8" stroke="#C9A87C" strokeWidth="2.2" />
            <line x1="24" y1="35" x2="26" y2="11" stroke="#C9A87C" strokeWidth="2.2" />
            <ellipse cx="14" cy="14" rx="4" ry="7" fill={color} stroke={outline} strokeWidth="1.1" />
            <ellipse cx="20" cy="12" rx="4.5" ry="7.5" fill={color} stroke={outline} strokeWidth="1.1" />
            <ellipse cx="26" cy="15" rx="4" ry="7" fill={color} stroke={outline} strokeWidth="1.1" />
            <rect x="15" y="26" width="10" height="3.5" rx="1.5" fill={gold} stroke={outline} strokeWidth="1" />
          </g>
        );
      case 'vase':
        return (
          <g>
            <path d="M 15 10 H 25 L 23 16 Q 29 22 26 34 H 14 Q 11 22 17 16 Z" fill={color} stroke={outline} strokeWidth="1.5" />
            <line x1="17" y1="18" x2="17" y2="32" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.6" />
          </g>
        );
      case 'seeds':
        return (
          <g>
            <rect x="9" y="8" width="22" height="26" rx="3" fill="#FFF8EE" stroke={outline} strokeWidth="1.5" />
            <circle cx="20" cy="18" r="6" fill={color} stroke={outline} strokeWidth="1.2" />
            <circle cx="20" cy="18" r="2.2" fill="#FFE082" />
            <line x1="13" y1="28" x2="27" y2="28" stroke={stem} strokeWidth="2" />
          </g>
        );
      case 'supplies':
      default:
        return (
          <g>
            <rect x="12" y="16" width="16" height="16" rx="4" fill={color} stroke={outline} strokeWidth="1.5" />
            <line x1="28" y1="22" x2="35" y2="14" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M 12 18 Q 6 18 6 24 Q 6 29 12 29" fill="none" stroke={outline} strokeWidth="2" />
          </g>
        );
    }
  };

  return renderArt();
};

interface PixelFlowerSpriteProps {
  type: FlowerSpriteType;
  color?: string;
  size?: number;
}

export const PixelFlowerSprite: React.FC<PixelFlowerSpriteProps> = ({
  type,
  color = '#FF85B8',
  size = 44,
}) => (
  <svg width={size} height={size} viewBox="0 0 40 40" className="pixel-crisp shrink-0">
    <PixelFlowerArtGroup type={type} color={color} />
  </svg>
);

interface PixelPottedPlantProps {
  speciesId: PlantSpeciesId;
  potStyle: PotStyleId;
  potColor: string;
  growthStage?: 1 | 2 | 3 | 4;
  rotationDeg?: number;
  decorCharm?: 'none' | 'gold-ribbon' | 'pearl-pins' | 'fairy-lights';
  size?: number;
}

export const PixelPottedPlant: React.FC<PixelPottedPlantProps> = ({
  speciesId,
  potStyle,
  potColor,
  growthStage = 2,
  rotationDeg = 0,
  decorCharm = 'none',
  size = 54,
}) => {
  const scaleLeaf = 0.72 + growthStage * 0.1;
  const outline = '#263052';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className="pixel-crisp shrink-0 transition-transform duration-300"
      style={rotationDeg ? { transform: `scaleX(${rotationDeg % 180 === 0 ? 1 : -1})` } : undefined}
    >
      {/* Foliage scaled by real growth stage */}
      <g transform={`translate(24, 28) scale(${scaleLeaf}) translate(-24, -28)`}>
        {speciesId === 'bonsai' ? (
          <>
            <path d="M 24 30 Q 20 20 26 14" fill="none" stroke="#7A5244" strokeWidth="4" strokeLinecap="round" />
            <circle cx="18" cy="14" r="7" fill="#FF9FCB" stroke={outline} strokeWidth="1.3" />
            <circle cx="29" cy="12" r="7.5" fill="#FFB3D9" stroke={outline} strokeWidth="1.3" />
            <circle cx="24" cy="9" r="6" fill="#FFE0EE" stroke={outline} strokeWidth="1.2" />
          </>
        ) : speciesId === 'cactus' ? (
          <>
            <rect x="19" y="10" width="10" height="20" rx="5" fill="#5EB47C" stroke={outline} strokeWidth="1.5" />
            <rect x="12" y="16" width="7" height="5" rx="2.5" fill="#5EB47C" stroke={outline} strokeWidth="1.3" />
            <circle cx="24" cy="9" r="3.5" fill="#FF6FAD" stroke={outline} strokeWidth="1" />
          </>
        ) : speciesId === 'snake-plant' ? (
          <>
            <polygon points="16,30 14,9 20,30" fill="#4E9E6E" stroke={outline} strokeWidth="1.3" />
            <polygon points="22,30 24,6 28,30" fill="#5EB47C" stroke="#F3DF9A" strokeWidth="1.4" />
            <polygon points="27,30 33,11 32,30" fill="#4E9E6E" stroke={outline} strokeWidth="1.3" />
          </>
        ) : (
          <>
            <ellipse cx="16" cy="19" rx="7" ry="10" transform="rotate(-22 16 19)" fill="#58C482" stroke={outline} strokeWidth="1.4" />
            <ellipse cx="32" cy="19" rx="7" ry="10" transform="rotate(22 32 19)" fill="#4FA670" stroke={outline} strokeWidth="1.4" />
            <ellipse cx="24" cy="14" rx="7.5" ry="11" fill="#70C48D" stroke={outline} strokeWidth="1.4" />
            {(speciesId === 'peace-lily' || speciesId === 'flowering-plant' || growthStage === 4) && (
              <>
                <circle cx="20" cy="12" r="3.8" fill={speciesId === 'peace-lily' ? '#FFFDF9' : '#FF85B8'} stroke={outline} strokeWidth="1.1" />
                <circle cx="28" cy="14" r="3.5" fill={speciesId === 'peace-lily' ? '#FFFDF9' : '#FFB3D9'} stroke={outline} strokeWidth="1.1" />
              </>
            )}
          </>
        )}
      </g>

      {/* Designer Pot */}
      <polygon
        points="13,29 35,29 32,43 16,43"
        fill={potColor}
        fillOpacity={potStyle === 'glass' ? 0.65 : 1}
        stroke={outline}
        strokeWidth="1.6"
      />
      <rect x="11" y="26" width="26" height="4.5" rx="2" fill={potColor} stroke={outline} strokeWidth="1.5" />

      {/* Decorative Charm / Ribbon */}
      {decorCharm === 'gold-ribbon' && (
        <rect x="14" y="34" width="20" height="3.5" rx="1.5" fill="#DFC088" stroke={outline} strokeWidth="1" />
      )}
      {decorCharm === 'pearl-pins' && (
        <>
          <circle cx="19" cy="35" r="2" fill="#FFFDF9" stroke={outline} strokeWidth="0.9" />
          <circle cx="24" cy="35" r="2" fill="#FFFDF9" stroke={outline} strokeWidth="0.9" />
          <circle cx="29" cy="35" r="2" fill="#FFFDF9" stroke={outline} strokeWidth="0.9" />
        </>
      )}
      {decorCharm === 'fairy-lights' && (
        <>
          <circle cx="17" cy="18" r="2.2" fill="#FFE082" />
          <circle cx="25" cy="12" r="2.4" fill="#FFE082" />
          <circle cx="31" cy="19" r="2.2" fill="#FFE082" />
        </>
      )}
    </svg>
  );
};

interface LiveBouquetPreviewSvgProps {
  stems: { spriteType: FlowerSpriteType; colorHex: string; count: number }[];
  greenery: 'eucalyptus' | 'babys-breath' | 'fern' | 'olive';
  wrapPaperHex: string;
  ribbonHex: string;
  messageCard: string;
  size?: 'petite' | 'classic' | 'grand';
  wrapStage?: number; // 0..4 for animated wrapping sequence
}

export const LiveBouquetPreviewSvg: React.FC<LiveBouquetPreviewSvgProps> = ({
  stems,
  greenery,
  wrapPaperHex,
  ribbonHex,
  messageCard,
  size = 'classic',
  wrapStage = 4,
}) => {
  // Flatten stems up to 13 visible blossom heads
  const expanded: { spriteType: FlowerSpriteType; colorHex: string }[] = [];
  for (const s of stems) {
    for (let i = 0; i < s.count && expanded.length < 13; i++) {
      expanded.push({ spriteType: s.spriteType, colorHex: s.colorHex });
    }
  }
  const positions = [
    [90, 56], [66, 62], [114, 62], [78, 44], [102, 44],
    [54, 76], [126, 76], [90, 74], [72, 78], [108, 78],
    [60, 50], [120, 50], [90, 34],
  ];
  const scaleFactor = size === 'petite' ? 0.88 : size === 'grand' ? 1.08 : 1;

  return (
    <svg viewBox="0 0 180 180" className="w-48 h-48 pixel-crisp">
      {/* Back Silk Wrapping Paper Cone (visible from wrapStage >= 3) */}
      {wrapStage >= 3 && (
        <polygon
          points="32,68 90,22 148,68 112,158 68,158"
          fill={wrapPaperHex}
          stroke="#263052"
          strokeWidth="2.2"
        />
      )}

      {/* Decorative Greenery Halo (visible from wrapStage >= 2) */}
      {wrapStage >= 2 && (
        <g>
          {[-42, -24, 24, 42].map((dx, i) => (
            <ellipse
              key={i}
              cx={90 + dx}
              cy={68 + Math.abs(dx) * 0.25}
              rx="14"
              ry="7"
              transform={`rotate(${dx < 0 ? -35 : 35} ${90 + dx} ${68 + Math.abs(dx) * 0.25})`}
              fill={greenery === 'babys-breath' ? '#FFFDF9' : greenery === 'olive' ? '#84B082' : '#63B884'}
              stroke="#263052"
              strokeWidth="1.4"
            />
          ))}
        </g>
      )}

      {/* Arranged Flower Stems & Blossoms */}
      <g transform={`translate(90, 70) scale(${scaleFactor}) translate(-90, -70)`}>
        {expanded.map((fl, idx) => {
          const [fx, fy] = positions[idx % positions.length];
          return (
            <g key={idx}>
              <line x1={fx} y1={fy + 6} x2="90" y2="146" stroke="#4FA670" strokeWidth="2.6" />
              <circle cx={fx} cy={fy} r="12" fill={fl.colorHex} stroke="#263052" strokeWidth="1.6" />
              <circle cx={fx - 3} cy={fy - 3} r="4" fill="#FFFFFF" opacity="0.35" />
              <circle cx={fx} cy={fy} r="3" fill="#FFE082" opacity="0.7" />
            </g>
          );
        })}
      </g>

      {/* Front Folded Luxury Wrapping Paper */}
      {wrapStage >= 3 && (
        <>
          <polygon points="48,96 90,118 132,96 108,160 72,160" fill={wrapPaperHex} stroke="#263052" strokeWidth="2.2" />
          <polygon points="56,102 90,122 124,102 106,158 74,158" fill="#FFFDF9" opacity="0.35" />
        </>
      )}

      {/* Satin Ribbon & Bow (visible at wrapStage >= 4) */}
      {wrapStage >= 4 && (
        <g>
          <rect x="70" y="122" width="40" height="10" rx="4" fill={ribbonHex} stroke="#263052" strokeWidth="1.6" />
          <ellipse cx="74" cy="127" rx="12" ry="7" fill={ribbonHex} stroke="#263052" strokeWidth="1.5" />
          <ellipse cx="106" cy="127" rx="12" ry="7" fill={ribbonHex} stroke="#263052" strokeWidth="1.5" />
          <circle cx="90" cy="127" r="5" fill={ribbonHex} stroke="#263052" strokeWidth="1.4" />
        </g>
      )}

      {/* Personalized Message Card */}
      {wrapStage >= 4 && messageCard.trim() && (
        <g transform="translate(114, 78) rotate(12)">
          <rect x="0" y="0" width="44" height="28" rx="4" fill="#FFFDF9" stroke="#DFC088" strokeWidth="1.6" />
          <text x="22" y="16" textAnchor="middle" fill="#263052" fontSize="6.5" fontWeight="bold">
            {messageCard.trim().slice(0, 10)}
          </text>
        </g>
      )}
    </svg>
  );
};
