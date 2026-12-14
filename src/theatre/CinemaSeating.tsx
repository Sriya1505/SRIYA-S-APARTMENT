import React from 'react';
import {
  SOFA_COLOR_OPTIONS,
  SeatingArrangementId,
} from './MovieNightSystem';

interface CinemaSeatingProps {
  arrangement: SeatingArrangementId;
  sofaColorId: (typeof SOFA_COLOR_OPTIONS)[number]['id'];
  cushionColor: string;
  reclined: boolean;
  trayCount: number;
  showHotspots: boolean;
  onSitAtSeat: (seatIdx: number, x: number, y: number, label: string) => void;
  onHover: (info: { title: string; hint: string; accent?: 'pink' | 'blue' | 'lavender' } | null) => void;
}

/**
 * Luxury Pastel Private Cinema Seating (Solo VIP Recliner, Two-Person Cozy Recliners,
 * or Full Group Movie Night Sofa + Flanking Recliners + Bean Bags + Side Tables & Cup Holders).
 */
export const CinemaSeating: React.FC<CinemaSeatingProps> = ({
  arrangement,
  sofaColorId,
  cushionColor,
  reclined,
  trayCount,
  showHotspots,
  onSitAtSeat,
  onHover,
}) => {
  const palette = SOFA_COLOR_OPTIONS.find((c) => c.id === sofaColorId) ?? SOFA_COLOR_OPTIONS[0];

  const renderSideTable = (x: number, y: number, hasSnacks: boolean) => (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="0" y="10" width="44" height="36" rx="8" fill="#232A4F" stroke="#E8C58E" strokeWidth="2" />
      <rect x="-2" y="4" width="48" height="10" rx="4" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.5" />
      {/* Built-in Glowing Cup Holder */}
      <circle cx="14" cy="9" r="4" fill="#141830" stroke="#75BDF5" strokeWidth="1.2" />
      {hasSnacks && (
        <g transform="translate(22, -10)">
          <rect x="0" y="6" width="16" height="12" rx="3" fill="#FF6FAD" stroke="#303B60" strokeWidth="1" />
          <circle cx="5" cy="4" r="4" fill="#FFF3B0" />
          <circle cx="11" cy="4" r="4" fill="#FFF8DC" />
        </g>
      )}
    </g>
  );

  return (
    <g className="pixel-crisp">
      {/* Ground Contact Shadow */}
      <ellipse cx="720" cy="806" rx="254" ry="20" fill="#0A0D1E" opacity="0.4" />

      {/* ==================== ARRANGEMENT 1: SOLO VIP RECLINER ==================== */}
      {arrangement === 'solo' && (
        <g>
          {/* Cozy Left Bean Bag */}
          <g
            transform="translate(506, 744)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => onSitAtSeat(0, 548, 728, 'Curled up on the pastel cinema bean bag 🍿')}
            onMouseEnter={() =>
              onHover({ title: 'Plush Cinema Bean Bag', hint: 'Click to sit & watch the screen 🍿', accent: 'blue' })
            }
            onMouseLeave={() => onHover(null)}
          >
            <ellipse cx="42" cy="30" rx="42" ry="22" fill={cushionColor} stroke="#303B60" strokeWidth="2" />
            <ellipse cx="42" cy="24" rx="28" ry="13" fill="#FFFFFF" opacity="0.3" />
          </g>

          {renderSideTable(602, 746, trayCount > 0)}

          {/* Center VIP Motorized Cinema Recliner + Ottoman Footrest */}
          <g
            transform="translate(658, 718)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => onSitAtSeat(1, 720, 728, 'Reclining in Sriya’s VIP Cinema Chair 🎬')}
            onMouseEnter={() =>
              onHover({
                title: `VIP Luxury Cinema Recliner (${reclined ? 'Reclined' : 'Upright'})`,
                hint: 'Click to recline back & watch YouTube on the 4K screen 🎬',
                accent: 'pink',
              })
            }
            onMouseLeave={() => onHover(null)}
          >
            {/* Plush High Backrest */}
            <rect x="10" y={reclined ? 10 : 0} width="104" height="58" rx="16" fill={palette.body} stroke="#303B60" strokeWidth="2.5" />
            <rect x="22" y={reclined ? 18 : 10} width="80" height="36" rx="10" fill={palette.accent} opacity="0.55" />
            {/* Cozy Knit Blanket Draped Over Left Arm */}
            <rect x="0" y="34" width="24" height="44" rx="8" fill={palette.body} stroke="#303B60" strokeWidth="2" />
            <path d="M 2 44 Q 12 36 22 46 L 20 74 Q 12 70 4 76 Z" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.5" />
            <rect x="100" y="34" width="24" height="44" rx="8" fill={palette.body} stroke="#303B60" strokeWidth="2" />
            {/* Built-in Armrest Cup Holder */}
            <circle cx="112" cy="46" r="5" fill="#141830" stroke="#75BDF5" strokeWidth="1.4" />
            {/* Seat Cushion & Extended Footrest */}
            <rect x="18" y="48" width="88" height="32" rx="10" fill={palette.body} stroke="#303B60" strokeWidth="2.2" />
            {reclined && (
              <rect x="24" y="74" width="76" height="14" rx="6" fill={palette.accent} stroke="#303B60" strokeWidth="2" />
            )}
          </g>

          {renderSideTable(794, 746, false)}

          {/* Right Lavender Bean Bag */}
          <g
            transform="translate(852, 744)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => onSitAtSeat(2, 894, 728, 'Relaxing on the lavender cinema bean bag ✨')}
            onMouseEnter={() =>
              onHover({ title: 'Lavender Cinema Bean Bag', hint: 'Click to sit & enjoy snacks ✨', accent: 'lavender' })
            }
            onMouseLeave={() => onHover(null)}
          >
            <ellipse cx="42" cy="30" rx="42" ry="22" fill="#CDBBFF" stroke="#303B60" strokeWidth="2" />
            <ellipse cx="42" cy="24" rx="28" ry="13" fill="#FFFFFF" opacity="0.3" />
          </g>
        </g>
      )}

      {/* ==================== ARRANGEMENT 2: TWO-PERSON COZY RECLINERS ==================== */}
      {arrangement === 'duo' && (
        <g>
          {[
            { idx: 0, x: 544, fill: palette.body, accent: palette.accent, label: 'Pink Luxury Recliner' },
            { idx: 1, x: 744, fill: '#CDBBFF', accent: '#EFE6FF', label: 'Lavender Luxury Recliner' },
          ].map((seat) => (
            <g
              key={seat.idx}
              transform={`translate(${seat.x}, 720)`}
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => onSitAtSeat(seat.idx, seat.x + 68, 728, `Reclining in ${seat.label} 🎬`)}
              onMouseEnter={() =>
                onHover({
                  title: `${seat.label} (${reclined ? 'Reclined' : 'Cozy'})`,
                  hint: 'Click to sit back & enjoy the cinema screen 🎬',
                  accent: seat.idx === 0 ? 'pink' : 'lavender',
                })
              }
              onMouseLeave={() => onHover(null)}
            >
              <rect x="10" y={reclined ? 8 : 0} width="116" height="56" rx="16" fill={seat.fill} stroke="#303B60" strokeWidth="2.4" />
              <rect x="24" y={reclined ? 18 : 10} width="88" height="32" rx="10" fill={seat.accent} opacity="0.55" />
              {/* Soft Throw Pillow */}
              <rect x="28" y="34" width="26" height="18" rx="6" fill={cushionColor} stroke="#303B60" strokeWidth="1.4" />
              <rect x="0" y="34" width="22" height="44" rx="7" fill={seat.fill} stroke="#303B60" strokeWidth="2" />
              <rect x="114" y="34" width="22" height="44" rx="7" fill={seat.fill} stroke="#303B60" strokeWidth="2" />
              <circle cx="11" cy="46" r="4.5" fill="#141830" stroke="#75BDF5" strokeWidth="1.3" />
              <rect x="18" y="48" width="100" height="32" rx="10" fill={seat.fill} stroke="#303B60" strokeWidth="2.2" />
              {reclined && (
                <rect x="26" y="74" width="84" height="14" rx="6" fill={seat.accent} stroke="#303B60" strokeWidth="1.8" />
              )}
            </g>
          ))}
          {/* Shared Center Snack Console Between Duo Recliners */}
          {renderSideTable(690, 744, trayCount > 0)}
        </g>
      )}

      {/* ==================== ARRANGEMENT 3: GROUP MOVIE NIGHT SOFA + RECLINERS ==================== */}
      {arrangement === 'group' && (
        <g>
          {/* Left Side Table with Snacks */}
          {renderSideTable(476, 746, trayCount > 0)}

          {/* Full 3-Seat Luxury Plush Reclining Cinema Sofa */}
          <g
            transform="translate(532, 718)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => onSitAtSeat(1, 720, 728, 'Reclining on the Luxury Cinema Sofa 🍿')}
            onMouseEnter={() =>
              onHover({
                title: `Luxury 3-Seat Reclining Cinema Sofa (${reclined ? 'Reclined' : 'Ready'})`,
                hint: 'Click to sit or recline with cozy cushions & popcorn 🍿',
                accent: 'pink',
              })
            }
            onMouseLeave={() => onHover(null)}
          >
            {/* Wide Sculpted Sofa Backrest */}
            <rect x="14" y={reclined ? 8 : 0} width="348" height="58" rx="18" fill={palette.body} stroke="#303B60" strokeWidth="2.6" />
            {/* 3 Tufted Plush Seat Panels */}
            {[28, 140, 252].map((cx, i) => (
              <g key={cx}>
                <rect x={cx} y={reclined ? 18 : 10} width="96" height="36" rx="10" fill={palette.accent} opacity="0.52" />
                {/* Cute Pastel Accent Cushions */}
                <rect
                  x={cx + (i === 1 ? 30 : 12)}
                  y="32"
                  width="34"
                  height="22"
                  rx="7"
                  fill={i === 1 ? '#FFF8F5' : i === 0 ? cushionColor : '#CDBBFF'}
                  stroke="#303B60"
                  strokeWidth="1.5"
                />
              </g>
            ))}
            {/* Left & Right Armrests with Built-in Glowing Cup Holders */}
            <rect x="0" y="34" width="26" height="46" rx="8" fill={palette.body} stroke="#303B60" strokeWidth="2.2" />
            <circle cx="13" cy="46" r="5" fill="#141830" stroke="#75BDF5" strokeWidth="1.4" />
            <rect x="350" y="34" width="26" height="46" rx="8" fill={palette.body} stroke="#303B60" strokeWidth="2.2" />
            <circle cx="363" cy="46" r="5" fill="#141830" stroke="#FF9FCB" strokeWidth="1.4" />

            {/* Cozy Knit Throw Blanket on Right Seat */}
            <path d="M 310 44 Q 332 34 352 46 L 348 80 Q 328 74 308 80 Z" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.6" />

            {/* Deep Plush Seat Base + Extended Motorized Footrest */}
            <rect x="20" y="48" width="336" height="32" rx="10" fill={palette.body} stroke="#303B60" strokeWidth="2.4" />
            {reclined && (
              <rect x="36" y="74" width="304" height="14" rx="6" fill={palette.accent} stroke="#303B60" strokeWidth="2" />
            )}
          </g>

          {/* Right Side Table */}
          {renderSideTable(920, 746, false)}
        </g>
      )}

      {showHotspots && (
        <rect
          x="472"
          y="716"
          width="496"
          height="84"
          rx="14"
          fill="none"
          stroke="#FF6FAD"
          strokeWidth="2.5"
          strokeDasharray="6 4"
        />
      )}
    </g>
  );
};
