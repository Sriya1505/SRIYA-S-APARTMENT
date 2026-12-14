import React from 'react';
import { MessageCircle, Sparkles, X } from 'lucide-react';
import { CityGymZoneId } from './WorkoutController';

export interface GymTrainerSpec {
  id: string;
  name: string;
  title: string;
  isOwner?: boolean;
  zone: CityGymZoneId;
  x: number;
  y: number;
  hairColor: string;
  outfitColor: string;
  accentColor: string;
  skinTone: string;
  propType: 'clipboard' | 'whistle' | 'yoga-scroll';
  greeting: string;
  dialogues?: { label: string; quote: string }[];
  routines?: {
    name: string;
    focus: string;
    duration: string;
    steps: string;
    startMachineId: string;
  }[];
  tips: {
    exercise: string;
    machineId: string;
    instruction: string;
  }[];
}

export interface GymMemberAgent {
  id: string;
  name: string;
  hairColor: string;
  outfitColor: string;
  accentColor: string;
  skinTone: string;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  patrolX: number;
  patrolY: number;
  facingLeft: boolean;
  mode: 'working-out' | 'walking' | 'idle' | 'resting' | 'drinking';
  workoutStyle: 'cycling' | 'running' | 'lifting' | 'rowing' | 'yoga' | 'squatting';
  occupiedMachineId?: string;
  timerSec: number;
  stepPhase: number;
}

