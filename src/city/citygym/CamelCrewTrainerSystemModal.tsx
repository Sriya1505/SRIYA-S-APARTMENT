import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Dumbbell,
  Edit3,
  Heart,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Search,
  Send,
  SkipForward,
  Sparkles,
  Timer,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { CamelCrewExerciseAnimator } from './CamelCrewExerciseAnimator';
import {
  CAMEL_CREW_EXERCISES,
  CamelCrewExercise,
  CamelCrewTrackerState,
  CompletedWorkoutLog,
  CustomRoutine,
  DifficultyLevel,
  KHALID_PROGRAMS,
  KhalidProgram,
  WORKOUT_CATEGORIES,
  WorkoutCategoryId,
  WorkoutGoal,
  getCamelCrewExercise,
  getLocalDayKey,
  loadCamelCrewTracker,
  recommendProgramByKhalid,
  saveCamelCrewTracker,
} from './camelCrewLibraryData';

export type TrainerHubTab = 'library' | 'programs' | 'khalid' | 'workout' | 'tracker';

interface CamelCrewTrainerSystemModalProps {
  initialTab?: TrainerHubTab;
  onWalkToMachine: (machineId: string, exerciseName?: string) => void;
  onWorkoutLogged: (log: CompletedWorkoutLog) => void;
  onClose: () => void;
}

interface ActiveQueueSession {
  title: string;
  category: WorkoutCategoryId | 'program' | 'custom';
  queue: { exercise: CamelCrewExercise; phaseLabel: 'Warm-Up' | 'Main Workout' | 'Cooldown' }[];
  currentIdx: number;
  currentSet: number;
  weightKg: number;
  running: boolean;
  elapsedSec: number;
  restLeftSec: number;
  completedSetsTotal: number;
  maxWeightUsed: number;
  finished: boolean;
}

const PRESET_KHALID_QUESTIONS: { label: string; question: string; reply: string }[] = [
  {
    label: 'Warm-Up Guide',
    question: 'How should I warm up before lifting?',
    reply:
      'Start every session with 5 minutes of light treadmill walking or cycling, followed by Dynamic Warm-Up and Shoulder/Hip Mobility. Warm joints lift safer and stronger!',
  },
  {
    label: 'Hydration Reminder',
    question: 'How much water should I drink while training?',
    reply:
      'Sip water steadily before your workout and take small sips during rest periods — especially in Cardio or Strength sets. Our fresh water & towel station is right beside reception!',
  },
  {
    label: 'Sets, Reps & Rest',
    question: 'How long should I rest between sets?',
    reply:
      'For heavy strength lifts (Squats, Bench, Rows): 75–90s rest. For muscle building (8–12 reps): 60–75s rest. For core & conditioning circuits: 30–45s rest.',
  },
  {
    label: 'Common Form Mistakes',
    question: 'What form mistakes should I avoid?',
    reply:
      'Avoid rushing reps with momentum, holding your breath, shrugging your shoulders, or letting knees cave in on squats. Slow 2-second lowering phases build awesome control!',
  },
  {
    label: 'Cooldown Advice',
    question: 'What should I do after finishing my workout?',
    reply:
      'Never skip your cooldown! Spend 5–8 minutes in our Stretching & Recovery zone with Hamstring, Quad, Chest stretches, Foam Rolling, or 4-4-6 Breathing Exercises.',
  },
  {
    label: 'Beginner Plan',
    question: 'Where should a beginner start at Camel Crew Gym?',
    reply:
      'Try my "Beginner Fitness" or "Full Body Workout" program! You will use guided machines, dumbbells, and core mats 3 days a week while building rock-solid form.',
  },
];

const KHALID_ENCOURAGEMENTS = [
  'Great work, Sriya! Keep your posture tall and breathing steady.',
  'Control the lowering phase — quality reps beat heavy rushed reps every time!',
  'Remember to stay hydrated! Take a quick sip of water during your rest timer.',
  'Strong focus! You are crushing today’s session at Camel Crew Gym.',
  'Keep your core braced and shoulders relaxed away from your ears!',
];

