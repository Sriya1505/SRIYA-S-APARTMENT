import React from 'react';
import { DishShape, FoodVisualStage } from './kitchenData';

interface FoodRendererProps {
  stage: FoodVisualStage;
  dishShape?: DishShape;
  foodColor?: string;
  accentColor?: string;
  size?: number;
  className?: string;
}

/**
 * Dynamic Multi-Stage Pixel-Art Food Renderer
 * Visually represents raw -> washed -> chopped -> mixed -> cooking -> plated -> burnt
 * with crisp pixel art, steam, bubbles, smoke warnings, and completion sparkles.
 */
export const FoodRenderer: React.FC<FoodRendererProps> = ({
  stage,
  dishShape = 'bowl',
  foodColor = '#FF9FCB',
  accentColor = '#FFD166',
  size = 64,
  className = '',
}) => {
  const renderPlatedDish = () => {
    switch (dishShape) {
      case 'pancakes':
        return (
          <g>
            {/* Stack of 3 fluffy pixel pancakes */}
            <rect x="14" y="38" width="36" height="8" fill={foodColor} />
            <rect x="16" y="31" width="32" height="8" fill="#F8CD8C" />
            <rect x="18" y="24" width="28" height="8" fill={foodColor} />
            {/* Berry syrup drip */}
            <rect x="20" y="24" width="24" height="4" fill={accentColor} />
            <rect x="24" y="28" width="4" height="8" fill={accentColor} />
            <rect x="38" y="28" width="4" height="6" fill={accentColor} />
            {/* Butter pat */}
            <rect x="28" y="19" width="8" height="5" fill="#FFF3B0" />
          </g>
        );
      case 'omelette':
        return (
          <g>
            <rect x="14" y="30" width="36" height="14" fill={foodColor} />
            <rect x="18" y="26" width="28" height="6" fill="#FFF099" />
            <rect x="22" y="34" width="6" height="4" fill={accentColor} />
            <rect x="34" y="32" width="6" height="4" fill="#6BD490" />
            <rect x="28" y="38" width="8" height="4" fill="#FFFFFF" />
          </g>
        );
      case 'toast':
      case 'sandwich':
        return (
          <g>
            <rect x="14" y="34" width="36" height="10" fill={foodColor} />
            <rect x="16" y="30" width="32" height="4" fill="#6BD490" />
            <rect x="16" y="26" width="32" height="4" fill={accentColor} />
            <rect x="14" y="18" width="36" height="8" fill="#F5CFA0" />
            <rect x="16" y="20" width="32" height="4" fill="#FFF2D6" />
          </g>
        );
      case 'smoothie':
        return (
          <g>
            {/* Tall pastel glass + straw */}
            <rect x="34" y="8" width="4" height="14" fill="#A8D8FF" />
            <rect x="20" y="20" width="24" height="28" fill="#E8F5FF" />
            <rect x="22" y="24" width="20" height="22" fill={foodColor} />
            <rect x="22" y="20" width="20" height="6" fill={accentColor} />
            <rect x="26" y="16" width="12" height="4" fill="#FFF8F5" />
          </g>
        );
      case 'idli':
        return (
          <g>
            <rect x="14" y="34" width="16" height="10" fill="#FFFDF7" />
            <rect x="16" y="30" width="12" height="4" fill="#FFFFFF" />
            <rect x="34" y="34" width="16" height="10" fill="#FFFDF7" />
            <rect x="36" y="30" width="12" height="4" fill="#FFFFFF" />
            <rect x="24" y="24" width="16" height="10" fill="#FFFDF7" />
            <rect x="26" y="20" width="12" height="4" fill="#FFFFFF" />
            {/* Green chutney side */}
            <rect x="44" y="38" width="8" height="6" fill={accentColor} />
          </g>
        );
      case 'dosa':
        return (
          <g>
            <polygon points="10,42 54,42 46,24 18,24" fill={foodColor} />
            <rect x="16" y="34" width="32" height="4" fill="#C98738" />
            <rect x="22" y="28" width="20" height="4" fill={accentColor} />
          </g>
        );
      case 'curry':
        return (
          <g>
            <rect x="12" y="32" width="40" height="14" fill="#CDBBFF" />
            <rect x="16" y="26" width="32" height="10" fill={foodColor} />
            <rect x="20" y="28" width="6" height="6" fill={accentColor} />
            <rect x="30" y="30" width="6" height="5" fill={accentColor} />
            <rect x="38" y="28" width="5" height="5" fill="#6BD490" />
          </g>
        );
      case 'rice':
        return (
          <g>
            <rect x="14" y="34" width="36" height="12" fill="#A8D8FF" />
            <rect x="16" y="26" width="32" height="10" fill={foodColor} />
            <rect x="20" y="22" width="24" height="6" fill={foodColor} />
            <rect x="22" y="26" width="4" height="4" fill={accentColor} />
            <rect x="32" y="24" width="4" height="4" fill="#6BD490" />
            <rect x="40" y="28" width="4" height="4" fill="#FF6B7A" />
          </g>
        );
      case 'flatbread':
        return (
          <g>
            <rect x="14" y="30" width="36" height="14" fill={foodColor} />
            <rect x="18" y="26" width="28" height="14" fill="#F2D4A2" />
            <rect x="22" y="30" width="6" height="4" fill={accentColor} />
            <rect x="34" y="34" width="8" height="4" fill={accentColor} />
          </g>
        );
      case 'pasta':
        return (
          <g>
            <rect x="14" y="34" width="36" height="12" fill="#FFF8F5" />
            <rect x="16" y="26" width="32" height="10" fill={foodColor} />
            <rect x="18" y="24" width="28" height="4" fill={accentColor} />
            <rect x="22" y="30" width="20" height="3" fill="#FFF0A8" />
            <rect x="28" y="22" width="8" height="4" fill="#6BD490" />
          </g>
        );
      case 'salad':
        return (
          <g>
            <rect x="14" y="34" width="36" height="12" fill="#FFF8F5" />
            <rect x="16" y="24" width="32" height="12" fill={foodColor} />
            <rect x="20" y="22" width="6" height="6" fill={accentColor} />
            <rect x="30" y="20" width="6" height="6" fill="#FFE066" />
            <rect x="38" y="24" width="6" height="6" fill="#FF6FAD" />
          </g>
        );
      case 'fries':
        return (
          <g>
            <rect x="18" y="30" width="28" height="18" fill="#FF6FAD" />
            {[20, 25, 30, 35, 40].map((fx, i) => (
              <rect key={fx} x={fx} y={14 + (i % 2) * 3} width="4" height="18" fill={foodColor} />
            ))}
          </g>
        );
      case 'popcorn':
        return (
          <g>
            <rect x="18" y="30" width="28" height="18" fill="#FF9FCB" />
            <rect x="22" y="30" width="4" height="18" fill="#FFF8F5" />
            <rect x="30" y="30" width="4" height="18" fill="#FFF8F5" />
            <rect x="38" y="30" width="4" height="18" fill="#FFF8F5" />
            <rect x="18" y="22" width="8" height="8" fill={foodColor} />
            <rect x="26" y="18" width="10" height="10" fill="#FFFDF7" />
            <rect x="36" y="22" width="8" height="8" fill={foodColor} />
          </g>
        );
      case 'cake':
        return (
          <g>
            <rect x="14" y="28" width="36" height="18" fill={foodColor} />
            <rect x="14" y="24" width="36" height="6" fill={accentColor} />
            <rect x="14" y="35" width="36" height="4" fill="#FFF8F5" />
            <rect x="28" y="16" width="8" height="8" fill="#FF5D8F" />
            <rect x="30" y="13" width="4" height="3" fill="#6BD490" />
          </g>
        );
      case 'cupcake':
        return (
          <g>
            <rect x="20" y="32" width="24" height="14" fill="#A8D8FF" />
            <rect x="18" y="24" width="28" height="10" fill={accentColor} />
            <rect x="22" y="18" width="20" height="6" fill="#FFF8F5" />
            <rect x="28" y="13" width="8" height="5" fill="#FF5D8F" />
          </g>
        );
      case 'cookies':
        return (
          <g>
            <rect x="14" y="32" width="16" height="12" fill={foodColor} />
            <rect x="32" y="34" width="16" height="10" fill={foodColor} />
            <rect x="22" y="22" width="18" height="12" fill="#EEBF88" />
            <rect x="26" y="26" width="3" height="3" fill={accentColor} />
            <rect x="34" y="28" width="3" height="3" fill={accentColor} />
            <rect x="18" y="36" width="3" height="3" fill={accentColor} />
          </g>
        );
      case 'icecream':
        return (
          <g>
            <rect x="20" y="34" width="24" height="12" fill="#FFF8F5" />
            <rect x="18" y="24" width="14" height="12" fill={foodColor} />
            <rect x="32" y="24" width="14" height="12" fill={accentColor} />
            <rect x="25" y="16" width="14" height="10" fill="#FFF3B0" />
            <rect x="30" y="12" width="4" height="4" fill="#FF5D8F" />
          </g>
        );
      case 'brownie':
        return (
          <g>
            <rect x="16" y="28" width="32" height="16" fill={foodColor} />
            <rect x="18" y="26" width="28" height="4" fill="#7D4E3D" />
            <rect x="26" y="22" width="12" height="4" fill={accentColor} />
          </g>
        );
      case 'bowl':
      default:
        return (
          <g>
            <rect x="14" y="34" width="36" height="12" fill="#A8D8FF" />
            <rect x="16" y="26" width="32" height="10" fill={foodColor} />
            <rect x="22" y="24" width="8" height="6" fill={accentColor} />
            <rect x="34" y="26" width="8" height="4" fill="#6BD490" />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`pixel-crisp ${className}`}
      aria-label={`Food state: ${stage}`}
    >
      {/* RAW INGREDIENTS */}
      {stage === 'raw' && (
        <g>
          <rect x="10" y="42" width="44" height="8" fill="#E8D3B8" />
          <rect x="16" y="28" width="14" height="14" fill={foodColor} />
          <rect x="20" y="24" width="6" height="4" fill="#6BD490" />
          <rect x="34" y="30" width="14" height="12" fill={accentColor} />
          <rect x="26" y="34" width="10" height="8" fill="#FFF8F5" />
        </g>
      )}

      {/* WASHED INGREDIENTS (with water droplets) */}
      {stage === 'washed' && (
        <g>
          <rect x="12" y="38" width="40" height="12" fill="#A8D8FF" />
          <rect x="16" y="28" width="14" height="12" fill={foodColor} />
          <rect x="34" y="28" width="14" height="12" fill={accentColor} />
          {/* Sparkling water droplets */}
          <rect x="14" y="18" width="4" height="6" fill="#75BDF5" className="animate-twinkle" />
          <rect x="30" y="14" width="4" height="6" fill="#A8D8FF" className="animate-twinkle" />
          <rect x="46" y="18" width="4" height="6" fill="#75BDF5" className="animate-twinkle" />
        </g>
      )}

      {/* CHOPPED PIECES ON CUTTING BOARD */}
      {stage === 'chopped' && (
        <g>
          <rect x="8" y="38" width="48" height="12" fill="#E5B98A" />
          <rect x="12" y="40" width="40" height="8" fill="#F2D0A9" />
          {/* Uniform diced cubes */}
          <rect x="16" y="32" width="6" height="6" fill={foodColor} />
          <rect x="24" y="34" width="6" height="6" fill={foodColor} />
          <rect x="32" y="32" width="6" height="6" fill={accentColor} />
          <rect x="40" y="34" width="6" height="6" fill={accentColor} />
          <rect x="20" y="26" width="6" height="6" fill="#6BD490" />
          <rect x="36" y="26" width="6" height="6" fill="#FFF8F5" />
        </g>
      )}

      {/* MIXED BATTER / BOWL */}
      {stage === 'mixed' && (
        <g>
          <rect x="12" y="32" width="40" height="18" fill="#FF9FCB" />
          <rect x="16" y="36" width="32" height="10" fill="#FFE6F2" />
          <rect x="16" y="26" width="32" height="10" fill={foodColor} />
          <rect x="20" y="28" width="24" height="4" fill={accentColor} opacity="0.7" />
          {/* Whisk handle sticking out */}
          <rect x="40" y="12" width="4" height="16" fill="#303B60" />
          <rect x="38" y="24" width="8" height="4" fill="#A8D8FF" />
        </g>
      )}

      {/* COOKING (Pan/Pot + Bubbling/Steam) */}
      {stage === 'cooking' && (
        <g>
          {/* Rising steam */}
          <g className="animate-steam">
            <rect x="20" y="10" width="4" height="10" fill="#FFFFFF" opacity="0.8" />
            <rect x="30" y="6" width="4" height="12" fill="#D9EEFF" opacity="0.85" />
            <rect x="40" y="10" width="4" height="10" fill="#FFFFFF" opacity="0.8" />
          </g>
          {/* Pan / Skillet */}
          <rect x="50" y="34" width="12" height="4" fill="#303B60" />
          <rect x="12" y="32" width="40" height="16" fill="#303B60" />
          <rect x="16" y="28" width="32" height="12" fill={foodColor} />
          {/* Sizzling / bubbling dots */}
          <rect x="22" y="26" width="4" height="4" fill={accentColor} className="animate-twinkle" />
          <rect x="36" y="24" width="4" height="4" fill="#FFF8F5" className="animate-twinkle" />
          {/* Heat glow underneath */}
          <rect x="18" y="50" width="28" height="4" fill="#FF6FAD" className="animate-twinkle" />
        </g>
      )}

      {/* PLATED & FINISHED (with sparkles!) */}
      {stage === 'plated' && (
        <g>
          {/* Pastel porcelain plate */}
          <rect x="8" y="42" width="48" height="10" fill="#FFF8F5" />
          <rect x="12" y="44" width="40" height="6" fill="#FFE6F2" />
          {renderPlatedDish()}
          {/* Completion sparkles */}
          <g className="animate-twinkle">
            <rect x="10" y="14" width="4" height="4" fill="#FFD166" />
            <rect x="50" y="12" width="4" height="4" fill="#FF6FAD" />
            <rect x="48" y="24" width="3" height="3" fill="#A8D8FF" />
          </g>
        </g>
      )}

      {/* BURNT (Dark charred food + thick smoke warning) */}
      {stage === 'burnt' && (
        <g>
          <g className="animate-steam">
            <rect x="18" y="8" width="8" height="12" fill="#525B76" opacity="0.7" />
            <rect x="30" y="4" width="10" height="14" fill="#303B60" opacity="0.75" />
            <rect x="42" y="10" width="8" height="10" fill="#525B76" opacity="0.7" />
          </g>
          <rect x="8" y="42" width="48" height="10" fill="#D4D8E8" />
          <rect x="16" y="28" width="32" height="16" fill="#2A2D3D" />
          <rect x="20" y="24" width="24" height="8" fill="#1C1E2B" />
          {/* Warning spark */}
          <rect x="28" y="30" width="8" height="6" fill="#FF5D5D" className="animate-twinkle" />
        </g>
      )}
    </svg>
  );
};
