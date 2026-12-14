import React, { useState } from 'react';
import { ThemeMode, TooltipInfo } from '../../types/workspace';

interface FloatingShelvesProps {
  theme: ThemeMode;
  onOpenBooks: () => void;
  onTapCloudLamp: () => void;
  onHover: (info: TooltipInfo | null) => void;
  showHotspots: boolean;
}

export const FloatingShelves: React.FC<FloatingShelvesProps> = ({
  theme,
  onOpenBooks,
  onTapCloudLamp,
  onHover,
  showHotspots,
}) => {
  const isNight = theme === 'night';
  const [lampSparkling, setLampSparkling] = useState(false);

  const handleLampClick = () => {
    setLampSparkling(true);
    onTapCloudLamp();
    window.setTimeout(() => setLampSparkling(false), 1600);
  };

  return (
    <g className="pixel-crisp">
      {/* ==================== LEFT FLOATING SHELF ==================== */}
      <g>
        {/* Shelf shadow */}
        <rect
          x="62"
          y="182"
          width="284"
          height="10"
          fill={isNight ? '#141029' : '#D5C3F0'}
          opacity="0.55"
        />
        {/* Brackets */}
        <rect x="92" y="182" width="10" height="22" fill={isNight ? '#5C4F91' : '#C8B6FF'} />
        <rect x="298" y="182" width="10" height="22" fill={isNight ? '#5C4F91' : '#C8B6FF'} />
        {/* Shelf plank */}
        <rect x="58" y="168" width="292" height="14" fill={isNight ? '#6E5CA8' : '#FFFFFF'} />
        <rect x="58" y="178" width="292" height="5" fill={isNight ? '#4B3E7A' : '#FFD1E3'} />

        {/* CLICKABLE PIXEL BOOKS */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          aria-label="Open learning resources and developer books"
          onClick={onOpenBooks}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenBooks();
            }
          }}
          onMouseEnter={() =>
            onHover({
              title: 'Coding Library Books',
              hint: 'Click to browse learning resources & dev notes',
              accent: 'pink',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          {/* Book 1 - Pink (Python) */}
          <rect x="74" y="108" width="22" height="60" fill="#FF8FB8" />
          <rect x="77" y="114" width="16" height="4" fill="#FFFFFF" opacity="0.8" />
          <rect x="77" y="156" width="16" height="4" fill="#FF6FAE" />

          {/* Book 2 - Sky Blue (React) */}
          <rect x="98" y="102" width="24" height="66" fill="#75BDF5" />
          <rect x="101" y="110" width="18" height="5" fill="#FFFFFF" opacity="0.85" />
          <rect x="101" y="154" width="18" height="4" fill="#A8D8FF" />

          {/* Book 3 - Lavender (TypeScript) */}
          <rect x="124" y="114" width="20" height="54" fill="#C8B6FF" />
          <rect x="127" y="122" width="14" height="4" fill="#FFFFFF" opacity="0.8" />
          <rect x="127" y="154" width="14" height="4" fill="#9D85EB" />

          {/* Book 4 - Soft Pink (Motion) */}
          <rect x="146" y="106" width="22" height="62" fill="#FFD1E3" />
          <rect x="149" y="116" width="16" height="4" fill="#FF6FAE" />
          <rect x="149" y="154" width="16" height="4" fill="#FF8FB8" />

          {/* Book 5 - Baby Blue (CSS Art) */}
          <rect x="170" y="116" width="20" height="52" fill="#A8D8FF" />
          <rect x="173" y="124" width="14" height="4" fill="#FFFFFF" />

          {/* Leaning Book 6 - Hot Pink */}
          <g transform="rotate(-11 200 168)">
            <rect x="194" y="116" width="18" height="52" fill="#FF6FAE" />
            <rect x="197" y="124" width="12" height="4" fill="#FFD1E3" />
          </g>

          {showHotspots && (
            <circle
              cx="144"
              cy="136"
              r="22"
              fill="none"
              stroke="#FF6FAE"
              strokeWidth="3"
              strokeDasharray="6 4"
              className="animate-hotspot-ring"
            />
          )}
        </g>

        {/* Cute Pixel Mini-Bot Collectible */}
        <g>
          <rect x="234" y="128" width="28" height="22" fill="#A8D8FF" />
          <rect x="238" y="132" width="20" height="12" fill="#394568" />
          {/* Glowing eyes */}
          <rect x="242" y="136" width="4" height="4" fill="#FF8FB8" className="animate-twinkle" />
          <rect x="250" y="136" width="4" height="4" fill="#75BDF5" className="animate-twinkle" />
          {/* Antenna */}
          <rect x="247" y="120" width="2" height="8" fill="#FF8FB8" />
          <rect x="245" y="116" width="6" height="5" fill="#FF6FAE" />
          {/* Body */}
          <rect x="238" y="150" width="20" height="14" fill="#FFFFFF" />
          <rect x="244" y="154" width="8" height="6" fill="#FFD1E3" />
          <rect x="240" y="164" width="5" height="4" fill="#75BDF5" />
          <rect x="251" y="164" width="5" height="4" fill="#75BDF5" />
        </g>

        {/* Trailing Potted Shelf Plant */}
        <g>
          {/* Pot */}
          <rect x="284" y="144" width="34" height="24" fill="#FFD1E3" />
          <rect x="280" y="140" width="42" height="6" fill="#FF8FB8" />
          {/* Top leaves swaying */}
          <g className="animate-leaf-sway">
            <rect x="286" y="124" width="12" height="16" fill="#7CE0B8" />
            <rect x="298" y="118" width="12" height="22" fill="#5CC99F" />
            <rect x="308" y="126" width="12" height="14" fill="#8EEBC6" />
          </g>
          {/* Trailing hanging vines */}
          <g className="animate-leaf-sway-alt">
            <rect x="316" y="148" width="8" height="16" fill="#68D4AA" />
            <rect x="320" y="164" width="8" height="20" fill="#7CE0B8" />
            <rect x="314" y="184" width="8" height="16" fill="#5CC99F" />
            <rect x="318" y="200" width="7" height="12" fill="#8EEBC6" />
            {/* Tiny pink blossom on vine */}
            <rect x="312" y="176" width="6" height="6" fill="#FF8FB8" />
          </g>
        </g>
      </g>

      {/* ==================== RIGHT FLOATING SHELF ==================== */}
      <g>
        {/* Shelf shadow */}
        <rect
          x="1096"
          y="182"
          width="284"
          height="10"
          fill={isNight ? '#141029' : '#D5C3F0'}
          opacity="0.55"
        />
        {/* Brackets */}
        <rect x="1132" y="182" width="10" height="22" fill={isNight ? '#5C4F91' : '#C8B6FF'} />
        <rect x="1338" y="182" width="10" height="22" fill={isNight ? '#5C4F91' : '#C8B6FF'} />
        {/* Shelf plank */}
        <rect x="1092" y="168" width="292" height="14" fill={isNight ? '#6E5CA8' : '#FFFFFF'} />
        <rect x="1092" y="178" width="292" height="5" fill={isNight ? '#4B3E7A' : '#A8D8FF'} />

        {/* INTERACTIVE GLOWING PASTEL CLOUD LAMP */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          aria-label="Tap the glowing pastel cloud lamp"
          onClick={handleLampClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleLampClick();
            }
          }}
          onMouseEnter={() =>
            onHover({
              title: 'Pastel Dream Cloud Lamp',
              hint: 'Click to make the shelf cloud glow & sparkle ✨',
              accent: 'lavender',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          {/* Wooden base */}
          <rect x="1132" y="160" width="44" height="8" rx="3" fill="#E6C3A5" />
          {/* Fluffy pixel cloud silhouette */}
          <rect x="1122" y="140" width="64" height="22" rx="10" fill="#FFF7FB" />
          <circle cx="1140" cy="138" r="14" fill="#FFFFFF" />
          <circle cx="1158" cy="134" r="16" fill="#FFFFFF" />
          <circle cx="1174" cy="142" r="12" fill="#FFF7FB" />
          {/* Cute pastel cheeks & smile */}
          <rect x="1146" y="146" width="3" height="3" fill="#394568" />
          <rect x="1160" y="146" width="3" height="3" fill="#394568" />
          <rect x="1141" y="150" width="4" height="3" fill="#FF8FB8" />
          <rect x="1164" y="150" width="4" height="3" fill="#FF8FB8" />
          <rect x="1152" y="149" width="5" height="2" fill="#FF6FAE" />

          {/* Sparkles when tapped */}
          {lampSparkling && (
            <g className="animate-note-1">
              <rect x="1126" y="108" width="8" height="8" fill="#FFD166" />
              <rect x="1146" y="102" width="6" height="6" fill="#FF8FB8" />
              <rect x="1168" y="108" width="6" height="6" fill="#A8D8FF" />
            </g>
          )}
        </g>

        {/* Pastel Pixel Potion / Elixir Bottles (homage to reference image!) */}
        <g>
          {/* Pink Flask */}
          <rect x="1228" y="140" width="22" height="28" fill="#E6F4FF" opacity="0.85" />
          <rect x="1231" y="150" width="16" height="15" fill="#FF8FB8" />
          <rect x="1234" y="132" width="10" height="8" fill="#E6F4FF" />
          <rect x="1233" y="128" width="12" height="5" fill="#C8B6FF" />
          <rect x="1234" y="154" width="4" height="4" fill="#FFFFFF" opacity="0.7" />

          {/* Sky-Blue Bottle */}
          <rect x="1258" y="134" width="20" height="34" fill="#E6F4FF" opacity="0.85" />
          <rect x="1261" y="146" width="14" height="19" fill="#75BDF5" />
          <rect x="1263" y="126" width="10" height="8" fill="#E6F4FF" />
          <rect x="1262" y="122" width="12" height="5" fill="#FF8FB8" />
          <rect x="1264" y="150" width="3" height="6" fill="#FFFFFF" opacity="0.75" />
        </g>

        {/* Right Shelf Potted Succulent */}
        <g>
          <rect x="1312" y="144" width="34" height="24" fill="#A8D8FF" />
          <rect x="1308" y="140" width="42" height="6" fill="#75BDF5" />
          <g className="animate-leaf-sway-alt">
            <rect x="1318" y="122" width="10" height="18" fill="#6CD9AE" />
            <rect x="1328" y="114" width="10" height="26" fill="#82E8C0" />
            <rect x="1336" y="124" width="10" height="16" fill="#5AC49A" />
            <rect x="1326" y="110" width="6" height="5" fill="#FFD1E3" />
          </g>
        </g>
      </g>
    </g>
  );
};