export const GYM_TRAINERS: GymTrainerSpec[] = [
  {
    id: 'trainer-khalid',
    name: 'KHALID',
    title: 'Owner & Head Trainer · CAMEL CREW GYM',
    isOwner: true,
    zone: 'reception',
    x: 472,
    y: 634,
    hairColor: '#191C24',
    outfitColor: '#1D222B',
    accentColor: '#C9A66B',
    skinTone: '#D9A782',
    propType: 'clipboard',
    greeting:
      "Welcome to Camel Crew Gym! I'm Khalid, the owner and your head trainer. Ready for today's workout?",
    dialogues: [
      { label: 'Welcome', quote: 'Welcome to Camel Crew Gym! Every zone here is designed for focused, comfortable training.' },
      { label: 'Ready to Train', quote: "I'm Khalid, your trainer. Ready for today's workout? Pick any machine or routine below!" },
      { label: 'Warm-Up', quote: "Let's start with a warm-up — 5 minutes on the treadmill or mobility stretches in the functional zone." },
      { label: 'Motivation', quote: 'Great work, keep going! Smooth, controlled reps build lasting strength.' },
      { label: 'Hydration', quote: 'Remember to stay hydrated! Fresh chilled water and clean towels are right by reception.' },
    ],
    routines: [
      {
        name: "Khalid's Energizing Warm-Up & Cardio",
        focus: 'Left Side · Cardio Zone',
        duration: '15–20 min',
        steps: '5 min Treadmill Walk (4.8 km/h) → 8 min Stationary Bike → 5 min Rowing (60s rest)',
        startMachineId: 'treadmill',
      },
      {
        name: "Khalid's Balanced Strength Split",
        focus: 'Right Side · Strength Zone',
        duration: '30 min',
        steps: '3×10 Dumbbell Curls → 3×10 Lat Pulldown → 3×12 Leg Press → 3×10 Chest Press (60–90s rest)',
        startMachineId: 'dumbbell-rack',
      },
      {
        name: "Khalid's Functional Mobility & Recovery",
        focus: 'Center/Back · Functional Zone',
        duration: '20 min',
        steps: '3×12 Kettlebell Swings → Resistance Band Pull-Aparts → 8 min Yoga & Foam Rolling',
        startMachineId: 'yoga-mats',
      },
    ],
    tips: [
      {
        exercise: 'Cardio Warm-Up · Motorized Treadmill',
        machineId: 'treadmill',
        instruction:
          'Start at 4.5–5.5 km/h for 3–5 minutes with relaxed shoulders before increasing speed or incline.',
      },
      {
        exercise: 'Lower Body · Squat Rack & Leg Press',
        machineId: 'squat-rack',
        instruction:
          '3 sets of 8–12 controlled reps with 90s rest. Keep heels planted and brace your core throughout.',
      },
      {
        exercise: 'Upper Body · Lat Pulldown & Chest Press',
        machineId: 'lat-pulldown',
        instruction:
          '3 sets of 10–12 reps with 60s rest. Focus on smooth tempo without swinging the weight stack.',
      },
      {
        exercise: 'Core & Recovery · Functional Studio',
        machineId: 'kettlebells',
        instruction:
          'Finish every workout with 5 minutes of stretching or foam rolling in our functional training zone.',
      },
    ],
  },
  {
    id: 'trainer-rhea',
    name: 'Coach Rhea',
    title: 'Cardio & Conditioning Specialist',
    zone: 'cardio',
    x: 710,
    y: 634,
    hairColor: '#3E2723',
    outfitColor: '#FF6FAD',
    accentColor: '#FFE6F2',
    skinTone: '#F8D4BD',
    propType: 'whistle',
    greeting:
      'Welcome to the Cardio Zone, Sriya! Start with a light 3-minute warm-up walk before ramping speed or incline.',
    tips: [
      {
        exercise: 'Treadmill Incline Walk',
        machineId: 'treadmill',
        instruction:
          'Try 4.8–5.5 km/h at 6–10% incline with tall posture and relaxed shoulders instead of holding the side rails.',
      },
      {
        exercise: 'Studio Spin Intervals',
        machineId: 'spin-bike',
        instruction:
          'Keep a slight knee bend at the bottom of the stroke and alternate 60s moderate cadence with 30s higher resistance.',
      },
      {
        exercise: 'Ergometer Rowing Form',
        machineId: 'rowing-machine',
        instruction:
          'Think Legs → Hips → Arms on the drive, then reverse Arms → Hips → Legs smoothly on the recovery.',
      },
    ],
  },
  {
    id: 'trainer-vikram',
    name: 'Coach Vikram',
    title: 'Strength & Form Coach',
    zone: 'strength',
    x: 2855,
    y: 632,
    hairColor: '#1E254D',
    outfitColor: '#5BA4E6',
    accentColor: '#D9EEFF',
    skinTone: '#E8B899',
    propType: 'clipboard',
    greeting:
      'Great to see you in the Strength Zone! Controlled tempo and full range of motion beat rushing heavy reps every time.',
    tips: [
      {
        exercise: 'Squat Rack & Smith Squats',
        machineId: 'squat-rack',
        instruction:
          'Brace your core, keep heels grounded, and drive knees smoothly in line with toes.',
      },
      {
        exercise: 'Lat Pulldown Technique',
        machineId: 'lat-pulldown',
        instruction:
          'Pull elbows down toward your sides while lifting your chest slightly — avoid leaning far back.',
      },
      {
        exercise: 'Hip Thrust Bench Setup',
        machineId: 'hip-thrust-bench',
        instruction:
          'Position lower shoulder blades on the bench edge with vertical shins at the top squeeze.',
      },
    ],
  },
  {
    id: 'trainer-meera',
    name: 'Coach Meera',
    title: 'Yoga, Pilates & Mobility Guide',
    zone: 'yoga',
    x: 1987,
    y: 632,
    hairColor: '#4A2C2A',
    outfitColor: '#8E6DE0',
    accentColor: '#F3EBFF',
    skinTone: '#F2C5A8',
    propType: 'yoga-scroll',
    greeting:
      'Take a slow breath in, Sriya. Recovery and mobility are just as valuable as your cardio and strength sets.',
    tips: [
      {
        exercise: 'Surya Namaskar Yoga Flow',
        machineId: 'yoga-mats',
        instruction:
          'Coordinate each stretch with calm nasal breathing and pause whenever you need balance.',
      },
      {
        exercise: 'Foam Roller Recovery',
        machineId: 'foam-rollers',
        instruction:
          'Roll smoothly over quads, calves, and upper back for 30–45 seconds per area, avoiding direct joint pressure.',
      },
      {
        exercise: 'Mindful Breath Meditation',
        machineId: 'meditation-cushions',
        instruction:
          'Try 4-second inhale, 4-second gentle hold, and 6-second exhale on the meditation cushions.',
      },
    ],
  },
];

