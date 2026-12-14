import React, { useEffect, useState } from 'react';
import { ThemeMode, TooltipInfo } from '../../types/workspace';

interface WallDecorProps {
  theme: ThemeMode;
  onOpenCalendar: () => void;
  onOpenNotes: () => void;
  onOpenGithub: () => void;
  onToggleTheme: () => void;
  onHover: (info: TooltipInfo | null) => void;
  showHotspots: boolean;
}

export const WallDecor: React.FC<WallDecorProps> = ({
  theme,
  onOpenCalendar,
  onOpenNotes,
  onOpenGithub,
  onToggleTheme,
  onHover,
  showHotspots,
}) => {
  const isNight = theme === 'night';
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const blink = now.getSeconds() % 2 === 0;
  const monthShort = now.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const weekdayShort = now.toLocaleString('en-US', { weekday: 'short' }).toUpperCase();
  const dayNum = String(now.getDate()).padStart(2, '0');

  return (
    <g className="pixel-crisp">
      {/* ==================== DIGITAL WALL CLOCK (LIVE TIME & DATE) ==================== */}
      <g
        onMouseEnter={() =>
          onHover({
            title: 'Live Studio Clock',
            hint: `${weekdayShort}, ${monthShort} ${dayNum} · ${hours}:${minutes}:${seconds}`,
            accent: 'blue',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Clock body */}
        <rect x="64" y="218" width="166" height="72" fill={isNight ? '#3E3369' : '#FFFFFF'} />
        <rect x="68" y="222" width="158" height="64" fill="#2A244A" />
        {/* Pastel accent frame */}
        <rect x="64" y="218" width="166" height="5" fill="#FF8FB8" />
        <rect x="64" y="285" width="166" height="5" fill="#75BDF5" />

        {/* Live crisp text inside digital clock */}
        <text
          x="147"
          y="256"
          textAnchor="middle"
          fill="#FFD1E3"
          fontFamily="'Silkscreen', monospace"
          fontSize="23"
          fontWeight="700"
          letterSpacing="1"
        >
          {hours}
          <tspan opacity={blink ? 1 : 0.35} fill="#75BDF5">
            :
          </tspan>
          {minutes}
        </text>
        <text
          x="147"
          y="276"
          textAnchor="middle"
          fill="#A8D8FF"
          fontFamily="'Silkscreen', monospace"
          fontSize="10"
          letterSpacing="1"
        >
          {weekdayShort} {monthShort} {dayNum} · {seconds}
        </text>
      </g>

      {/* ==================== DEV POSTER 1: PASTEL SYNTHWAVE ==================== */}
      <g
        onMouseEnter={() =>
          onHover({
            title: 'Pastel Synthwave Poster',
            hint: 'Retro pixel art inspiration on studio wall',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Frame */}
        <rect x="252" y="210" width="136" height="114" fill={isNight ? '#4C3E7A' : '#FFFFFF'} />
        <rect x="258" y="216" width="124" height="102" fill="url(#posterSynthGrad)" />
        {/* Pixel Sun */}
        <rect x="298" y="232" width="44" height="44" fill="#FFD1E3" />
        <rect x="304" y="236" width="32" height="36" fill="#FF8FB8" />
        {/* Sun horizontal scan slices */}
        <rect x="298" y="256" width="44" height="3" fill="#4B3B85" />
        <rect x="298" y="264" width="44" height="4" fill="#4B3B85" />
        <rect x="298" y="272" width="44" height="4" fill="#4B3B85" />
        {/* Horizon Grid */}
        <rect x="258" y="278" width="124" height="40" fill="#2A2152" />
        <rect x="258" y="278" width="124" height="2" fill="#75BDF5" />
        <rect x="258" y="288" width="124" height="2" fill="#FF8FB8" opacity="0.65" />
        <rect x="258" y="300" width="124" height="2" fill="#75BDF5" opacity="0.65" />
        <rect x="258" y="312" width="124" height="2" fill="#FF8FB8" opacity="0.65" />
        <line x1="320" y1="278" x2="264" y2="318" stroke="#A8D8FF" strokeWidth="1.5" opacity="0.6" />
        <line x1="320" y1="278" x2="296" y2="318" stroke="#A8D8FF" strokeWidth="1.5" opacity="0.6" />
        <line x1="320" y1="278" x2="344" y2="318" stroke="#A8D8FF" strokeWidth="1.5" opacity="0.6" />
        <line x1="320" y1="278" x2="376" y2="318" stroke="#A8D8FF" strokeWidth="1.5" opacity="0.6" />
        {/* Tape corners */}
        <rect x="248" y="206" width="16" height="8" fill="#A8D8FF" opacity="0.85" />
        <rect x="376" y="206" width="16" height="8" fill="#FFD1E3" opacity="0.85" />
      </g>

      {/* ==================== CLICKABLE WALL CALENDAR ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        aria-label="Open upcoming events calendar"
        onClick={onOpenCalendar}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenCalendar();
          }
        }}
        onMouseEnter={() =>
          onHover({
            title: 'Studio Calendar',
            hint: 'Click to view & add upcoming dev events',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="74" y="314" width="102" height="106" fill={isNight ? '#2B234D' : '#FFFFFF'} />
        {/* Pink Header */}
        <rect x="74" y="314" width="102" height="28" fill="#FF8FB8" />
        {/* Binding rings */}
        <rect x="92" y="308" width="8" height="14" fill="#75BDF5" />
        <rect x="121" y="308" width="8" height="14" fill="#75BDF5" />
        <rect x="150" y="308" width="8" height="14" fill="#75BDF5" />
        {/* Month label */}
        <text
          x="125"
          y="334"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="'Silkscreen', monospace"
          fontSize="12"
          fontWeight="700"
        >
          {monthShort}
        </text>
        {/* Big Day Number */}
        <text
          x="125"
          y="386"
          textAnchor="middle"
          fill={isNight ? '#FFD1E3' : '#394568'}
          fontFamily="'Silkscreen', monospace"
          fontSize="32"
          fontWeight="700"
        >
          {dayNum}
        </text>
        {/* Mini calendar dots */}
        <rect x="88" y="400" width="12" height="6" fill="#A8D8FF" />
        <rect x="106" y="400" width="12" height="6" fill="#FFD1E3" />
        <rect x="124" y="400" width="12" height="6" fill="#FF6FAE" />
        <rect x="142" y="400" width="12" height="6" fill="#C8B6FF" />

        {showHotspots && (
          <circle
            cx="125"
            cy="367"
            r="22"
            fill="none"
            stroke="#FF6FAE"
            strokeWidth="3"
            strokeDasharray="6 4"
            className="animate-hotspot-ring"
          />
        )}
      </g>

      {/* ==================== CLICKABLE STICKY NOTES CLUSTER ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        aria-label="Open motivational coding sticky notes"
        onClick={onOpenNotes}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenNotes();
          }
        }}
        onMouseEnter={() =>
          onHover({
            title: 'Motivational Sticky Notes',
            hint: 'Click to read & pin coding quotes',
            accent: 'lavender',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Soft cork/grid backing board */}
        <rect
          x="194"
          y="336"
          width="38"
          height="38"
          fill="#FFD1E3"
          transform="rotate(-4 213 355)"
        />
        <rect x="202" y="346" width="22" height="3" fill="#FF6FAE" />
        <rect x="202" y="354" width="16" height="3" fill="#394568" opacity="0.45" />
        <rect x="209" y="335" width="6" height="6" fill="#FF6FAE" />

        {/* Blue Note */}
        <rect
          x="196"
          y="386"
          width="38"
          height="38"
          fill="#A8D8FF"
          transform="rotate(4 215 405)"
        />
        <rect x="203" y="398" width="22" height="3" fill="#394568" opacity="0.5" />
        <rect x="203" y="406" width="18" height="3" fill="#394568" opacity="0.4" />
        <rect x="211" y="384" width="6" height="6" fill="#FF8FB8" />

        {/* Lavender Note */}
        <rect
          x="150"
          y="430"
          width="40"
          height="36"
          fill="#C8B6FF"
          transform="rotate(-3 170 448)"
        />
        <rect x="158" y="442" width="24" height="3" fill="#FFFFFF" />
        <rect x="158" y="450" width="16" height="3" fill="#394568" opacity="0.45" />
        <rect x="167" y="428" width="6" height="6" fill="#75BDF5" />

        {/* Cream/Pink Mini Note */}
        <rect
          x="100"
          y="436"
          width="38"
          height="36"
          fill="#FFF3D6"
          transform="rotate(5 119 454)"
        />
        <rect x="108" y="448" width="20" height="3" fill="#FF8FB8" />
        <rect x="108" y="456" width="14" height="3" fill="#75BDF5" />
        <rect x="116" y="434" width="6" height="6" fill="#FF6FAE" />

        {showHotspots && (
          <circle
            cx="188"
            cy="402"
            r="22"
            fill="none"
            stroke="#75BDF5"
            strokeWidth="3"
            strokeDasharray="6 4"
            className="animate-hotspot-ring"
          />
        )}
      </g>

      {/* ==================== CLICKABLE GITHUB PIXEL BADGE POSTER ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        aria-label="Open GitHub developer profile"
        onClick={onOpenGithub}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenGithub();
          }
        }}
        onMouseEnter={() =>
          onHover({
            title: 'GitHub Pixel Badge',
            hint: 'Click to open developer GitHub profile & repos',
            accent: 'blue',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Frame */}
        <rect x="1044" y="212" width="118" height="114" fill={isNight ? '#4C3E7A' : '#FFFFFF'} />
        <rect x="1050" y="218" width="106" height="102" fill="#2A244A" />
        {/* Pastel border accent */}
        <rect x="1050" y="218" width="106" height="6" fill="#75BDF5" />
        {/* Pixel Octocat Silhouette */}
        <rect x="1083" y="236" width="40" height="32" fill="#FFD1E3" />
        {/* Cat ears */}
        <rect x="1085" y="228" width="10" height="10" fill="#FFD1E3" />
        <rect x="1111" y="228" width="10" height="10" fill="#FFD1E3" />
        {/* Inner face */}
        <rect x="1089" y="244" width="28" height="18" fill="#FFFFFF" />
        <rect x="1095" y="249" width="5" height="6" fill="#394568" />
        <rect x="1106" y="249" width="5" height="6" fill="#394568" />
        <rect x="1101" y="255" width="4" height="3" fill="#FF6FAE" />
        {/* Body & cute pixel tail */}
        <rect x="1091" y="268" width="24" height="22" fill="#FF8FB8" />
        <rect x="1077" y="278" width="14" height="6" fill="#A8D8FF" />
        <rect x="1073" y="272" width="6" height="8" fill="#A8D8FF" />
        <text
          x="1103"
          y="309"
          textAnchor="middle"
          fill="#A8D8FF"
          fontFamily="'Silkscreen', monospace"
          fontSize="10"
        >
          GITHUB
        </text>

        {showHotspots && (
          <circle
            cx="1103"
            cy="268"
            r="22"
            fill="none"
            stroke="#75BDF5"
            strokeWidth="3"
            strokeDasharray="6 4"
            className="animate-hotspot-ring"
          />
        )}
      </g>

      {/* ==================== DEV POSTER 2: PIXEL ROCKET / ARCADE ==================== */}
      <g
        onMouseEnter={() =>
          onHover({
            title: '"SHIP IT" Pixel Poster',
            hint: 'Cozy pixel-art rocket illustration',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="1184" y="212" width="132" height="114" fill={isNight ? '#4C3E7A' : '#FFFFFF'} />
        <rect x="1190" y="218" width="120" height="102" fill="#362C63" />
        {/* Stars */}
        <rect x="1204" y="232" width="4" height="4" fill="#FFD1E3" />
        <rect x="1286" y="238" width="4" height="4" fill="#A8D8FF" />
        <rect x="1214" y="276" width="4" height="4" fill="#FFFFFF" />
        {/* Pixel Rocket */}
        <rect x="1244" y="230" width="12" height="8" fill="#FF6FAE" />
        <rect x="1238" y="238" width="24" height="32" fill="#FFFFFF" />
        <rect x="1244" y="246" width="12" height="12" fill="#75BDF5" />
        <rect x="1230" y="256" width="8" height="16" fill="#FF8FB8" />
        <rect x="1262" y="256" width="8" height="16" fill="#FF8FB8" />
        {/* Exhaust Flame */}
        <rect x="1244" y="270" width="12" height="10" fill="#FFD1E3" />
        <rect x="1247" y="280" width="6" height="8" fill="#A8D8FF" />
        <text
          x="1250"
          y="309"
          textAnchor="middle"
          fill="#FFD1E3"
          fontFamily="'Silkscreen', monospace"
          fontSize="10"
        >
          SHIP IT!
        </text>
      </g>

      {/* ==================== CLICKABLE WALL LIGHT SWITCH (DAY / NIGHT) ==================== */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        aria-label="Toggle day and night theme with wall light switch"
        onClick={onToggleTheme}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleTheme();
          }
        }}
        onMouseEnter={() =>
          onHover({
            title: 'Room Light Switch',
            hint: isNight ? 'Click to turn ON Day Theme ☀️' : 'Click to turn ON Night Theme 🌙',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Switch plate */}
        <rect x="1302" y="366" width="48" height="72" fill={isNight ? '#56478A' : '#FFFFFF'} />
        <rect x="1306" y="370" width="40" height="64" fill={isNight ? '#3D316B' : '#F7EFFF'} />
        {/* Screws */}
        <rect x="1324" y="375" width="4" height="4" fill="#C8B6FF" />
        <rect x="1324" y="425" width="4" height="4" fill="#C8B6FF" />
        {/* Rocker Toggle */}
        <rect x="1316" y="388" width="20" height="28" fill={isNight ? '#261E4A' : '#FFD1E3'} />
        <rect
          x="1318"
          y={isNight ? 402 : 390}
          width="16"
          height="12"
          fill={isNight ? '#75BDF5' : '#FF6FAE'}
        />
        {/* Tiny LED Indicator */}
        <rect
          x="1323"
          y="418"
          width="6"
          height="4"
          fill={isNight ? '#A8D8FF' : '#FF8FB8'}
        />
        <text
          x="1326"
          y="454"
          textAnchor="middle"
          fill={isNight ? '#A8D8FF' : '#394568'}
          fontFamily="'Silkscreen', monospace"
          fontSize="8"
        >
          {isNight ? 'NIGHT' : 'DAY'}
        </text>

        {showHotspots && (
          <circle
            cx="1326"
            cy="402"
            r="22"
            fill="none"
            stroke="#FF6FAE"
            strokeWidth="3"
            strokeDasharray="6 4"
            className="animate-hotspot-ring"
          />
        )}
      </g>

      {/* Cute Decorative Wall Heart & Star Stickers near Right Wall */}
      <g opacity="0.9">
        <rect x="1226" y="368" width="12" height="12" fill="#FFD1E3" />
        <rect x="1238" y="368" width="12" height="12" fill="#FFD1E3" />
        <rect x="1226" y="376" width="24" height="10" fill="#FF8FB8" />
        <rect x="1232" y="386" width="12" height="6" fill="#FF6FAE" />
        {/* Mini Floppy Disk Sticker */}
        <rect x="1222" y="408" width="32" height="32" fill="#A8D8FF" />
        <rect x="1228" y="408" width="20" height="12" fill="#FFFFFF" />
        <rect x="1240" y="411" width="4" height="7" fill="#75BDF5" />
        <rect x="1228" y="426" width="20" height="10" fill="#FFD1E3" />
      </g>
    </g>
  );
};
