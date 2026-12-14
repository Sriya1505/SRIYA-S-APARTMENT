import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Dumbbell,
  Library,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { ModalShell } from '../components/modals/ModalShell';
import { ExerciseLibrary } from './ExerciseLibrary';
import { MUSCLE_GROUPS, MuscleGroup } from './exerciseLibraryData';
import { useGym } from './GymInteractionManager';

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s`;
}

export const WorkoutTracker: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, pushToast } = useApartment();
  const {
    todayExercises,
    workoutHistory,
    personalNotes,
    activeSession,
    addTodayExercise,
    updateTodayExercise,
    deleteTodayExercise,
    toggleExerciseCompleted,
    saveWorkoutToHistory,
    setPersonalNotes,
  } = useGym();

  const isNight = state.timeOfDay === 'night';
  const [tab, setTab] = useState<'today' | 'library' | 'history'>('today');

  // Quick add exercise fields
  const [quickName, setQuickName] = useState('');
  const [quickGroup, setQuickGroup] = useState<MuscleGroup>('Legs');
  const [quickSets, setQuickSets] = useState(3);
  const [quickReps, setQuickReps] = useState('12');

  const completedCount = todayExercises.filter((e) => e.completed).length;

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim()) return;
    addTodayExercise({
      name: quickName.trim(),
      muscleGroup: quickGroup,
      equipment: 'Home Gym',
      sets: quickSets,
      reps: quickReps || '10',
      restSeconds: 60,
      notes: '',
    });
    setQuickName('');
  };

  return (
    <ModalShell
      title="Home Gym · Workout Tracker & Library"
      subtitle="Track your real exercises, sets, reps, rest timers & weekly workout history"
      icon={<Dumbbell className="w-5 h-5" />}
      theme={isNight ? 'night' : 'day'}
      onClose={onClose}
      maxWidthClass="max-w-4xl"
    >
      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex gap-1.5">
          {[
            { id: 'today' as const, label: `Today (${completedCount}/${todayExercises.length})`, icon: <Dumbbell className="w-3.5 h-3.5" /> },
            { id: 'library' as const, label: 'Exercise Library (11)', icon: <Library className="w-3.5 h-3.5" /> },
            { id: 'history' as const, label: `History (${workoutHistory.length})`, icon: <Calendar className="w-3.5 h-3.5" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-pixel flex items-center gap-1.5 transition ${
                tab === t.id
                  ? 'bg-gradient-to-r from-[#FF91BD] to-[#65A9E8] text-white shadow-sm'
                  : isNight
                  ? 'bg-white/10 text-[#D9EEFF]'
                  : 'bg-white border border-[#D9EEFF] text-[#303B60]'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'today' && (
          <button
            type="button"
            onClick={() => {
              const saved = saveWorkoutToHistory();
              pushToast(
                saved ? '🎉' : '📝',
                saved
                  ? 'Saved today’s completed workout to History!'
                  : 'Mark at least one exercise completed or run a timed session first.'
              );
            }}
            className="px-3.5 py-1.5 rounded-xl bg-[#303B60] text-white font-pixel text-[10px] flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5 text-[#FF91BD]" />
            Save Session
          </button>
        )}
      </div>

      {/* TAB 1: TODAY'S WORKOUT */}
      {tab === 'today' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="md:col-span-2 space-y-3">
            {/* Quick Add Bar */}
            <form
              onSubmit={handleQuickAdd}
              className={`p-3 rounded-2xl border flex flex-wrap gap-2 items-center ${
                isNight ? 'bg-white/5 border-white/10' : 'bg-[#FFF0F7] border-[#FF91BD]/50'
              }`}
            >
              <input
                type="text"
                value={quickName}
                onChange={(e) => setQuickName(e.target.value)}
                placeholder="Add exercise (or pick from Library)..."
                className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-xl bg-white text-[#303B60] border border-[#D9EEFF]"
              />
              <select
                value={quickGroup}
                onChange={(e) => setQuickGroup(e.target.value as MuscleGroup)}
                className="px-2 py-1.5 rounded-xl bg-white text-[#303B60] border border-[#D9EEFF]"
              >
                {MUSCLE_GROUPS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={12}
                value={quickSets}
                onChange={(e) => setQuickSets(Number(e.target.value))}
                className="w-14 px-2 py-1.5 rounded-xl bg-white text-[#303B60] border border-[#D9EEFF]"
                title="Sets"
              />
              <input
                type="text"
                value={quickReps}
                onChange={(e) => setQuickReps(e.target.value)}
                className="w-16 px-2 py-1.5 rounded-xl bg-white text-[#303B60] border border-[#D9EEFF]"
                title="Reps"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[#FF91BD] text-[#303B60] font-pixel text-[10px] flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </form>

            {/* Exercise Checklist (Clean Empty State until user records!) */}
            {todayExercises.length === 0 ? (
              <div className="p-8 rounded-2xl border-2 border-dashed border-[#CDBBFF] text-center space-y-2">
                <Dumbbell className="w-8 h-8 mx-auto text-[#FF91BD]" />
                <div className="font-pixel text-xs">No Exercises Logged Yet</div>
                <p className="opacity-70 max-w-sm mx-auto">
                  Add exercises above or open the 11-category Exercise Library to plan today&apos;s workout.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('library')}
                  className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#FF91BD] to-[#A8D8FF] text-[#303B60] font-pixel text-[10px]"
                >
                  Browse Exercise Library
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-[38vh] overflow-y-auto pr-1">
                {todayExercises.map((ex) => (
                  <div
                    key={ex.id}
                    className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-2 ${
                      isNight
                        ? 'bg-white/5 border-white/10'
                        : 'bg-white border-[#D9EEFF]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 flex-1 min-w-[160px]">
                      <button
                        type="button"
                        onClick={() => toggleExerciseCompleted(ex.id)}
                        className={`w-5 h-5 rounded-md flex items-center justify-center border-2 shrink-0 ${
                          ex.completed
                            ? 'bg-[#7CE0B8] border-[#7CE0B8] text-white'
                            : 'border-[#FF91BD]'
                        }`}
                      >
                        {ex.completed && <Check className="w-3.5 h-3.5" />}
                      </button>
                      <div className="min-w-0">
                        <div className={`font-bold ${ex.completed ? 'line-through opacity-55' : ''}`}>
                          {ex.name}
                        </div>
                        <div className="text-[10px] opacity-65">
                          {ex.muscleGroup} · {ex.equipment}
                        </div>
                      </div>
                    </div>

                    {/* Inline Editable Sets & Reps */}
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={ex.sets}
                        onChange={(e) =>
                          updateTodayExercise(ex.id, { sets: Math.max(1, Number(e.target.value)) })
                        }
                        className="w-12 px-1.5 py-1 rounded-lg bg-[#F7EFFF] text-[#303B60] text-center font-mono"
                        title="Sets"
                      />
                      <span className="opacity-60">×</span>
                      <input
                        type="text"
                        value={ex.reps}
                        onChange={(e) => updateTodayExercise(ex.id, { reps: e.target.value })}
                        className="w-14 px-1.5 py-1 rounded-lg bg-[#F7EFFF] text-[#303B60] text-center font-mono"
                        title="Reps"
                      />
                      <button
                        type="button"
                        onClick={() => deleteTodayExercise(ex.id)}
                        className="p-1.5 rounded-lg text-[#FF6FAD] hover:bg-[#FFE4F0]"
                        title="Delete exercise"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Active Session Status + Personal Workout Notes */}
          <div className="space-y-3">
            <div
              className={`p-3.5 rounded-2xl border ${
                isNight ? 'bg-white/5 border-white/10' : 'bg-[#E6F4FF] border-[#A8D8FF]'
              }`}
            >
              <div className="font-pixel text-[10px] text-[#65A9E8] mb-1">SESSION METRICS</div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Active Duration:</span>
                  <strong className="font-mono">
                    {activeSession ? formatDuration(activeSession.elapsedSeconds) : '0m 0s'}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Completed Today:</span>
                  <strong className="font-mono">
                    {completedCount} / {todayExercises.length}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Logged Sessions:</span>
                  <strong className="font-mono">{workoutHistory.length}</strong>
                </div>
              </div>
            </div>

            <div
              className={`p-3.5 rounded-2xl border flex flex-col ${
                isNight ? 'bg-white/5 border-white/10' : 'bg-white border-[#FF91BD]/50'
              }`}
            >
              <div className="font-pixel text-[10px] text-[#FF6FAD] mb-1.5">
                PERSONAL WORKOUT NOTES
              </div>
              <textarea
                value={personalNotes}
                onChange={(e) => setPersonalNotes(e.target.value)}
                rows={7}
                placeholder="Record weights used, PRs, energy level, or recovery notes..."
                className="w-full p-2.5 rounded-xl bg-[#FFF8F5] text-[#303B60] text-xs focus:outline-none resize-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 11-CATEGORY EXERCISE LIBRARY */}
      {tab === 'library' && <ExerciseLibrary onCloseAfterStart={onClose} />}

      {/* TAB 3: REAL WEEKLY WORKOUT HISTORY */}
      {tab === 'history' && (
        <div className="space-y-3 text-xs">
          {workoutHistory.length === 0 ? (
            <div className="p-8 rounded-2xl border-2 border-dashed border-[#A8D8FF] text-center opacity-75">
              No saved workout history yet. Complete exercises and click <strong>Save Session</strong> to record your real progress!
            </div>
          ) : (
            <div className="space-y-2 max-h-[45vh] overflow-y-auto pr-1">
              {workoutHistory.map((h) => (
                <div
                  key={h.id}
                  className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-2 ${
                    isNight ? 'bg-white/5 border-white/10' : 'bg-white border-[#D9EEFF]'
                  }`}
                >
                  <div>
                    <div className="font-bold">
                      {new Date(h.dateISO).toLocaleDateString(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}{' '}
                      ·{' '}
                      <span className="font-mono text-[#FF6FAD]">
                        {formatDuration(h.durationSeconds)}
                      </span>
                    </div>
                    <div className="text-[11px] opacity-75 mt-0.5">{h.summary}</div>
                  </div>
                  <div className="flex gap-2 font-pixel text-[9px]">
                    <span className="px-2 py-1 rounded-lg bg-[#FFE4F0] text-[#303B60]">
                      {h.exercisesCompleted} EX
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-[#D9EEFF] text-[#303B60]">
                      {h.totalSets} SETS
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </ModalShell>
  );
};
