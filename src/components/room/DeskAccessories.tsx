import React, { useState } from 'react';
import { ThemeMode, TooltipInfo } from '../../types/workspace';

interface DeskAccessoriesProps {
  theme: ThemeMode;
  isMusicPlaying: boolean;
  activeKeyIndex: number | null;
  onPlantClick: () => void;
  onHeadphonesClick: () => void;
  onKeyboardPress: (keyIdx: number) => void;
  onCoffeeClick: () => void;
  onHover: (info: TooltipInfo | null) => void;
  showHotspots: boolean;
}

const KEY_ROWS = [
  { y: 569, count: 14, startX: 604 },
  { y: 577, count: 13, startX: 608 },
  { y: 585, count: 11, startX: 616 },
];

export const DeskAccessories: React.FC<DeskAccessoriesProps> = ({
  theme,
  isMusicPlaying,
  activeKeyIndex,
  onPlantClick,
  onHeadphonesClick,
  onKeyboardPress,
  onCoffeeClick,
  onHover,
  showHotspots,
}) => {
  const isNight = theme === 'night';
  const [plantBlooming, setPlantBlooming] = useState(false);
  const [coffeeBoost, setCoffeeBoost] = useState(false);

  const handlePlant = () => {
    setPlantBlooming(true);
    onPlantClick();
    window.setTimeout(() => setPlantBlooming(false), 1500);
  };

  const handleCoffee = () => {
    setCoffeeBoost(true);
    onCoffeeClick();
    window.setTimeout(() => setCoffeeBoost(false), 1200);
  };

  return (
    <g className="pixel-crisp">
      {/* ==================== CLICKABLE DESK PLANT (LEFT EDGE) ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        aria-label="Water and animate the desk plant"
        onClick={handlePlant}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handlePlant();
          }
        }}
        onMouseEnter={() =>
          onHover({
            title: 'Sprout Desk Plant',
            hint: 'Click to give it sparkles & watch it bloom! 🌿',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
        style={{
          transform: plantBlooming ? 'translateY(-6px) scale(1.06)' : undefined,
        }}
      >
        {/* Pot shadow */}
        <rect x="172" y="574" width="60" height="8" fill="#C8B6FF" opacity="0.45" />
        {/* Cute Ceramic Pastel Pot */}
        <rect x="178" y="534" width="48" height="42" fill="#FFD1E3" />
        <rect x="174" y="528" width="56" height="10" fill="#FF8FB8" />
        {/* Kawaii smiling face on pot */}
        <rect x="190" y="548" width="4" height="4" fill="#394568" />
        <rect x="210" y="548" width="4" height="4" fill="#394568" />
        <rect x="198" y="553" width="8" height="3" fill="#FF6FAE" />
        <rect x="185" y="552" width="4" height="3" fill="#FF8FB8" />
        <rect x="215" y="552" width="4" height="3" fill="#FF8FB8" />

        {/* Swaying Pixel Foliage */}
        <g className="animate-leaf-sway">
          <rect x="196" y="484" width="12" height="44" fill="#5CC99F" />
          <rect x="176" y="496" width="22" height="14" fill="#7CE0B8" />
          <rect x="168" y="490" width="14" height="10" fill="#8EEBC6" />
          <rect x="206" y="492" width="22" height="14" fill="#6CD9AE" />
          <rect x="218" y="484" width="14" height="10" fill="#8EEBC6" />
          <rect x="186" y="472" width="14" height="16" fill="#7CE0B8" />
          <rect x="202" y="476" width="14" height="14" fill="#5CC99F" />
          {/* Little flower buds (grow bigger when blooming!) */}
          <rect
            x="194"
            y={plantBlooming ? 460 : 468}
            width={plantBlooming ? 14 : 8}
            height={plantBlooming ? 14 : 8}
            fill="#FF6FAE"
          />
          <rect
            x="197"
            y={plantBlooming ? 464 : 470}
            width={plantBlooming ? 8 : 4}
            height={plantBlooming ? 8 : 4}
            fill="#FFF7FA"
          />
        </g>

        {/* Sparkles bursting on click */}
        {plantBlooming && (
          <g className="animate-note-1">
            <rect x="168" y="460" width="7" height="7" fill="#FF8FB8" />
            <rect x="224" y="458" width="7" height="7" fill="#75BDF5" />
            <rect x="198" y="444" width="8" height="8" fill="#FFD1E3" />
          </g>
        )}

        {showHotspots && (
          <circle
            cx="202"
            cy="522"
            r="22"
            fill="none"
            stroke="#FF8FB8"
            strokeWidth="3"
            strokeDasharray="6 4"
            className="animate-hotspot-ring"
          />
        )}
      </g>

      {/* ==================== STEAMING COFFEE MUG ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        aria-label="Take a sip of steaming pixel coffee"
        onClick={handleCoffee}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleCoffee();
          }
        }}
        onMouseEnter={() =>
          onHover({
            title: 'Cozy Pixel Coffee Mug',
            hint: 'Click for a fresh +1 caffeine boost ☕',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Rising pixel steam */}
        <rect x="448" y="514" width="4" height="10" fill="#FFFFFF" className="animate-steam-1" />
        <rect x="458" y="510" width="4" height="12" fill="#FFD1E3" className="animate-steam-2" />
        <rect x="468" y="515" width="4" height="9" fill="#A8D8FF" className="animate-steam-3" />

        {/* Mug body */}
        <rect x="442" y="540" width="34" height="34" fill="#FFFFFF" />
        <rect x="446" y="544" width="26" height="6" fill="#FF8FB8" />
        {/* Handle */}
        <rect x="476" y="548" width="9" height="18" fill="#FFD1E3" />
        <rect x="476" y="552" width="5" height="10" fill={isNight ? '#5C4D94' : '#FFF2F7'} />
        {/* Cute pixel heart on mug */}
        <rect x="454" y="556" width="10" height="8" fill="#FF6FAE" />
        <rect x="456" y="564" width="6" height="4" fill="#FF6FAE" />

        {coffeeBoost && (
          <text
            x="459"
            y="526"
            textAnchor="middle"
            fill="#FF6FAE"
            fontFamily="'Silkscreen', monospace"
            fontSize="10"
            className="animate-note-1"
          >
            +1 ☕
          </text>
        )}
      </g>

      {/* ==================== INTERACTIVE MECHANICAL KEYBOARD ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        aria-label="Interactive mechanical RGB keyboard"
        onClick={() => onKeyboardPress(Math.floor(Math.random() * 38))}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onKeyboardPress(Math.floor(Math.random() * 38));
          }
        }}
        onMouseEnter={() =>
          onHover({
            title: 'Pastel RGB Mechanical Keyboard',
            hint: 'Click keys (or type on your keyboard!) to light up switches',
            accent: 'blue',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* RGB Underglow */}
        <rect
          x="592"
          y="564"
          width="256"
          height="34"
          fill="url(#rgbStripGrad)"
          opacity={activeKeyIndex !== null ? 0.82 : 0.45}
        />
        {/* Keyboard Chassis */}
        <rect x="596" y="565" width="248" height="30" fill={isNight ? '#342A5E' : '#FFFFFF'} />
        <rect x="596" y="592" width="248" height="4" fill="#FF8FB8" />

        {/* Individual Reactive Keycaps */}
        {KEY_ROWS.map((row, rIdx) =>
          Array.from({ length: row.count }).map((_, cIdx) => {
            const globalIdx = rIdx * 14 + cIdx;
            const isLit = activeKeyIndex === globalIdx;
            const defaultColor =
              cIdx === 0 || cIdx === row.count - 1
                ? '#FF8FB8'
                : (rIdx + cIdx) % 3 === 0
                ? '#A8D8FF'
                : '#FFD1E3';
            return (
              <rect
                key={globalIdx}
                x={row.startX + cIdx * 16.5}
                y={isLit ? row.y + 1.5 : row.y}
                width="13"
                height="6"
                fill={isLit ? '#FFFFFF' : defaultColor}
                onClick={(ev) => {
                  ev.stopPropagation();
                  onKeyboardPress(globalIdx);
                }}
              />
            );
          })
        )}
      </g>

      {/* ==================== PIXEL GAMING MOUSE ==================== */}
      <g>
        <rect x="872" y="568" width="28" height="24" fill="#FFFFFF" />
        <rect x="874" y="570" width="24" height="10" fill="#A8D8FF" />
        <rect x="884" y="572" width="4" height="7" fill="#FF6FAE" />
      </g>

      {/* ==================== PASTEL RUBIK'S CUBE DECOR ==================== */}
      <g>
        <rect x="936" y="556" width="24" height="24" fill="#FFFFFF" />
        <rect x="938" y="558" width="6" height="6" fill="#FF8FB8" />
        <rect x="945" y="558" width="6" height="6" fill="#A8D8FF" />
        <rect x="952" y="558" width="6" height="6" fill="#FFD1E3" />
        <rect x="938" y="565" width="6" height="6" fill="#C8B6FF" />
        <rect x="945" y="565" width="6" height="6" fill="#FF6FAE" />
        <rect x="952" y="565" width="6" height="6" fill="#75BDF5" />
        <rect x="938" y="572" width="6" height="6" fill="#75BDF5" />
        <rect x="945" y="572" width="6" height="6" fill="#FFD1E3" />
        <rect x="952" y="572" width="6" height="6" fill="#FF8FB8" />
      </g>

      {/* ==================== CLICKABLE HEADPHONES ON STAND (AMBIENT MUSIC) ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        aria-label="Toggle ambient lo-fi music controls"
        onClick={onHeadphonesClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onHeadphonesClick();
          }
        }}
        onMouseEnter={() =>
          onHover({
            title: 'Studio Headphones · Lo-Fi Audio',
            hint: isMusicPlaying
              ? 'Music playing 🎵 — Click to open audio controls'
              : 'Click to toggle cozy ambient music controls',
            accent: 'blue',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Stand base & pole */}
        <rect x="1212" y="568" width="54" height="10" fill={isNight ? '#5C4D91' : '#FFFFFF'} />
        <rect x="1212" y="574" width="54" height="4" fill="#75BDF5" />
        <rect x="1236" y="492" width="7" height="78" fill="#C8B6FF" />
        <rect x="1226" y="488" width="27" height="7" fill="#A8D8FF" />

        {/* Headphone Arc */}
        <rect x="1216" y="486" width="46" height="10" fill="#FF8FB8" />
        <rect x="1210" y="494" width="10" height="32" fill="#FF8FB8" />
        <rect x="1258" y="494" width="10" height="32" fill="#FF8FB8" />
        {/* Cute Cat-Ear Pixel Accents on Headband */}
        <rect x="1218" y="478" width="10" height="8" fill="#FF6FAE" />
        <rect x="1250" y="478" width="10" height="8" fill="#FF6FAE" />
        {/* Ear Cups */}
        <rect x="1204" y="520" width="18" height="28" fill="#75BDF5" />
        <rect x="1208" y="526" width="10" height="16" fill="#FFD1E3" />
        <rect x="1256" y="520" width="18" height="28" fill="#75BDF5" />
        <rect x="1260" y="526" width="10" height="16" fill="#FFD1E3" />

        {/* Animated Floating Music Notes when playing! */}
        {isMusicPlaying && (
          <g>
            <text
              x="1202"
              y="476"
              fill="#FF6FAE"
              fontSize="16"
              fontWeight="700"
              className="animate-note-1"
            >
              ♪
            </text>
            <text
              x="1248"
              y="466"
              fill="#75BDF5"
              fontSize="18"
              fontWeight="700"
              className="animate-note-2"
            >
              ♫
            </text>
            <text
              x="1268"
              y="484"
              fill="#C8B6FF"
              fontSize="15"
              fontWeight="700"
              className="animate-note-3"
            >
              ♪
            </text>
          </g>
        )}

        {showHotspots && (
          <circle
            cx="1239"
            cy="526"
            r="24"
            fill="none"
            stroke="#75BDF5"
            strokeWidth="3"
            strokeDasharray="6 4"
            className="animate-hotspot-ring"
          />
        )}
      </g>

      {/* ==================== CUTE PASTEL RGB PC TOWER (UNDER RIGHT DESK) ==================== */}
      <g
        onMouseEnter={() =>
          onHover({
            title: 'Pastel RGB Gaming PC',
            hint: 'Pink & Sky-Blue dual-fan liquid-cooled dev rig ✨',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* PC Case */}
        <rect x="1108" y="644" width="128" height="152" fill={isNight ? '#392E66' : '#FFFFFF'} />
        <rect x="1114" y="650" width="116" height="140" fill="#231D42" />
        {/* Top Pink/Blue LED strip */}
        <rect x="1114" y="650" width="116" height="5" fill="url(#rgbStripGrad)" />

        {/* Spinning Fan 1 (Pink Glow) */}
        <rect x="1126" y="666" width="40" height="40" fill="#2E2656" />
        <circle cx="1146" cy="686" r="16" fill="#FF8FB8" opacity="0.28" />
        <g className="animate-fan-spin">
          <rect x="1144" y="672" width="4" height="28" fill="#FF8FB8" />
          <rect x="1132" y="684" width="28" height="4" fill="#FFD1E3" />
          <rect x="1142" y="682" width="8" height="8" fill="#FFFFFF" />
        </g>

        {/* Spinning Fan 2 (Sky Blue Glow) */}
        <rect x="1126" y="716" width="40" height="40" fill="#2E2656" />
        <circle cx="1146" cy="736" r="16" fill="#75BDF5" opacity="0.28" />
        <g className="animate-fan-spin">
          <rect x="1144" y="722" width="4" height="28" fill="#75BDF5" />
          <rect x="1132" y="734" width="28" height="4" fill="#A8D8FF" />
          <rect x="1142" y="732" width="8" height="8" fill="#FFFFFF" />
        </g>

        {/* GPU Glowing Bar & RAM sticks */}
        <rect x="1178" y="670" width="6" height="32" fill="#FF6FAE" />
        <rect x="1188" y="670" width="6" height="32" fill="#A8D8FF" />
        <rect x="1198" y="670" width="6" height="32" fill="#C8B6FF" />
        <rect x="1174" y="728" width="48" height="10" fill="url(#rgbStripGrad)" />
        <rect x="1174" y="742" width="48" height="18" fill="#32285E" />
        {/* Power LED */}
        <rect x="1212" y="772" width="8" height="8" fill="#7CE0B8" className="animate-twinkle" />
      </g>
    </g>
  );
};
