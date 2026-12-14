import React from 'react';
import { ServedDish } from '../kitchen/CookingController';
import { FoodRenderer } from '../kitchen/FoodRenderer';
import { TooltipPayload } from '../types/apartment';
import { DiningChair } from './DiningChair';
import { PersistedDiningState } from './MealServingSystem';
import {
  CHAIR_COLOR_OPTIONS,
  CUTLERY_STYLES,
  GLASS_STYLES,
  PLATE_STYLES,
  TABLECLOTH_OPTIONS,
  TABLE_DESIGNS,
  TABLE_RUNNER_OPTIONS,
} from './TablewareSystem';

interface DiningTableProps {
  dining: PersistedDiningState;
  servedDishes: ServedDish[];
  showHotspots: boolean;
  onOpenDiningModal: () => void;
  onSitAtChair: (chairIdx: number, sitX: number, sitY: number) => void;
  onHover: (tip: TooltipPayload | null) => void;
}

/**
 * Focal-point Luxury Pastel Dining Table with 6 upholstered chairs, selectable tabletop
 * designs (Cream Marble & Gold, Pastel Pink, Light Oak, Elegant Oval), tablecloth,
 * table runner, placemats, ceramic plates, bowls, cutlery, glasses, napkins,
 * customizable centrepiece, animated steam & live Kitchen served dishes!
 */
