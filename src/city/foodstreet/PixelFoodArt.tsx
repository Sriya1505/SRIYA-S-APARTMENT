import React from 'react';
import { CookingAnimType, FoodSpriteKey } from './foodStreetData';

interface PixelFoodSpriteProps {
  spriteKey: FoodSpriteKey;
  size?: number;
}

/**
 * Crisp custom pixel-art SVG food sprites (no bare emojis!) rendered in menus,
 * inventory, carried trays, and dining tables.
 */
export const PixelFoodSprite: React.FC<PixelFoodSpriteProps> = ({ spriteKey, size = 40 }) => {
  const renderArt = () => {
    switch (spriteKey) {
      case 'dosa':
        return (
          <g>
            {/* Banana leaf plate */}
            <rect x="3" y="24" width="34" height="10" rx="5" fill="#58C482" stroke="#263052" strokeWidth="1.5" />
            {/* Rolled crispy golden masala dosa */}
            <polygon points="7,27 33,19 35,28 9,31" fill="#F4B254" stroke="#263052" strokeWidth="1.5" />
            <polygon points="10,25 32,20 33,24 11,27" fill="#FFD98E" />
            {/* Sambar & coconut chutney bowls */}
            <circle cx="12" cy="14" r="5" fill="#E76F51" stroke="#263052" strokeWidth="1.4" />
            <circle cx="24" cy="13" r="4.5" fill="#FFFDF9" stroke="#263052" strokeWidth="1.4" />
          </g>
        );
      case 'idli':
        return (
          <g>
            <ellipse cx="20" cy="27" rx="16" ry="7" fill="#58C482" stroke="#263052" strokeWidth="1.5" />
            <ellipse cx="14" cy="22" rx="6.5" ry="4.5" fill="#FFFDF9" stroke="#263052" strokeWidth="1.4" />
            <ellipse cx="26" cy="22" rx="6.5" ry="4.5" fill="#FFFDF9" stroke="#263052" strokeWidth="1.4" />
            <ellipse cx="20" cy="17" rx="6.5" ry="4.5" fill="#FFF8F5" stroke="#263052" strokeWidth="1.4" />
            <circle cx="29" cy="11" r="4" fill="#E76F51" stroke="#263052" strokeWidth="1.2" />
          </g>
        );
      case 'vada':
        return (
          <g>
            <ellipse cx="20" cy="28" rx="15" ry="6" fill="#A8D8FF" stroke="#263052" strokeWidth="1.4" />
            <circle cx="15" cy="22" r="6.5" fill="#D98A3C" stroke="#263052" strokeWidth="1.4" />
            <circle cx="15" cy="22" r="2.2" fill="#FFF8F5" />
            <circle cx="25" cy="21" r="6.5" fill="#E29A48" stroke="#263052" strokeWidth="1.4" />
            <circle cx="25" cy="21" r="2.2" fill="#FFF8F5" />
          </g>
        );
      case 'uttapam':
        return (
          <g>
            <ellipse cx="20" cy="24" rx="14" ry="9" fill="#F5C77E" stroke="#263052" strokeWidth="1.5" />
            <circle cx="15" cy="22" r="2.2" fill="#FF6FAD" />
            <circle cx="23" cy="20" r="2.2" fill="#E76F51" />
            <circle cx="25" cy="26" r="2" fill="#58C482" />
            <circle cx="18" cy="27" r="2" fill="#FFFDF9" />
          </g>
        );
      case 'pongal':
      case 'sambar':
        return (
          <g>
            <path d="M 8 18 H 32 L 29 31 H 11 Z" fill="#FFF8F5" stroke="#263052" strokeWidth="1.5" />
            <ellipse cx="20" cy="18" rx="12" ry="5" fill={spriteKey === 'sambar' ? '#E76F51' : '#FFE49E'} stroke="#263052" strokeWidth="1.4" />
            <circle cx="17" cy="17" r="2" fill="#58C482" />
            <circle cx="24" cy="18" r="2" fill="#D98A3C" />
          </g>
        );
      case 'filter-coffee':
        return (
          <g>
            <rect x="12" y="13" width="16" height="18" rx="3" fill="#F4C56A" stroke="#263052" strokeWidth="1.5" />
            <rect x="9" y="27" width="22" height="6" rx="3" fill="#E8B24E" stroke="#263052" strokeWidth="1.5" />
            <ellipse cx="20" cy="14" rx="7" ry="3" fill="#FFF8F5" />
            <path d="M 16 9 Q 18 5 16 3" stroke="#FFFDF9" strokeWidth="1.8" fill="none" />
            <path d="M 23 9 Q 25 5 23 3" stroke="#FFFDF9" strokeWidth="1.8" fill="none" />
          </g>
        );
      case 'biryani':
      case 'fried-rice':
        return (
          <g>
            <path d="M 7 20 H 33 L 30 33 H 10 Z" fill="#D98A54" stroke="#263052" strokeWidth="1.5" />
            <ellipse cx="20" cy="19" rx="13" ry="6.5" fill={spriteKey === 'biryani' ? '#FFD166' : '#FFF4D6'} stroke="#263052" strokeWidth="1.4" />
            <circle cx="15" cy="18" r="2.2" fill="#E76F51" />
            <circle cx="24" cy="17" r="2.2" fill="#58C482" />
            <circle cx="20" cy="21" r="2" fill="#FF9FCB" />
          </g>
        );
      case 'paneer-curry':
        return (
          <g>
            <path d="M 7 19 H 33 L 30 32 H 10 Z" fill="#303B60" stroke="#263052" strokeWidth="1.5" />
            <ellipse cx="20" cy="19" rx="13" ry="6" fill="#F2784B" stroke="#263052" strokeWidth="1.4" />
            <rect x="13" y="16" width="5" height="4" rx="1" fill="#FFFDF9" />
            <rect x="21" y="15" width="5" height="4" rx="1" fill="#FFFDF9" />
            <rect x="17" y="20" width="5" height="4" rx="1" fill="#FFFDF9" />
            <circle cx="26" cy="20" r="1.8" fill="#58C482" />
          </g>
        );
      case 'naan':
      case 'garlic-bread':
        return (
          <g>
            <ellipse cx="20" cy="22" rx="14" ry="9" fill="#F4C98B" stroke="#263052" strokeWidth="1.5" />
            <ellipse cx="18" cy="20" rx="9" ry="5" fill="#FFE6BA" />
            <circle cx="15" cy="20" r="1.5" fill="#58C482" />
            <circle cx="22" cy="19" r="1.5" fill="#58C482" />
            <circle cx="24" cy="24" r="1.8" fill="#C97E3B" />
          </g>
        );
      case 'pizza':
        return (
          <g>
            <polygon points="20,6 34,31 6,31" fill="#FFD166" stroke="#263052" strokeWidth="1.5" />
            <rect x="5" y="29" width="30" height="5" rx="2.5" fill="#E39D52" stroke="#263052" strokeWidth="1.4" />
            <circle cx="20" cy="17" r="2.8" fill="#E76F51" />
            <circle cx="14" cy="24" r="2.6" fill="#E76F51" />
            <circle cx="25" cy="24" r="2.6" fill="#58C482" />
          </g>
        );
      case 'pasta':
      case 'lasagna':
        return (
          <g>
            <ellipse cx="20" cy="26" rx="15" ry="8" fill="#FFFDF9" stroke="#263052" strokeWidth="1.5" />
            <ellipse cx="20" cy="22" rx="11" ry="6" fill={spriteKey === 'pasta' ? '#FF9FCB' : '#F28B5B'} stroke="#263052" strokeWidth="1.3" />
            <rect x="13" y="18" width="14" height="3" rx="1.5" fill="#FFE082" />
            <circle cx="20" cy="17" r="2" fill="#58C482" />
          </g>
        );
      case 'burger':
        return (
          <g>
            <path d="M 8 18 Q 20 7 32 18 Z" fill="#F2B263" stroke="#263052" strokeWidth="1.5" />
            <rect x="7" y="18" width="26" height="3.5" rx="1.5" fill="#58C482" />
            <rect x="8" y="21.5" width="24" height="4.5" rx="1.5" fill="#7D4E38" stroke="#263052" strokeWidth="1.1" />
            <polygon points="10,21.5 22,21.5 16,26" fill="#FFD166" />
            <rect x="8" y="26" width="24" height="5" rx="2.5" fill="#F2B263" stroke="#263052" strokeWidth="1.5" />
          </g>
        );
      case 'fries':
        return (
          <g>
            <rect x="11" y="9" width="3.5" height="14" rx="1" fill="#FFD166" stroke="#263052" strokeWidth="1" />
            <rect x="15.5" y="7" width="3.5" height="16" rx="1" fill="#FFE082" stroke="#263052" strokeWidth="1" />
            <rect x="20" y="8" width="3.5" height="15" rx="1" fill="#FFD166" stroke="#263052" strokeWidth="1" />
            <rect x="24.5" y="10" width="3.5" height="13" rx="1" fill="#F4B254" stroke="#263052" strokeWidth="1" />
            <polygon points="9,18 31,18 28,33 12,33" fill="#FF6FAD" stroke="#263052" strokeWidth="1.5" />
          </g>
        );
      case 'sandwich':
      case 'wrap':
        return (
          <g>
            <polygon points="7,27 20,11 33,27" fill="#F5C98E" stroke="#263052" strokeWidth="1.5" />
            <line x1="10" y1="24" x2="30" y2="24" stroke="#58C482" strokeWidth="3" />
            <line x1="12" y1="21" x2="28" y2="21" stroke="#FF6FAD" strokeWidth="2.5" />
          </g>
        );
      case 'waffle':
      case 'pancake':
        return (
          <g>
            <rect x="7" y="14" width="26" height="18" rx="6" fill="#F2B86B" stroke="#263052" strokeWidth="1.5" />
            <line x1="14" y1="15" x2="14" y2="31" stroke="#C9873E" strokeWidth="1.5" />
            <line x1="20" y1="15" x2="20" y2="31" stroke="#C9873E" strokeWidth="1.5" />
            <line x1="26" y1="15" x2="26" y2="31" stroke="#C9873E" strokeWidth="1.5" />
            <line x1="8" y1="23" x2="32" y2="23" stroke="#C9873E" strokeWidth="1.5" />
            <circle cx="20" cy="15" r="4.5" fill="#FFFDF9" stroke="#FF6FAD" strokeWidth="1.2" />
            <circle cx="20" cy="12" r="2.5" fill="#FF5CA3" />
          </g>
        );
      case 'brownie':
      case 'cupcake':
      case 'pastry':
        return (
          <g>
            <polygon points="11,22 29,22 26,33 14,33" fill={spriteKey === 'brownie' ? '#6D4238' : '#A8D8FF'} stroke="#263052" strokeWidth="1.5" />
            <path d="M 10 22 Q 20 8 30 22 Z" fill={spriteKey === 'brownie' ? '#522E26' : '#FF9FCB'} stroke="#263052" strokeWidth="1.5" />
            <circle cx="20" cy="12" r="2.8" fill="#FF5CA3" />
          </g>
        );
      case 'juice':
      case 'smoothie':
        return (
          <g>
            <line x1="23" y1="6" x2="28" y2="14" stroke="#FF6FAD" strokeWidth="2.5" strokeLinecap="round" />
            <polygon points="12,13 28,13 26,33 14,33" fill={spriteKey === 'juice' ? '#FFB74D' : '#FF9FCB'} stroke="#263052" strokeWidth="1.5" />
            <rect x="13" y="13" width="14" height="4" rx="2" fill="#FFFDF9" opacity="0.85" />
          </g>
        );
      case 'fruit-bowl':
        return (
          <g>
            <path d="M 7 21 H 33 Q 31 33 20 33 Q 9 33 7 21 Z" fill="#A8D8FF" stroke="#263052" strokeWidth="1.5" />
            <circle cx="14" cy="18" r="4" fill="#FF6FAD" />
            <circle cx="21" cy="16" r="4.2" fill="#FFD166" />
            <circle cx="26" cy="19" r="3.8" fill="#58C482" />
          </g>
        );
      case 'ice-cream':
      case 'sundae':
        return (
          <g>
            <polygon points="13,20 27,20 20,35" fill="#F2B86B" stroke="#263052" strokeWidth="1.5" />
            <circle cx="16" cy="17" r="6" fill="#FF9FCB" stroke="#263052" strokeWidth="1.4" />
            <circle cx="24" cy="17" r="6" fill="#A8D8FF" stroke="#263052" strokeWidth="1.4" />
            <circle cx="20" cy="12" r="5.5" fill="#FFF8F5" stroke="#263052" strokeWidth="1.4" />
            <circle cx="20" cy="7" r="2.3" fill="#FF4D88" />
          </g>
        );
      case 'pani-puri':
      case 'momos':
        return (
          <g>
            <ellipse cx="20" cy="27" rx="15" ry="7" fill="#CDBBFF" stroke="#263052" strokeWidth="1.5" />
            {[13, 20, 27].map((cx) => (
              <circle key={cx} cx={cx} cy="22" r="4.8" fill={spriteKey === 'momos' ? '#FFFDF9' : '#E8A857'} stroke="#263052" strokeWidth="1.3" />
            ))}
            <circle cx="20" cy="16" r="4.5" fill={spriteKey === 'momos' ? '#FFF8F5' : '#58C482'} stroke="#263052" strokeWidth="1.3" />
          </g>
        );
      case 'pav-bhaji':
        return (
          <g>
            <rect x="6" y="13" width="28" height="20" rx="5" fill="#D9EEFF" stroke="#263052" strokeWidth="1.5" />
            <circle cx="15" cy="23" r="6.5" fill="#E76F51" stroke="#263052" strokeWidth="1.3" />
            <rect x="13" y="21" width="4" height="3" fill="#FFE082" />
            <rect x="23" y="17" width="8" height="12" rx="3" fill="#F4C178" stroke="#263052" strokeWidth="1.3" />
          </g>
        );
      case 'samosa':
      case 'spring-roll':
        return (
          <g>
            <polygon points="10,29 20,10 31,29" fill="#E5A24C" stroke="#263052" strokeWidth="1.5" />
            <polygon points="15,27 20,16 26,27" fill="#F6C87B" />
            <circle cx="30" cy="26" r="4" fill="#58C482" stroke="#263052" strokeWidth="1.2" />
          </g>
        );
      case 'noodles':
      default:
        return (
          <g>
            <path d="M 8 19 H 32 L 29 32 H 11 Z" fill="#FF9FCB" stroke="#263052" strokeWidth="1.5" />
            <path d="M 10 19 Q 15 12 20 19 T 30 19" fill="none" stroke="#FFD166" strokeWidth="3.5" />
            <line x1="22" y1="8" x2="34" y2="14" stroke="#303B60" strokeWidth="2" />
            <line x1="20" y1="11" x2="33" y2="17" stroke="#303B60" strokeWidth="2" />
          </g>
        );
    }
  };

  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className="pixel-crisp shrink-0">
      {renderArt()}
    </svg>
  );
};

