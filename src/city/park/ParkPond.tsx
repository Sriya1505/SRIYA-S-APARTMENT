import React from 'react';

interface ParkPondProps {
  isNight: boolean;
  rippleCount: number;
  onInteractWater: () => void;
  onSitPondBench: () => void;
  onTakePondPhoto: () => void;
}

/**
 * Interactive Japanese-Inspired Sakura Koi Pond with Stone Bridge, Wooden Viewing Deck,
 * Animated Swimming Koi Fish, Floating Petals, Gentle Fountain & Water Ripples.
 */
export const ParkPond: React.FC<ParkPondProps> = ({
  isNight,
  rippleCount,
  onInteractWater,
  onSitPondBench,
  onTakePondPhoto,
}) => {
  return (
    <g className="pixel-crisp">
      {/* ==================== MAIN KOI POND BASIN ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onInteractWater}
      >
        {/* Decorative Pastel Stone Pond Border */}
        <ellipse
          cx="672"
          cy="498"
          rx="246"
          ry="98"
          fill={isNight ? '#39466E' : '#EAE4DF'}
          stroke="#303B60"
          strokeWidth="2.4"
        />
        {/* Shimmering Pond Water */}
        <ellipse
          cx="672"
          cy="498"
          rx="228"
          ry="84"
          fill={isNight ? '#2B4C7E' : '#7EC8F8'}
        />
        <ellipse
          cx="672"
          cy="492"
          rx="200"
          ry="66"
          fill={isNight ? '#3D639B' : '#A8DCFF'}
          opacity="0.82"
        />

        {/* Animated Water Reflections & Shimmer Lines */}
        <line x1="510" y1="472" x2="574" y2="472" stroke="#FFFFFF" strokeWidth="3" opacity="0.45" className="animate-pulse" />
        <line x1="744" y1="528" x2="824" y2="528" stroke="#FFFFFF" strokeWidth="3" opacity="0.4" className="animate-pulse" />

        {/* Lily Pads & Pink Lotus Blossoms */}
        {[
          { x: 526, y: 520, flower: true },
          { x: 556, y: 540, flower: false },
          { x: 794, y: 468, flower: true },
          { x: 826, y: 492, flower: false },
        ].map((lp, idx) => (
          <g key={idx}>
            <ellipse cx={lp.x} cy={lp.y} rx="18" ry="10" fill="#58C482" stroke="#303B60" strokeWidth="1.2" />
            {lp.flower && (
              <g>
                <circle cx={lp.x} cy={lp.y - 3} r="6.5" fill="#FF9FCB" />
                <circle cx={lp.x} cy={lp.y - 4} r="2.8" fill="#FFE082" />
              </g>
            )}
          </g>
        ))}

        {/* Animated Swimming Koi Fish (Gold, Rose-White, Lavender) */}
        <g className="animate-leaf-sway">
          {/* Koi 1 */}
          <ellipse cx="596" cy="482" rx="14" ry="5.5" fill="#FF8C42" stroke="#FFFDF9" strokeWidth="1.2" />
          <polygon points="582,482 573,476 573,488" fill="#FF8C42" />
          {/* Koi 2 */}
          <ellipse cx="752" cy="518" rx="13" ry="5" fill="#FFFDF9" stroke="#FF6FAD" strokeWidth="1.2" />
          <polygon points="765,518 774,513 774,523" fill="#FF6FAD" />
          {/* Koi 3 */}
          <ellipse cx="648" cy="542" rx="12" ry="4.8" fill="#FFD166" stroke="#303B60" strokeWidth="1" />
          <polygon points="636,542 628,537 628,547" fill="#FFD166" />
        </g>

        {/* Gentle Central Pond Fountain Jet */}
        <g>
          <ellipse cx="672" cy="496" rx="22" ry="9" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.8" />
          <path d="M 672 492 Q 654 452 638 486" fill="none" stroke="#EBF6FF" strokeWidth="3" opacity="0.88" className="animate-pulse" />
          <path d="M 672 492 Q 690 452 706 486" fill="none" stroke="#EBF6FF" strokeWidth="3" opacity="0.88" className="animate-pulse" />
          <circle cx="672" cy="462" r="7" fill="#FFFFFF" opacity="0.78" className="animate-twinkle" />
        </g>

        {/* Floating Sakura Petals on Water */}
        {[564, 616, 712, 774, 832].map((px, i) => (
          <ellipse
            key={px}
            cx={px}
            cy={464 + (i % 3) * 28}
            rx="4.5"
            ry="2.5"
            fill="#FFB3D9"
            opacity="0.92"
          />
        ))}

        {/* Interactive Water Ripples Ring */}
        {rippleCount > 0 && (
          <g key={rippleCount}>
            <ellipse
              cx="672"
              cy="526"
              rx="42"
              ry="16"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              opacity="0.85"
              className="animate-ping"
            />
          </g>
        )}
      </g>

      {/* ==================== ARCHED JAPANESE STONE BRIDGE OVER LEFT POND ==================== */}
      <g style={{ pointerEvents: 'none' }}>
        <path
          d="M 468 518 Q 528 446 588 518 L 588 538 Q 528 470 468 538 Z"
          fill="#FFF4EC"
          stroke="#303B60"
          strokeWidth="2"
        />
        <path
          d="M 472 496 Q 528 426 584 496"
          fill="none"
          stroke="#FF9FCB"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {[486, 514, 542, 570].map((bx) => (
          <line key={bx} x1={bx} y1="472" x2={bx} y2="508" stroke="#E8C58E" strokeWidth="3.5" />
        ))}
      </g>

      {/* ==================== WOODEN POND VIEWING DECK (RIGHT BANK) ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onTakePondPhoto}
      >
        <rect x="876" y="470" width="96" height="68" rx="8" fill="#E6BE98" stroke="#303B60" strokeWidth="2" />
        {[484, 498, 512, 526].map((dy) => (
          <line key={dy} x1="880" y1={dy} x2="968" y2={dy} stroke="#C79870" strokeWidth="1.5" />
        ))}
        <text x="924" y="509" textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="6.5" fontWeight="bold">
          VIEW DECK 📸
        </text>
      </g>

      {/* ==================== POND-SIDE PASTEL BENCH ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onSitPondBench}
      >
        <rect x="598" y="600" width="148" height="32" rx="8" fill="#FF9FCB" stroke="#303B60" strokeWidth="2" />
        <rect x="606" y="606" width="132" height="14" rx="4" fill="#FFE6F2" />
        <text x="672" y="625" textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="6.5">
          POND BENCH · SIT ♡
        </text>
      </g>
    </g>
  );
};