export const DiningTable: React.FC<DiningTableProps> = ({
  dining,
  servedDishes,
  showHotspots,
  onOpenDiningModal,
  onSitAtChair,
  onHover,
}) => {
  const tableSpec =
    TABLE_DESIGNS.find((t) => t.id === dining.tableDesign) ?? TABLE_DESIGNS[0];
  const chairSpec =
    CHAIR_COLOR_OPTIONS.find((c) => c.id === dining.chairColorId) ?? CHAIR_COLOR_OPTIONS[0];
  const clothSpec =
    TABLECLOTH_OPTIONS.find((c) => c.id === dining.tableclothId) ?? TABLECLOTH_OPTIONS[1];
  const runnerSpec =
    TABLE_RUNNER_OPTIONS.find((r) => r.id === dining.runnerId) ?? TABLE_RUNNER_OPTIONS[0];
  const plateSpec =
    PLATE_STYLES.find((p) => p.id === dining.plateStyle) ?? PLATE_STYLES[0];
  const glassSpec =
    GLASS_STYLES.find((g) => g.id === dining.glassStyle) ?? GLASS_STYLES[0];
  const cutlerySpec =
    CUTLERY_STYLES.find((c) => c.id === dining.cutleryStyle) ?? CUTLERY_STYLES[0];

  const isOval = Boolean(tableSpec.isOval);

  return (
    <g className="pixel-crisp">
      {/* GRAND LUXURY SCALLOPED PASTEL DINING RUG UNDER TABLE & CHAIRS */}
      <rect x="410" y="654" width="620" height="176" rx="34" fill="#FFE6F2" opacity="0.88" stroke="#FF9FCB" strokeWidth="2" />
      <rect x="434" y="670" width="572" height="144" rx="24" fill="#FFF8F5" opacity="0.94" />
      <rect x="462" y="688" width="516" height="108" rx="18" fill="#EBF6FF" opacity="0.68" />

      {/* BACK CHAIRS (3 Seats Behind Table) */}
      {[
        { idx: 0, x: 526, sitX: 560, sitY: 676 },
        { idx: 1, x: 686, sitX: 720, sitY: 676 },
        { idx: 2, x: 846, sitX: 880, sitY: 676 },
      ].map((c) => (
        <DiningChair
          key={c.idx}
          x={c.x}
          y={590}
          side="back"
          fill={chairSpec.fill}
          cushion={chairSpec.cushion}
          frame={chairSpec.frame}
          pulledOut={dining.pulledChairIndex === c.idx}
          onSit={() => onSitAtChair(c.idx, c.sitX, c.sitY)}
          onHover={onHover}
        />
      ))}

      {/* LEFT & RIGHT HEAD CHAIRS */}
      <DiningChair
        x={442}
        y={668}
        side="left"
        fill={chairSpec.fill}
        cushion={chairSpec.cushion}
        frame={chairSpec.frame}
        pulledOut={dining.pulledChairIndex === 3}
        onSit={() => onSitAtChair(3, 470, 728)}
        onHover={onHover}
      />
      <DiningChair
        x={944}
        y={668}
        side="right"
        fill={chairSpec.fill}
        cushion={chairSpec.cushion}
        frame={chairSpec.frame}
        pulledOut={dining.pulledChairIndex === 4}
        onSit={() => onSitAtChair(4, 970, 728)}
        onHover={onHover}
      />

      {/* ==================== MAIN LUXURY DINING TABLE ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onOpenDiningModal}
        onMouseEnter={() =>
          onHover({
            title:
              servedDishes.length > 0
                ? `Luxury Dining Table · ${servedDishes.length} Homemade Dish${servedDishes.length > 1 ? 'es' : ''} Ready!`
                : `Luxury Dining Table (${tableSpec.label})`,
            hint:
              servedDishes.length > 0
                ? 'Click to sit, eat freshly cooked meals, sip drinks & style table 🍽️'
                : 'Click to dine, style table, light candles or serve meals 🍽️',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Elegant Gold / Oak Tapered Table Legs */}
        <rect x="520" y="726" width="16" height="54" rx="4" fill={tableSpec.legColor} stroke="#303B60" strokeWidth="1.6" />
        <rect x="904" y="726" width="16" height="54" rx="4" fill={tableSpec.legColor} stroke="#303B60" strokeWidth="1.6" />

        {/* Tabletop Base & Rim */}
        <rect
          x="492"
          y="658"
          width="456"
          height="78"
          rx={isOval ? 38 : 12}
          fill={tableSpec.topColor}
          stroke="#303B60"
          strokeWidth="2.2"
        />
        <rect
          x="498"
          y="724"
          width="444"
          height="12"
          rx={isOval ? 8 : 4}
          fill={tableSpec.edgeColor}
        />
        {/* Subtle Cream Marble Veining & Gold Edge Trim */}
        <rect
          x="498"
          y="664"
          width="444"
          height="64"
          rx={isOval ? 32 : 8}
          fill="none"
          stroke={tableSpec.trimColor}
          strokeWidth="2"
          opacity="0.82"
        />
        {dining.tableDesign === 'cream-marble-gold' && (
          <g opacity="0.28">
            <path d="M 526 678 Q 574 692 618 674" fill="none" stroke="#C8B6D8" strokeWidth="1.6" />
            <path d="M 792 706 Q 842 686 894 712" fill="none" stroke="#D8B18B" strokeWidth="1.6" />
          </g>
        )}

        {/* Optional Flowing Tablecloth */}
        {clothSpec.color !== 'transparent' && (
          <rect
            x="498"
            y="664"
            width="444"
            height="68"
            rx={isOval ? 32 : 8}
            fill={clothSpec.color}
            opacity="0.82"
          />
        )}

        {/* Coordinated Table Runner Down Center */}
        <rect
          x="502"
          y="686"
          width="436"
          height="24"
          rx={isOval ? 12 : 4}
          fill={runnerSpec.color}
          opacity="0.88"
          stroke={runnerSpec.trim}
          strokeWidth="1.5"
        />

        {/* PLACE SETTINGS (Placemats, Ceramic Plates, Bowls, Cutlery, Napkins & Glasses) */}
        {[538, 634, 796, 886].map((px, idx) => (
          <g key={px}>
            {/* Woven Pastel Placemat */}
            <rect
              x={px - 22}
              y="669"
              width="44"
              height="24"
              rx="6"
              fill="#FFF8F5"
              stroke={runnerSpec.trim}
              strokeWidth="1.1"
              opacity="0.92"
            />
            {/* Ceramic Plate */}
            {dining.placedTableware.plates && (
              <g>
                <ellipse cx={px} cy="681" rx="14" ry="8" fill={plateSpec.rim} stroke="#303B60" strokeWidth="1" />
                <ellipse cx={px} cy="681" rx="10" ry="5.5" fill={plateSpec.center} />
              </g>
            )}
            {/* Matching Ceramic Bowl */}
            {dining.placedTableware.bowls && idx % 2 === 0 && (
              <ellipse cx={px} cy="680" rx="6" ry="3.5" fill={plateSpec.rim} opacity="0.65" />
            )}
            {/* Cutlery (Fork Left, Knife/Spoon Right) */}
            {dining.placedTableware.cutlery && (
              <g>
                <rect x={px - 19} y="674" width="2.2" height="13" rx="1" fill={cutlerySpec.color} />
                <rect x={px + 16.5} y="674" width="2.2" height="13" rx="1" fill={cutlerySpec.color} />
              </g>
            )}
            {/* Folded Linen Napkin with Gold Ring */}
            {dining.placedTableware.napkins && (
              <g>
                <rect x={px - 15} y="693" width="12" height="7" rx="2" fill={runnerSpec.color} stroke="#303B60" strokeWidth="0.8" />
                <rect x={px - 10} y="693" width="3" height="7" fill="#E8C58E" />
              </g>
            )}
            {/* Sparkling Drinking Glass / Wine Stemware */}
            {dining.placedTableware.glasses && (
              <g>
                <rect x={px + 14} y="663" width="8" height="11" rx="3" fill={glassSpec.color} stroke="#303B60" strokeWidth="0.9" />
                <line x1={px + 18} y1="674" x2={px + 18} y2="679" stroke="#94A3B8" strokeWidth="1.2" />
              </g>
            )}
          </g>
        ))}

        {/* ==================== DYNAMIC TABLE CENTREPIECE ==================== */}
        {dining.placedTableware.tray && (
          <ellipse cx="720" cy="698" rx="46" ry="12" fill="#E8C58E" opacity="0.5" stroke="#D4A85E" strokeWidth="1.2" />
        )}

        {dining.centrepiece === 'pink-white-roses' && (
          <g>
            {/* Crystal Glass Vase */}
            <rect x="708" y="662" width="24" height="32" rx="6" fill="#D9EEFF" opacity="0.9" stroke="#303B60" strokeWidth="1.3" />
            <rect x="713" y="676" width="14" height="14" rx="3" fill="#A8D8FF" opacity="0.65" />
            {/* Fresh Pink & White Roses */}
            <circle cx="706" cy="656" r="9" fill="#FF9FCB" stroke="#303B60" strokeWidth="1" />
            <circle cx="720" cy="650" r="10" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.2" />
            <circle cx="734" cy="656" r="9" fill="#FF6FAD" stroke="#303B60" strokeWidth="1" />
            <circle cx="714" cy="660" r="6" fill="#FFE6F2" />
            <circle cx="728" cy="660" r="6" fill="#7CE0B8" />
          </g>
        )}

        {dining.centrepiece === 'candle-trio' && (
          <g>
            {[
              { x: 702, h: 24, c: '#FFF8F5' },
              { x: 716, h: 32, c: '#FF9FCB' },
              { x: 730, h: 22, c: '#FFE6F2' },
            ].map((cd) => (
              <g key={cd.x}>
                <rect x={cd.x} y={692 - cd.h} width="9" height={cd.h} rx="2" fill={cd.c} stroke="#303B60" strokeWidth="1" />
                <rect x={cd.x - 2} y="690" width="13" height="5" rx="2" fill="#E8C58E" />
                {dining.candlesLit && (
                  <ellipse cx={cd.x + 4.5} cy={686 - cd.h} rx="3.5" ry="5.5" fill="#FFD166" className="animate-twinkle" />
                )}
              </g>
            ))}
          </g>
        )}

        {dining.centrepiece === 'fruit-berry-bowl' && (
          <g>
            <path d="M 694 684 Q 720 704 746 684 Z" fill="#FFF8F5" stroke="#CDBBFF" strokeWidth="2" />
            <circle cx="708" cy="680" r="7" fill="#FF6FAD" />
            <circle cx="720" cy="676" r="8" fill="#FDA4AF" />
            <circle cx="732" cy="680" r="7" fill="#7CE0B8" />
            <circle cx="716" cy="683" r="5" fill="#FDE047" />
          </g>
        )}

        {dining.centrepiece === 'gold-serving-tray' && (
          <g>
            <rect x="692" y="684" width="56" height="12" rx="4" fill="#F3D49B" stroke="#D4A85E" strokeWidth="1.4" />
            <ellipse cx="708" cy="678" rx="9" ry="6" fill="#FF9FCB" stroke="#303B60" strokeWidth="1" />
            <circle cx="726" cy="680" r="5" fill="#A8D8FF" />
            <circle cx="736" cy="680" r="5" fill="#CDBBFF" />
          </g>
        )}

        {dining.centrepiece === 'birthday-cake-stand' && (
          <g>
            <rect x="708" y="688" width="24" height="8" rx="3" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.2" />
            <rect x="698" y="670" width="44" height="18" rx="5" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
            <rect x="706" y="656" width="28" height="14" rx="4" fill="#FFF8F5" stroke="#FF6FAD" strokeWidth="1.2" />
            {[712, 720, 728].map((cx) => (
              <g key={cx}>
                <rect x={cx - 1} y="646" width="2.5" height="10" fill="#75BDF5" />
                {dining.candlesLit && (
                  <circle cx={cx} cy="643" r="3" fill="#FFD166" className="animate-twinkle" />
                )}
              </g>
            ))}
          </g>
        )}

        {dining.centrepiece === 'festive-marigold-diya' && (
          <g>
            <circle cx="702" cy="692" r="5" fill="#F59E0B" />
            <circle cx="738" cy="692" r="5" fill="#F59E0B" />
            <circle cx="709" cy="696" r="4.5" fill="#FF6FAD" />
            <circle cx="731" cy="696" r="4.5" fill="#FF6FAD" />
            <path d="M 708 688 Q 720 700 732 688 Z" fill="#D97706" stroke="#303B60" strokeWidth="1.2" />
            {dining.candlesLit && (
              <ellipse cx="720" cy="681" rx="4" ry="7" fill="#FDE047" className="animate-twinkle" />
            )}
          </g>
        )}

        {/* Flanking Mini Accent Candles when Candles Lit (non-candle-trio) */}
        {dining.candlesLit && dining.centrepiece !== 'candle-trio' && (
          <g>
            {[676, 764].map((cx) => (
              <g key={cx}>
                <rect x={cx - 3} y="676" width="6" height="16" rx="2" fill="#FFF8F5" stroke="#E8C58E" strokeWidth="1" />
                <circle cx={cx} cy="672" r="3" fill="#FFD166" className="animate-twinkle" />
              </g>
            ))}
          </g>
        )}

        {/* ==================== LIVE KITCHEN SERVED DISHES WITH RISING STEAM ==================== */}
        {servedDishes.slice(0, 3).map((dish, i) => {
          const dx = i === 0 ? 556 : i === 1 ? 824 : 624;
          const dy = i === 2 ? 684 : 656;
          return (
            <g key={dish.id} transform={`translate(${dx}, ${dy})`}>
              <FoodRenderer
                stage="plated"
                dishShape={dish.dishShape}
                foodColor={dish.foodColor}
                accentColor={dish.accentColor}
                size={46}
              />
              {/* Gentle Hot Steam Wisps */}
              <circle cx="20" cy="-4" r="3" fill="#FFFFFF" opacity="0.65" className="animate-steam-1" />
              <circle cx="28" cy="-8" r="2.5" fill="#FFE6F2" opacity="0.6" className="animate-steam-2" />
            </g>
          );
        })}

        {/* Active Prepared Café Beverage Sitting at Sriya's Seat */}
        {dining.activeCafeDrink && (
          <g transform="translate(658, 668)">
            <rect x="0" y="6" width="16" height="16" rx="4" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
            <rect x="2" y="9" width="12" height="9" rx="2" fill={dining.activeCafeDrink.color} />
            <circle cx="8" cy="1" r="2.5" fill="#FFFFFF" opacity="0.7" className="animate-twinkle" />
          </g>
        )}

        {/* Crumbs / Needs Wipe Indicator */}
        {dining.tableNeedsCleaning && (
          <g opacity="0.7">
            <circle cx="576" cy="712" r="2" fill="#D8B18B" />
            <circle cx="584" cy="716" r="1.8" fill="#D8B18B" />
            <circle cx="842" cy="712" r="2" fill="#D8B18B" />
          </g>
        )}

        {showHotspots && (
          <circle cx="720" cy="692" r="30" fill="none" stroke="#FF6FAD" strokeWidth="3" strokeDasharray="6 4" className="animate-hotspot-ring" />
        )}
      </g>

      {/* FRONT FLANKING CHAIRS */}
      <DiningChair
        x={560}
        y={736}
        side="front"
        fill={chairSpec.fill}
        cushion={chairSpec.cushion}
        frame={chairSpec.frame}
        pulledOut={dining.pulledChairIndex === 5}
        onSit={() => onSitAtChair(5, 594, 790)}
        onHover={onHover}
      />
      <DiningChair
        x={812}
        y={736}
        side="front"
        fill={chairSpec.fill}
        cushion={chairSpec.cushion}
        frame={chairSpec.frame}
        pulledOut={dining.pulledChairIndex === 6}
        onSit={() => onSitAtChair(6, 846, 790)}
        onHover={onHover}
      />
    </g>
  );
};
