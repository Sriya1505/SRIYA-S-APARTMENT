import React from 'react';
import { useApartment } from '../context/ApartmentContext';
import { ROOM_SEAT_ANCHORS } from '../engine/seatingSystem';
import { RoomShell } from '../components/engine/RoomShell';
import { RooftopModalTab, useRooftop } from './RooftopInteractionSystem';
import { SkylineBackdrop } from './SkylineBackdrop';

/**
 * Sriya's Luxury Rooftop Sky Garden Resort Terrace:
 * Private Draped Cabanas, Open-Air Rooftop Cinema (connected to YouTube!),
 * Outdoor Dining & Smoothie Bar, Sunset Fire Pit, Rooftop Yoga Deck & Panoramic Skyline.
 */
export const RooftopGardenResort: React.FC = () => {
  const { state, sitOnSeat, moveCharacterTo, setActivePanel, setTooltip } = useApartment();
  const { rooftop, setActiveTab } = useRooftop();

  const openResortHub = (tab: RooftopModalTab, x?: number, y?: number, status?: string) => {
    if (x !== undefined && y !== undefined) {
      moveCharacterTo(x, y, 'relaxing', status ?? 'Relaxing at Sriya’s Sky Resort Terrace ✨');
    }
    setActiveTab(tab);
    setActivePanel('rooftop-resort');
  };

  return (
    <RoomShell
      floorPattern="deck"
      behindCharacter={
        <g className="pixel-crisp">
          <SkylineBackdrop
            timeOfDay={state.timeOfDay}
            weather={state.weather}
            fairyLightsOn={rooftop.fairyLightsOn}
          />

          {/* ================= 1. PRIVATE DRAPED LUXURY CABANA (LEFT, x: 184..456) ================= */}
          <g
            transform="translate(184, 376)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              const seat = ROOM_SEAT_ANCHORS.rooftop?.[0];
              if (seat) sitOnSeat(seat);
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Luxury Private Rooftop Cabana',
                hint: 'Click to relax on plush cabana cushions under fairy lights ✨',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="0" width="272" height="12" rx="4" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2.2" />
            <rect x="8" y="12" width="10" height="224" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.5" />
            <rect x="254" y="12" width="10" height="224" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.5" />
            <path d="M 18 12 Q 52 96 30 220 L 18 220 Z" fill={rooftop.cabanaTint} stroke="#FF9FCB" strokeWidth="1.4" opacity="0.9" />
            <path d="M 254 12 Q 220 96 242 220 L 254 220 Z" fill={rooftop.cabanaTint} stroke="#FF9FCB" strokeWidth="1.4" opacity="0.9" />
            {/* Outdoor Luxury Sofa & Pastel Cushions */}
            <rect x="34" y="156" width="204" height="68" rx="14" fill="#FF9FCB" stroke="#303B60" strokeWidth="2.2" />
            <rect x="46" y="168" width="180" height="44" rx="10" fill="#FFF8F5" />
            <rect x="58" y="176" width="34" height="24" rx="7" fill="#A8D8FF" />
            <rect x="180" y="176" width="34" height="24" rx="7" fill="#CDBBFF" />
          </g>

          {/* ================= 2. OPEN-AIR ROOFTOP CINEMA & FIRE PIT LOUNGE (CENTER, x: 504..884) ================= */}
          <g
            transform="translate(516, 366)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              moveCharacterTo(706, 668, 'relaxing', 'Watching Open-Air Rooftop Cinema under the stars 🎬');
              setActivePanel('cinema-studio');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Open-Air Rooftop Cinema (Live YouTube Connected!)',
                hint: 'Click to start an outdoor sunset movie night 🎬',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Outdoor Cinema Screen Frame & Speakers */}
            <rect x="36" y="16" width="288" height="162" rx="12" fill="#141832" stroke="#FF9FCB" strokeWidth="3.5" />
            <rect x="48" y="28" width="264" height="138" rx="6" fill="#232A54" />
            <rect x="150" y="72" width="60" height="40" rx="10" fill="#FF0033" />
            <polygon points="174,84 174,100 190,92" fill="#FFFFFF" />
            <text x="180" y="138" textAnchor="middle" fill="#FFE6F2" fontFamily="'Silkscreen', monospace" fontSize="9">
              SKY CINEMA · WATCH YOUTUBE
            </text>
            <rect x="78" y="178" width="10" height="62" fill="#E8C58E" />
            <rect x="272" y="178" width="10" height="62" fill="#E8C58E" />
          </g>

          {/* Cozy Glowing Rooftop Fire Pit & Outdoor Rug (Center Foreground) */}
          <g
            transform="translate(626, 730)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openResortHub('ambience', 696, 712, 'Warming up beside the sunset rooftop fire pit 🔥')}
            onMouseEnter={() =>
              setTooltip({
                title: `Rooftop Marble Fire Pit (${rooftop.firePitOn ? 'Warm Glow' : 'OFF'})`,
                hint: 'Click to toggle fire pit, fairy lights & cabana drapes 🔥',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <ellipse cx="76" cy="40" rx="82" ry="30" fill="#FFE6F2" opacity="0.72" stroke="#FF9FCB" strokeWidth="2" />
            <ellipse cx="76" cy="36" rx="44" ry="20" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="3" />
            <ellipse cx="76" cy="34" rx="28" ry="11" fill="#303B60" />
            {rooftop.firePitOn && (
              <g className="animate-pulse">
                <ellipse cx="76" cy="24" rx="14" ry="14" fill="#FB923C" opacity="0.85" />
                <ellipse cx="76" cy="26" rx="8" ry="9" fill="#FDE047" />
              </g>
            )}
          </g>

          {/* ================= 3. OUTDOOR DINING & ROOFTOP SMOOTHIE BAR (RIGHT, x: 924..1198) ================= */}
          <g
            transform="translate(924, 466)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openResortHub('bar', 1054, 658, 'Enjoying sunset smoothies at the Rooftop Bar 🍹')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Rooftop Outdoor Dining & Smoothie Bar (FREE)',
                hint: 'Click to grab iced matcha, sunset mocktails, gelato & fruit bowls 🍹',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="64" width="236" height="86" rx="12" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2.8" />
            <rect x="-6" y="52" width="248" height="16" rx="6" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="2" />
            {/* Espresso Bar, Blender, Fruit Bowl & Hanging Lanterns */}
            <rect x="20" y="18" width="42" height="34" rx="6" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.6" />
            <rect x="78" y="20" width="24" height="32" rx="5" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.5" />
            <ellipse cx="144" cy="46" rx="22" ry="9" fill="#7CE0B8" stroke="#303B60" strokeWidth="1.4" />
            <circle cx="138" cy="40" r="6" fill="#FB7185" />
            <circle cx="150" cy="40" r="6" fill="#FACC15" />
            <rect x="192" y="26" width="16" height="26" rx="4" fill="#FDBA74" stroke="#303B60" strokeWidth="1.3" />
          </g>

          {/* ================= 4. ROOFTOP YOGA & MEDITATION WELLNESS CORNER (FOREGROUND RIGHT) ================= */}
          <g
            transform="translate(968, 744)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openResortHub('cinema-yoga', 1054, 730, 'Practicing sunset rooftop yoga & meditation 🧘‍♀️')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Rooftop Wellness Yoga & Meditation Corner',
                hint: 'Click to stretch, meditate & open the connected Fitness Tracker 🧘‍♀️',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="16" width="154" height="46" rx="12" fill="#CDBBFF" stroke="#FFFDF9" strokeWidth="2.5" />
            <ellipse cx="77" cy="39" rx="22" ry="12" fill="#FF9FCB" stroke="#FFFDF9" strokeWidth="1.5" />
            <circle cx="174" cy="38" r="14" fill="#7CE0B8" stroke="#303B60" strokeWidth="1.5" />
          </g>
        </g>
      }
    />
  );
};
