import React, { useEffect, useState } from 'react';
import { CheckCircle2, Pause, Play, Square, Timer, X } from 'lucide-react';
import { CharacterSpriteHtml } from '../../character/CharacterSprite';
import { useCharacterState } from '../../character/CharacterStateManager';
import { CharacterAnimState } from '../../character/characterTypes';
import { MuscleGroup } from '../../gym/exerciseLibraryData';
import { GymEquipmentId } from '../../gym/FitnessCharacterAnimations';
import { useGym } from '../../gym/GymInteractionManager';

export interface CityGymMachineSpec {
  id: string;
  gymEquipmentId: GymEquipmentId;
  name: string;
  zone: 'cardio' | 'strength' | 'yoga';
  muscleGroup: MuscleGroup;
  defaultExercise: string;
  exerciseOptions: { name: string; anim: CharacterAnimState; muscleGroup: MuscleGroup }[];
  hasSpeed?: boolean;
  hasResistance?: boolean;
  icon: string;
}

interface WorkoutSessionManagerProps {
  machine: CityGymMachineSpec;
  onAnimChange: (anim: CharacterAnimState | null) => void;
  onWorkoutSaved: (summary: string) => void;
  onClose: () => void;
}

export const WorkoutSessionManager: React.FC<WorkoutSessionManagerProps> = ({
  machine,
  onAnimChange,
  onWorkoutSaved,
  onClose,
}) => {
  const { appearance } = useCharacterState();
  const {
    startEquipmentWorkout,
    pauseWorkout,
    resumeWorkout,
    stopWorkout,
    addTodayExercise,
    saveWorkoutToHistory,
  } = useGym();

  const [selectedEx, setSelectedEx] = useState(machine.exerciseOptions[0]);
  const [targetSets, setTargetSets] = useState(3);
  const [targetReps, setTargetReps] = useState(machine.zone === 'cardio' ? '10 min' : '12');
  const [speedLevel, setSpeedLevel] = useState(5);
  const [resistanceLevel, setResistanceLevel] = useState(4);
  const [completedSets, setCompletedSets] = useState(0);
  const [phase, setPhase] = useState<'ready' | 'active' | 'paused' | 'resting'>('ready');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [restLeft, setRestLeft] = useState(0);
  const [frameTick, setFrameTick] = useState(0);

  // Live animation frame stepper inside preview card
  useEffect(() => {
    const id = window.setInterval(() => setFrameTick((f) => (f + 1) % 6), 160);
    return () => window.clearInterval(id);
  }, []);

  // Stopwatch & Rest Timer
  useEffect(() => {
    if (phase === 'ready' || phase === 'paused') return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
      if (phase === 'resting') {
        setRestLeft((r) => {
          if (r <= 1) {
            setPhase('active');
            onAnimChange(selectedEx.anim);
            return 0;
          }
          return r - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, selectedEx.anim, onAnimChange]);

  const handleStart = () => {
    setPhase('active');
    onAnimChange(selectedEx.anim);
    startEquipmentWorkout(machine.gymEquipmentId, selectedEx.name, selectedEx.anim);
  };

  const handlePause = () => {
    setPhase('paused');
    onAnimChange('RESTING');
    pauseWorkout();
  };

  const handleResume = () => {
    setPhase('active');
    onAnimChange(selectedEx.anim);
    resumeWorkout();
  };

  const handleCompleteSet = () => {
    const nextSets = Math.min(targetSets, completedSets + 1);
    setCompletedSets(nextSets);
    if (nextSets < targetSets) {
      setPhase('resting');
      setRestLeft(20);
      onAnimChange('RESTING');
    } else {
      handleFinishAndSave(nextSets);
    }
  };

  const handleFinishAndSave = (setsDone = Math.max(1, completedSets)) => {
    addTodayExercise({
      name: `${selectedEx.name} (${machine.name})`,
      muscleGroup: selectedEx.muscleGroup,
      equipment: machine.name,
      sets: setsDone,
      reps: targetReps,
      restSeconds: 20,
      notes: `City Gym · ${Math.max(1, Math.round(elapsedSec / 60))} min`,
    });
    stopWorkout(true);
    saveWorkoutToHistory();
    onAnimChange(null);
    onWorkoutSaved(`Completed ${setsDone} set(s) of ${selectedEx.name} at City Gym! 💪`);
    onClose();
  };

  const handleCancel = () => {
    stopWorkout(false);
    onAnimChange(null);
    onClose();
  };

  const livePreviewAnim: CharacterAnimState =
    phase === 'active' ? selectedEx.anim : phase === 'resting' || phase === 'paused' ? 'RESTING' : 'IDLE';

  const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#303B60]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={handleCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden text-[#303B60]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/80 via-[#CDBBFF]/65 to-[#A8D8FF]/75 border-b border-white flex items-center justify-between">
          <div>
            <p className="font-pixel text-[9px] text-[#303B60]/80 uppercase">
              CAMEL CREW GYM · {machine.zone} ZONE
            </p>
            <h2 className="font-pixel text-sm">
              {machine.icon} {machine.name}
            </h2>
          </div>
          <button type="button" onClick={handleCancel} className="p-2 rounded-xl bg-white/90">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* Live Animated Exercise Preview */}
          <div className="md:col-span-5 rounded-3xl bg-white/95 border-2 border-[#FF9FCB]/60 p-4 flex flex-col items-center justify-between min-h-[260px]">
            <div className="w-full flex items-center justify-between text-[10px] font-pixel">
              <span className="text-[#FF6FAD]">{phase.toUpperCase()}</span>
              <span className="text-[#5BA4E6] flex items-center gap-1">
                <Timer className="w-3 h-3" /> {fmt(elapsedSec)}
              </span>
            </div>

            <div className="my-2">
              <CharacterSpriteHtml
                appearance={appearance}
                animState={livePreviewAnim}
                direction="front"
                frame={frameTick}
                scale={3.2}
              />
            </div>

            <div className="w-full text-center space-y-1">
              <p className="font-bold text-xs">{selectedEx.name}</p>
              <p className="text-[11px] font-pixel text-[#8E6DE0]">
                {phase === 'resting'
                  ? `RESTING: ${restLeft}s LEFT 💧`
                  : `SETS: ${completedSets} / ${targetSets} · REPS: ${targetReps}`}
              </p>
            </div>
          </div>

          {/* Interactive Workout Controls */}
          <div className="md:col-span-7 space-y-3.5">
            {/* Exercise Selector */}
            <div>
              <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1">
                Choose Exercise on {machine.name}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {machine.exerciseOptions.map((ex) => (
                  <button
                    key={ex.name}
                    type="button"
                    onClick={() => {
                      setSelectedEx(ex);
                      if (phase === 'active') onAnimChange(ex.anim);
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${
                      selectedEx.name === ex.name
                        ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                        : 'bg-white border-gray-200 text-[#303B60]'
                    }`}
                  >
                    {ex.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Sets & Reps */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-2xl bg-white border border-[#FFE0EE]">
                <p className="text-[10px] font-bold text-[#6A739C]">Sets</p>
                <div className="flex items-center gap-2 mt-1">
                  {[2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setTargetSets(n)}
                      className={`px-2 py-1 rounded-lg font-pixel text-[10px] ${
                        targetSets === n ? 'bg-[#FF6FAD] text-white' : 'bg-[#FFF0F7]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-2.5 rounded-2xl bg-white border border-[#D9EEFF]">
                <p className="text-[10px] font-bold text-[#6A739C]">Reps / Goal</p>
                <input
                  type="text"
                  value={targetReps}
                  onChange={(e) => setTargetReps(e.target.value)}
                  className="mt-1 w-full px-2 py-1 rounded-lg bg-[#EBF6FF] text-xs font-bold outline-none"
                />
              </div>
            </div>

            {/* Speed & Resistance Controls */}
            {(machine.hasSpeed || machine.hasResistance) && (
              <div className="grid grid-cols-2 gap-2.5">
                {machine.hasSpeed && (
                  <div className="p-2.5 rounded-2xl bg-white border border-[#D9EEFF]">
                    <div className="flex justify-between text-[10px] font-bold">
                      <span>Speed</span>
                      <span className="text-[#5BA4E6]">Lvl {speedLevel}</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={speedLevel}
                      onChange={(e) => setSpeedLevel(Number(e.target.value))}
                      className="w-full accent-[#FF6FAD]"
                    />
                  </div>
                )}
                {machine.hasResistance && (
                  <div className="p-2.5 rounded-2xl bg-white border border-[#E8E0FF]">
                    <div className="flex justify-between text-[10px] font-bold">
                      <span>Resistance</span>
                      <span className="text-[#8E6DE0]">Lvl {resistanceLevel}</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={resistanceLevel}
                      onChange={(e) => setResistanceLevel(Number(e.target.value))}
                      className="w-full accent-[#8E6DE0]"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Start / Pause / Resume / Complete Set / Finish */}
            <div className="flex flex-wrap gap-2 pt-1">
              {phase === 'ready' && (
                <button
                  type="button"
                  onClick={handleStart}
                  className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#5BA4E6] text-white font-pixel text-[10px] flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Play className="w-3.5 h-3.5" /> START WORKOUT ♡
                </button>
              )}

              {phase === 'active' && (
                <>
                  <button
                    type="button"
                    onClick={handleCompleteSet}
                    className="flex-1 py-2.5 rounded-2xl bg-[#58C482] text-white font-pixel text-[10px] flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" /> COMPLETE SET ({completedSets + 1}/{targetSets})
                  </button>
                  <button
                    type="button"
                    onClick={handlePause}
                    className="px-3.5 py-2.5 rounded-2xl bg-[#FFE082] text-[#303B60] font-pixel text-[10px] flex items-center gap-1"
                  >
                    <Pause className="w-3.5 h-3.5" /> Pause
                  </button>
                </>
              )}

              {phase === 'paused' && (
                <button
                  type="button"
                  onClick={handleResume}
                  className="flex-1 py-2.5 rounded-2xl bg-[#5BA4E6] text-white font-pixel text-[10px] flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" /> RESUME
                </button>
              )}

              {phase === 'resting' && (
                <button
                  type="button"
                  onClick={() => {
                    setRestLeft(0);
                    setPhase('active');
                    onAnimChange(selectedEx.anim);
                  }}
                  className="flex-1 py-2.5 rounded-2xl bg-[#8E6DE0] text-white font-pixel text-[10px]"
                >
                  SKIP REST → NEXT SET ▶
                </button>
              )}

              {phase !== 'ready' && (
                <button
                  type="button"
                  onClick={() => handleFinishAndSave()}
                  className="px-4 py-2.5 rounded-2xl bg-[#303B60] text-white font-pixel text-[10px] flex items-center gap-1"
                >
                  <Square className="w-3 h-3" /> Finish &amp; Save
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
