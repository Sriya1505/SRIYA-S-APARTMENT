import React from 'react';
import { MallStoreMeta } from './StoreInventory';

interface ProductDisplayProps {
  store: MallStoreMeta;
  onSelectZone: (filterKey: string, label: string) => void;
  onOpenChangingRoom?: () => void;
  onTalkAssistant: () => void;
}

export const ProductDisplay: React.FC<ProductDisplayProps> = ({
  store,
  onSelectZone,
  onOpenChangingRoom,
  onTalkAssistant,
}) => {
  return (
    <g className="pixel-crisp">
      {/* ==================== STORE SIGNBOARD BANNER ==================== */}
      <g>
        <rect x="420" y="92" width="600" height="58" rx="14" fill="#FFFDF9" stroke={store.accent} strokeWidth="3" />
        <text
          x="720"
          y="120"
          textAnchor="middle"
          fill="#303B60"
          fontFamily="'Silkscreen', monospace"
          fontSize="14"
          fontWeight="bold"
        >
          {store.icon} {store.name.toUpperCase()}
        </text>
        <text x="720" y="139" textAnchor="middle" fill={store.accent} fontFamily="sans-serif" fontSize="10.5" fontWeight="bold">
          {store.tagline} · 100% FREE ♡
        </text>
      </g>

      {/* ==================== INTERACTIVE PRODUCT DISPLAY RACKS / COUNTERS ==================== */}
      {store.displayZones.map((zone, idx) => {
        const cx = zone.x + zone.w / 2;
        return (
          <g
            key={zone.id}
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => onSelectZone(zone.filterKey, zone.label)}
          >
            {/* Pastel Display Alcove Backdrop */}
            <rect
              x={zone.x}
              y="264"
              width={zone.w}
              height="350"
              rx="14"
              fill="#FFFDF9"
              stroke="#303B60"
              strokeWidth="2.2"
            />
            <rect
              x={zone.x + 10}
              y="274"
              width={zone.w - 20}
              height="324"
              rx="10"
              fill={store.wallBg}
              stroke={store.accent}
              strokeWidth="1.4"
              opacity="0.9"
            />

            {/* Header Sign Above Fixture */}
            <rect
              x={zone.x + 14}
              y="282"
              width={zone.w - 28}
              height="26"
              rx="8"
              fill={store.accent}
            />
            <text
              x={cx}
              y="299"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="'Silkscreen', monospace"
              fontSize="8"
              fontWeight="bold"
            >
              {zone.label.slice(0, 22)}
            </text>

            {/* Bespoke Pixel-Art Visual Props per Store Category */}
            {store.id === 'fashion' && (
              <g>
                {/* Clothing Rail & Pastel Hangers */}
                <line x1={zone.x + 24} y1="340" x2={zone.x + zone.w - 24} y2="340" stroke="#E8C58E" strokeWidth="4" />
                {[0, 1, 2, 3].map((h) => {
                  const hx = zone.x + 34 + h * 42;
                  const cols = ['#FF9FCB', '#A8D8FF', '#CDBBFF', '#FFE082'];
                  return (
                    <g key={h}>
                      <line x1={hx + 12} y1="340" x2={hx + 12} y2="352" stroke="#303B60" strokeWidth="1.5" />
                      <path
                        d={`M ${hx} 354 L ${hx + 24} 354 L ${hx + 28} 418 L ${hx - 4} 418 Z`}
                        fill={cols[(h + idx) % cols.length]}
                        stroke="#303B60"
                        strokeWidth="1.4"
                      />
                    </g>
                  );
                })}
                {/* Folded Boutique Shelf Below */}
                <rect x={zone.x + 24} y="460" width={zone.w - 48} height="12" rx="3" fill="#E8C39E" stroke="#303B60" strokeWidth="1.4" />
                <rect x={zone.x + 34} y="442" width="44" height="18" rx="3" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.2" />
                <rect x={zone.x + 92} y="442" width="44" height="18" rx="3" fill="#D9EEFF" stroke="#303B60" strokeWidth="1.2" />
                <rect x={zone.x + 148} y="442" width="40" height="18" rx="3" fill="#EFE6FF" stroke="#303B60" strokeWidth="1.2" />
              </g>
            )}

            {store.id === 'shoes' && (
              <g>
                {/* 3 Illuminated Floating Acrylic Shoe Shelves */}
                {[368, 434, 500].map((sy, r) => (
                  <g key={sy}>
                    <rect x={zone.x + 22} y={sy} width={zone.w - 44} height="8" rx="3" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
                    {[0, 1, 2].map((s) => {
                      const sx = zone.x + 38 + s * 66;
                      const shoeCols = ['#FF9FCB', '#FFFFFF', '#A8D8FF', '#CDBBFF', '#E8C58E'];
                      return (
                        <g key={s}>
                          <rect
                            x={sx}
                            y={sy - 18}
                            width="44"
                            height="16"
                            rx="5"
                            fill={shoeCols[(s + r + idx) % shoeCols.length]}
                            stroke="#303B60"
                            strokeWidth="1.3"
                          />
                          <rect x={sx} y={sy - 5} width="44" height="5" rx="2" fill="#FFFDF9" stroke="#303B60" strokeWidth="1" />
                        </g>
                      );
                    })}
                  </g>
                ))}
              </g>
            )}

            {store.id === 'beauty' && (
              <g>
                {/* Glam Cosmetics Shelves with Lipsticks, Palettes & Perfumes */}
                {[374, 444, 514].map((sy, r) => (
                  <g key={sy}>
                    <rect x={zone.x + 20} y={sy} width={zone.w - 40} height="8" rx="3" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
                    {[0, 1, 2, 3, 4].map((b) => {
                      const bx = zone.x + 30 + b * 34;
                      const bCols = ['#FF6FAD', '#E55B8A', '#CDBBFF', '#FFE082', '#A8D8FF'];
                      return (
                        <g key={b}>
                          <rect x={bx} y={sy - 26} width="18" height="24" rx="4" fill={bCols[(b + r + idx) % bCols.length]} stroke="#303B60" strokeWidth="1.2" />
                          <rect x={bx + 4} y={sy - 34} width="10" height="8" rx="2" fill="#E8C58E" stroke="#303B60" strokeWidth="1" />
                        </g>
                      );
                    })}
                  </g>
                ))}
              </g>
            )}

            {store.id === 'electronics' && (
              <g>
                {/* Sleek Tech Demo Table & Backlit Wall */}
                <rect x={zone.x + 28} y="346" width={zone.w - 56} height="92" rx="10" fill="#1E254D" stroke="#75BDF5" strokeWidth="2.5" />
                <text x={cx} y="402" textAnchor="middle" fontSize="34">
                  {zone.icon}
                </text>
                <rect x={zone.x + 24} y="486" width={zone.w - 48} height="68" rx="8" fill="#FFFDF9" stroke="#303B60" strokeWidth="1.8" />
                <rect x={zone.x + 42} y="468" width="44" height="18" rx="3" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.3" />
                <rect x={zone.x + 114} y="468" width="44" height="18" rx="3" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.3" />
              </g>
            )}

            {store.id === 'bookstore' && (
              <g>
                {/* Warm Arch Wooden Bookshelves */}
                {[368, 434, 500].map((sy, r) => (
                  <g key={sy}>
                    <rect x={zone.x + 20} y={sy} width={zone.w - 40} height="8" rx="2" fill="#D9A782" stroke="#303B60" strokeWidth="1.3" />
                    {[0, 1, 2, 3, 4, 5, 6].map((b) => {
                      const bx = zone.x + 28 + b * 28;
                      const cols = ['#FF6FAD', '#8E6DE0', '#5BA4E6', '#FFD166', '#58C482', '#FF9FCB', '#CDBBFF'];
                      return (
                        <rect
                          key={b}
                          x={bx}
                          y={sy - 36 - ((b + r) % 2) * 5}
                          width="20"
                          height={36 + ((b + r) % 2) * 5}
                          rx="2"
                          fill={cols[(b + r + idx) % cols.length]}
                          stroke="#303B60"
                          strokeWidth="1.1"
                        />
                      );
                    })}
                  </g>
                ))}
              </g>
            )}

            {store.id === 'decor' && (
              <g>
                {/* Mini Home Showroom Vignette */}
                <rect x={zone.x + 24} y="344" width={zone.w - 48} height="186" rx="10" fill="#FFF8F5" stroke="#E8C39E" strokeWidth="2" />
                <text x={cx} y="438" textAnchor="middle" fontSize="42">
                  {zone.icon}
                </text>
                <rect x={zone.x + 48} y="476" width={zone.w - 96} height="24" rx="8" fill="#FF9FCB" opacity="0.65" />
              </g>
            )}

            {store.id === 'grocery' && (
              <g>
                {/* Fresh Market Tiered Crates & Chilled Cases */}
                {[380, 456, 532].map((sy, r) => (
                  <g key={sy}>
                    <rect x={zone.x + 22} y={sy - 26} width={zone.w - 44} height="34" rx="6" fill="#E8C39E" stroke="#303B60" strokeWidth="1.5" />
                    {[0, 1, 2, 3].map((p) => (
                      <circle
                        key={p}
                        cx={zone.x + 48 + p * 40}
                        cy={sy - 14}
                        r="11"
                        fill={['#FF6FAD', '#7CE0B8', '#FFE066', '#FFA94D'][(p + r + idx) % 4]}
                        stroke="#303B60"
                        strokeWidth="1.1"
                      />
                    ))}
                  </g>
                ))}
              </g>
            )}

            {/* Inspect Prompt Badge */}
            <rect x={cx - 64} y="562" width="128" height="22" rx="11" fill="#303B60" />
            <text x={cx} y="576" textAnchor="middle" fill="#FFF8F5" fontFamily="'Silkscreen', monospace" fontSize="7.5">
              BROWSE &amp; INSPECT ♡
            </text>
          </g>
        );
      })}

      {/* ==================== PHYSICAL CHANGING ROOM BOOTH (FASHION & SHOES) ==================== */}
      {store.hasChangingRoom && onOpenChangingRoom && (
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onOpenChangingRoom}
        >
          <rect x="1228" y="256" width="144" height="360" rx="12" fill="#FFE6F2" stroke="#303B60" strokeWidth="2.4" />
          {/* Pink Velvet Changing Curtains */}
          <rect x="1240" y="304" width="54" height="296" rx="6" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.5" />
          <rect x="1306" y="304" width="54" height="296" rx="6" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.5" />
          {/* Illuminated Mirror Strip peeking between curtains */}
          <rect x="1294" y="314" width="12" height="260" fill="#EBF6FF" />
          <rect x="1236" y="268" width="128" height="26" rx="8" fill="#303B60" />
          <text x="1300" y="284" textAnchor="middle" fill="#FF9FCB" fontFamily="'Silkscreen', monospace" fontSize="7.5">
            CHANGING ROOM
          </text>
          <rect x="1244" y="562" width="112" height="22" rx="11" fill="#FFFDF9" stroke="#FF6FAD" strokeWidth="1.5" />
          <text x="1300" y="576" textAnchor="middle" fill="#FF6FAD" fontFamily="'Silkscreen', monospace" fontSize="7">
            TRY ON LIVE ✨
          </text>
        </g>
      )}

      {/* ==================== FRIENDLY STORE ASSISTANT COUNTER (LEFT SIDE) ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onTalkAssistant}
      >
        <rect x="44" y="454" width="132" height="162" rx="10" fill="#FFFDF9" stroke={store.accent} strokeWidth="2.4" />
        {/* Store Assistant Character */}
        <rect x="90" y="392" width="38" height="36" rx="10" fill="#3E2723" stroke="#303B60" strokeWidth="1.5" />
        <rect x="96" y="400" width="26" height="22" rx="6" fill="#FFE0C8" />
        <circle cx="104" cy="410" r="2" fill="#303B60" />
        <circle cx="114" cy="410" r="2" fill="#303B60" />
        <rect x="88" y="426" width="42" height="34" rx="8" fill={store.accent} stroke="#303B60" strokeWidth="1.5" />
        {/* Speech Tag */}
        <rect x="34" y="356" width="152" height="24" rx="10" fill="#FFFFFF" stroke={store.accent} strokeWidth="1.4" />
        <text x="110" y="371" textAnchor="middle" fill="#303B60" fontFamily="sans-serif" fontSize="8.5" fontWeight="bold">
          {store.assistantName} ♡
        </text>
        <text x="110" y="544" textAnchor="middle" fill={store.accent} fontFamily="'Silkscreen', monospace" fontSize="7.5">
          HELP DESK
        </text>
      </g>
    </g>
  );
};
