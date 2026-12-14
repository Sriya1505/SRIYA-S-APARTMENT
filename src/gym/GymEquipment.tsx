import React from 'react';
import { TooltipPayload } from '../types/apartment';
import { GymEquipmentId } from './FitnessCharacterAnimations';

interface GymEquipmentLayerProps {
  activeEquipmentId: GymEquipmentId | null;
  isActiveRunning: boolean;
  isMusicPlaying: boolean;
  showHotspots: boolean;
  onActivateStation: (id: GymEquipmentId) => void;
  onHover: (info: TooltipPayload | null) => void;
}

export const GymEquipmentLayer: React.FC<GymEquipmentLayerProps> = ({
  activeEquipmentId,
  isActiveRunning,
  isMusicPlaying,
  showHotspots,
  onActivateStation,
  onHover,
}) => {
  const isTreadmillActive = activeEquipmentId === 'treadmill' && isActiveRunning;
  const isBikeActive = activeEquipmentId === 'bicycle' && isActiveRunning;
  const isEllipticalActive = activeEquipmentId === 'elliptical' && isActiveRunning;
  const isBenchActive = activeEquipmentId === 'bench-barbell' && isActiveRunning;
  const isCableActive = activeEquipmentId === 'cable-lat' && isActiveRunning;

  return (
    <g className="pixel-crisp">
      {/* ==================== CARDIO SECTION (LEFT) ==================== */}

      {/* 1. TREADMILL (animated scrolling belt when active!) */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onActivateStation('treadmill')}
        onMouseEnter={() =>
          onHover({
            title: 'Pastel Treadmill',
            hint: 'Click to start running 🏃‍♀️',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Base & Belt */}
        <rect x="196" y="618" width="128" height="24" fill="#303B60" />
        <rect x="204" y="622" width="112" height="12" fill="#495787" />
        {/* Animated Treadmill Belt Stripes */}
        {[212, 236, 260, 284, 304].map((bx, i) => (
          <rect
            key={bx}
            x={bx}
            y="624"
            width="10"
            height="8"
            fill={i % 2 === 0 ? '#FF91BD' : '#A8D8FF'}
            className={isTreadmillActive ? 'animate-twinkle' : undefined}
          />
        ))}
        {/* Uprights & Digital Console */}
        <rect x="298" y="534" width="14" height="86" fill="#FFFFFF" />
        <rect x="276" y="514" width="48" height="32" fill="#FF91BD" />
        <rect x="282" y="520" width="36" height="20" fill="#303B60" />
        <rect
          x="288"
          y="526"
          width="24"
          height="6"
          fill={isTreadmillActive ? '#7CE0B8' : '#A8D8FF'}
          className="animate-twinkle"
        />
        {/* Handrail */}
        <rect x="258" y="556" width="44" height="8" fill="#A8D8FF" />
        {showHotspots && (
          <circle cx="258" cy="596" r="22" fill="none" stroke="#FF91BD" strokeWidth="3" strokeDasharray="6 4" className="animate-hotspot-ring" />
        )}
      </g>

      {/* 2. STATIONARY BICYCLE (animated spinning wheel & rotating pedals!) */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onActivateStation('bicycle')}
        onMouseEnter={() =>
          onHover({
            title: 'Stationary Bicycle',
            hint: 'Click to start cycling 🚴‍♀️',
            accent: 'blue',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="378" y="630" width="104" height="12" fill="#303B60" />
        {/* Spinning Flywheel */}
        <circle cx="458" cy="604" r="26" fill="#A8D8FF" stroke="#303B60" strokeWidth="5" />
        <g className={isBikeActive ? 'animate-fan-spin' : undefined}>
          <rect x="456" y="584" width="4" height="40" fill="#FF91BD" />
          <rect x="438" y="602" width="40" height="4" fill="#FFFFFF" />
        </g>
        {/* Frame, Seat & Handlebars */}
        <rect x="394" y="566" width="12" height="66" fill="#FF91BD" />
        <rect x="382" y="556" width="34" height="12" fill="#303B60" />
        <rect x="404" y="588" width="48" height="10" fill="#FFFFFF" />
        <rect x="444" y="534" width="10" height="58" fill="#FFFFFF" />
        <rect x="430" y="528" width="34" height="10" fill="#FF91BD" />
        {/* Rotating Pedals */}
        <g className={isBikeActive ? 'animate-fan-spin' : undefined}>
          <circle cx="418" cy="610" r="8" fill="#CDBBFF" />
          <rect x="406" y="608" width="24" height="4" fill="#303B60" />
        </g>
      </g>

      {/* 3. ELLIPTICAL MACHINE */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onActivateStation('elliptical')}
        onMouseEnter={() =>
          onHover({
            title: 'Pastel Elliptical Trainer',
            hint: 'Click for low-impact cardio glide ✨',
            accent: 'lavender',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="520" y="630" width="112" height="12" fill="#303B60" />
        <circle cx="606" cy="606" r="22" fill="#CDBBFF" stroke="#303B60" strokeWidth="4" />
        <rect x="540" y="520" width="12" height="110" fill="#A8D8FF" />
        <rect x="526" y="508" width="40" height="24" fill="#303B60" />
        <rect x="532" y="514" width="28" height="10" fill="#FF91BD" className={isEllipticalActive ? 'animate-twinkle' : undefined} />
        {/* Stride Arms & Pedals */}
        <g className={isEllipticalActive ? 'animate-leaf-sway' : undefined}>
          <rect x="556" y="532" width="8" height="84" fill="#FF91BD" />
          <rect x="568" y="538" width="8" height="78" fill="#FFFFFF" />
          <rect x="536" y="612" width="36" height="10" fill="#FF91BD" />
          <rect x="562" y="604" width="36" height="10" fill="#A8D8FF" />
        </g>
      </g>

      {/* ==================== STRENGTH TRAINING SECTION (RIGHT) ==================== */}

      {/* 4. DUMBBELL RACK (Graduated Pastel Weights) */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onActivateStation('dumbbells')}
        onMouseEnter={() =>
          onHover({
            title: 'Pastel Dumbbell Rack (2–20 kg)',
            hint: 'Click to lift dumbbells 💪',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="716" y="556" width="126" height="86" fill="#FFFFFF" />
        <rect x="712" y="552" width="134" height="10" fill="#303B60" />
        <rect x="720" y="592" width="118" height="8" fill="#E8EAF2" />
        <rect x="720" y="628" width="118" height="8" fill="#E8EAF2" />
        {/* Tier 1 Pink Dumbbells */}
        {[726, 756, 786, 816].map((dx) => (
          <g key={`d1-${dx}`}>
            <rect x={dx} y="572" width="6" height="16" fill="#FF91BD" />
            <rect x={dx + 6} y="578" width="10" height="4" fill="#303B60" />
            <rect x={dx + 16} y="572" width="6" height="16" fill="#FF91BD" />
          </g>
        ))}
        {/* Tier 2 Baby-Blue Heavy Dumbbells */}
        {[724, 760, 796].map((dx) => (
          <g key={`d2-${dx}`}>
            <rect x={dx} y="606" width="9" height="20" fill="#A8D8FF" />
            <rect x={dx + 9} y="614" width="12" height="5" fill="#303B60" />
            <rect x={dx + 21} y="606" width="9" height="20" fill="#A8D8FF" />
          </g>
        ))}
        {showHotspots && (
          <circle cx="778" cy="596" r="22" fill="none" stroke="#FF91BD" strokeWidth="3" strokeDasharray="6 4" className="animate-hotspot-ring" />
        )}
      </g>

      {/* 5. ADJUSTABLE WEIGHT BENCH + BARBELL & ANIMATED PLATES */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onActivateStation('bench-barbell')}
        onMouseEnter={() =>
          onHover({
            title: 'Adjustable Weight Bench & Barbell',
            hint: 'Click for bench press & strength sets 🏋️‍♀️',
            accent: 'blue',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Rack Uprights */}
        <rect x="892" y="514" width="10" height="128" fill="#FFFFFF" />
        <rect x="984" y="514" width="10" height="128" fill="#FFFFFF" />
        {/* Barbell & Pastel Weight Plates (bob vertically when lifting!) */}
        <g className={isBenchActive ? 'animate-leaf-sway' : undefined}>
          <rect x="868" y="538" width="150" height="6" fill="#303B60" />
          <rect x="872" y="520" width="10" height="42" fill="#FF91BD" />
          <rect x="884" y="526" width="7" height="30" fill="#A8D8FF" />
          <rect x="1004" y="520" width="10" height="42" fill="#FF91BD" />
          <rect x="995" y="526" width="7" height="30" fill="#A8D8FF" />
        </g>
        {/* Adjustable Bench */}
        <rect x="906" y="596" width="76" height="22" fill="#FF91BD" />
        <rect x="912" y="600" width="64" height="10" fill="#FFC1DA" />
        <rect x="916" y="618" width="12" height="28" fill="#303B60" />
        <rect x="960" y="618" width="12" height="28" fill="#303B60" />
      </g>

      {/* 6. SMITH MACHINE / SQUAT RACK */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onActivateStation('smith-machine')}
        onMouseEnter={() =>
          onHover({
            title: 'Pastel Smith Machine',
            hint: 'Click for guided squats & presses',
            accent: 'lavender',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="1054" y="466" width="12" height="178" fill="#FFFFFF" />
        <rect x="1158" y="466" width="12" height="178" fill="#FFFFFF" />
        <rect x="1050" y="460" width="124" height="12" fill="#CDBBFF" />
        {/* Guide Rails & Guided Barbell */}
        <rect x="1068" y="472" width="4" height="168" fill="#A8D8FF" />
        <rect x="1152" y="472" width="4" height="168" fill="#A8D8FF" />
        <rect x="1044" y="526" width="136" height="6" fill="#303B60" />
        <rect x="1046" y="510" width="10" height="38" fill="#A8D8FF" />
        <rect x="1168" y="510" width="10" height="38" fill="#A8D8FF" />
      </g>

      {/* 7. CABLE MACHINE & LAT PULLDOWN */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onActivateStation('cable-lat')}
        onMouseEnter={() =>
          onHover({
            title: 'Cable & Lat Pulldown Machine',
            hint: 'Click for back & arm cable workouts',
            accent: 'blue',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="1198" y="464" width="84" height="178" fill="#E8EAF2" />
        <rect x="1194" y="458" width="92" height="12" fill="#A8D8FF" />
        {/* Weight Stack Plates */}
        {[522, 536, 550, 564, 578, 592, 606].map((wy, idx) => (
          <rect
            key={wy}
            x="1214"
            y={isCableActive && idx < 4 ? wy - 10 : wy}
            width="52"
            height="10"
            fill={idx % 2 === 0 ? '#303B60' : '#4E5D8F'}
            style={{ transition: 'y 0.35s ease' }}
          />
        ))}
        {/* Lat Pulldown Bar */}
        <rect x="1238" y="470" width="4" height="36" fill="#303B60" />
        <rect x="1208" y="502" width="64" height="6" fill="#FF91BD" />
      </g>

      {/* ==================== FOREGROUND FLOOR ZONES & ACCESSORIES ==================== */}

      {/* 8. SKIPPING ROPE ZONE */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onActivateStation('skipping-rope')}
        onMouseEnter={() =>
          onHover({
            title: 'Skipping Rope Zone',
            hint: 'Click to start jump rope cardio 🪢',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <ellipse cx="336" cy="776" rx="48" ry="18" fill="#A8D8FF" opacity="0.45" />
        <rect x="310" y="766" width="12" height="6" fill="#FF91BD" />
        <rect x="348" y="766" width="12" height="6" fill="#FF91BD" />
        <path d="M 318 772 Q 336 792 354 772" fill="none" stroke="#303B60" strokeWidth="3" />
      </g>

      {/* 9. YOGA MAT + YOGA BLOCKS + FOAM ROLLER */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onActivateStation('yoga-mat')}
        onMouseEnter={() =>
          onHover({
            title: 'Pastel Yoga Mat · Blocks & Foam Roller',
            hint: 'Click for Yoga, Stretching & Planking 🧘‍♀️',
            accent: 'lavender',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="466" y="742" width="196" height="66" rx="8" fill="#FF91BD" />
        <rect x="476" y="750" width="176" height="50" rx="5" fill="#FFC1DA" />
        {/* Yoga Blocks & Foam Roller beside Mat */}
        <rect x="430" y="754" width="26" height="22" fill="#CDBBFF" />
        <rect x="434" y="782" width="26" height="22" fill="#A8D8FF" />
        <rect x="670" y="748" width="18" height="54" rx="6" fill="#A8D8FF" />
        <rect x="674" y="754" width="10" height="42" fill="#D9EEFF" />
        {showHotspots && (
          <circle cx="564" cy="774" r="24" fill="none" stroke="#FF91BD" strokeWidth="3" strokeDasharray="6 4" className="animate-hotspot-ring" />
        )}
      </g>

      {/* 10. KETTLEBELLS, RESISTANCE BANDS & EXERCISE BALL */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onActivateStation('kettlebell')}
        onMouseEnter={() =>
          onHover({
            title: 'Kettlebells, Resistance Bands & Exercise Ball',
            hint: 'Click for functional strength & glute training',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Pastel Exercise Ball */}
        <circle cx="854" cy="768" r="32" fill="#CDBBFF" stroke="#FFFFFF" strokeWidth="3" />
        <circle cx="842" cy="754" r="8" fill="#FFFFFF" opacity="0.55" />
        {/* Pink & Blue Kettlebells */}
        <rect x="760" y="766" width="26" height="24" rx="8" fill="#FF91BD" />
        <rect x="766" y="756" width="14" height="12" fill="none" stroke="#303B60" strokeWidth="4" />
        <rect x="794" y="772" width="22" height="20" rx="6" fill="#A8D8FF" />
        <rect x="799" y="764" width="12" height="10" fill="none" stroke="#303B60" strokeWidth="3" />
        {/* Resistance Bands */}
        <ellipse cx="744" cy="792" rx="14" ry="6" fill="none" stroke="#FF91BD" strokeWidth="4" />
      </g>

      {/* 11. LEG PRESS & CHEST PRESS STATION */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onActivateStation('leg-chest-press')}
        onMouseEnter={() =>
          onHover({
            title: 'Leg Press & Chest Press Machine',
            hint: 'Click to train legs, glutes & chest',
            accent: 'blue',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="976" y="746" width="126" height="58" fill="#FFFFFF" />
        <rect x="984" y="730" width="44" height="36" fill="#A8D8FF" />
        <rect x="1038" y="726" width="54" height="44" fill="#303B60" />
        <rect x="1046" y="734" width="38" height="28" fill="#FF91BD" />
        <rect x="976" y="794" width="126" height="10" fill="#303B60" />
      </g>

      {/* 12. WATER DISPENSER STATION */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onActivateStation('water-station')}
        onMouseEnter={() =>
          onHover({
            title: 'Studio Hydration Water Station',
            hint: 'Click to drink fresh water 💧',
            accent: 'blue',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="116" y="704" width="54" height="84" fill="#FFFFFF" />
        <rect x="122" y="712" width="42" height="28" fill="#E8EAF2" />
        <rect x="136" y="718" width="6" height="10" fill="#A8D8FF" />
        <rect x="148" y="718" width="6" height="10" fill="#FF91BD" />
        {/* Water Jug on Top */}
        <rect x="122" y="654" width="42" height="48" rx="8" fill="#A8D8FF" opacity="0.82" />
        <rect x="128" y="662" width="10" height="26" fill="#FFFFFF" opacity="0.55" />
      </g>

      {/* 13. BLUETOOTH STUDIO SPEAKER */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onActivateStation('speaker')}
        onMouseEnter={() =>
          onHover({
            title: 'Pastel Bluetooth Gym Speaker',
            hint: isMusicPlaying ? 'Playing music ♪ — Click for controls' : 'Click to toggle workout music 🎵',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="1196" y="734" width="48" height="68" fill="#303B60" />
        <rect x="1200" y="738" width="40" height="60" fill="#FF91BD" />
        <circle cx="1220" cy="756" r="10" fill="#303B60" />
        <circle cx="1220" cy="782" r="12" fill="#303B60" />
        <circle cx="1220" cy="782" r="5" fill="#A8D8FF" className={isMusicPlaying ? 'animate-twinkle' : undefined} />
        {isMusicPlaying && (
          <g>
            <text x="1194" y="724" fill="#FF91BD" fontSize="16" className="animate-note-1">
              ♪
            </text>
            <text x="1232" y="714" fill="#A8D8FF" fontSize="18" className="animate-note-2">
              ♫
            </text>
          </g>
        )}
      </g>
    </g>
  );
};
