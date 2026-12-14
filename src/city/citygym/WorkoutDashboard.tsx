import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Check,
  ClipboardList,
  Dumbbell,
  Play,
  Plus,
  RotateCcw,
  Save,
  Timer,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { MuscleGroup } from '../../gym/exerciseLibraryData';
import { useGym } from '../../gym/GymInteractionManager';
import { ExerciseLibrary } from './ExerciseLibrary';
import { CITY_GYM_EQUIPMENT } from './GymEquipment';
import {
  BUILT_IN_WORKOUT_PLANS,
  CityGymPersistedState,
  WorkoutPlanDefinition,
  getLast7DaysChartData,
  getLocalDateKey,
} from './WorkoutController';

interface WorkoutDashboardProps {
  gymState: CityGymPersistedState;
  onCreateCustomPlan: (plan: WorkoutPlanDefinition) => void;
  onDeleteCustomPlan: (planId: string) => void;
  onWalkToMachine?: (machineId: string) => void;
  onSavedToast: (msg: string) => void;
  onClose: () => void;
}

type DashboardTab = 'today' | 'library' | 'plans' | 'history' | 'records' | 'charts';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const WorkoutDashboard: React.FC<WorkoutDashboardProps> = ({
  gymState,
  onCreateCustomPlan,
  onDeleteCustomPlan,
  onWalkToMachine,
  onSavedToast,
  onClose,
}) => {
  const {
    todayExercises,
    workoutHistory,
    personalNotes,
    addTodayExercise,
    deleteTodayExercise,
    toggleExerciseCompleted,
    saveWorkoutToHistory,
    setPersonalNotes,
  } = useGym();

  const [tab, setTab] = useState<DashboardTab>('today');
  const [customName, setCustomName] = useState('');
  const [customSets, setCustomSets] = useState(3);
  const [customReps, setCustomReps] = useState('12');
  const [customWeight, setCustomWeight] = useState('');

  // Built-in standalone Rest Timer widget inside Dashboard
  const [restSeconds, setRestSeconds] = useState(45);
  const [restRemaining, setRestRemaining] = useState(0);
  const [restRunning, setRestRunning] = useState(false);

  // Custom Workout Plan Builder
  const [planName, setPlanName] = useState('');
  const [planFocus, setPlanFocus] = useState('Full Body');
  const [planDraftItems, setPlanDraftItems] = useState<
    { exerciseName: string; machineId: string; muscleGroup: MuscleGroup; sets: number; reps: string; weightKg: number }[]
  >([]);
  const [draftExMachineId, setDraftExMachineId] = useState('treadmill');
  const [draftExSets, setDraftExSets] = useState(3);
  const [draftExReps, setDraftExReps] = useState('12');
  const [draftExWeight, setDraftExWeight] = useState(10);

  useEffect(() => {
    if (!restRunning) return;
    const id = window.setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          setRestRunning(false);
          onSavedToast('Rest timer finished — ready for your next set! 💪');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRunning, onSavedToast]);

  const allPlans = useMemo(
    () => [...gymState.customPlans, ...BUILT_IN_WORKOUT_PLANS],
    [gymState.customPlans]
  );

  const workoutMachines = useMemo(
    () => CITY_GYM_EQUIPMENT.filter((m) => m.kind === 'machine'),
    []
  );

  const completedWeekDays = useMemo(() => {
    const set = new Set<string>();
    const allDates = [
      ...gymState.sessions.map((s) => s.dateISO),
      ...workoutHistory.map((h) => h.dateISO),
    ];
    for (const iso of allDates) {
      const d = new Date(iso);
      const dayIdx = (d.getDay() + 6) % 7;
      set.add(WEEK_DAYS[dayIdx]);
    }
    return set;
  }, [gymState.sessions, workoutHistory]);

  const todayKey = getLocalDateKey(new Date().toISOString());
  const todayCitySessions = useMemo(
    () => gymState.sessions.filter((s) => getLocalDateKey(s.dateISO) === todayKey),
    [gymState.sessions, todayKey]
  );

  const totalSessionsCompleted = gymState.sessions.length;
  const totalMinutesCompleted = Math.round(
    gymState.sessions.reduce((acc, s) => acc + s.durationSeconds, 0) / 60
  );
  const totalSetsCompleted = gymState.sessions.reduce((acc, s) => acc + s.setsCompleted, 0);

  const chartData = useMemo(
    () => getLast7DaysChartData(gymState.sessions, gymState.hydrationLogs),
    [gymState.sessions, gymState.hydrationLogs]
  );
  const maxChartMin = Math.max(10, ...chartData.map((d) => d.activeMinutes));
  const maxChartSets = Math.max(5, ...chartData.map((d) => d.totalSets));

  const prList = useMemo(
    () =>
      Object.values(gymState.personalRecords).sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      ),
    [gymState.personalRecords]
  );

  const handleAddCustomToday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    addTodayExercise({
      name: customName.trim(),
      muscleGroup: 'Full body',
      equipment: 'Skyline City Gym',
      sets: customSets,
      reps: customReps || '12',
      restSeconds,
      notes: customWeight ? `${customWeight} kg` : 'Custom exercise',
    });
    setCustomName('');
    setCustomWeight('');
    onSavedToast('Added exercise to Today’s Workout ♡');
  };

  const handleLoadPlan = (plan: WorkoutPlanDefinition) => {
    for (const item of plan.items) {
      const machine = CITY_GYM_EQUIPMENT.find((m) => m.id === item.machineId);
      addTodayExercise({
        name: item.exerciseName,
        muscleGroup: item.muscleGroup,
        equipment: machine?.name ?? 'City Gym',
        sets: item.sets,
        reps: item.reps,
        restSeconds: item.restSeconds,
        notes: item.weightKg > 0 ? `${item.weightKg} kg · Plan: ${plan.name}` : `Plan: ${plan.name}`,
      });
    }
    setTab('today');
    onSavedToast(`Loaded "${plan.name}" into Today’s Workout! 💪`);
  };

  const handleSaveCustomPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planName.trim() || planDraftItems.length === 0) return;
    const created: WorkoutPlanDefinition = {
      id: `custom-plan-${Date.now()}`,
      name: planName.trim(),
      focus: planFocus.trim() || 'Custom Split',
      description: `Custom plan with ${planDraftItems.length} exercises`,
      isCustom: true,
      items: planDraftItems.map((it, idx) => ({
        id: `cpi-${Date.now()}-${idx}`,
        exerciseName: it.exerciseName,
        machineId: it.machineId,
        muscleGroup: it.muscleGroup,
        sets: it.sets,
        reps: it.reps,
        weightKg: it.weightKg,
        restSeconds: 45,
      })),
    };
    onCreateCustomPlan(created);
    setPlanName('');
    setPlanDraftItems([]);
    onSavedToast(`Saved custom workout plan "${created.name}" ♡`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E254D]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-[#303B60]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/85 via-[#CDBBFF]/75 to-[#A8D8FF]/85 border-b border-white flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm text-[#1E254D]">
              📊 CAMEL CREW GYM · PERFORMANCE &amp; WORKOUT DASHBOARD
            </h2>
            <p className="text-[11px] text-[#1E254D]/80">
              {totalSessionsCompleted} completed session{totalSessionsCompleted === 1 ? '' : 's'} ·{' '}
              {totalSetsCompleted} total sets · {totalMinutesCompleted} active min (real logged data only)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close workout dashboard"
            className="p-2 rounded-xl bg-white/90 hover:bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 py-2.5 bg-white/75 border-b border-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'today', label: `Today (${todayExercises.length})`, icon: ClipboardList },
                { id: 'library', label: 'Exercise Library', icon: Dumbbell },
                { id: 'plans', label: `Plans (${allPlans.length})`, icon: Plus },
                { id: 'history', label: `History (${totalSessionsCompleted})`, icon: Calendar },
                { id: 'records', label: `PRs (${prList.length})`, icon: Trophy },
                { id: 'charts', label: 'Progress Charts', icon: BarChart3 },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-2.5 py-1.5 rounded-xl font-pixel text-[8.5px] flex items-center gap-1 transition ${
                    tab === t.id
                      ? 'bg-[#FF6FAD] text-white shadow-sm'
                      : 'bg-white border border-[#FFE0EE] text-[#303B60] hover:border-[#FF9FCB]'
                  }`}
                >
                  <Icon className="w-3 h-3" /> {t.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              const saved = saveWorkoutToHistory();
              onSavedToast(
                saved
                  ? 'Saved completed checklist session to History! 🎉'
                  : 'Complete at least one exercise or machine workout first!'
              );
            }}
            className="px-3 py-1.5 rounded-xl bg-[#1E254D] text-white font-pixel text-[8.5px] flex items-center gap-1"
          >
            <Save className="w-3 h-3 text-[#FF9FCB]" /> Save Checklist
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {tab === 'today' && (
            <>
              {/* Live Rest Timer + Quick Today Stats */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-5 p-3.5 rounded-2xl bg-white border border-[#D9EEFF] flex items-center justify-between gap-2">
                  <div>
                    <p className="font-pixel text-[8.5px] text-[#5BA4E6] flex items-center gap-1">
                      <Timer className="w-3.5 h-3.5" /> REST TIMER
                    </p>
                    <p className="font-pixel text-lg text-[#1E254D] mt-0.5">
                      {restRemaining > 0 ? `${restRemaining}s` : `${restSeconds}s`}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {[30, 45, 60, 90].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setRestSeconds(s);
                          if (!restRunning) setRestRemaining(0);
                        }}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                          restSeconds === s ? 'bg-[#5BA4E6] text-white' : 'bg-[#EBF6FF]'
                        }`}
                      >
                        {s}s
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        if (restRunning) {
                          setRestRunning(false);
                        } else {
                          setRestRemaining(restRemaining > 0 ? restRemaining : restSeconds);
                          setRestRunning(true);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#FF6FAD] text-white font-pixel text-[8px] flex items-center gap-1"
                    >
                      <Play className="w-3 h-3" /> {restRunning ? 'Pause' : 'Start'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRestRunning(false);
                        setRestRemaining(0);
                      }}
                      aria-label="Reset rest timer"
                      className="p-1.5 rounded-lg bg-[#F3EBFF] text-[#303B60]"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="md:col-span-7 p-3.5 rounded-2xl bg-white border border-[#FFE0EE] grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-xl bg-[#FFF8F5]">
                    <p className="text-[10px] font-bold text-[#6A739C]">Today&apos;s Sessions</p>
                    <p className="font-pixel text-sm text-[#FF6FAD] mt-0.5">
                      {todayCitySessions.length}
                    </p>
                  </div>
                  <div className="p-2 rounded-xl bg-[#EBF6FF]">
                    <p className="text-[10px] font-bold text-[#6A739C]">Sets Logged</p>
                    <p className="font-pixel text-sm text-[#5BA4E6] mt-0.5">
                      {todayCitySessions.reduce((a, b) => a + b.setsCompleted, 0)}
                    </p>
                  </div>
                  <div className="p-2 rounded-xl bg-[#F3EBFF]">
                    <p className="text-[10px] font-bold text-[#6A739C]">Active Time</p>
                    <p className="font-pixel text-sm text-[#8E6DE0] mt-0.5">
                      {Math.round(
                        todayCitySessions.reduce((a, b) => a + b.durationSeconds, 0) / 60
                      )}
                      m
                    </p>
                  </div>
                </div>
              </div>

              {/* Add Quick Custom Exercise */}
              <form
                onSubmit={handleAddCustomToday}
                className="p-3 rounded-2xl bg-white border border-[#FFE0EE] flex flex-wrap gap-2 items-center"
              >
                <input
                  type="text"
                  placeholder="Add exercise to Today's Workout..."
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-[#FFF8F5] text-xs outline-none border border-[#FFE0EE]"
                />
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={customSets}
                  onChange={(e) => setCustomSets(Number(e.target.value))}
                  className="w-16 px-2 py-1.5 rounded-xl bg-[#FFF8F5] text-xs font-bold border border-[#FFE0EE]"
                  title="Sets"
                />
                <input
                  type="text"
                  value={customReps}
                  onChange={(e) => setCustomReps(e.target.value)}
                  className="w-20 px-2 py-1.5 rounded-xl bg-[#FFF8F5] text-xs font-bold border border-[#FFE0EE]"
                  placeholder="Reps"
                />
                <input
                  type="text"
                  value={customWeight}
                  onChange={(e) => setCustomWeight(e.target.value)}
                  className="w-20 px-2 py-1.5 rounded-xl bg-[#EBF6FF] text-xs font-bold border border-[#D9EEFF]"
                  placeholder="kg (opt)"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8.5px] flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add
                </button>
              </form>

              {todayExercises.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#6A739C] bg-white/80 rounded-2xl border border-dashed border-[#FF9FCB]">
                  Today&apos;s workout list is empty. Walk to any machine in the gym, pick from Exercise Library, or load a Workout Plan ♡
                </div>
              ) : (
                <div className="space-y-2">
                  {todayExercises.map((ex) => (
                    <div
                      key={ex.id}
                      className="p-3 rounded-2xl bg-white border border-[#FFE0EE] flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => toggleExerciseCompleted(ex.id)}
                        className="flex items-center gap-2.5 text-left"
                      >
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                            ex.completed
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-[#FF9FCB]'
                          }`}
                        >
                          {ex.completed && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div>
                          <p className={`text-xs font-bold ${ex.completed ? 'line-through text-gray-400' : ''}`}>
                            {ex.name}
                          </p>
                          <p className="text-[10px] text-[#6A739C]">
                            {ex.sets} sets × {ex.reps} · {ex.equipment}
                            {ex.notes ? ` · ${ex.notes}` : ''}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTodayExercise(ex.id)}
                        aria-label="Delete exercise"
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1">
                  Personal Workout Notes (Auto-Saved)
                </p>
                <textarea
                  rows={2}
                  value={personalNotes}
                  onChange={(e) => setPersonalNotes(e.target.value)}
                  placeholder="Write notes about energy, form cues, or recovery goals..."
                  className="w-full p-3 rounded-2xl bg-white border border-[#D9EEFF] text-xs outline-none"
                />
              </div>
            </>
          )}

          {tab === 'library' && (
            <ExerciseLibrary
              onAddExercise={(item) => {
                addTodayExercise(item);
                onSavedToast(`Added ${item.name} to Today’s Workout ♡`);
              }}
              onWalkToMachine={
                onWalkToMachine
                  ? (machineId) => {
                      onClose();
                      onWalkToMachine(machineId);
                    }
                  : undefined
              }
            />
          )}

          {tab === 'plans' && (
            <div className="space-y-4">
              {/* Custom Workout Plan Builder */}
              <form
                onSubmit={handleSaveCustomPlan}
                className="p-4 rounded-2xl bg-white border border-[#CDBBFF] space-y-3"
              >
                <p className="font-pixel text-[9px] text-[#8E6DE0]">
                  ✨ CREATE CUSTOM WORKOUT PLAN
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder="Plan name (e.g. Sriya's Glute & Cardio Day)..."
                    className="px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#FFE0EE] text-xs outline-none"
                  />
                  <input
                    type="text"
                    value={planFocus}
                    onChange={(e) => setPlanFocus(e.target.value)}
                    placeholder="Focus (e.g. Lower Body & Core)"
                    className="px-3 py-1.5 rounded-xl bg-[#EBF6FF] border border-[#D9EEFF] text-xs outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-2 items-center">
                  <select
                    value={draftExMachineId}
                    onChange={(e) => setDraftExMachineId(e.target.value)}
                    className="flex-1 min-w-[180px] px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#FFE0EE] text-xs font-semibold outline-none"
                  >
                    {workoutMachines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} — {m.exerciseOptions[0]?.name ?? m.shortLabel}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={draftExSets}
                    onChange={(e) => setDraftExSets(Number(e.target.value))}
                    className="w-16 px-2 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#FFE0EE] text-xs font-bold"
                    title="Sets"
                  />
                  <input
                    type="text"
                    value={draftExReps}
                    onChange={(e) => setDraftExReps(e.target.value)}
                    className="w-20 px-2 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#FFE0EE] text-xs font-bold"
                    placeholder="Reps"
                  />
                  <input
                    type="number"
                    min={0}
                    max={200}
                    value={draftExWeight}
                    onChange={(e) => setDraftExWeight(Number(e.target.value))}
                    className="w-20 px-2 py-1.5 rounded-xl bg-[#EBF6FF] border border-[#D9EEFF] text-xs font-bold"
                    title="Weight kg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const machine = workoutMachines.find((m) => m.id === draftExMachineId);
                      if (!machine) return;
                      const ex = machine.exerciseOptions[0];
                      setPlanDraftItems((prev) => [
                        ...prev,
                        {
                          exerciseName: ex?.name ?? machine.name,
                          machineId: machine.id,
                          muscleGroup: ex?.muscleGroup ?? 'Full body',
                          sets: draftExSets,
                          reps: draftExReps || '12',
                          weightKg: draftExWeight,
                        },
                      ]);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#8E6DE0] text-white font-pixel text-[8px]"
                  >
                    + Add Step
                  </button>
                </div>

                {planDraftItems.length > 0 && (
                  <div className="space-y-1">
                    {planDraftItems.map((it, idx) => (
                      <div
                        key={`${it.machineId}-${idx}`}
                        className="px-3 py-1.5 rounded-xl bg-[#F7F3FF] flex items-center justify-between text-[11px]"
                      >
                        <span className="font-bold">
                          {idx + 1}. {it.exerciseName} ({it.sets} × {it.reps}
                          {it.weightKg > 0 ? ` · ${it.weightKg}kg` : ''})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setPlanDraftItems((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-rose-500 text-xs font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!planName.trim() || planDraftItems.length === 0}
                  className="px-4 py-2 rounded-xl bg-[#FF6FAD] disabled:opacity-45 text-white font-pixel text-[8.5px]"
                >
                  Save Custom Plan
                </button>
              </form>

              {/* Plans Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {allPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-4 rounded-2xl bg-white border border-[#FFE0EE] shadow-sm flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-pixel text-[10px] text-[#1E254D]">{plan.name}</p>
                          <p className="text-[10px] font-bold text-[#FF6FAD] mt-0.5">{plan.focus}</p>
                        </div>
                        {plan.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomPlan(plan.id)}
                            aria-label="Delete custom plan"
                            className="p-1 rounded-lg bg-rose-50 text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-[#6A739C] mt-1">{plan.description}</p>
                      <ul className="mt-2 space-y-1 text-[11px]">
                        {plan.items.map((it) => (
                          <li key={it.id} className="flex justify-between bg-[#FFF8F5] px-2.5 py-1 rounded-lg">
                            <span className="font-semibold">{it.exerciseName}</span>
                            <span className="text-[#5BA4E6] font-bold">
                              {it.sets}×{it.reps}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleLoadPlan(plan)}
                      className="w-full py-2 rounded-xl bg-[#1E254D] hover:bg-[#303B60] text-white font-pixel text-[8.5px]"
                    >
                      LOAD INTO TODAY&apos;S WORKOUT ▶
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-4">
              {/* Weekly Workout Calendar */}
              <div className="p-4 rounded-2xl bg-white border border-[#D9EEFF]">
                <p className="font-pixel text-[9px] text-[#5BA4E6] flex items-center gap-1.5 mb-2.5">
                  <Calendar className="w-3.5 h-3.5" /> WEEKLY WORKOUT CALENDAR
                </p>
                <div className="grid grid-cols-7 gap-2 text-center">
                  {WEEK_DAYS.map((day) => {
                    const active = completedWeekDays.has(day);
                    return (
                      <div
                        key={day}
                        className={`py-2.5 rounded-xl text-[10px] font-bold border ${
                          active
                            ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                            : 'bg-[#FFF8F5] text-[#6A739C] border-[#FFE0EE]'
                        }`}
                      >
                        {day} {active ? '✓' : ''}
                      </div>
                    );
                  })}
                </div>
              </div>

              {gymState.sessions.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#6A739C] bg-white/80 rounded-2xl border border-dashed border-[#A8D8FF]">
                  Workout history is empty (0 completed sessions). Complete a workout on any gym machine to record your first session here!
                </div>
              ) : (
                <div className="space-y-2">
                  {gymState.sessions.map((s) => (
                    <div
                      key={s.id}
                      className="p-3.5 rounded-2xl bg-white border border-[#FFE0EE] flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#1E254D]">
                          {s.exerciseName}{' '}
                          <span className="font-normal text-[#6A739C]">· {s.machineName}</span>
                        </p>
                        <p className="text-[10px] text-[#6A739C] mt-0.5">
                          {new Date(s.dateISO).toLocaleDateString()} · {s.setsCompleted} set(s) × {s.reps}
                          {s.weightKg > 0 ? ` · ${s.weightKg} kg` : ''}
                          {s.distanceKm && s.distanceKm > 0 ? ` · ${s.distanceKm} km` : ''} · Est. ~
                          {s.estimatedCalories} kcal (approx.)
                        </p>
                        {s.notes && (
                          <p className="text-[10px] text-[#8E6DE0] mt-0.5">Note: {s.notes}</p>
                        )}
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-[#EBF6FF] font-pixel text-[8.5px] text-[#5BA4E6]">
                        {Math.floor(s.durationSeconds / 60)}:
                        {String(s.durationSeconds % 60).padStart(2, '0')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'records' && (
            <div className="space-y-3">
              {prList.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#6A739C] bg-white/80 rounded-2xl border border-dashed border-[#CDBBFF]">
                  No Personal Records yet — complete strength or cardio sessions to unlock your first real PRs!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {prList.map((pr) => (
                    <div
                      key={pr.exerciseName}
                      className="p-3.5 rounded-2xl bg-white border border-[#FFE0EE] shadow-sm space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-[#1E254D]">{pr.exerciseName}</p>
                        <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                      </div>
                      <p className="text-[10px] text-[#6A739C]">{pr.machineName}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {pr.maxWeightKg > 0 && (
                          <span className="px-2 py-0.5 rounded-lg bg-[#FFF0F7] text-[#FF6FAD] text-[10px] font-bold">
                            Max Weight: {pr.maxWeightKg} kg
                          </span>
                        )}
                        {pr.bestDistanceKm > 0 && (
                          <span className="px-2 py-0.5 rounded-lg bg-[#EBF6FF] text-[#5BA4E6] text-[10px] font-bold">
                            Best Dist: {pr.bestDistanceKm} km
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-lg bg-[#F3EBFF] text-[#8E6DE0] text-[10px] font-bold">
                          Max Sets: {pr.maxSets}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'charts' && (
            <div className="space-y-4">
              {gymState.sessions.length === 0 && gymState.hydrationLogs.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#6A739C] bg-white/80 rounded-2xl border border-dashed border-[#A8D8FF]">
                  Progress charts start empty — complete workouts or log hydration servings to visualize your 7-day trends!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Active Minutes Chart */}
                  <div className="p-4 rounded-2xl bg-white border border-[#FFE0EE] space-y-2">
                    <p className="font-pixel text-[9px] text-[#FF6FAD]">7-DAY ACTIVE MINUTES</p>
                    <svg viewBox="0 0 280 120" className="w-full h-36">
                      {chartData.map((d, i) => {
                        const barH = Math.round((d.activeMinutes / maxChartMin) * 78);
                        const bx = 12 + i * 38;
                        return (
                          <g key={d.dateKey}>
                            <rect x={bx} y={92 - barH} width="22" height={Math.max(2, barH)} rx="5" fill="#FF9FCB" />
                            <text x={bx + 11} y={88 - barH} textAnchor="middle" fontSize="8" fill="#303B60" fontWeight="bold">
                              {d.activeMinutes}
                            </text>
                            <text x={bx + 11} y="108" textAnchor="middle" fontSize="8" fill="#6A739C">
                              {d.dayLabel}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  {/* Completed Sets Chart */}
                  <div className="p-4 rounded-2xl bg-white border border-[#D9EEFF] space-y-2">
                    <p className="font-pixel text-[9px] text-[#5BA4E6]">7-DAY COMPLETED SETS</p>
                    <svg viewBox="0 0 280 120" className="w-full h-36">
                      {chartData.map((d, i) => {
                        const barH = Math.round((d.totalSets / maxChartSets) * 78);
                        const bx = 12 + i * 38;
                        return (
                          <g key={d.dateKey}>
                            <rect x={bx} y={92 - barH} width="22" height={Math.max(2, barH)} rx="5" fill="#75BDF5" />
                            <text x={bx + 11} y={88 - barH} textAnchor="middle" fontSize="8" fill="#303B60" fontWeight="bold">
                              {d.totalSets}
                            </text>
                            <text x={bx + 11} y="108" textAnchor="middle" fontSize="8" fill="#6A739C">
                              {d.dayLabel}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>
              )}
              <p className="text-[10px] text-[#6A739C]">
                Calorie figures shown in session history are rough MET-based gameplay estimates and are not medical or biometric measurements.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
