import React from 'react';
import {
  CharacterAppearance,
  HAIR_COLOR_PALETTES,
  PROTAGONIST_PALETTE,
} from '../../character/characterTypes';
import {
  DynamicRigKind,
  EquipmentPhysics,
  ExerciseLifecycleState,
} from './ExerciseStateManager';

interface DynamicExerciseRigProps {
  rigKind: DynamicRigKind;
  lifecycle: ExerciseLifecycleState;
  cyclePhase: number; // 0..1 continuous animation cycle synchronized with RepCounter
  appearance: CharacterAppearance;
  weightKg: number;
  speedKmh: number;
  inclinePct: number;
  showSweat: boolean;
  /** Render inside an SVG world at (x, y) OR standalone preview svg */
  inWorld?: { x: number; y: number; scale?: number };
}

/**
 * Articulated 60fps pastel pixel-art character + moving equipment rig.
 * Keeps Sriya's exact hair color, skin tone, outfit colors & pastel pixel-art aesthetic
 * while animating arms, legs, torso, weights, cables, pedals, belts & ropes in true sync!
 */
export const DynamicExerciseRig: React.FC<DynamicExerciseRigProps> = ({
  rigKind,
  lifecycle,
  cyclePhase,
  appearance,
  weightKg,
  speedKmh,
  inclinePct,
  showSweat,
  inWorld,
}) => {
  const hairPal = HAIR_COLOR_PALETTES[appearance.hairColor] ?? HAIR_COLOR_PALETTES['chocolate-brown'];
  const topColor = appearance.layered?.topColor ?? '#FF85B8';
  const bottomColor = appearance.layered?.bottomColor ?? '#47558C';
  const shoeColor = appearance.layered?.shoeColor ?? '#FFF8F5';
  const skin = PROTAGONIST_PALETTE.skinBase;
  const ink = '#242B4F';

  // Smooth contraction wave 0 -> 1 -> 0 synchronized with each rep
  const isActive = lifecycle === 'active';
  const isResting = lifecycle === 'resting' || lifecycle === 'preparing' || lifecycle === 'mounting';
  const isCelebrating = lifecycle === 'completed';

  const wave = isActive ? Math.sin(cyclePhase * Math.PI) : isCelebrating ? 0.85 : 0;
  const sinFull = isActive ? Math.sin(cyclePhase * Math.PI * 2) : 0;
  const cosFull = isActive ? Math.cos(cyclePhase * Math.PI * 2) : 1;
  const plates = EquipmentPhysics.getWeightPlateCount(weightKg);
  const stackLift = isActive ? EquipmentPhysics.getCableStackOffsetPx(cyclePhase) : 0;

  // Reusable pastel pixel head preserving Sriya's exact likeness
  const renderHead = (cx: number, cy: number, tiltDeg = 0) => (
    <g transform={`translate(${cx}, ${cy}) rotate(${tiltDeg})`}>
      {/* Back long hair / ponytail */}
      <ellipse cx={0} cy={3} rx={15} ry={14} fill={hairPal.main} stroke={ink} strokeWidth="1.8" />
      <rect x={-13} y={6} width={26} height={14} rx={6} fill={hairPal.main} stroke={ink} strokeWidth="1.5" />
      {/* Face */}
      <rect x={-11} y={-8} width={22} height={19} rx={8} fill={skin} stroke={ink} strokeWidth="1.5" />
      {/* Front bangs */}
      <path d="M -12 -3 Q -4 -12 4 -10 Q 10 -12 12 -3 Q 5 -7 -12 -3 Z" fill={hairPal.main} />
      {/* Eyes & blush */}
      <circle cx={-4.5} cy={1.5} r={1.9} fill={ink} />
      <circle cx={4.5} cy={1.5} r={1.9} fill={ink} />
      <circle cx={-7.5} cy={5} r={2} fill="#FF9FCB" opacity="0.7" />
      <circle cx={7.5} cy={5} r={2} fill="#FF9FCB" opacity="0.7" />
      {/* Cute sweat sparkle when working hard */}
      {showSweat && isActive && (
        <ellipse cx={12} cy={-4 + Math.abs(sinFull) * 4} rx={2.2} ry={3.4} fill="#8CCBFF" stroke="#FFFFFF" strokeWidth="0.8" />
      )}
    </g>
  );

  // Reusable dumbbell drawn in Sriya's hand
  const renderDumbbell = (x: number, y: number, rot = 0) => {
    const r = Math.min(7.5, 4 + weightKg * 0.25);
    return (
      <g transform={`translate(${x}, ${y}) rotate(${rot})`}>
        <line x1={-9} y1={0} x2={9} y2={0} stroke="#A5B0C8" strokeWidth="3.2" />
        <rect x={-12} y={-r} width={5} height={r * 2} rx={2} fill="#FF6FAD" stroke={ink} strokeWidth="1.3" />
        <rect x={7} y={-r} width={5} height={r * 2} rx={2} fill="#FF6FAD" stroke={ink} strokeWidth="1.3" />
      </g>
    );
  };

  // Reusable barbell with scaled weight plates
  const renderBarbell = (cx: number, cy: number, width = 92) => {
    const half = width / 2;
    return (
      <g transform={`translate(${cx}, ${cy})`}>
        <line x1={-half - 10} y1={0} x2={half + 10} y2={0} stroke="#CBD5E8" strokeWidth="4" strokeLinecap="round" />
        {Array.from({ length: Math.max(1, plates) }, (_, i) => (
          <g key={i}>
            <rect x={-half + i * 5} y={-11 - (plates - i) * 1.5} width={4.5} height={22 + (plates - i) * 3} rx={1.8} fill={i % 2 === 0 ? '#FF6FAD' : '#8E6DE0'} stroke={ink} strokeWidth="1.2" />
            <rect x={half - 4.5 - i * 5} y={-11 - (plates - i) * 1.5} width={4.5} height={22 + (plates - i) * 3} rx={1.8} fill={i % 2 === 0 ? '#FF6FAD' : '#8E6DE0'} stroke={ink} strokeWidth="1.2" />
          </g>
        ))}
      </g>
    );
  };

  // Moving cable weight stack pillar
  const renderWeightStack = (x: number, y: number) => (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={0} y={0} width={28} height={74} rx={5} fill="#2A345C" stroke="#DFC088" strokeWidth="1.6" />
      {[0, 1, 2, 3, 4].map((p) => (
        <rect
          key={p}
          x={4}
          y={54 - p * 8 - (p < Math.max(2, plates) ? stackLift * 0.7 : 0)}
          width={20}
          height={6}
          rx={1.5}
          fill={p < Math.max(2, plates) ? '#FF85B8' : '#586494'}
          stroke={ink}
          strokeWidth="0.9"
        />
      ))}
    </g>
  );

  // Core kinematic pose selector (all 40+ exercises!)
  const renderArticulatedScene = () => {
    // 1. TREADMILL (walk -> jog -> run with rotating belt stripes & incline angle)
    if (rigKind === 'treadmill') {
      const stride = sinFull * (speedKmh >= 9 ? 18 : speedKmh >= 5.5 ? 13 : 8);
      const bounce = Math.abs(sinFull) * (speedKmh >= 9 ? 6 : 3);
      const beltShift = (cyclePhase * 28) % 28;
      const tilt = -Math.min(10, inclinePct * 0.65);
      return (
        <g>
          {/* Tilting Motorized Treadmill Deck & Animated Belt */}
          <g transform={`translate(90, 134) rotate(${tilt}) translate(-90, -134)`}>
            <rect x={34} y={128} width={116} height={14} rx={6} fill="#2E375E" stroke={ink} strokeWidth="2" />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={40 + ((i * 28 + 112 - beltShift) % 102)} y={132} width={10} height={4} rx={2} fill="#A8D8FF" />
            ))}
            <line x1={134} y1={128} x2={144} y2={76} stroke="#C6D0EA" strokeWidth="5" strokeLinecap="round" />
            <rect x={128} y={66} width={28} height={16} rx={4} fill="#263052" stroke="#FF85B8" strokeWidth="1.5" />
          </g>
          {/* Running / Walking Sriya */}
          <g transform={`translate(88, ${86 - bounce})`}>
            {/* Alternating Legs */}
            <line x1={-3} y1={16} x2={-3 - stride} y2={42} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
            <circle cx={-3 - stride} cy={43} r={4.5} fill={shoeColor} stroke={ink} strokeWidth="1.3" />
            <line x1={4} y1={16} x2={4 + stride} y2={42} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
            <circle cx={4 + stride} cy={43} r={4.5} fill={shoeColor} stroke={ink} strokeWidth="1.3" />
            {/* Torso */}
            <rect x={-11} y={-8} width={22} height={26} rx={8} fill={topColor} stroke={ink} strokeWidth="1.8" />
            {/* Pumping Arms */}
            <line x1={-8} y1={0} x2={-8 + stride * 0.9} y2={16} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
            <line x1={8} y1={0} x2={8 - stride * 0.9} y2={16} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
            {renderHead(0, -21, speedKmh >= 9 ? 6 : 0)}
          </g>
        </g>
      );
    }

    // 2. STATIONARY / SPIN BIKE (Rotating pedals + pumping knees)
    if (rigKind === 'bike') {
      const ang = EquipmentPhysics.getPedalAngleRad(cyclePhase);
      const px1 = 96 + Math.cos(ang) * 14;
      const py1 = 122 + Math.sin(ang) * 14;
      const px2 = 96 - Math.cos(ang) * 14;
      const py2 = 122 - Math.sin(ang) * 14;
      return (
        <g>
          {/* Spin Bike Frame & Rotating Flywheel */}
          <circle cx={126} cy={122} r={18} fill="#FFE0EE" stroke="#FF6FAD" strokeWidth="3" />
          <line x1={126} y1={122} x2={126 + Math.cos(ang) * 15} y2={122 + Math.sin(ang) * 15} stroke={ink} strokeWidth="2.2" />
          <line x1={62} y1={104} x2={96} y2={122} stroke="#8E6DE0" strokeWidth="5" />
          <line x1={96} y1={122} x2={124} y2={78} stroke="#8E6DE0" strokeWidth="5" />
          <rect x={44} y={138} width={100} height={6} rx={3} fill="#263052" />
          <rect x={54} y={96} width={22} height={8} rx={4} fill="#FF6FAD" stroke={ink} strokeWidth="1.5" />
          {/* Seated Cycling Sriya */}
          <line x1={68} y1={98} x2={px2} y2={py2} stroke={bottomColor} strokeWidth="6.5" strokeLinecap="round" />
          <circle cx={px2} cy={py2} r={4} fill={shoeColor} stroke={ink} strokeWidth="1.2" />
          <rect x={60} y={68} width={22} height={28} rx={8} transform="rotate(16 71 82)" fill={topColor} stroke={ink} strokeWidth="1.8" />
          <line x1={72} y1={98} x2={px1} y2={py1} stroke={bottomColor} strokeWidth="6.5" strokeLinecap="round" />
          <circle cx={px1} cy={py1} r={4} fill={shoeColor} stroke={ink} strokeWidth="1.2" />
          {/* Hands gripping handlebars */}
          <line x1={78} y1={76} x2={118} y2={78} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
          {renderHead(84, 52, 10)}
        </g>
      );
    }

    // 3. ELLIPTICAL (Synced elliptical feet + moving dual handles)
    if (rigKind === 'elliptical') {
      const stride = sinFull * 16;
      const lift = cosFull * 6;
      return (
        <g>
          <rect x={42} y={134} width={102} height={10} rx={5} fill="#263052" />
          {/* Moving Elliptical Handles */}
          <line x1={122} y1={134} x2={118 + stride * 0.8} y2={62} stroke="#75BDF5" strokeWidth="4.5" strokeLinecap="round" />
          <line x1={126} y1={134} x2={124 - stride * 0.8} y2={62} stroke="#FF85B8" strokeWidth="4.5" strokeLinecap="round" />
          <g transform="translate(88, 86)">
            <line x1={-4} y1={16} x2={-4 - stride} y2={42 + lift} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
            <line x1={4} y1={16} x2={4 + stride} y2={42 - lift} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
            <rect x={-11} y={-8} width={22} height={26} rx={8} fill={topColor} stroke={ink} strokeWidth="1.8" />
            <line x1={6} y1={-2} x2={30 + stride * 0.8} y2={-10} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
            <line x1={6} y1={4} x2={34 - stride * 0.8} y2={-6} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
            {renderHead(0, -21, 0)}
          </g>
        </g>
      );
    }

    // 4. ROWING MACHINE & SEATED CABLE ROW (Sliding seat + pulling handle & cable!)
    if (rigKind === 'rowing' || rigKind === 'seated-cable-row') {
      const pull = wave * 28; // 0 = reach forward, 1 = full pull back
      const seatX = 86 - pull * 0.75;
      const handX = 114 - pull;
      return (
        <g>
          {/* Rail + Flywheel / Stack */}
          <rect x={36} y={128} width={114} height={8} rx={4} fill="#5B689C" />
          {rigKind === 'seated-cable-row' ? (
            renderWeightStack(138, 62)
          ) : (
            <circle cx={138} cy={104} r={18} fill="#A8D8FF" stroke={ink} strokeWidth="2" />
          )}
          {/* Live Rowing Cable */}
          <line x1={134} y1={104} x2={handX} y2={98} stroke="#DFC088" strokeWidth="2.8" />
          {/* Sliding Seat */}
          <rect x={seatX - 12} y={118} width={24} height={9} rx={3} fill="#FF6FAD" stroke={ink} strokeWidth="1.4" />
          {/* Legs extending as seat slides back */}
          <line x1={seatX + 4} y1={116} x2={122} y2={120} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
          {/* Torso leaning back slightly on pull */}
          <rect x={seatX - 10} y={84} width={22} height={28} rx={8} transform={`rotate(${-12 * wave} ${seatX} 112)`} fill={topColor} stroke={ink} strokeWidth="1.8" />
          {/* Pulling Arms */}
          <line x1={seatX + 4} y1={94} x2={handX} y2={98} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
          <circle cx={handX} cy={98} r={4} fill="#263052" />
          {renderHead(seatX - pull * 0.15, 70, -8 * wave)}
        </g>
      );
    }

    // 5. STAIR CLIMBER (Revolving stair steps + alternating climbing knees)
    if (rigKind === 'stair-climber') {
      const stepOff = (cyclePhase * 22) % 22;
      const leftLift = Math.max(0, sinFull) * 14;
      const rightLift = Math.max(0, -sinFull) * 14;
      return (
        <g>
          {/* Revolving Stair Steps */}
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={56 + i * 8} y={136 - i * 16 + stepOff * 0.6} width={58} height={10} rx={3} fill="#CDBBFF" stroke={ink} strokeWidth="1.5" />
          ))}
          <g transform="translate(90, 74)">
            <line x1={-6} y1={18} x2={-8} y2={42 - leftLift} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
            <line x1={6} y1={18} x2={8} y2={42 - rightLift} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
            <rect x={-11} y={-8} width={22} height={26} rx={8} fill={topColor} stroke={ink} strokeWidth="1.8" />
            <line x1={-10} y1={0} x2={-22} y2={14} stroke={skin} strokeWidth="5" strokeLinecap="round" />
            <line x1={10} y1={0} x2={22} y2={14} stroke={skin} strokeWidth="5" strokeLinecap="round" />
            {renderHead(0, -21)}
          </g>
        </g>
      );
    }

    // 6. SKIPPING ROPE (Jumping + rotating 360° pastel rope!)
    if (rigKind === 'jump-rope') {
      const jumpY = Math.max(0, Math.sin(cyclePhase * Math.PI)) * 18;
      const ropeY = 92 + Math.cos(cyclePhase * Math.PI * 2) * 56;
      return (
        <g>
          {/* Rotating Rope Arc */}
          <path d={`M 56 ${94 - jumpY} Q 90 ${ropeY} 124 ${94 - jumpY}`} fill="none" stroke="#FF6FAD" strokeWidth="3" />
          <g transform={`translate(90, ${88 - jumpY})`}>
            <line x1={-6} y1={18} x2={-7} y2={44} stroke={bottomColor} strokeWidth="6.5" strokeLinecap="round" />
            <line x1={6} y1={18} x2={7} y2={44} stroke={bottomColor} strokeWidth="6.5" strokeLinecap="round" />
            <rect x={-11} y={-8} width={22} height={26} rx={8} fill={topColor} stroke={ink} strokeWidth="1.8" />
            <line x1={-10} y1={2} x2={-30} y2={6} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
            <line x1={10} y1={2} x2={30} y2={6} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
            {renderHead(0, -21)}
          </g>
        </g>
      );
    }

    // 7. BENCH PRESS (Lying flat on bench, lifting barbell + plates up & down!)
    if (rigKind === 'bench-press') {
      const barY = 94 - wave * 30;
      return (
        <g>
          {/* Bench Frame & Rack Posts */}
          <rect x={44} y={118} width={96} height={12} rx={5} fill="#FF9FCB" stroke={ink} strokeWidth="1.8" />
          <line x1={56} y1={130} x2={56} y2={144} stroke="#263052" strokeWidth="5" />
          <line x1={124} y1={130} x2={124} y2={144} stroke="#263052" strokeWidth="5" />
          <line x1={64} y1={72} x2={64} y2={144} stroke="#C6D0EA" strokeWidth="4" />
          {/* Supine Sriya lying on bench */}
          <rect x={68} y={104} width={38} height={14} rx={6} fill={topColor} stroke={ink} strokeWidth="1.6" />
          <line x1={106} y1={110} x2={132} y2={116} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
          <line x1={132} y1={116} x2={136} y2={140} stroke={bottomColor} strokeWidth="6.5" strokeLinecap="round" />
          {renderHead(54, 108, -90)}
          {/* Pressing Arms gripping Barbell */}
          <line x1={82} y1={108} x2={82} y2={barY} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
          <line x1={94} y1={108} x2={94} y2={barY} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
          {renderBarbell(88, barY, 76)}
        </g>
      );
    }

    // 8. LAT PULLDOWN (Seated pulling overhead bar + cable + moving weight stack!)
    if (rigKind === 'lat-pulldown') {
      const barY = 36 + wave * 34;
      return (
        <g>
          {renderWeightStack(136, 62)}
          <line x1={90} y1={18} x2={150} y2={18} stroke="#263052" strokeWidth="5" />
          <line x1={150} y1={18} x2={150} y2={62} stroke="#DFC088" strokeWidth="2.5" />
          {/* Moving Pulldown Cable & Wide Bar */}
          <line x1={90} y1={18} x2={90} y2={barY} stroke="#DFC088" strokeWidth="2.8" />
          <line x1={58} y1={barY} x2={122} y2={barY} stroke="#263052" strokeWidth="4.5" strokeLinecap="round" />
          {/* Seated Sriya */}
          <rect x={72} y={114} width={36} height={10} rx={4} fill="#FF9FCB" stroke={ink} strokeWidth="1.5" />
          <line x1={80} y1={118} x2={78} y2={142} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
          <line x1={100} y1={118} x2={102} y2={142} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
          <rect x={79} y={84} width={22} height={28} rx={8} fill={topColor} stroke={ink} strokeWidth="1.8" />
          <line x1={80} y1={90} x2={64} y2={barY} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
          <line x1={100} y1={90} x2={116} y2={barY} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
          {renderHead(90, 70)}
        </g>
      );
    }

    // 9. LEG PRESS (Reclined pushing angled weighted sled platform away!)
    if (rigKind === 'leg-press') {
      const push = wave * 26;
      return (
        <g>
          {/* Angled Track & Moving Weighted Sled */}
          <line x1={86} y1={120} x2={148} y2={58} stroke="#B8C4E0" strokeWidth="5" />
          <g transform={`translate(${110 + push * 0.72}, ${94 - push * 0.72}) rotate(-45)`}>
            <rect x={-16} y={-8} width={32} height={14} rx={4} fill="#FF6FAD" stroke={ink} strokeWidth="1.8" />
            {Array.from({ length: Math.max(1, plates) }, (_, i) => (
              <circle key={i} cx={0} cy={-14 - i * 4} r={7} fill="#8E6DE0" stroke={ink} strokeWidth="1.2" />
            ))}
          </g>
          {/* Reclined Sriya Pushing Platform */}
          <rect x={44} y={108} width={38} height={14} rx={6} transform="rotate(-28 63 115)" fill="#FFD4E7" stroke={ink} strokeWidth="1.5" />
          <rect x={54} y={96} width={24} height={22} rx={7} transform="rotate(-24 66 107)" fill={topColor} stroke={ink} strokeWidth="1.8" />
          <line x1={76} y1={112} x2={106 + push * 0.7} y2={98 - push * 0.7} stroke={bottomColor} strokeWidth="7.5" strokeLinecap="round" />
          {renderHead(54, 88, -20)}
        </g>
      );
    }

    // 10. LEG EXTENSION / LEG CURL / CHEST PRESS / MACHINE SHOULDER PRESS / PEC DECK
    if (
      rigKind === 'leg-extension' ||
      rigKind === 'leg-curl' ||
      rigKind === 'chest-press' ||
      rigKind === 'machine-shoulder-press' ||
      rigKind === 'pec-deck'
    ) {
      const extX = rigKind === 'leg-extension' ? 92 + wave * 28 : rigKind === 'leg-curl' ? 116 - wave * 24 : 96;
      const extY = rigKind === 'leg-extension' ? 138 - wave * 22 : rigKind === 'leg-curl' ? 118 + wave * 20 : 138;
      const armReachX = rigKind === 'chest-press' ? 100 + wave * 26 : rigKind === 'pec-deck' ? 112 - wave * 20 : 96;
      const armReachY = rigKind === 'machine-shoulder-press' ? 80 - wave * 34 : 88;
      return (
        <g>
          {renderWeightStack(138, 62)}
          <rect x={64} y={108} width={34} height={12} rx={5} fill="#FF9FCB" stroke={ink} strokeWidth="1.5" />
          <rect x={60} y={76} width={10} height={36} rx={4} fill="#FF9FCB" stroke={ink} strokeWidth="1.5" />
          {/* Seated Sriya + Animated Machine Lever */}
          <line x1={88} y1={114} x2={extX} y2={extY} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
          {(rigKind === 'leg-extension' || rigKind === 'leg-curl') && (
            <circle cx={extX} cy={extY} r={6} fill="#8E6DE0" stroke={ink} strokeWidth="1.5" />
          )}
          <rect x={70} y={82} width={22} height={28} rx={8} fill={topColor} stroke={ink} strokeWidth="1.8" />
          <line x1={82} y1={90} x2={armReachX} y2={armReachY} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
          {(rigKind === 'chest-press' || rigKind === 'machine-shoulder-press' || rigKind === 'pec-deck') && (
            <rect x={armReachX - 4} y={armReachY - 12} width={8} height={24} rx={3} fill="#75BDF5" stroke={ink} strokeWidth="1.4" />
          )}
          {renderHead(80, 68)}
        </g>
      );
    }

    // 11. FLOOR MAT EXERCISES (All 14: push-ups, sit-ups, crunches, planks, mountain-climbers, burpees, glute-bridges, donkey-kicks, leg-raises, russian-twists, yoga)
    if (
      rigKind === 'push-ups' ||
      rigKind === 'planks' ||
      rigKind === 'mountain-climbers' ||
      rigKind === 'donkey-kicks'
    ) {
      const dip = rigKind === 'push-ups' ? wave * 16 : 0;
      const kick = rigKind === 'donkey-kicks' ? wave * 24 : 0;
      const kneeDrive = rigKind === 'mountain-climbers' ? sinFull * 18 : 0;
      return (
        <g>
          {/* Pastel Exercise Mat */}
          <rect x={24} y={132} width={132} height={12} rx={6} fill="#FF9FCB" stroke={ink} strokeWidth="1.6" />
          {/* Prone / Plank Sriya */}
          <line x1={62} y1={108 + dip} x2={58} y2={132} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
          <rect x={58} y={102 + dip} width={44} height={15} rx={7} fill={topColor} stroke={ink} strokeWidth="1.8" />
          <line x1={102} y1={110 + dip} x2={132 + kneeDrive * 0.4} y2={130 - kick} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
          <line x1={102} y1={112 + dip} x2={126 - kneeDrive * 0.6} y2={132} stroke={bottomColor} strokeWidth="6.5" strokeLinecap="round" />
          {renderHead(48, 102 + dip, 20)}
        </g>
      );
    }

    if (
      rigKind === 'sit-ups' ||
      rigKind === 'crunches' ||
      rigKind === 'glute-bridges' ||
      rigKind === 'leg-raises' ||
      rigKind === 'russian-twists' ||
      rigKind === 'yoga-stretches'
    ) {
      const sitAngle = rigKind === 'sit-ups' ? -wave * 58 : rigKind === 'crunches' ? -wave * 32 : rigKind === 'russian-twists' ? -45 : 0;
      const hipLift = rigKind === 'glute-bridges' ? wave * 20 : 0;
      const legLift = rigKind === 'leg-raises' ? wave * 34 : 0;
      const twistShift = rigKind === 'russian-twists' ? sinFull * 14 : 0;
      return (
        <g>
          <rect x={24} y={132} width={132} height={12} rx={6} fill="#8EEBC6" stroke={ink} strokeWidth="1.6" />
          {/* Torso & Head */}
          <g transform={`translate(86, ${124 - hipLift}) rotate(${sitAngle})`}>
            <rect x={-34} y={-10} width={36} height={15} rx={7} fill={topColor} stroke={ink} strokeWidth="1.8" />
            <line x1={-16} y1={-4} x2={-16 + twistShift} y2={-22} stroke={skin} strokeWidth="5" strokeLinecap="round" />
            {renderHead(-44, -6, 0)}
          </g>
          {/* Legs */}
          <line x1={86} y1={122 - hipLift} x2={128} y2={126 - legLift} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
          <circle cx={130} cy={126 - legLift} r={4.5} fill={shoeColor} stroke={ink} strokeWidth="1.2" />
        </g>
      );
    }

    // 12. STANDING EXERCISES: All 7 Dumbbells, Barbell Squat, Smith Machine, Cables (4), Bodyweight Squats/Lunges/Jumping Jacks/Burpees!
    const isSquat =
      rigKind === 'barbell-squat' ||
      rigKind === 'smith-machine' ||
      rigKind === 'dumbbell-squat' ||
      rigKind === 'bodyweight-squats' ||
      rigKind === 'burpees';
    const isLunge = rigKind === 'dumbbell-lunge' || rigKind === 'bodyweight-lunges';
    const isJacks = rigKind === 'jumping-jacks';
    const isCable = rigKind.startsWith('cable-');

    const squatDrop = isSquat ? wave * 24 : isLunge ? wave * 18 : 0;
    const legSpread = isJacks ? wave * 20 : isLunge ? 16 : isSquat ? 10 : 6;

    // Arm endpoints per exact exercise!
    let lHandX = -18;
    let lHandY = 14;
    let rHandX = 18;
    let rHandY = 14;

    if (rigKind === 'dumbbell-curl' || rigKind === 'cable-curl') {
      lHandX = -17;
      lHandY = 16 - wave * 22;
      rHandX = 17;
      rHandY = 16 - wave * 22;
    } else if (rigKind === 'dumbbell-shoulder-press') {
      lHandX = -20;
      lHandY = -4 - wave * 28;
      rHandX = 20;
      rHandY = -4 - wave * 28;
    } else if (rigKind === 'lateral-raise' || isJacks) {
      lHandX = -16 - wave * 24;
      lHandY = 14 - wave * (isJacks ? 38 : 18);
      rHandX = 16 + wave * 24;
      rHandY = 14 - wave * (isJacks ? 38 : 18);
    } else if (rigKind === 'front-raise') {
      lHandX = -12;
      lHandY = 16 - wave * 24;
      rHandX = 12;
      rHandY = 16 - wave * 24;
    } else if (rigKind === 'tricep-extension') {
      lHandX = -6;
      lHandY = -20 - wave * 16;
      rHandX = 6;
      rHandY = -20 - wave * 16;
    } else if (rigKind === 'barbell-squat' || rigKind === 'smith-machine') {
      lHandX = -24;
      lHandY = -8;
      rHandX = 24;
      rHandY = -8;
    } else if (rigKind === 'cable-tricep') {
      lHandX = -10;
      lHandY = -4 + wave * 24;
      rHandX = 10;
      rHandY = -4 + wave * 24;
    } else if (rigKind === 'cable-face-pull') {
      lHandX = -26 + wave * 14;
      lHandY = -12;
      rHandX = 26 - wave * 14;
      rHandY = -12;
    } else if (rigKind === 'cable-fly') {
      lHandX = -32 + wave * 24;
      lHandY = 2;
      rHandX = 32 - wave * 24;
      rHandY = 2;
    }

    const holdsDumbbells =
      rigKind === 'dumbbell-curl' ||
      rigKind === 'dumbbell-shoulder-press' ||
      rigKind === 'lateral-raise' ||
      rigKind === 'front-raise' ||
      rigKind === 'dumbbell-squat' ||
      rigKind === 'dumbbell-lunge' ||
      rigKind === 'tricep-extension';

    return (
      <g>
        {/* Smith Machine / Squat Rack Guide Rails OR Cable Weight Stack */}
        {(rigKind === 'barbell-squat' || rigKind === 'smith-machine') && (
          <g>
            <line x1={42} y1={34} x2={42} y2={144} stroke="#B8C4E0" strokeWidth="5" />
            <line x1={138} y1={34} x2={138} y2={144} stroke="#B8C4E0" strokeWidth="5" />
          </g>
        )}
        {isCable && (
          <>
            {renderWeightStack(142, 56)}
            <line x1={142} y1={rigKind === 'cable-curl' ? 128 : 42} x2={90 + rHandX} y2={88 + squatDrop + rHandY} stroke="#DFC088" strokeWidth="2.4" />
            {rigKind === 'cable-fly' && (
              <line x1={26} y1={42} x2={90 + lHandX} y2={88 + squatDrop + lHandY} stroke="#DFC088" strokeWidth="2.4" />
            )}
          </>
        )}

        {/* Articulated Standing / Squatting / Lunging Sriya */}
        <g transform={`translate(90, ${88 + squatDrop})`}>
          {/* Legs bending cleanly with squatDrop */}
          <line x1={-6} y1={16} x2={-legSpread} y2={46 - squatDrop} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
          <circle cx={-legSpread} cy={47 - squatDrop} r={4.5} fill={shoeColor} stroke={ink} strokeWidth="1.2" />
          <line x1={6} y1={16} x2={legSpread} y2={46 - squatDrop} stroke={bottomColor} strokeWidth="7" strokeLinecap="round" />
          <circle cx={legSpread} cy={47 - squatDrop} r={4.5} fill={shoeColor} stroke={ink} strokeWidth="1.2" />
          {/* Torso */}
          <rect x={-12} y={-10} width={24} height={28} rx={8} fill={topColor} stroke={ink} strokeWidth="1.8" />
          {/* Moving Arms */}
          <line x1={-11} y1={-4} x2={lHandX} y2={lHandY} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
          <line x1={11} y1={-4} x2={rHandX} y2={rHandY} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
          {/* Head */}
          {renderHead(0, -23)}
          {/* Moving Dumbbells or Barbell attached cleanly to hands! */}
          {holdsDumbbells && !isResting && (
            <>
              {renderDumbbell(lHandX, lHandY)}
              {renderDumbbell(rHandX, rHandY)}
            </>
          )}
          {(rigKind === 'barbell-squat' || rigKind === 'smith-machine') && !isResting && renderBarbell(0, -10, 96)}
        </g>

        {/* Celebration Stars on Set/Workout Completion */}
        {isCelebrating && (
          <g>
            <text x={52} y={48} fontSize="16">✨</text>
            <text x={118} y={48} fontSize="16">🏆</text>
          </g>
        )}
      </g>
    );
  };

  if (inWorld) {
    const sc = inWorld.scale ?? 1.05;
    return (
      <g transform={`translate(${inWorld.x - 90 * sc}, ${inWorld.y - 140 * sc}) scale(${sc})`}>
        {/* Soft highlight glow beneath active exercising Sriya */}
        <ellipse cx={90} cy={142} rx={54} ry={14} fill="#FF9FCB" opacity="0.28" />
        {renderArticulatedScene()}
      </g>
    );
  }

  return (
    <svg viewBox="0 0 180 156" className="w-full h-36 rounded-2xl bg-gradient-to-b from-[#F5F1FF] via-[#FFF6FA] to-[#EBF6FF] border border-[#FFE0EE] pixel-crisp">
      <ellipse cx={90} cy={142} rx={62} ry={10} fill="#CBD5E8" opacity="0.45" />
      {renderArticulatedScene()}
    </svg>
  );
};
