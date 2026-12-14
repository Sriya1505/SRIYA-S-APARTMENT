import React, { useEffect, useState } from 'react';
import { ExerciseAnimKind } from './camelCrewLibraryData';

interface CamelCrewExerciseAnimatorProps {
  animKind: ExerciseAnimKind;
  exerciseName: string;
  playing: boolean;
}

/**
 * Animated SVG exercise form demonstration rendered inside CAMEL CREW GYM's
 * Interactive Workout Mode (Dark Navy, Champagne Gold & Soft Pastel style).
 */
export const CamelCrewExerciseAnimator: React.FC<CamelCrewExerciseAnimatorProps> = ({
  animKind,
  exerciseName,
  playing,
}) => {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => p + dt * 2.7);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const s = (Math.sin(phase) + 1) / 2; // 0..1 smooth cycle
  const wave = Math.sin(phase); // -1..1

  const renderFigure = () => {
    switch (animKind) {
      case 'press': {
        const lift = -s * 24;
        return (
          <g>
            {/* Bench / Equipment Frame */}
            <rect x="64" y="138" width="132" height="12" rx="5" fill="#2A3148" stroke="#DFC088" strokeWidth="2" />
            <rect x="76" y="150" width="8" height="22" fill="#DFC088" />
            <rect x="176" y="150" width="8" height="22" fill="#DFC088" />
            {/* Athlete Supine / Pressing */}
            <rect x="86" y="122" width="76" height="16" rx="8" fill="#FF9FCB" stroke="#141828" strokeWidth="1.8" />
            <circle cx="76" cy="126" r="12" fill="#F6D1B8" stroke="#141828" strokeWidth="1.8" />
            {/* Pressing Arms & Barbell */}
            <line x1="112" y1="122" x2="112" y2={98 + lift} stroke="#F6D1B8" strokeWidth="7" strokeLinecap="round" />
            <line x1="142" y1="122" x2="142" y2={98 + lift} stroke="#F6D1B8" strokeWidth="7" strokeLinecap="round" />
            <line x1="78" y1={94 + lift} x2="176" y2={94 + lift} stroke="#DFC088" strokeWidth="4.5" strokeLinecap="round" />
            <rect x="74" y={82 + lift} width="10" height="24" rx="3" fill="#75BDF5" stroke="#141828" strokeWidth="1.5" />
            <rect x="170" y={82 + lift} width="10" height="24" rx="3" fill="#75BDF5" stroke="#141828" strokeWidth="1.5" />
          </g>
        );
      }
      case 'pull': {
        const pullY = s * 28;
        return (
          <g>
            {/* Overhead Cable / Pulldown Frame */}
            <rect x="124" y="24" width="12" height="148" fill="#2A3148" stroke="#DFC088" strokeWidth="2" />
            <line x1="130" y1="28" x2="130" y2={58 + pullY} stroke="#DFC088" strokeWidth="2.5" />
            <line x1="88" y1={58 + pullY} x2="172" y2={58 + pullY} stroke="#A8D8FF" strokeWidth="4.5" strokeLinecap="round" />
            {/* Seated Athlete */}
            <rect x="96" y="144" width="68" height="10" rx="4" fill="#DFC088" />
            <rect x="116" y="102" width="28" height="42" rx="10" fill="#75BDF5" stroke="#141828" strokeWidth="1.8" />
            <circle cx="130" cy="86" r="13" fill="#F6D1B8" stroke="#141828" strokeWidth="1.8" />
            {/* Pulling Arms */}
            <polyline points={`116,108 ${96},${86 + pullY * 0.5} 96,${58 + pullY}`} fill="none" stroke="#F6D1B8" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={`144,108 ${164},${86 + pullY * 0.5} 164,${58 + pullY}`} fill="none" stroke="#F6D1B8" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      }
      case 'curl': {
        const curlAngle = s * 30;
        return (
          <g>
            {/* Standing Athlete */}
            <rect x="118" y="128" width="10" height="42" rx="4" fill="#2A3148" />
            <rect x="132" y="128" width="10" height="42" rx="4" fill="#2A3148" />
            <rect x="114" y="80" width="32" height="48" rx="10" fill="#FF9FCB" stroke="#141828" strokeWidth="1.8" />
            <circle cx="130" cy="62" r="14" fill="#F6D1B8" stroke="#141828" strokeWidth="1.8" />
            {/* Curling Arms + Dumbbells */}
            <polyline points={`114,88 104,116 ${96},${126 - curlAngle}`} fill="none" stroke="#F6D1B8" strokeWidth="6.5" strokeLinecap="round" />
            <polyline points={`146,88 156,116 ${164},${126 - curlAngle}`} fill="none" stroke="#F6D1B8" strokeWidth="6.5" strokeLinecap="round" />
            <rect x="86" y={121 - curlAngle} width="18" height="9" rx="4" fill="#DFC088" stroke="#141828" strokeWidth="1.4" />
            <rect x="156" y={121 - curlAngle} width="18" height="9" rx="4" fill="#DFC088" stroke="#141828" strokeWidth="1.4" />
          </g>
        );
      }
      case 'squat':
      case 'hinge': {
        const drop = s * 28;
        return (
          <g>
            {/* Barbell across shoulders */}
            <line x1="76" y1={78 + drop} x2="184" y2={78 + drop} stroke="#DFC088" strokeWidth="4.5" strokeLinecap="round" />
            <rect x="70" y={66 + drop} width="10" height="24" rx="3" fill="#FF85B8" stroke="#141828" strokeWidth="1.5" />
            <rect x="180" y={66 + drop} width="10" height="24" rx="3" fill="#FF85B8" stroke="#141828" strokeWidth="1.5" />
            {/* Legs bending smoothly */}
            <polyline points={`120,${124 + drop} ${104 - s * 8},${146 + drop * 0.35} 112,172`} fill="none" stroke="#2A3148" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={`140,${124 + drop} ${156 + s * 8},${146 + drop * 0.35} 148,172`} fill="none" stroke="#2A3148" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            {/* Torso & Head */}
            <rect x="114" y={78 + drop} width="32" height="46" rx="10" fill="#7CE0B8" stroke="#141828" strokeWidth="1.8" />
            <circle cx="130" cy={60 + drop} r="14" fill="#F6D1B8" stroke="#141828" strokeWidth="1.8" />
          </g>
        );
      }
      case 'core': {
        const crunch = s * 16;
        return (
          <g>
            <rect x="48" y="156" width="164" height="10" rx="5" fill="#CDBBFF" stroke="#DFC088" strokeWidth="1.5" />
            {/* Plank / Crunch motion */}
            <line x1="80" y1={142 - crunch * 0.7} x2="148" y2={146 - crunch * 0.25} stroke="#FF9FCB" strokeWidth="14" strokeLinecap="round" />
            <line x1="148" y1="146" x2="190" y2={148 - crunch * 0.4} stroke="#2A3148" strokeWidth="9" strokeLinecap="round" />
            <circle cx="72" cy={132 - crunch * 0.9} r="12" fill="#F6D1B8" stroke="#141828" strokeWidth="1.8" />
          </g>
        );
      }
      case 'cardio-run':
      case 'cardio-jump': {
        const bounce = Math.abs(wave) * (animKind === 'cardio-jump' ? 22 : 10);
        const stride = wave * 16;
        return (
          <g>
            <rect x="52" y="164" width="156" height="10" rx="5" fill="#2A3148" stroke="#DFC088" strokeWidth="1.5" />
            <line x1="126" y1={124 - bounce} x2={126 - stride} y2={164 - bounce * 0.5} stroke="#2A3148" strokeWidth="8.5" strokeLinecap="round" />
            <line x1="134" y1={124 - bounce} x2={134 + stride} y2={164 - bounce * 0.5} stroke="#2A3148" strokeWidth="8.5" strokeLinecap="round" />
            <rect x="116" y={78 - bounce} width="28" height="46" rx="10" fill="#5BA4E6" stroke="#141828" strokeWidth="1.8" />
            <line x1="116" y1={90 - bounce} x2={100 + stride * 0.6} y2={112 - bounce} stroke="#F6D1B8" strokeWidth="6" strokeLinecap="round" />
            <line x1="144" y1={90 - bounce} x2={160 - stride * 0.6} y2={112 - bounce} stroke="#F6D1B8" strokeWidth="6" strokeLinecap="round" />
            <circle cx="130" cy={60 - bounce} r="13.5" fill="#F6D1B8" stroke="#141828" strokeWidth="1.8" />
          </g>
        );
      }
      case 'cardio-cycle': {
        const pedalX = 136 + Math.cos(phase * 2) * 14;
        const pedalY = 148 + Math.sin(phase * 2) * 14;
        return (
          <g>
            <circle cx="176" cy="148" r="22" fill="none" stroke="#DFC088" strokeWidth="4" />
            <line x1="94" y1="122" x2="176" y2="148" stroke="#A8D8FF" strokeWidth="5" />
            <line x1="164" y1="92" x2="176" y2="148" stroke="#A8D8FF" strokeWidth="5" />
            <line x1="106" y1="118" x2={pedalX} y2={pedalY} stroke="#2A3148" strokeWidth="8" strokeLinecap="round" />
            <rect x="96" y="76" width="28" height="42" rx="10" fill="#FF85B8" stroke="#141828" strokeWidth="1.8" />
            <line x1="120" y1="88" x2="162" y2="94" stroke="#F6D1B8" strokeWidth="6" strokeLinecap="round" />
            <circle cx="116" cy="60" r="13" fill="#F6D1B8" stroke="#141828" strokeWidth="1.8" />
          </g>
        );
      }
      case 'functional': {
        const swing = s * 36;
        return (
          <g>
            <rect x="116" y="128" width="10" height="42" rx="4" fill="#2A3148" />
            <rect x="134" y="128" width="10" height="42" rx="4" fill="#2A3148" />
            <rect x="114" y="82" width="32" height="46" rx="10" fill="#9B82E8" stroke="#141828" strokeWidth="1.8" />
            <circle cx="130" cy="64" r="13.5" fill="#F6D1B8" stroke="#141828" strokeWidth="1.8" />
            <line x1="142" y1="92" x2={164 + swing * 0.4} y2={122 - swing} stroke="#F6D1B8" strokeWidth="6.5" strokeLinecap="round" />
            <circle cx={170 + swing * 0.4} cy={124 - swing} r="11" fill="#DFC088" stroke="#141828" strokeWidth="1.8" />
          </g>
        );
      }
      case 'stretch':
      case 'yoga': {
        const reach = s * 14;
        return (
          <g>
            <rect x="52" y="160" width="156" height="9" rx="4.5" fill="#58C482" stroke="#DFC088" strokeWidth="1.5" />
            {/* Graceful Yoga Warrior / Breathing Reach */}
            <line x1="124" y1="124" x2="104" y2="160" stroke="#2A3148" strokeWidth="8" strokeLinecap="round" />
            <line x1="136" y1="124" x2="156" y2="160" stroke="#2A3148" strokeWidth="8" strokeLinecap="round" />
            <rect x="116" y="80" width="28" height="44" rx="10" fill="#7CE0B8" stroke="#141828" strokeWidth="1.8" />
            <line x1="116" y1="88" x2={82} y2={76 - reach} stroke="#F6D1B8" strokeWidth="6" strokeLinecap="round" />
            <line x1="144" y1="88" x2={178} y2={76 - reach} stroke="#F6D1B8" strokeWidth="6" strokeLinecap="round" />
            <circle cx="130" cy="62" r="13.5" fill="#F6D1B8" stroke="#141828" strokeWidth="1.8" />
            {/* Breathing aura ring */}
            <circle cx="130" cy="100" r={42 + s * 10} fill="none" stroke="#DFC088" strokeWidth="1.6" opacity="0.45" />
          </g>
        );
      }
    }
  };

  return (
    <div className="relative rounded-2xl bg-gradient-to-b from-[#161B2E] via-[#1D243C] to-[#131829] border-2 border-[#C9A66B]/70 overflow-hidden flex flex-col items-center justify-center p-2">
      <svg viewBox="0 0 260 190" className="w-full h-44 sm:h-48">
        {/* Studio spotlight glow */}
        <ellipse cx="130" cy="172" rx="76" ry="10" fill="#DFC088" opacity="0.14" />
        <line x1="30" y1="174" x2="230" y2="174" stroke="#C9A66B" strokeWidth="1.5" opacity="0.4" />
        {renderFigure()}
      </svg>
      <div className="w-full px-3 py-1 flex items-center justify-between text-[10px] font-bold text-[#F3DFB8] bg-[#101423]/80 rounded-xl">
        <span>FORM DEMO · {exerciseName.toUpperCase()}</span>
        <span className={playing ? 'text-[#7CE0B8]' : 'text-[#DFC088]'}>
          {playing ? '● LIVE MOTION' : '❚❚ PAUSED'}
        </span>
      </div>
    </div>
  );
};
