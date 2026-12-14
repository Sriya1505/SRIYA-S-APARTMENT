import React from 'react';
import { TooltipPayload } from '../types/apartment';

interface DiningBuffetProps {
  isNight: boolean;
  buffetOpen: boolean;
  onOpenBuffet: () => void;
  onOpenCafe: () => void;
  onHover: (tip: TooltipPayload | null) => void;
}

/**
 * 1. Luxury Glass-Front Dining Buffet & Tableware Storage Cabinet (Center-Left Wall)
 * 2. Cozy European Café Breakfast & Beverage Station (Right Wall)
 */
export const DiningBuffet: React.FC<DiningBuffetProps> = ({
  isNight,
  buffetOpen,
  onOpenBuffet,
  onOpenCafe,
  onHover,
}) => {
  return (
    <g className="pixel-crisp">
      {/* ==================== 1. LUXURY BUFFET & GLASS TABLEWARE CABINET ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onOpenBuffet}
        onMouseEnter={() =>
          onHover({
            title: 'Luxury Dining Buffet & Tableware Cabinet',
            hint: 'Click to open cabinet, select fine plates, wine glasses, cups & set table 🏺',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Upper Glass-Front Display Hutch */}
        <rect x="462" y="218" width="248" height="236" rx="10" fill="#FFF8F5" stroke="#E8C58E" strokeWidth="3.5" />
        <rect x="474" y="232" width="224" height="208" rx="6" fill={isNight ? '#272E54' : '#FFF3F8'} />

        {/* Shelf 1: Fine Ceramic Plates & Decorative Vases */}
        <rect x="476" y="302" width="220" height="7" fill="#E8C58E" />
        {[498, 534, 570].map((px) => (
          <g key={px}>
            <circle cx={px} cy="278" r="14" fill="#FFFDF9" stroke="#FF9FCB" strokeWidth="2" />
            <circle cx={px} cy="278" r="8" fill="#FFE6F2" />
          </g>
        ))}
        {/* Ceramic Bowls Stack & Pastel Vase */}
        <path d="M 604 286 Q 620 302 636 286 Z" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
        <path d="M 608 276 Q 620 288 632 276 Z" fill="#D9EEFF" stroke="#303B60" strokeWidth="1.1" />
        <rect x="656" y="266" width="20" height="36" rx="7" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.3" />
        <circle cx="666" cy="260" r="7" fill="#FF9FCB" />

        {/* Shelf 2: Decorative Wine Glasses, Tea Cups & Coffee Mugs */}
        <rect x="476" y="376" width="220" height="7" fill="#E8C58E" />
        {[494, 518, 542].map((gx) => (
          <g key={gx}>
            <path d={`M ${gx - 6} 348 L ${gx + 6} 348 L ${gx + 4} 360 L ${gx - 4} 360 Z`} fill="#EBF6FF" stroke="#75BDF5" strokeWidth="1.2" />
            <line x1={gx} y1="360" x2={gx} y2="374" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1={gx - 4} y1="374" x2={gx + 4} y2="374" stroke="#94A3B8" strokeWidth="1.5" />
          </g>
        ))}
        {/* Tea Cups & Pastel Mugs */}
        <rect x="576" y="356" width="18" height="18" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
        <rect x="602" y="356" width="18" height="18" rx="4" fill="#FFF8F5" stroke="#FF6FAD" strokeWidth="1.2" />
        <rect x="628" y="356" width="18" height="18" rx="4" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
        <rect x="656" y="356" width="24" height="18" rx="4" fill="#F3D49B" stroke="#D4A85E" strokeWidth="1.2" />

        {/* Shelf 3: Serving Trays & Folded Table Linens */}
        <rect x="486" y="408" width="66" height="22" rx="4" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="1.3" />
        <rect x="562" y="408" width="56" height="22" rx="4" fill="#E6F4FF" stroke="#75BDF5" strokeWidth="1.3" />
        <rect x="628" y="404" width="58" height="26" rx="4" fill="#F3EBFF" stroke="#CDBBFF" strokeWidth="1.3" />

        {/* Subtle Glass Door Shine (Swings outward visually when open!) */}
        {!buffetOpen ? (
          <g opacity="0.22">
            <line x1="586" y1="232" x2="586" y2="440" stroke="#303B60" strokeWidth="2" />
            <polygon points="480,236 530,236 480,340" fill="#FFFFFF" />
          </g>
        ) : (
          <g>
            <rect x="444" y="232" width="18" height="208" rx="4" fill="#D9EEFF" opacity="0.55" stroke="#E8C58E" strokeWidth="2" />
            <rect x="710" y="232" width="18" height="208" rx="4" fill="#D9EEFF" opacity="0.55" stroke="#E8C58E" strokeWidth="2" />
          </g>
        )}

        {/* Lower Buffet Sideboard Base + Cutlery Drawers */}
        <rect x="452" y="454" width="268" height="14" rx="4" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2" />
        <rect x="458" y="468" width="256" height="122" rx="6" fill="#FFEBF4" stroke="#303B60" strokeWidth="1.8" />
        {/* 3 Top Cutlery Organizers Drawers */}
        {[470, 550, 630].map((dx) => (
          <g key={dx}>
            <rect x={dx} y="478" width="72" height="32" rx="4" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.3" />
            <circle cx={dx + 36} cy="494" r="3.5" fill="#E8C58E" />
          </g>
        ))}
        {/* Lower Linen Cabinets */}
        <rect x="470" y="518" width="112" height="60" rx="5" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.3" />
        <rect x="590" y="518" width="112" height="60" rx="5" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.3" />
      </g>

      {/* ==================== 2. COZY EUROPEAN CAFÉ BREAKFAST & BEVERAGE CORNER ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onOpenCafe}
        onMouseEnter={() =>
          onHover({
            title: 'European Café Coffee, Tea & Pastry Corner',
            hint: 'Click to brew espresso, masala chai, rose tea, fresh juice & pastries ☕',
            accent: 'blue',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Overhead Pastel Floating Café Shelf (Coffee Jars, Tea Tins, Cookie Jars, Trailing Plant) */}
        <rect x="1008" y="286" width="206" height="10" rx="4" fill="#E8C2A2" stroke="#303B60" strokeWidth="1.5" />
        {/* Coffee Bean Jar */}
        <rect x="1020" y="252" width="26" height="34" rx="5" fill="#D8B18B" stroke="#303B60" strokeWidth="1.3" />
        <rect x="1022" y="246" width="22" height="6" rx="2" fill="#FFF8F5" />
        {/* Pastel Tea Collection Tins */}
        <rect x="1054" y="258" width="20" height="28" rx="3" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
        <rect x="1078" y="258" width="20" height="28" rx="3" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
        <rect x="1102" y="258" width="20" height="28" rx="3" fill="#B8F0D2" stroke="#303B60" strokeWidth="1.2" />
        {/* Glass Cookie Jar */}
        <rect x="1132" y="250" width="32" height="36" rx="8" fill="#FFF8F5" stroke="#E8C58E" strokeWidth="1.5" />
        <circle cx="1144" cy="272" r="5" fill="#D8A47F" />
        <circle cx="1154" cy="274" r="5" fill="#C98C5B" />
        <circle cx="1148" cy="264" r="5" fill="#D8A47F" />
        {/* Floating Mini Plant */}
        <rect x="1176" y="264" width="24" height="22" rx="4" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.2" />
        <circle cx="1188" cy="256" r="9" fill="#6BD490" />
        <circle cx="1198" cy="268" r="5" fill="#7CE0B8" />

        {/* Café Sideboard Console */}
        <rect x="1002" y="454" width="218" height="14" rx="4" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2" />
        <rect x="1008" y="468" width="206" height="122" rx="6" fill="#EBF6FF" stroke="#303B60" strokeWidth="1.8" />
        <rect x="1020" y="482" width="84" height="92" rx="5" fill="#FFF8F5" stroke="#A8D8FF" strokeWidth="1.4" />
        <rect x="1116" y="482" width="84" height="92" rx="5" fill="#FFEBF4" stroke="#FF9FCB" strokeWidth="1.4" />
        <text x="1110" y="444" textAnchor="middle" fill="#FF6FAD" fontFamily="'Silkscreen', monospace" fontSize="6.5">
          CAFÉ BAR ♡
        </text>

        {/* Retro Pastel Espresso Coffee Machine */}
        <rect x="1014" y="382" width="60" height="72" rx="8" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.8" />
        <rect x="1022" y="392" width="44" height="22" rx="4" fill="#FFF8F5" />
        <circle cx="1044" cy="403" r="6" fill="#D9EEFF" stroke="#303B60" strokeWidth="1.2" />
        <rect x="1024" y="422" width="40" height="26" rx="4" fill="#303B60" />
        {/* Espresso Cup under spout */}
        <rect x="1036" y="434" width="16" height="12" rx="3" fill="#FFF8F5" />

        {/* Electric Pastel Kettle + Milk Jug & Sugar Bowl */}
        <rect x="1084" y="408" width="32" height="46" rx="8" fill="#D9EEFF" stroke="#303B60" strokeWidth="1.5" />
        <path d="M 1116 416 Q 1126 426 1116 442" fill="none" stroke="#303B60" strokeWidth="2.5" />
        <rect x="1128" y="426" width="16" height="28" rx="4" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.3" />

        {/* Glass Dome Pastry & Cake Stand + Juice Glasses */}
        <rect x="1154" y="444" width="54" height="10" rx="3" fill="#E8C58E" />
        <path d="M 1156 444 Q 1181 398 1206 444 Z" fill="#EBF6FF" opacity="0.65" stroke="#A8D8FF" strokeWidth="1.6" />
        <rect x="1166" y="428" width="30" height="16" rx="4" fill="#FF9FCB" />
        <rect x="1170" y="422" width="22" height="6" rx="2" fill="#FFF8F5" />
        <circle cx="1181" cy="419" r="3.5" fill="#FF6FAD" />
      </g>
    </g>
  );
};