export function createInitialGymMembers(): GymMemberAgent[] {
  return [
    {
      id: 'mem-ananya',
      name: 'Ananya',
      hairColor: '#3A231E',
      outfitColor: '#A8D8FF',
      accentColor: '#FFFDF9',
      skinTone: '#F6CFB6',
      x: 974,
      y: 576,
      homeX: 974,
      homeY: 576,
      patrolX: 1020,
      patrolY: 636,
      facingLeft: false,
      mode: 'working-out',
      workoutStyle: 'cycling',
      occupiedMachineId: 'spin-bike',
      timerSec: 7,
      stepPhase: 0,
    },
    {
      id: 'mem-kabir',
      name: 'Kabir',
      hairColor: '#222638',
      outfitColor: '#7CE0B8',
      accentColor: '#E9FFF4',
      skinTone: '#E6B696',
      x: 2524,
      y: 582,
      homeX: 2524,
      homeY: 582,
      patrolX: 2580,
      patrolY: 636,
      facingLeft: false,
      mode: 'working-out',
      workoutStyle: 'lifting',
      occupiedMachineId: 'dumbbell-rack',
      timerSec: 6,
      stepPhase: 1,
    },
    {
      id: 'mem-zoya',
      name: 'Zoya',
      hairColor: '#5B3328',
      outfitColor: '#FF9FCB',
      accentColor: '#FFF0F7',
      skinTone: '#F4C8AC',
      x: 822,
      y: 758,
      homeX: 822,
      homeY: 758,
      patrolX: 760,
      patrolY: 806,
      facingLeft: false,
      mode: 'working-out',
      workoutStyle: 'rowing',
      occupiedMachineId: 'rowing-machine',
      timerSec: 8,
      stepPhase: 2,
    },
    {
      id: 'mem-dev',
      name: 'Dev',
      hairColor: '#2B2233',
      outfitColor: '#CDBBFF',
      accentColor: '#F3EBFF',
      skinTone: '#E9BB9C',
      x: 1324,
      y: 754,
      homeX: 1324,
      homeY: 754,
      patrolX: 1386,
      patrolY: 642,
      facingLeft: true,
      mode: 'working-out',
      workoutStyle: 'squatting',
      occupiedMachineId: 'kettlebells',
      timerSec: 5,
      stepPhase: 3,
    },
    {
      id: 'mem-tara',
      name: 'Tara',
      hairColor: '#4B2E26',
      outfitColor: '#FFB3D9',
      accentColor: '#FFF8F5',
      skinTone: '#F5CBB1',
      x: 1908,
      y: 576,
      homeX: 1908,
      homeY: 576,
      patrolX: 1932,
      patrolY: 636,
      facingLeft: false,
      mode: 'working-out',
      workoutStyle: 'yoga',
      occupiedMachineId: 'yoga-mats',
      timerSec: 9,
      stepPhase: 0,
    },
  ];
}

export function stepGymMembers(
  members: GymMemberAgent[],
  dtSec: number,
  sriyaOccupiedMachineId?: string | null
): GymMemberAgent[] {
  return members.map((m) => {
    const nextStep = m.stepPhase + dtSec * (m.mode === 'working-out' ? 6 : m.mode === 'walking' ? 7 : 2);
    const nextTimer = m.timerSec - dtSec;

    // Prevent two characters from occupying the same equipment simultaneously!
    if (sriyaOccupiedMachineId && m.occupiedMachineId === sriyaOccupiedMachineId && m.mode === 'working-out') {
      return {
        ...m,
        x: m.patrolX,
        y: m.patrolY,
        mode: 'drinking',
        timerSec: 5,
        stepPhase: nextStep,
      };
    }

    if (m.mode === 'walking') {
      const goingHome = m.timerSec <= 2.5 && (!sriyaOccupiedMachineId || m.occupiedMachineId !== sriyaOccupiedMachineId);
      const targetX = goingHome ? m.homeX : m.patrolX;
      const targetY = goingHome ? m.homeY : m.patrolY;
      const dx = targetX - m.x;
      const dy = targetY - m.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) {
        return {
          ...m,
          x: targetX,
          y: targetY,
          mode: goingHome ? 'working-out' : 'drinking',
          timerSec: goingHome ? 8 : 3.2,
          stepPhase: nextStep,
        };
      }
      const stepDist = Math.min(dist, 54 * dtSec);
      return {
        ...m,
        x: m.x + (dx / dist) * stepDist,
        y: m.y + (dy / dist) * stepDist,
        facingLeft: dx < -0.5,
        stepPhase: nextStep,
      };
    }

    if (nextTimer <= 0) {
      if (m.mode === 'working-out') {
        return { ...m, mode: 'resting', timerSec: 2.8, stepPhase: nextStep };
      }
      if (m.mode === 'resting') {
        return { ...m, mode: 'walking', timerSec: 5.5, stepPhase: nextStep };
      }
      if (m.mode === 'drinking' || m.mode === 'idle') {
        if (sriyaOccupiedMachineId && m.occupiedMachineId === sriyaOccupiedMachineId) {
          return { ...m, mode: 'resting', timerSec: 3.5, stepPhase: nextStep };
        }
        return { ...m, mode: 'walking', timerSec: 2.0, stepPhase: nextStep };
      }
    }

    return {
      ...m,
      timerSec: nextTimer,
      stepPhase: nextStep,
    };
  });
}

