import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Dumbbell, Pause, Play, Square, Timer } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { useGym } from './GymInteractionManager';

function fmtTime(sec: number) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

/**
 * Floating active workout controller rendered cleanly at top-center while the
 * female protagonist performs live gym equipment animations.
 */
export const WorkoutTimer: React.FC = () => {
  const { state, setActivePanel, pushToast } = useApartment();
  const {
    activeSession,
    pauseWorkout,
    resumeWorkout,
    startRestTimer,
    stopWorkout,
  } = useGym();

  if (!activeSession || state.currentRoom !== 'gym') return null;

  const isNight = state.timeOfDay === 'night';

  return (
    <motion.div
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      className="fixed top-16 left-1/2 -translate-x-1/2 z-40 max-w-[94vw]"
    >
      <div
        className={`px-4 py-2.5 rounded-2xl shadow-glass-soft flex flex-wrap items-center gap-3 ${
          isNight ? 'glass-pastel-night text-[#FFFFFF]' : 'glass-pastel text-[#303B60]'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF91BD] to-[#A8D8FF] text-white flex items-center justify-center">
            <Dumbbell className="w-4 h-4" />
          </span>
          <div>
            <div className="font-pixel text-[10px] text-[#FF6FAD] leading-tight">
              {activeSession.status === 'resting'
                ? `RESTING · ${fmtTime(activeSession.restSecondsLeft)}`
                : activeSession.status === 'paused'
                ? 'PAUSED'
                : 'ACTIVE WORKOUT'}
            </div>
            <div className="text-xs font-bold leading-tight">
              {activeSession.exerciseName} ·{' '}
              <span className="font-mono text-[#65A9E8]">
                {fmtTime(activeSession.elapsedSeconds)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {activeSession.status === 'active' ? (
            <button
              type="button"
              onClick={pauseWorkout}
              className="px-2.5 py-1.5 rounded-xl bg-[#CDBBFF]/40 hover:bg-[#CDBBFF]/70 text-xs font-bold flex items-center gap-1"
            >
              <Pause className="w-3.5 h-3.5" />
              Pause
            </button>
          ) : (
            <button
              type="button"
              onClick={resumeWorkout}
              className="px-2.5 py-1.5 rounded-xl bg-[#7CE0B8] text-[#1E3B2F] text-xs font-bold flex items-center gap-1"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Resume
            </button>
          )}

          <button
            type="button"
            onClick={() => startRestTimer(30)}
            className="px-2.5 py-1.5 rounded-xl bg-[#A8D8FF]/45 hover:bg-[#A8D8FF]/75 text-xs font-bold flex items-center gap-1"
            title="Start 30s rest timer between sets"
          >
            <Timer className="w-3.5 h-3.5" />
            30s Rest
          </button>

          <button
            type="button"
            onClick={() => setActivePanel('gym-tracker')}
            className="px-2.5 py-1.5 rounded-xl bg-white/75 text-[#303B60] text-xs font-bold"
          >
            Tracker
          </button>

          <button
            type="button"
            onClick={() => {
              stopWorkout(true);
              pushToast('💪', 'Workout saved to history! Great session!');
            }}
            className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FF91BD] to-[#65A9E8] text-white font-pixel text-[9px] flex items-center gap-1"
            title="Finish and log workout"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Log
          </button>

          <button
            type="button"
            onClick={() => {
              stopWorkout(false);
              pushToast('🧘', 'Workout stopped');
            }}
            className="p-1.5 rounded-xl bg-[#FF6FAD]/20 text-[#FF6FAD] hover:bg-[#FF6FAD] hover:text-white"
            title="Stop without logging"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