interface CookingStageAnimationProps {
  cookingAnim: CookingAnimType;
  tick: number;
  progressPct: number;
}

/**
 * Live pixel-art cooking scene showing the exact culinary preparation for each stall!
 */
export const CookingStageAnimation: React.FC<CookingStageAnimationProps> = ({
  cookingAnim,
  tick,
  progressPct,
}) => {
  const pulse = tick % 2 === 0;
  const shift = (tick % 4) * 3;

  const captionByAnim: Record<CookingAnimType, string> = {
    'dosa-tawa': 'Spreading golden dosa batter on the sizzling cast-iron tawa...',
    'idli-steam': 'Steaming fluffy idlis & aromatic dumplings in hot vapor...',
    'curry-simmer': 'Simmering saffron biryani & rich butter masala gravy...',
    'pizza-oven': 'Sliding pizza into the glowing stone oven & melting mozzarella...',
    'burger-assemble': 'Toasting brioche buns & stacking crispy layers fresh...',
    'fries-fryer': 'Crisping golden fries & snacks in the sizzling fryer...',
    'waffle-iron': 'Baking crisp Belgian waffles & drizzling warm toppings...',
    'juice-blender': 'Blending fresh chilled fruit juice & thick smoothies...',
    'icecream-scoop': 'Scooping pastel gelato swirls & cascading rainbow toppings...',
    'wok-toss': 'Tossing sizzling street noodles & veggies over a glowing wok...',
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <svg viewBox="0 0 220 130" className="w-full max-w-[260px] h-36 rounded-2xl bg-[#1E254D] border-2 border-[#FF9FCB] pixel-crisp">
        {/* Warm Kitchen Glow */}
        <rect x="0" y="0" width="220" height="86" fill="#2A315E" />
        <rect x="0" y="86" width="220" height="44" fill="#FFF8F5" />
        <rect x="0" y="86" width="220" height="6" fill="#FF9FCB" />

        {cookingAnim === 'dosa-tawa' && (
          <g>
            {/* Cast-iron Tawa & Flame */}
            <ellipse cx="110" cy="84" rx="64" ry="12" fill="#303B60" stroke="#141933" strokeWidth="2" />
            <ellipse cx="110" cy="81" rx={18 + Math.round(progressPct * 0.36)} ry={4 + Math.round(progressPct * 0.05)} fill="#F4C272" stroke="#D98A3C" strokeWidth="1.5" />
            {/* Ladle swirling batter */}
            <line x1={110 + (pulse ? 14 : -14)} y1="42" x2={110 + (pulse ? 8 : -8)} y2="78" stroke="#A8D8FF" strokeWidth="4" strokeLinecap="round" />
            {/* Steam puffs */}
            <circle cx="88" cy={56 - shift} r="5" fill="#FFFFFF" opacity="0.45" />
            <circle cx="132" cy={50 - shift} r="6" fill="#FFFFFF" opacity="0.4" />
          </g>
        )}

        {cookingAnim === 'idli-steam' && (
          <g>
            <rect x="68" y="44" width="84" height="44" rx="8" fill="#CBD5E1" stroke="#303B60" strokeWidth="2" />
            <ellipse cx="110" cy="44" rx="44" ry="10" fill="#E2E8F0" stroke="#303B60" strokeWidth="2" />
            <circle cx="92" cy={26 - shift} r="7" fill="#FFFFFF" opacity="0.6" />
            <circle cx="110" cy={20 - shift} r="9" fill="#FFFFFF" opacity="0.7" />
            <circle cx="128" cy={28 - shift} r="6" fill="#FFFFFF" opacity="0.55" />
          </g>
        )}

        {cookingAnim === 'curry-simmer' && (
          <g>
            <path d="M 66 56 H 154 L 146 88 H 74 Z" fill="#D98A54" stroke="#303B60" strokeWidth="2" />
            <ellipse cx="110" cy="56" rx="44" ry="10" fill="#F2784B" stroke="#303B60" strokeWidth="2" />
            <circle cx="96" cy={54 - (pulse ? 3 : 0)} r="4" fill="#FFD166" />
            <circle cx="118" cy={56 - (pulse ? 0 : 4)} r="4.5" fill="#FFF8F5" />
            <circle cx="110" cy={34 - shift} r="6" fill="#FFE6F2" opacity="0.5" />
          </g>
        )}

        {cookingAnim === 'pizza-oven' && (
          <g>
            {/* Brick Pizza Oven Arch */}
            <path d="M 48 86 V 42 Q 110 8 172 42 V 86 Z" fill="#E76F51" stroke="#303B60" strokeWidth="2.5" />
            <path d="M 68 86 V 52 Q 110 30 152 52 V 86 Z" fill="#2A1B2E" />
            {/* Glowing Oven Flame */}
            <ellipse cx="110" cy="76" rx="34" ry="8" fill="#FF9E44" opacity={pulse ? 0.85 : 0.65} />
            {/* Pizza sliding in & bubbling cheese */}
            <ellipse cx={82 + Math.min(28, Math.round(progressPct * 0.28))} cy="75" rx="22" ry="7" fill="#FFD166" stroke="#D98A3C" strokeWidth="1.6" />
            <circle cx={78 + Math.min(28, Math.round(progressPct * 0.28))} cy="74" r="3" fill="#FFFDF9" />
          </g>
        )}

        {cookingAnim === 'burger-assemble' && (
          <g>
            {/* Bottom bun */}
            <rect x="82" y="74" width="56" height="10" rx="4" fill="#F2B263" stroke="#303B60" strokeWidth="1.6" />
            {progressPct >= 25 && (
              <rect x="84" y="65" width="52" height="9" rx="3" fill="#7D4E38" stroke="#303B60" strokeWidth="1.4" />
            )}
            {progressPct >= 50 && (
              <rect x="80" y="59" width="60" height="6" rx="2" fill="#FFD166" />
            )}
            {progressPct >= 70 && (
              <rect x="80" y="53" width="60" height="6" rx="3" fill="#58C482" />
            )}
            {progressPct >= 85 && (
              <path d="M 82 53 Q 110 32 138 53 Z" fill="#F2B263" stroke="#303B60" strokeWidth="1.6" />
            )}
          </g>
        )}

        {cookingAnim === 'fries-fryer' && (
          <g>
            <rect x="64" y="52" width="92" height="36" rx="6" fill="#CBD5E1" stroke="#303B60" strokeWidth="2" />
            <rect x="70" y="58" width="80" height="24" rx="4" fill="#FFD166" />
            {[82, 98, 114, 130].map((fx) => (
              <rect key={fx} x={fx} y={40 + (pulse ? 4 : 0)} width="6" height="22" rx="2" fill="#FFE082" stroke="#C9873E" strokeWidth="1.2" />
            ))}
            <circle cx="94" cy={34 - shift} r="3" fill="#FFE082" />
            <circle cx="124" cy={30 - shift} r="3.5" fill="#FFFDF9" />
          </g>
        )}

        {cookingAnim === 'waffle-iron' && (
          <g>
            <rect x="70" y="66" width="80" height="20" rx="6" fill="#FF9FCB" stroke="#303B60" strokeWidth="2" />
            <rect x="78" y="56" width="64" height="12" rx="4" fill="#F2B86B" stroke="#C9873E" strokeWidth="1.5" />
            <rect
              x="70"
              y={pulse ? 42 : 48}
              width="80"
              height="14"
              rx="6"
              fill="#FF6FAD"
              stroke="#303B60"
              strokeWidth="2"
            />
            <circle cx="110" cy={28 - shift} r="6" fill="#FFFDF9" opacity="0.55" />
          </g>
        )}

        {cookingAnim === 'juice-blender' && (
          <g>
            <rect x="88" y="68" width="44" height="20" rx="6" fill="#A8D8FF" stroke="#303B60" strokeWidth="2" />
            <polygon points="84,24 136,24 128,68 92,68" fill="#EBF6FF" stroke="#303B60" strokeWidth="2" />
            <polygon points="88,36 132,36 126,66 94,66" fill={pulse ? '#FF9FCB' : '#FFB74D'} opacity="0.9" />
            <circle cx="104" cy={46 + (pulse ? -3 : 3)} r="4" fill="#FFFDF9" opacity="0.7" />
            <circle cx="118" cy={52 + (pulse ? 3 : -3)} r="3.5" fill="#FFFDF9" opacity="0.7" />
          </g>
        )}

        {cookingAnim === 'icecream-scoop' && (
          <g>
            <polygon points="94,58 126,58 110,88" fill="#F2B86B" stroke="#303B60" strokeWidth="2" />
            <circle cx="102" cy="52" r="12" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.6" />
            {progressPct >= 40 && (
              <circle cx="118" cy="52" r="12" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.6" />
            )}
            {progressPct >= 75 && (
              <circle cx="110" cy="39" r="11" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.6" />
            )}
            <circle cx={98 + shift} cy={22 + shift} r="2.2" fill="#FF6FAD" />
            <circle cx={120 - shift} cy={24 + shift} r="2.2" fill="#FFD166" />
          </g>
        )}

        {cookingAnim === 'wok-toss' && (
          <g>
            <path d="M 64 58 Q 110 92 156 58 Z" fill="#303B60" stroke="#141933" strokeWidth="2" />
            {/* Flame under wok */}
            <ellipse cx="110" cy="84" rx="26" ry="5" fill="#FF8C42" opacity={pulse ? 0.95 : 0.7} />
            {/* Tossed noodles & veggies in mid-air */}
            <path
              d={`M 82 ${52 - (pulse ? 12 : 4)} Q 110 ${34 - (pulse ? 12 : 4)} 138 ${52 - (pulse ? 12 : 4)}`}
              fill="none"
              stroke="#FFD166"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="98" cy={40 - (pulse ? 8 : 0)} r="3.5" fill="#58C482" />
            <circle cx="122" cy={38 - (pulse ? 10 : 2)} r="3.5" fill="#FF6FAD" />
          </g>
        )}
      </svg>
      <p className="text-xs font-bold text-[#1E254D] text-center">{captionByAnim[cookingAnim]}</p>
    </div>
  );
};