interface GymTrainerSpriteProps {
  trainer: GymTrainerSpec;
  isNearest: boolean;
  animTick: number;
  onTalk: (trainer: GymTrainerSpec) => void;
}

export const GymTrainerSprite: React.FC<GymTrainerSpriteProps> = ({
  trainer,
  isNearest,
  animTick,
  onTalk,
}) => {
  const bob = animTick % 2 === 0 ? 0 : -1.5;
  return (
    <g
      transform={`translate(${trainer.x}, ${trainer.y})`}
      onClick={(e) => {
        e.stopPropagation();
        onTalk(trainer);
      }}
      style={{ cursor: 'pointer' }}
    >
      {/* Floor shadow */}
      <ellipse cx="0" cy="4" rx="16" ry="5" fill="#1E254D" opacity="0.22" />
      {/* Legs & trainers */}
      <rect x="-8" y="-14" width="6" height="14" rx="2" fill="#303B60" />
      <rect x="2" y="-14" width="6" height="14" rx="2" fill="#303B60" />
      <rect x="-9" y="-2" width="8" height="4" rx="1.5" fill="#FFFFFF" stroke="#303B60" strokeWidth="1" />
      <rect x="1" y="-2" width="8" height="4" rx="1.5" fill="#FFFFFF" stroke="#303B60" strokeWidth="1" />
      {/* Athletic Coach Jacket */}
      <rect x="-11" y={-34 + bob} width="22" height="21" rx="5" fill={trainer.outfitColor} stroke="#303B60" strokeWidth="1.6" />
      <rect x="-4" y={-33 + bob} width="8" height="19" fill={trainer.accentColor} />
      {/* Arms & Prop */}
      <rect x="-16" y={-31 + bob} width="5" height="14" rx="2.5" fill={trainer.skinTone} stroke="#303B60" strokeWidth="1.2" />
      <rect x="11" y={-31 + bob} width="5" height="14" rx="2.5" fill={trainer.skinTone} stroke="#303B60" strokeWidth="1.2" />
      {trainer.propType === 'clipboard' && (
        <rect x="12" y={-24 + bob} width="8" height="10" rx="1.5" fill="#FFFDF9" stroke="#303B60" strokeWidth="1.2" />
      )}
      {trainer.propType === 'whistle' && (
        <circle cx="0" cy={-26 + bob} r="2.2" fill="#FFE082" stroke="#303B60" strokeWidth="1" />
      )}
      {trainer.propType === 'yoga-scroll' && (
        <rect x="12" y={-27 + bob} width="5" height="13" rx="2.5" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
      )}
      {/* Head & Hair */}
      <rect x="-10" y={-53 + bob} width="20" height="19" rx="7" fill={trainer.skinTone} stroke="#303B60" strokeWidth="1.6" />
      <path d={`M -11 ${-45 + bob} Q 0 ${-58 + bob} 11 ${-45 + bob} L 11 ${-51 + bob} Q 0 ${-59 + bob} -11 ${-51 + bob} Z`} fill={trainer.hairColor} />
      <rect x="-10" y={-55 + bob} width="20" height="8" rx="4" fill={trainer.hairColor} />
      {/* Eyes & smile */}
      <rect x="-5" y={-44 + bob} width="2.4" height="3" rx="1" fill="#1E254D" />
      <rect x="2.6" y={-44 + bob} width="2.4" height="3" rx="1" fill="#1E254D" />
      <line x1="-2" y1={-38 + bob} x2="2" y2={-38 + bob} stroke="#C96A7A" strokeWidth="1.3" strokeLinecap="round" />

      {/* Clean trainer tag only when nearby (zero overlapping speech bubbles!) */}
      <rect
        x={trainer.isOwner ? -58 : -36}
        y="8"
        width={trainer.isOwner ? 116 : 72}
        height="15"
        rx="7.5"
        fill={trainer.isOwner ? '#1D222B' : '#252C38'}
        stroke={trainer.isOwner ? '#C9A66B' : 'none'}
        strokeWidth={trainer.isOwner ? 1.4 : 0}
        opacity="0.94"
      />
      <text x="0" y="18.2" textAnchor="middle" fill={trainer.isOwner ? '#F3DFB8' : '#F7F2E8'} fontFamily="'Silkscreen', monospace" fontSize="6">
        {trainer.isOwner ? '★ KHALID · OWNER' : trainer.name.toUpperCase()}
      </text>

      {isNearest && (
        <g style={{ pointerEvents: 'none' }}>
          <rect x="-92" y="-82" width="184" height="22" rx="11" fill="#1D222B" stroke="#C9A66B" strokeWidth="1.8" />
          <text x="0" y="-68" textAnchor="middle" fill="#F7F2E8" fontFamily="'Silkscreen', monospace" fontSize="6.6">
            {trainer.isOwner ? 'TALK TO KHALID (TRAINER)' : `TALK TO ${trainer.name.toUpperCase()}`}
          </text>
        </g>
      )}
    </g>
  );
};