export const CamelCrewTrainerSystemModal: React.FC<CamelCrewTrainerSystemModalProps> = ({
  initialTab = 'khalid',
  onWalkToMachine,
  onWorkoutLogged,
  onClose,
}) => {
  const [tab, setTab] = useState<TrainerHubTab>(initialTab);
  const [tracker, setTracker] = useState<CamelCrewTrackerState>(() => loadCamelCrewTracker());

  // Library Filters
  const [catFilter, setCatFilter] = useState<'all' | WorkoutCategoryId>('all');
  const [search, setSearch] = useState('');
  const [equipFilter, setEquipFilter] = useState<string>('All');
  const [diffFilter, setDiffFilter] = useState<'All' | DifficultyLevel>('All');
  const [goalFilter, setGoalFilter] = useState<'All' | WorkoutGoal>('All');

  // Khalid Recommender & Chat State
  const [recGoal, setRecGoal] = useState<WorkoutGoal>('Strength');
  const [recLevel, setRecLevel] = useState<DifficultyLevel>('Beginner');
  const [recEquip, setRecEquip] = useState<KhalidProgram['equipmentFocus'] | 'Any'>('Full Gym');
  const [recDuration, setRecDuration] = useState<number>(35);
  const [chatHistory, setChatHistory] = useState<{ sender: 'khalid' | 'sriya'; text: string }[]>([
    {
      sender: 'khalid',
      text: "Welcome to Camel Crew Gym! I'm Khalid — Owner & Head Trainer. Pick your goal below for a tailored program, or ask me anything about form, warm-ups, rest, or recovery!",
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  // Interactive Workout Mode State
  const [session, setSession] = useState<ActiveQueueSession | null>(null);

  // Custom Routine Builder State (Create & Edit)
  const [editingRoutineId, setEditingRoutineId] = useState<string | null>(null);
  const [routineName, setRoutineName] = useState('');
  const [routineGoal, setRoutineGoal] = useState<WorkoutGoal>('Strength');
  const [routineExIds, setRoutineExIds] = useState<string[]>([]);
  const [routinePickSearch, setRoutinePickSearch] = useState('');

  const commitTracker = (updater: (prev: CamelCrewTrackerState) => CamelCrewTrackerState) => {
    setTracker((prev) => {
      const next = updater(prev);
      saveCamelCrewTracker(next);
      return next;
    });
  };

  // Live Workout & Rest Countdown Timer
  useEffect(() => {
    if (!session || session.finished || !session.running) return;
    const id = window.setInterval(() => {
      setSession((prev) => {
        if (!prev || prev.finished || !prev.running) return prev;
        return {
          ...prev,
          elapsedSec: prev.elapsedSec + 1,
          restLeftSec: prev.restLeftSec > 0 ? prev.restLeftSec - 1 : 0,
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [session?.running, session?.finished]);

  const equipmentOptions = useMemo(() => {
    const set = new Set<string>();
    CAMEL_CREW_EXERCISES.forEach((e) => set.add(e.equipment));
    return ['All', ...Array.from(set).sort()];
  }, []);

  const filteredExercises = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CAMEL_CREW_EXERCISES.filter((ex) => {
      if (catFilter !== 'all' && ex.category !== catFilter) return false;
      if (equipFilter !== 'All' && ex.equipment !== equipFilter) return false;
      if (diffFilter !== 'All' && ex.difficulty !== diffFilter) return false;
      if (goalFilter !== 'All' && !ex.goals.includes(goalFilter)) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q) ||
        ex.targetMuscles.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [catFilter, search, equipFilter, diffFilter, goalFilter]);

  const recommendation = useMemo(
    () =>
      recommendProgramByKhalid({
        goal: recGoal,
        level: recLevel,
        equipment: recEquip,
        maxDurationMin: recDuration,
      }),
    [recGoal, recLevel, recEquip, recDuration]
  );

  // Start Single Exercise in Interactive Workout Mode
  const startSingleExercise = (ex: CamelCrewExercise) => {
    setSession({
      title: ex.name,
      category: ex.category,
      queue: [{ exercise: ex, phaseLabel: ex.category === 'stretching' ? 'Cooldown' : 'Main Workout' }],
      currentIdx: 0,
      currentSet: 1,
      weightKg: ex.defaultWeightKg,
      running: true,
      elapsedSec: 0,
      restLeftSec: 0,
      completedSetsTotal: 0,
      maxWeightUsed: ex.defaultWeightKg,
      finished: false,
    });
    setTab('workout');
  };

  // Start Full Khalid Program (Warm-Up -> Main Workout -> Cooldown)
  const startProgram = (prog: KhalidProgram) => {
    const queue: ActiveQueueSession['queue'] = [
      ...prog.warmupIds.map((id) => getCamelCrewExercise(id)).filter((e): e is CamelCrewExercise => !!e).map((exercise) => ({ exercise, phaseLabel: 'Warm-Up' as const })),
      ...prog.mainIds.map((id) => getCamelCrewExercise(id)).filter((e): e is CamelCrewExercise => !!e).map((exercise) => ({ exercise, phaseLabel: 'Main Workout' as const })),
      ...prog.cooldownIds.map((id) => getCamelCrewExercise(id)).filter((e): e is CamelCrewExercise => !!e).map((exercise) => ({ exercise, phaseLabel: 'Cooldown' as const })),
    ];
    if (queue.length === 0) return;
    setSession({
      title: prog.name,
      category: 'program',
      queue,
      currentIdx: 0,
      currentSet: 1,
      weightKg: queue[0].exercise.defaultWeightKg,
      running: true,
      elapsedSec: 0,
      restLeftSec: 0,
      completedSetsTotal: 0,
      maxWeightUsed: queue[0].exercise.defaultWeightKg,
      finished: false,
    });
    setTab('workout');
  };

  // Start Custom Routine
  const startCustomRoutine = (rt: CustomRoutine) => {
    const queue = rt.exerciseIds
      .map((id) => getCamelCrewExercise(id))
      .filter((e): e is CamelCrewExercise => !!e)
      .map((exercise) => ({ exercise, phaseLabel: 'Main Workout' as const }));
    if (queue.length === 0) return;
    setSession({
      title: rt.name,
      category: 'custom',
      queue,
      currentIdx: 0,
      currentSet: 1,
      weightKg: queue[0].exercise.defaultWeightKg,
      running: true,
      elapsedSec: 0,
      restLeftSec: 0,
      completedSetsTotal: 0,
      maxWeightUsed: queue[0].exercise.defaultWeightKg,
      finished: false,
    });
    setTab('workout');
  };

  const finalizeSession = (finalSnap: ActiveQueueSession) => {
    const log: CompletedWorkoutLog = {
      id: `ccl-${Date.now()}`,
      dateISO: new Date().toISOString(),
      title: finalSnap.title,
      category: finalSnap.category,
      exerciseIds: finalSnap.queue.map((q) => q.exercise.id),
      setsCompleted: Math.max(1, finalSnap.completedSetsTotal),
      repsSummary: finalSnap.queue[0]?.exercise.reps ?? '10–12',
      weightKg: finalSnap.maxWeightUsed,
      durationSec: Math.max(10, finalSnap.elapsedSec),
    };
    commitTracker((prev) => ({
      ...prev,
      logs: [log, ...prev.logs],
    }));
    onWorkoutLogged(log);
  };

  const handleCompleteSet = () => {
    if (!session || session.finished) return;
    const item = session.queue[session.currentIdx];
    const nextCompletedTotal = session.completedSetsTotal + 1;
    const nextMaxW = Math.max(session.maxWeightUsed, session.weightKg);

    if (session.currentSet < item.exercise.sets) {
      setSession({
        ...session,
        currentSet: session.currentSet + 1,
        restLeftSec: item.exercise.restSec,
        completedSetsTotal: nextCompletedTotal,
        maxWeightUsed: nextMaxW,
      });
    } else if (session.currentIdx + 1 < session.queue.length) {
      const nextIdx = session.currentIdx + 1;
      const nextEx = session.queue[nextIdx].exercise;
      setSession({
        ...session,
        currentIdx: nextIdx,
        currentSet: 1,
        weightKg: nextEx.defaultWeightKg,
        restLeftSec: item.exercise.restSec,
        completedSetsTotal: nextCompletedTotal,
        maxWeightUsed: Math.max(nextMaxW, nextEx.defaultWeightKg),
      });
    } else {
      const finishedSnap: ActiveQueueSession = {
        ...session,
        running: false,
        restLeftSec: 0,
        completedSetsTotal: nextCompletedTotal,
        maxWeightUsed: nextMaxW,
        finished: true,
      };
      setSession(finishedSnap);
      finalizeSession(finishedSnap);
    }
  };

  const handleSkipExercise = () => {
    if (!session || session.finished) return;
    if (session.currentIdx + 1 < session.queue.length) {
      const nextIdx = session.currentIdx + 1;
      const nextEx = session.queue[nextIdx].exercise;
      setSession({
        ...session,
        currentIdx: nextIdx,
        currentSet: 1,
        weightKg: nextEx.defaultWeightKg,
        restLeftSec: 0,
      });
    } else {
      const finishedSnap: ActiveQueueSession = { ...session, running: false, finished: true };
      setSession(finishedSnap);
      finalizeSession(finishedSnap);
    }
  };

  const toggleFavorite = (id: string) => {
    commitTracker((prev) => ({
      ...prev,
      favoriteExerciseIds: prev.favoriteExerciseIds.includes(id)
        ? prev.favoriteExerciseIds.filter((x) => x !== id)
        : [...prev.favoriteExerciseIds, id],
    }));
  };

  const toggleTodayPlan = (id: string) => {
    commitTracker((prev) => ({
      ...prev,
      todayPlannedIds: prev.todayPlannedIds.includes(id)
        ? prev.todayPlannedIds.filter((x) => x !== id)
        : [...prev.todayPlannedIds, id],
    }));
  };

  const askKhalid = (qText: string, presetReply?: string) => {
    const trimmed = qText.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();
    const reply =
      presetReply ??
      (lower.includes('warm')
        ? 'Start with 5 minutes of treadmill walking plus Dynamic Warm-Up and Shoulder Mobility before touching heavy weights!'
        : lower.includes('water') || lower.includes('hydrat')
          ? 'Stay hydrated by sipping water between every 1–2 sets. Our chilled hydration station is right beside reception!'
          : lower.includes('glute') || lower.includes('leg')
            ? 'Check out my "Glutes & Legs" or "Legs Day" program! Hip Thrusts, Bulgarian Split Squats, and Romanian Deadlifts are unbeatable.'
            : lower.includes('fat') || lower.includes('cardio')
              ? 'Try "Cardio & Fat Loss" — combining Incline Walking, Spin Intervals, Rowing, and Mountain Climbers with steady recovery.'
              : lower.includes('chest') || lower.includes('arm') || lower.includes('back') || lower.includes('shoulder')
                ? 'Head to the Exercise Library or pick Push Day, Pull Day, Chest & Triceps, Back & Biceps, or Shoulder Day — every movement has step-by-step form instructions!'
                : 'Great question! Keep controlled form, breathe out on exertion, rest 60–90s on strength sets, and always finish with a 5-minute cooldown stretch.');

    setChatHistory((prev) => [...prev, { sender: 'sriya', text: trimmed }, { sender: 'khalid', text: reply }]);
    setChatInput('');
  };

  const saveCustomRoutine = () => {
    const nm = routineName.trim();
    if (!nm || routineExIds.length === 0) return;
    commitTracker((prev) => {
      if (editingRoutineId) {
        return {
          ...prev,
          customRoutines: prev.customRoutines.map((r) =>
            r.id === editingRoutineId
              ? { ...r, name: nm, goal: routineGoal, exerciseIds: routineExIds, updatedAt: new Date().toISOString() }
              : r
          ),
        };
      }
      return {
        ...prev,
        customRoutines: [
          { id: `cr-${Date.now()}`, name: nm, goal: routineGoal, exerciseIds: routineExIds, updatedAt: new Date().toISOString() },
          ...prev.customRoutines,
        ],
      };
    });
    setEditingRoutineId(null);
    setRoutineName('');
    setRoutineExIds([]);
  };

  // Real derived Fitness Tracker metrics (0 / empty until real workouts are completed!)
  const todayKey = getLocalDayKey(new Date().toISOString());
  const todayLogs = useMemo(() => tracker.logs.filter((l) => getLocalDayKey(l.dateISO) === todayKey), [tracker.logs, todayKey]);
  const totalDurationMin = useMemo(
    () => Math.round(tracker.logs.reduce((s, l) => s + l.durationSec, 0) / 60),
    [tracker.logs]
  );
  const totalSetsCompleted = useMemo(() => tracker.logs.reduce((s, l) => s + l.setsCompleted, 0), [tracker.logs]);

  const personalRecords = useMemo(() => {
    const map = new Map<string, { name: string; maxKg: number; dateISO: string }>();
    for (const log of tracker.logs) {
      if (log.weightKg <= 0) continue;
      const prev = map.get(log.title);
      if (!prev || log.weightKg > prev.maxKg) {
        map.set(log.title, { name: log.title, maxKg: log.weightKg, dateISO: log.dateISO });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.maxKg - a.maxKg);
  }, [tracker.logs]);

  const weekDays = useMemo(() => {
    const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const key = getLocalDayKey(d.toISOString());
      const count = tracker.logs.filter((l) => getLocalDayKey(l.dateISO) === key).length;
      return { label: labels[d.getDay()], dayNum: d.getDate(), count, isToday: key === todayKey };
    });
  }, [tracker.logs, todayKey]);

  const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F1322]/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full h-full max-w-[1360px] max-h-[95dvh] rounded-3xl bg-[#151A2C] border-2 border-[#C9A66B] shadow-2xl overflow-hidden flex flex-col text-[#FAF6EE]"
      >
        {/* Top Luxury Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-gradient-to-r from-[#111525] via-[#1C233B] to-[#14192B] border-b border-[#C9A66B]/50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1D222B] border-2 border-[#C9A66B] flex items-center justify-center text-lg">
              🏋️‍♀️
            </div>
            <div>
              <h2 className="font-pixel text-xs sm:text-sm text-[#F3DFB8] tracking-wider">
                CAMEL CREW GYM · COMPLETE TRAINING &amp; COACHING HUB
              </h2>
              <p className="text-[11px] text-[#C8C0B2]">
                Owner &amp; Head Trainer: <strong className="text-[#DFC088]">KHALID</strong> · 12 Categories · {CAMEL_CREW_EXERCISES.length} Exercises · {KHALID_PROGRAMS.length} Programs · 100% Free
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Camel Crew Training Hub"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 py-2.5 bg-[#111524] border-b border-white/10 flex flex-wrap items-center gap-1.5">
          {[
            { id: 'khalid' as const, label: '★ Coach Khalid', icon: MessageCircle },
            { id: 'library' as const, label: `Exercise Library (${CAMEL_CREW_EXERCISES.length})`, icon: Dumbbell },
            { id: 'programs' as const, label: `Khalid's Programs (${KHALID_PROGRAMS.length})`, icon: Sparkles },
            { id: 'workout' as const, label: session ? `Active Workout (${fmtTime(session.elapsedSec)})` : 'Interactive Workout', icon: Play },
            { id: 'tracker' as const, label: `Fitness Tracker (${tracker.logs.length})`, icon: Activity },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-2 rounded-xl font-pixel text-[8px] sm:text-[8.5px] flex items-center gap-1.5 transition ${
                  active
                    ? 'bg-[#C9A66B] text-[#141828] shadow'
                    : 'bg-[#1D243B] text-[#E6DFD2] hover:bg-[#27304D]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {/* ==================== MAIN CONTENT BODY ==================== */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#FAF6EE] text-[#1D222B]">
          {/* ==================== TAB 1: COACH KHALID ==================== */}
          {tab === 'khalid' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left Column: Khalid Profile & Smart Routine Recommender */}
              <div className="lg:col-span-7 space-y-4">
                <div className="p-5 rounded-3xl bg-[#161B2E] text-[#FAF6EE] border-2 border-[#C9A66B] flex flex-col sm:flex-row items-center gap-4 shadow-lg">
                  {/* Khalid Portrait Emblem */}
                  <div className="w-24 h-24 rounded-3xl bg-[#242B42] border-2 border-[#DFC088] flex flex-col items-center justify-center shrink-0">
                    <svg viewBox="0 0 64 64" className="w-20 h-20">
                      <circle cx="32" cy="24" r="12" fill="#D9A782" stroke="#111524" strokeWidth="1.5" />
                      <path d="M 20 22 Q 32 8 44 22 L 44 17 Q 32 7 20 17 Z" fill="#181C26" />
                      <rect x="22" y="13" width="20" height="6" rx="3" fill="#181C26" />
                      <circle cx="28" cy="24" r="1.6" fill="#141828" />
                      <circle cx="36" cy="24" r="1.6" fill="#141828" />
                      <path d="M 29 29 Q 32 32 35 29" fill="none" stroke="#8C5342" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M 14 58 Q 16 38 32 38 Q 48 38 50 58 Z" fill="#1D222B" stroke="#C9A66B" strokeWidth="2" />
                      <rect x="27" y="40" width="10" height="16" rx="2" fill="#C9A66B" />
                    </svg>
                  </div>
                  <div className="text-center sm:text-left space-y-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#C9A66B] text-[#141828] font-pixel text-[7.5px]">
                      OWNER &amp; HEAD TRAINER – CAMEL CREW GYM
                    </span>
                    <h3 className="font-pixel text-base text-[#F3DFB8] pt-1">KHALID</h3>
                    <p className="text-xs text-[#D7CEBF] leading-relaxed">
                      Specializing in Strength Training, Hypertrophy, Functional Conditioning, Glute &amp; Core Sculpting, and Active Recovery. Every routine includes warm-up, form cues, rest timers, and cooldown!
                    </p>
                  </div>
                </div>

                {/* Personalized Goal Recommender */}
                <div className="p-5 rounded-3xl bg-white border-2 border-[#E5DAC6] shadow-sm space-y-4">
                  <p className="font-pixel text-[10px] text-[#9A7A42] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> ASK KHALID FOR A PERSONALIZED RECOMMENDATION
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="font-bold text-[11px] text-[#5B6476] block mb-1">Fitness Goal</label>
                      <select
                        value={recGoal}
                        onChange={(e) => setRecGoal(e.target.value as WorkoutGoal)}
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF6EE] border border-[#DFC088] font-bold"
                      >
                        {(['Strength', 'Muscle Building', 'Fat Loss', 'Cardio & Endurance', 'Mobility & Flexibility', 'Active Recovery'] as WorkoutGoal[]).map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-[11px] text-[#5B6476] block mb-1">Experience Level</label>
                      <select
                        value={recLevel}
                        onChange={(e) => setRecLevel(e.target.value as DifficultyLevel)}
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF6EE] border border-[#DFC088] font-bold"
                      >
                        {(['Beginner', 'Intermediate', 'Advanced'] as DifficultyLevel[]).map((l) => (
                          <option key={l} value={l}>{l}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-[11px] text-[#5B6476] block mb-1">Available Equipment</label>
                      <select
                        value={recEquip}
                        onChange={(e) => setRecEquip(e.target.value as KhalidProgram['equipmentFocus'] | 'Any')}
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF6EE] border border-[#DFC088] font-bold"
                      >
                        <option value="Full Gym">Full Camel Crew Gym</option>
                        <option value="Dumbbells & Bench">Dumbbells &amp; Bench</option>
                        <option value="Cardio & Functional">Cardio &amp; Functional Zone</option>
                        <option value="Bodyweight & Mat">Bodyweight &amp; Yoga Mat</option>
                        <option value="Any">Any Equipment</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-[11px] text-[#5B6476] block mb-1">Preferred Duration: {recDuration} min</label>
                      <input
                        type="range"
                        min={15}
                        max={60}
                        step={5}
                        value={recDuration}
                        onChange={(e) => setRecDuration(Number(e.target.value))}
                        className="w-full accent-[#C9A66B] mt-2"
                      />
                    </div>
                  </div>

                  {/* Live Recommendation Card */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-[#161B2E] to-[#242C48] text-[#FAF6EE] border border-[#C9A66B] space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-pixel text-xs text-[#F3DFB8]">★ RECOMMENDED: {recommendation.program.name.toUpperCase()}</p>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#C9A66B]/20 border border-[#C9A66B] text-[10px] font-bold text-[#F3DFB8]">
                        {recommendation.program.level} · {recommendation.program.durationMin} min
                      </span>
                    </div>
                    <p className="text-xs text-[#DDD5C7] leading-relaxed">&ldquo;{recommendation.reason}&rdquo;</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => startProgram(recommendation.program)}
                        className="px-4 py-2 rounded-xl bg-[#C9A66B] hover:bg-[#b8955a] text-[#141828] font-pixel text-[8.5px] flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5" /> START THIS PROGRAM NOW
                      </button>
                      <button
                        type="button"
                        onClick={() => setTab('programs')}
                        className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-pixel text-[8px]"
                      >
                        BROWSE ALL 19 PROGRAMS
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Interactive Trainer Chat with Preset Questions */}
              <div className="lg:col-span-5 p-4 rounded-3xl bg-white border-2 border-[#E5DAC6] shadow-sm flex flex-col h-[520px]">
                <p className="font-pixel text-[9.5px] text-[#1D222B] pb-2 border-b border-[#EFE6D8] flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-[#C9A66B]" /> TRAINER CHAT WITH KHALID
                </p>

                <div className="flex flex-wrap gap-1.5 py-2.5 border-b border-[#F4ECE0]">
                  {PRESET_KHALID_QUESTIONS.map((pq) => (
                    <button
                      key={pq.label}
                      type="button"
                      onClick={() => askKhalid(pq.question, pq.reply)}
                      className="px-2.5 py-1 rounded-full bg-[#FAF6EE] hover:bg-[#F3DFB8]/50 border border-[#DFC088] text-[10px] font-bold text-[#1D222B] transition"
                    >
                      {pq.label}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto py-3 space-y-2.5 pr-1">
                  {chatHistory.map((m, i) => (
                    <div key={i} className={`flex ${m.sender === 'sriya' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                          m.sender === 'sriya'
                            ? 'bg-[#161B2E] text-white rounded-br-sm'
                            : 'bg-[#FAF6EE] border border-[#DFC088] text-[#1D222B] rounded-bl-sm'
                        }`}
                      >
                        <p className="font-pixel text-[7px] mb-1 opacity-75">
                          {m.sender === 'sriya' ? 'SRIYA' : '★ KHALID · HEAD TRAINER'}
                        </p>
                        {m.text}
                      </div>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    askKhalid(chatInput);
                  }}
                  className="pt-2 border-t border-[#EFE6D8] flex gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask Khalid about form, warm-up, glutes, cardio..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#FAF6EE] border border-[#DFC088] text-xs outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-[#161B2E] text-[#F3DFB8] font-pixel text-[8px] flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" /> ASK
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ==================== TAB 2: COMPLETE 12-CATEGORY EXERCISE LIBRARY ==================== */}
          {tab === 'library' && (
            <div className="space-y-4">
              {/* Category Strip A-L */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCatFilter('all')}
                  className={`px-3 py-1.5 rounded-xl font-pixel text-[8px] transition ${
                    catFilter === 'all' ? 'bg-[#161B2E] text-[#F3DFB8]' : 'bg-white border border-[#E5DAC6]'
                  }`}
                >
                  ALL ({CAMEL_CREW_EXERCISES.length})
                </button>
                {WORKOUT_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCatFilter(c.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 transition ${
                      catFilter === c.id
                        ? 'bg-[#161B2E] text-[#F3DFB8] shadow'
                        : 'bg-white border border-[#E5DAC6] hover:border-[#C9A66B]'
                    }`}
                  >
                    <span>{c.icon}</span> {c.letter}. {c.label}
                  </button>
                ))}
              </div>

              {/* Search & Multi-Filter Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 bg-white p-3 rounded-2xl border border-[#E5DAC6]">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#7A8296]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search exercise, muscle, machine..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC6] text-xs outline-none"
                  />
                </div>
                <select
                  value={equipFilter}
                  onChange={(e) => setEquipFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC6] text-xs font-bold"
                >
                  {equipmentOptions.map((eq) => (
                    <option key={eq} value={eq}>Equipment: {eq}</option>
                  ))}
                </select>
                <select
                  value={diffFilter}
                  onChange={(e) => setDiffFilter(e.target.value as 'All' | DifficultyLevel)}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC6] text-xs font-bold"
                >
                  <option value="All">Difficulty: All</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <select
                  value={goalFilter}
                  onChange={(e) => setGoalFilter(e.target.value as 'All' | WorkoutGoal)}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC6] text-xs font-bold"
                >
                  <option value="All">Goal: All</option>
                  {(['Strength', 'Muscle Building', 'Fat Loss', 'Cardio & Endurance', 'Mobility & Flexibility', 'Active Recovery'] as WorkoutGoal[]).map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              {/* Exercise Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredExercises.map((ex) => {
                  const fav = tracker.favoriteExerciseIds.includes(ex.id);
                  const inToday = tracker.todayPlannedIds.includes(ex.id);
                  const catMeta = WORKOUT_CATEGORIES.find((c) => c.id === ex.category);
                  return (
                    <div
                      key={ex.id}
                      className="p-4 rounded-2xl bg-white border border-[#E5DAC6] hover:border-[#C9A66B] shadow-sm flex flex-col justify-between gap-3 transition"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-[#161B2E] text-[#F3DFB8] font-pixel text-[7px]">
                            {catMeta?.icon} {catMeta?.label.toUpperCase()} · {ex.difficulty.toUpperCase()}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(ex.id)}
                            aria-label="Toggle favorite exercise"
                            className={`p-1 rounded-lg ${fav ? 'text-[#FF6FAD] bg-[#FFF0F7]' : 'text-[#9AA3B8] hover:text-[#FF6FAD]'}`}
                          >
                            <Heart className={`w-4 h-4 ${fav ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                        <h4 className="font-bold text-sm text-[#161B2E]">{ex.name}</h4>
                        <p className="text-[11px] text-[#5B6476]">
                          <strong>Equipment:</strong> {ex.equipment} · <strong>Targets:</strong> {ex.targetMuscles.join(', ')}
                        </p>
                        <p className="text-[11px] font-bold text-[#9A7A42]">
                          {ex.sets} sets × {ex.reps} · Rest {ex.restSec}s {ex.weighted ? `· Suggested ${ex.defaultWeightKg}kg` : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#F4ECE0]">
                        <button
                          type="button"
                          onClick={() => startSingleExercise(ex)}
                          className="flex-1 py-1.5 px-2.5 rounded-xl bg-[#161B2E] hover:bg-[#232B47] text-[#F3DFB8] font-pixel text-[7.5px] flex items-center justify-center gap-1"
                        >
                          <Play className="w-3 h-3" /> START
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onWalkToMachine(ex.machineId, ex.name);
                            onClose();
                          }}
                          className="py-1.5 px-2.5 rounded-xl bg-[#C9A66B] hover:bg-[#b8955a] text-[#141828] font-pixel text-[7.5px] flex items-center gap-1"
                          title="Walk Sriya directly to this machine in CAMEL CREW GYM"
                        >
                          <MapPin className="w-3 h-3" /> MACHINE
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleTodayPlan(ex.id)}
                          className={`py-1.5 px-2 rounded-xl text-[10px] font-bold border ${
                            inToday ? 'bg-[#EDFFF4] border-[#58C482] text-[#2F855A]' : 'bg-[#FAF6EE] border-[#E5DAC6]'
                          }`}
                        >
                          {inToday ? '✓ Today' : '+ Today'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== TAB 3: KHALID'S 19 PERSONALIZED PROGRAMS ==================== */}
          {tab === 'programs' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {KHALID_PROGRAMS.map((prog) => {
                const warmups = prog.warmupIds.map((id) => getCamelCrewExercise(id)?.name).filter(Boolean);
                const mains = prog.mainIds.map((id) => getCamelCrewExercise(id)?.name).filter(Boolean);
                const cools = prog.cooldownIds.map((id) => getCamelCrewExercise(id)?.name).filter(Boolean);
                return (
                  <div
                    key={prog.id}
                    className="p-4 rounded-3xl bg-white border-2 border-[#E5DAC6] hover:border-[#C9A66B] shadow-sm flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#161B2E] text-[#F3DFB8] font-pixel text-[7px]">
                          {prog.level.toUpperCase()} · {prog.durationMin} MIN
                        </span>
                        <span className="text-[10px] font-bold text-[#9A7A42]">{prog.goal}</span>
                      </div>
                      <h3 className="font-bold text-sm text-[#161B2E]">{prog.name}</h3>
                      <p className="text-[11px] italic text-[#5B6476]">&ldquo;{prog.khalidNote}&rdquo;</p>
                      <div className="text-[10.5px] space-y-1 bg-[#FAF6EE] p-2.5 rounded-xl border border-[#EFE6D8]">
                        <p><strong className="text-[#5BA4E6]">Warm-Up:</strong> {warmups.join(', ')}</p>
                        <p><strong className="text-[#161B2E]">Main ({mains.length}):</strong> {mains.join(' → ')}</p>
                        <p><strong className="text-[#2F855A]">Cooldown:</strong> {cools.join(', ')}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => startProgram(prog)}
                      className="w-full py-2.5 rounded-2xl bg-[#161B2E] hover:bg-[#232B47] text-[#F3DFB8] border border-[#C9A66B] font-pixel text-[8px] flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" /> START GUIDED PROGRAM
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* ==================== TAB 4: INTERACTIVE WORKOUT MODE ==================== */}
          {tab === 'workout' && (
            <div>
              {!session ? (
                <div className="py-16 text-center space-y-4 bg-white rounded-3xl border-2 border-dashed border-[#DFC088]">
                  <p className="font-pixel text-sm text-[#161B2E]">NO ACTIVE WORKOUT SELECTED</p>
                  <p className="text-xs text-[#5B6476] max-w-md mx-auto">
                    Choose any exercise from the 12-Category Library or start one of Khalid&apos;s 19 guided programs to launch Interactive Workout Mode!
                  </p>
                  <div className="flex justify-center gap-2">
                    <button type="button" onClick={() => setTab('library')} className="px-4 py-2 rounded-xl bg-[#161B2E] text-[#F3DFB8] font-pixel text-[8.5px]">
                      BROWSE 12 CATEGORIES
                    </button>
                    <button type="button" onClick={() => setTab('programs')} className="px-4 py-2 rounded-xl bg-[#C9A66B] text-[#141828] font-pixel text-[8.5px]">
                      KHALID&apos;S 19 PROGRAMS
                    </button>
                  </div>
                </div>
              ) : session.finished ? (
                <div className="p-8 rounded-3xl bg-[#161B2E] text-[#FAF6EE] border-2 border-[#C9A66B] text-center space-y-4 max-w-xl mx-auto">
                  <Trophy className="w-12 h-12 text-[#DFC088] mx-auto" />
                  <h3 className="font-pixel text-base text-[#F3DFB8]">WORKOUT COMPLETE! 🎉</h3>
                  <p className="text-sm font-bold">{session.title}</p>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-2xl bg-white/10">
                      <p className="text-[#C8C0B2] text-[10px]">DURATION</p>
                      <p className="font-pixel text-sm text-[#7CE0B8] mt-1">{fmtTime(session.elapsedSec)}</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/10">
                      <p className="text-[#C8C0B2] text-[10px]">SETS DONE</p>
                      <p className="font-pixel text-sm text-[#F3DFB8] mt-1">{session.completedSetsTotal}</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/10">
                      <p className="text-[#C8C0B2] text-[10px]">TOP WEIGHT</p>
                      <p className="font-pixel text-sm text-[#A8D8FF] mt-1">{session.maxWeightUsed > 0 ? `${session.maxWeightUsed}kg` : 'Bodyweight'}</p>
                    </div>
                  </div>
                  <p className="text-xs text-[#DDD5C7]">
                    ★ Khalid: &ldquo;Outstanding discipline, Sriya! Remember to hydrate and stretch gently. Your workout has been saved to your Fitness Tracker!&rdquo;
                  </p>
                  <div className="flex justify-center gap-2 pt-2">
                    <button type="button" onClick={() => setTab('tracker')} className="px-5 py-2.5 rounded-xl bg-[#C9A66B] text-[#141828] font-pixel text-[8.5px]">
                      VIEW FITNESS TRACKER
                    </button>
                    <button type="button" onClick={() => { setSession(null); setTab('programs'); }} className="px-5 py-2.5 rounded-xl bg-white/15 text-white font-pixel text-[8.5px]">
                      NEW WORKOUT
                    </button>
                  </div>
                </div>
              ) : (() => {
                const cur = session.queue[session.currentIdx];
                const ex = cur.exercise;
                const encourage = KHALID_ENCOURAGEMENTS[(session.completedSetsTotal + session.currentIdx) % KHALID_ENCOURAGEMENTS.length];
                return (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    {/* Left: Animated Demo + Timers + Controls */}
                    <div className="lg:col-span-6 space-y-4">
                      <div className="p-4 rounded-3xl bg-white border-2 border-[#DFC088] space-y-3 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#161B2E] text-[#F3DFB8] font-pixel text-[7.5px]">
                              {cur.phaseLabel.toUpperCase()} · EXERCISE {session.currentIdx + 1}/{session.queue.length}
                            </span>
                            <h3 className="font-bold text-lg text-[#161B2E] mt-1">{ex.name}</h3>
                            <p className="text-xs text-[#5B6476]">{ex.equipment} · Targets: {ex.targetMuscles.join(', ')}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] font-bold text-[#9A7A42]">WORKOUT TIMER</p>
                            <p className="font-pixel text-base text-[#161B2E]">{fmtTime(session.elapsedSec)}</p>
                          </div>
                        </div>

                        <CamelCrewExerciseAnimator
                          animKind={ex.animKind}
                          exerciseName={ex.name}
                          playing={session.running && session.restLeftSec === 0}
                        />

                        {/* Rest Countdown OR Set/Weight Controls */}
                        {session.restLeftSec > 0 ? (
                          <div className="p-4 rounded-2xl bg-[#161B2E] text-white flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <Timer className="w-6 h-6 text-[#DFC088]" />
                              <div>
                                <p className="font-pixel text-[9px] text-[#F3DFB8]">REST COUNTDOWN · HYDRATE &amp; BREATHE</p>
                                <p className="font-pixel text-xl text-[#7CE0B8]">{session.restLeftSec}s</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSession((p) => (p ? { ...p, restLeftSec: 0 } : null))}
                              className="px-3.5 py-2 rounded-xl bg-[#C9A66B] text-[#141828] font-pixel text-[8px]"
                            >
                              SKIP REST ▶
                            </button>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-3 bg-[#FAF6EE] p-3 rounded-2xl border border-[#E5DAC6]">
                            <div>
                              <p className="text-[10px] font-bold text-[#5B6476]">CURRENT SET &amp; REPS</p>
                              <p className="font-pixel text-sm text-[#161B2E] mt-0.5">
                                SET {session.currentSet}/{ex.sets} · {ex.reps}
                              </p>
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-[#5B6476]">WEIGHT SELECTION</p>
                              {ex.weighted ? (
                                <div className="flex items-center gap-2 mt-0.5">
                                  <button
                                    type="button"
                                    onClick={() => setSession((p) => (p ? { ...p, weightKg: Math.max(2, p.weightKg - 2.5) } : null))}
                                    className="w-7 h-7 rounded-lg bg-white border border-[#DFC088] font-bold"
                                  >
                                    -
                                  </button>
                                  <span className="font-pixel text-xs">{session.weightKg} kg</span>
                                  <button
                                    type="button"
                                    onClick={() => setSession((p) => (p ? { ...p, weightKg: p.weightKg + 2.5 } : null))}
                                    className="w-7 h-7 rounded-lg bg-white border border-[#DFC088] font-bold"
                                  >
                                    +
                                  </button>
                                </div>
                              ) : (
                                <p className="text-xs font-bold text-[#2F855A] mt-1">Bodyweight / Cardio</p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Interactive Controls: Mark Set Complete, Pause/Resume, Skip, Finish, Walk to Machine */}
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={handleCompleteSet}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-[#58C482] hover:bg-[#49b372] text-white font-pixel text-[8.5px] flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" /> MARK SET {session.currentSet} COMPLETE
                          </button>
                          <button
                            type="button"
                            onClick={() => setSession((p) => (p ? { ...p, running: !p.running } : null))}
                            className="px-3.5 py-2.5 rounded-xl bg-[#161B2E] text-[#F3DFB8] font-pixel text-[8px] flex items-center gap-1"
                          >
                            {session.running ? <><Pause className="w-3.5 h-3.5" /> PAUSE</> : <><Play className="w-3.5 h-3.5" /> RESUME</>}
                          </button>
                          <button
                            type="button"
                            onClick={handleSkipExercise}
                            className="px-3 py-2.5 rounded-xl bg-[#FAF6EE] border border-[#DFC088] text-[#1D222B] font-pixel text-[8px] flex items-center gap-1"
                          >
                            <SkipForward className="w-3.5 h-3.5" /> SKIP
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onWalkToMachine(ex.machineId, ex.name);
                              onClose();
                            }}
                            className="px-3 py-2.5 rounded-xl bg-[#C9A66B] text-[#141828] font-pixel text-[8px] flex items-center gap-1"
                          >
                            <MapPin className="w-3.5 h-3.5" /> WALK TO MACHINE
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Right: Step-by-step Instructions, Posture & Breathing, Mistakes, Khalid Live Coaching */}
                    <div className="lg:col-span-6 space-y-3">
                      <div className="p-4 rounded-2xl bg-[#161B2E] text-[#FAF6EE] border border-[#C9A66B]">
                        <p className="font-pixel text-[8.5px] text-[#F3DFB8]">★ KHALID&apos;S LIVE COACHING</p>
                        <p className="text-xs text-[#E5DDD0] mt-1 leading-relaxed">&ldquo;{encourage}&rdquo;</p>
                      </div>

                      <div className="p-4 rounded-2xl bg-white border border-[#E5DAC6] space-y-2">
                        <p className="font-pixel text-[9px] text-[#161B2E]">STEP-BY-STEP INSTRUCTIONS</p>
                        <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#3D4559]">
                          {ex.steps.map((st, idx) => (
                            <li key={idx}>{st}</li>
                          ))}
                        </ol>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#EDFFF4] border border-[#8ADAB0] space-y-1">
                        <p className="font-pixel text-[9px] text-[#2F855A]">POSTURE &amp; BREATHING TECHNIQUE</p>
                        <p className="text-xs text-[#234E39] leading-relaxed">{ex.postureAndBreathing}</p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#FFF5F5] border border-[#F5B7C4] space-y-1.5">
                        <p className="font-pixel text-[9px] text-[#B83254]">COMMON MISTAKES TO AVOID</p>
                        <ul className="list-disc list-inside space-y-1 text-xs text-[#6B2737]">
                          {ex.commonMistakes.map((m, idx) => (
                            <li key={idx}>{m}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ==================== TAB 5: EMPTY-START FITNESS TRACKER & CUSTOM ROUTINES ==================== */}
          {tab === 'tracker' && (
            <div className="space-y-5">
              {/* Top Stats Strip (Real Logged Numbers Only!) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-white border border-[#E5DAC6]">
                  <p className="text-[10px] font-bold text-[#7A8296]">TODAY&apos;S COMPLETED</p>
                  <p className="font-pixel text-lg text-[#161B2E] mt-1">{todayLogs.length}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-[#E5DAC6]">
                  <p className="text-[10px] font-bold text-[#7A8296]">TOTAL DURATION</p>
                  <p className="font-pixel text-lg text-[#9A7A42] mt-1">{totalDurationMin} min</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-[#E5DAC6]">
                  <p className="text-[10px] font-bold text-[#7A8296]">SETS COMPLETED</p>
                  <p className="font-pixel text-lg text-[#2F855A] mt-1">{totalSetsCompleted}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-[#E5DAC6]">
                  <p className="text-[10px] font-bold text-[#7A8296]">PERSONAL RECORDS</p>
                  <p className="font-pixel text-lg text-[#5BA4E6] mt-1">{personalRecords.length}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Weekly Calendar + History + PRs */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Weekly Calendar */}
                  <div className="p-4 rounded-2xl bg-white border border-[#E5DAC6] space-y-2.5">
                    <p className="font-pixel text-[9px] text-[#161B2E] flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#C9A66B]" /> WEEKLY WORKOUT CALENDAR
                    </p>
                    <div className="grid grid-cols-7 gap-2">
                      {weekDays.map((d) => (
                        <div
                          key={`${d.label}-${d.dayNum}`}
                          className={`p-2 rounded-xl text-center border ${
                            d.count > 0
                              ? 'bg-[#161B2E] text-[#F3DFB8] border-[#C9A66B]'
                              : d.isToday
                                ? 'bg-[#FAF6EE] border-[#C9A66B]'
                                : 'bg-[#FAF6EE]/60 border-[#EFE6D8]'
                          }`}
                        >
                          <p className="text-[10px] font-bold">{d.label}</p>
                          <p className="font-pixel text-xs my-0.5">{d.dayNum}</p>
                          <p className="text-[9px] font-bold">{d.count > 0 ? `${d.count} ✓` : '—'}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Personal Records & Workout History */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-white border border-[#E5DAC6] space-y-2">
                      <p className="font-pixel text-[9px] text-[#9A7A42] flex items-center gap-1.5">
                        <Award className="w-4 h-4" /> PERSONAL RECORDS (REAL PRs)
                      </p>
                      {personalRecords.length === 0 ? (
                        <p className="text-xs text-[#7A8296] py-6 text-center">
                          No PRs yet — complete a weighted exercise to record your first Personal Record!
                        </p>
                      ) : (
                        <div className="space-y-1.5 max-h-48 overflow-y-auto">
                          {personalRecords.map((pr) => (
                            <div key={pr.name} className="p-2 rounded-xl bg-[#FAF6EE] flex justify-between text-xs font-bold">
                              <span className="truncate">{pr.name}</span>
                              <span className="text-[#9A7A42] shrink-0">{pr.maxKg} kg</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="p-4 rounded-2xl bg-white border border-[#E5DAC6] space-y-2">
                      <p className="font-pixel text-[9px] text-[#161B2E]">WORKOUT HISTORY ({tracker.logs.length})</p>
                      {tracker.logs.length === 0 ? (
                        <p className="text-xs text-[#7A8296] py-6 text-center">
                          Your workout history is completely clean. Complete any exercise or program to log your real sessions here!
                        </p>
                      ) : (
                        <div className="space-y-1.5 max-h-48 overflow-y-auto">
                          {tracker.logs.map((l) => (
                            <div key={l.id} className="p-2 rounded-xl bg-[#FAF6EE] border border-[#EFE6D8] text-[11px]">
                              <p className="font-bold truncate">{l.title}</p>
                              <p className="text-[10px] text-[#5B6476]">
                                {l.setsCompleted} sets · {fmtTime(l.durationSec)} {l.weightKg > 0 ? `· ${l.weightKg}kg` : ''}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Saved Favorite Exercises & Today's Plan */}
                  <div className="p-4 rounded-2xl bg-white border border-[#E5DAC6] space-y-2">
                    <p className="font-pixel text-[9px] text-[#C8437C]">♡ SAVED FAVORITE EXERCISES ({tracker.favoriteExerciseIds.length})</p>
                    {tracker.favoriteExerciseIds.length === 0 ? (
                      <p className="text-xs text-[#7A8296]">Tap the heart icon on any exercise in the Library to save favorites here.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {tracker.favoriteExerciseIds.map((fid) => {
                          const ex = getCamelCrewExercise(fid);
                          if (!ex) return null;
                          return (
                            <button
                              key={fid}
                              type="button"
                              onClick={() => startSingleExercise(ex)}
                              className="px-2.5 py-1 rounded-xl bg-[#FFF0F7] border border-[#FFB3D9] text-xs font-bold text-[#1D222B] hover:border-[#FF6FAD]"
                            >
                              ▶ {ex.name}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Create / Edit / Delete Custom Routines */}
                <div className="lg:col-span-5 p-4 rounded-2xl bg-white border-2 border-[#DFC088] space-y-3">
                  <p className="font-pixel text-[9.5px] text-[#161B2E] flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-[#C9A66B]" /> {editingRoutineId ? 'EDIT CUSTOM ROUTINE' : 'CREATE CUSTOM ROUTINE'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={routineName}
                      onChange={(e) => setRoutineName(e.target.value)}
                      placeholder="Routine name (e.g. Morning Glutes)"
                      className="px-3 py-1.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC6] text-xs font-bold outline-none"
                    />
                    <select
                      value={routineGoal}
                      onChange={(e) => setRoutineGoal(e.target.value as WorkoutGoal)}
                      className="px-2.5 py-1.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC6] text-xs font-bold"
                    >
                      {(['Strength', 'Muscle Building', 'Fat Loss', 'Cardio & Endurance', 'Mobility & Flexibility', 'Active Recovery'] as WorkoutGoal[]).map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    value={routinePickSearch}
                    onChange={(e) => setRoutinePickSearch(e.target.value)}
                    placeholder="Filter exercises to add..."
                    className="w-full px-3 py-1.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC6] text-xs outline-none"
                  />

                  <div className="max-h-36 overflow-y-auto space-y-1 pr-1 border rounded-xl p-2 bg-[#FAF6EE]/60">
                    {CAMEL_CREW_EXERCISES.filter((e) =>
                      !routinePickSearch.trim() || e.name.toLowerCase().includes(routinePickSearch.trim().toLowerCase())
                    )
                      .slice(0, 30)
                      .map((ex) => {
                        const chosen = routineExIds.includes(ex.id);
                        return (
                          <button
                            key={ex.id}
                            type="button"
                            onClick={() =>
                              setRoutineExIds((prev) =>
                                prev.includes(ex.id) ? prev.filter((x) => x !== ex.id) : [...prev, ex.id]
                              )
                            }
                            className={`w-full px-2.5 py-1 rounded-lg text-left text-[11px] font-bold flex items-center justify-between ${
                              chosen ? 'bg-[#161B2E] text-[#F3DFB8]' : 'bg-white hover:bg-[#F3DFB8]/30'
                            }`}
                          >
                            <span>{ex.name}</span>
                            <span>{chosen ? <Check className="w-3.5 h-3.5" /> : '+'}</span>
                          </button>
                        );
                      })}
                  </div>

                  <button
                    type="button"
                    disabled={!routineName.trim() || routineExIds.length === 0}
                    onClick={saveCustomRoutine}
                    className="w-full py-2 rounded-xl bg-[#161B2E] disabled:opacity-40 text-[#F3DFB8] font-pixel text-[8px]"
                  >
                    {editingRoutineId ? 'UPDATE ROUTINE' : `SAVE CUSTOM ROUTINE (${routineExIds.length} EXERCISES)`}
                  </button>

                  {/* Saved Custom Routines List */}
                  <div className="space-y-2 pt-2 border-t border-[#EFE6D8]">
                    <p className="font-pixel text-[8.5px] text-[#9A7A42]">YOUR CUSTOM ROUTINES ({tracker.customRoutines.length})</p>
                    {tracker.customRoutines.length === 0 ? (
                      <p className="text-xs text-[#7A8296]">No custom routines saved yet.</p>
                    ) : (
                      tracker.customRoutines.map((rt) => (
                        <div key={rt.id} className="p-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5DAC6] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">{rt.name}</p>
                            <p className="text-[10px] text-[#5B6476]">{rt.exerciseIds.length} exercises · {rt.goal}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => startCustomRoutine(rt)}
                              className="px-2 py-1 rounded-lg bg-[#58C482] text-white font-pixel text-[7px]"
                            >
                              START
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingRoutineId(rt.id);
                                setRoutineName(rt.name);
                                setRoutineGoal(rt.goal);
                                setRoutineExIds(rt.exerciseIds);
                              }}
                              className="p-1 rounded-lg bg-white border"
                              aria-label="Edit routine"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                commitTracker((prev) => ({
                                  ...prev,
                                  customRoutines: prev.customRoutines.filter((r) => r.id !== rt.id),
                                }))
                              }
                              className="p-1 rounded-lg bg-white border text-rose-500"
                              aria-label="Delete routine"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