interface GymMemberSpriteProps {
  member: GymMemberAgent;
}

export const GymMemberSprite: React.FC<GymMemberSpriteProps> = ({ member }) => {
  const phase = Math.floor(member.stepPhase) % 4;
  const workoutBob =
    member.mode === 'working-out'
      ? member.workoutStyle === 'running'
        ? [0, -3, -1, -3][phase]
        : member.workoutStyle === 'lifting'
        ? [0, -1, -2, -1][phase]
        : member.workoutStyle === 'yoga'
        ? [0, -1, -1, 0][phase]
        : [0, -1, 0, 1][phase]
      : member.mode === 'walking'
      ? phase % 2 === 0
        ? 0
        : -2
      : 0;
  const armLift =
    member.mode === 'working-out' && (member.workoutStyle === 'lifting' || member.workoutStyle === 'yoga')
      ? phase === 1 || phase === 2
        ? -8
        : -2
      : 0;

  return (
    <g transform={`translate(${member.x}, ${member.y})`} style={{ pointerEvents: 'none' }}>
      <ellipse cx="0" cy="4" rx="14" ry="4.5" fill="#1E254D" opacity="0.2" />
      {/* Legs */}
      <rect x="-7" y={-13 + (member.mode === 'walking' && phase % 2 === 0 ? -2 : 0)} width="5" height="13" rx="2" fill="#303B60" />
      <rect x="2" y={-13 + (member.mode === 'walking' && phase % 2 === 1 ? -2 : 0)} width="5" height="13" rx="2" fill="#303B60" />
      {/* Activewear Torso */}
      <rect x="-9.5" y={-31 + workoutBob} width="19" height="19" rx="5" fill={member.outfitColor} stroke="#303B60" strokeWidth="1.5" />
      {/* Arms */}
      <rect x="-14" y={-29 + workoutBob + armLift} width="4.5" height="13" rx="2" fill={member.skinTone} stroke="#303B60" strokeWidth="1.1" />
      <rect x="9.5" y={-29 + workoutBob + armLift} width="4.5" height="13" rx="2" fill={member.skinTone} stroke="#303B60" strokeWidth="1.1" />
      {/* Small dumbbell prop if lifting */}
      {member.mode === 'working-out' && member.workoutStyle === 'lifting' && (
        <>
          <rect x="-17" y={-19 + workoutBob + armLift} width="8" height="4" rx="1.5" fill="#FF6FAD" />
          <rect x="9" y={-19 + workoutBob + armLift} width="8" height="4" rx="1.5" fill="#FF6FAD" />
        </>
      )}
      {member.mode === 'drinking' && (
        <rect x="11" y={-36 + workoutBob} width="5" height="11" rx="2" fill="#75BDF5" stroke="#303B60" strokeWidth="1" />
      )}
      {/* Head */}
      <rect x="-9" y={-49 + workoutBob} width="18" height="18" rx="6" fill={member.skinTone} stroke="#303B60" strokeWidth="1.5" />
      <rect x="-9" y={-51 + workoutBob} width="18" height="7" rx="3.5" fill={member.hairColor} />
      <rect x="-4.5" y={-41 + workoutBob} width="2.2" height="2.6" rx="1" fill="#1E254D" />
      <rect x="2.3" y={-41 + workoutBob} width="2.2" height="2.6" rx="1" fill="#1E254D" />
    </g>
  );
};

interface TrainerDialogueModalProps {
  trainer: GymTrainerSpec;
  onGoToMachine: (machineId: string) => void;
  onClose: () => void;
}

export const TrainerDialogueModal: React.FC<TrainerDialogueModalProps> = ({
  trainer,
  onGoToMachine,
  onClose,
}) => {
  const [activeQuote, setActiveQuote] = React.useState(trainer.greeting);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141820]/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] rounded-3xl bg-gradient-to-br from-[#FAF6EE] via-[#FFFDF9] to-[#F3EDE2] border-2 border-[#C9A66B] shadow-2xl overflow-hidden flex flex-col text-[#1D222B]"
      >
        <div className="px-5 py-3.5 bg-[#1D222B] text-[#FAF6EE] border-b border-[#C9A66B]/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl border-2 border-[#C9A66B] flex items-center justify-center text-[#F3DFB8] shadow-sm"
              style={{ backgroundColor: trainer.outfitColor }}
            >
              <MessageCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-pixel text-xs text-[#F3DFB8]">
                {trainer.isOwner ? '★ KHALID · OWNER & HEAD TRAINER' : trainer.name}
              </h3>
              <p className="text-[11px] text-[#D7CEBF]">{trainer.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close trainer chat"
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="p-3.5 rounded-2xl bg-white border border-[#DFC088] text-xs font-medium leading-relaxed shadow-sm">
            &ldquo;{activeQuote}&rdquo;
          </div>

          {/* Interactive Coaching Prompts for KHALID */}
          {trainer.dialogues && trainer.dialogues.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {trainer.dialogues.map((d) => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => setActiveQuote(d.quote)}
                  className="px-3 py-1.5 rounded-xl bg-[#1D222B] hover:bg-[#2F3747] text-[#F3DFB8] font-pixel text-[7.5px] transition"
                >
                  💬 {d.label.toUpperCase()}
                </button>
              ))}
            </div>
          )}

          {/* Personalized Workout Routines (Sets, Reps & Rest Periods) */}
          {trainer.routines && trainer.routines.length > 0 && (
            <div className="space-y-2">
              <p className="font-pixel text-[9px] text-[#9A7A42] flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> KHALID&apos;S PERSONALIZED WORKOUT ROUTINES
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {trainer.routines.map((rt) => (
                  <div
                    key={rt.name}
                    className="p-3 rounded-2xl bg-white border border-[#E5DAC6] flex flex-col justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#1D222B]">{rt.name}</p>
                      <p className="text-[10px] font-semibold text-[#9A7A42] mt-0.5">
                        {rt.focus} · {rt.duration}
                      </p>
                      <p className="text-[10px] text-[#4E5668] mt-1 leading-snug">{rt.steps}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onGoToMachine(rt.startMachineId);
                        onClose();
                      }}
                      className="w-full py-1.5 rounded-xl bg-[#C9A66B] hover:bg-[#b59256] text-[#1D222B] font-pixel text-[7.5px]"
                    >
                      START ROUTINE ▶
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <p className="font-pixel text-[9px] text-[#9A7A42] flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> MACHINE GUIDANCE &amp; FORM INSTRUCTIONS
            </p>
            {trainer.tips.map((tip) => (
              <div
                key={tip.exercise}
                className="p-3 rounded-2xl bg-white border border-[#E5DAC6] flex items-start justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-[#1D222B]">{tip.exercise}</p>
                  <p className="text-[11px] text-[#4E5668] leading-snug">{tip.instruction}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onGoToMachine(tip.machineId);
                    onClose();
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-[#1D222B] hover:bg-[#2F3747] text-[#F3DFB8] font-pixel text-[8px] shrink-0 transition"
                >
                  GO TRY ▶
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
