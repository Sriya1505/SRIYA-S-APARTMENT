import React, { useState } from 'react';
import { Droplets, Minus, Plus, Trash2, X } from 'lucide-react';
import {
  CityGymPersistedState,
  getTodayHydrationEntries,
  getTodayHydrationMl,
} from './WorkoutController';

interface HydrationTrackerProps {
  gymState: CityGymPersistedState;
  onLogServing: (amountMl: number, label: string) => void;
  onRemoveLastServing: () => void;
  onDeleteEntry: (id: string) => void;
  onChangeGoalMl: (goalMl: number) => void;
  onClose: () => void;
}

const GOAL_PRESETS = [1500, 2000, 2500, 3000];

export const HydrationTracker: React.FC<HydrationTrackerProps> = ({
  gymState,
  onLogServing,
  onRemoveLastServing,
  onDeleteEntry,
  onChangeGoalMl,
  onClose,
}) => {
  const [customMl, setCustomMl] = useState(250);
  const todayEntries = getTodayHydrationEntries(gymState.hydrationLogs);
  const todayMl = getTodayHydrationMl(gymState.hydrationLogs);
  const goalMl = Math.max(500, gymState.hydrationGoalMl);
  const pct = Math.min(100, Math.round((todayMl / goalMl) * 100));
  const servingsCount = todayEntries.length;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E254D]/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-3xl bg-gradient-to-br from-[#F4FAFF] via-[#FFF8F5] to-[#F3EBFF] border-2 border-white shadow-2xl overflow-hidden text-[#303B60]"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#75BDF5]/85 via-[#A8D8FF]/80 to-[#FF9FCB]/75 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Droplets className="w-5 h-5 text-[#1E254D]" />
            <div>
              <h2 className="font-pixel text-xs">💧 HYDRATION TRACKER &amp; WATER STATION</h2>
              <p className="text-[11px] text-[#1E254D]/80">
                {gymState.lockerGear.bottleLabel} · Manual water intake log
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close hydration tracker"
            className="p-1.5 rounded-xl bg-white/90 hover:bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Today's Progress Summary */}
          <div className="p-4 rounded-2xl bg-white border border-[#D9EEFF] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="#EBF6FF" strokeWidth="3.5" />
                  <circle
                    cx="18"
                    cy="18"
                    r="15.5"
                    fill="none"
                    stroke="#5BA4E6"
                    strokeWidth="3.5"
                    strokeDasharray={`${pct} 100`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute font-pixel text-[9px] text-[#1E254D]">{pct}%</span>
              </div>
              <div>
                <p className="font-pixel text-sm text-[#1E254D]">
                  {todayMl} <span className="text-xs font-sans text-[#6A739C]">/ {goalMl} ml</span>
                </p>
                <p className="text-xs text-[#5BA4E6] font-bold">
                  {servingsCount} serving{servingsCount === 1 ? '' : 's'} logged today
                </p>
                <p className="text-[10px] text-[#6A739C] mt-0.5">
                  Logged only when you drink or add a serving manually.
                </p>
              </div>
            </div>

            {/* Daily Goal Quick Select */}
            <div className="space-y-1">
              <p className="text-[9px] font-bold uppercase text-[#6A739C]">Daily Goal</p>
              <div className="flex gap-1">
                {GOAL_PRESETS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onChangeGoalMl(g)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold transition ${
                      goalMl === g
                        ? 'bg-[#5BA4E6] text-white'
                        : 'bg-[#EBF6FF] text-[#303B60] hover:bg-[#D9EEFF]'
                    }`}
                  >
                    {(g / 1000).toFixed(1)}L
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Add / Remove Servings */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onLogServing(250, 'Sip from Water Bottle (250 ml)')}
              className="py-2.5 px-3 rounded-2xl bg-[#5BA4E6] hover:bg-[#4995db] text-white font-pixel text-[9px] flex items-center justify-center gap-1.5 shadow-sm transition"
            >
              <Plus className="w-3.5 h-3.5" /> +250 ml Drink
            </button>
            <button
              type="button"
              onClick={() => onLogServing(500, 'Full Bottle Refill (500 ml)')}
              className="py-2.5 px-3 rounded-2xl bg-[#8E6DE0] hover:bg-[#7b5ad1] text-white font-pixel text-[9px] flex items-center justify-center gap-1.5 shadow-sm transition"
            >
              <Plus className="w-3.5 h-3.5" /> +500 ml Bottle
            </button>
            <button
              type="button"
              onClick={onRemoveLastServing}
              disabled={todayEntries.length === 0}
              className="py-2.5 px-3 rounded-2xl bg-rose-50 hover:bg-rose-100 disabled:opacity-45 text-rose-600 border border-rose-200 font-pixel text-[9px] flex items-center justify-center gap-1.5 transition"
            >
              <Minus className="w-3.5 h-3.5" /> Remove Serving
            </button>
          </div>

          {/* Custom Serving Amount */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const safe = Math.max(50, Math.min(1500, Number(customMl) || 250));
              onLogServing(safe, `Custom Serving (${safe} ml)`);
            }}
            className="flex items-center gap-2 bg-white p-2.5 rounded-2xl border border-[#FFE0EE]"
          >
            <span className="text-[11px] font-bold text-[#6A739C] pl-1">Custom ml:</span>
            <input
              type="number"
              min={50}
              max={1500}
              step={50}
              value={customMl}
              onChange={(e) => setCustomMl(Number(e.target.value))}
              className="w-24 px-2.5 py-1 rounded-xl bg-[#FFF8F5] border border-[#FFE0EE] text-xs font-bold outline-none"
            />
            <button
              type="submit"
              className="ml-auto px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8.5px]"
            >
              + Log Custom
            </button>
          </form>

          {/* Persisted Hydration History */}
          <div className="space-y-1.5">
            <p className="font-pixel text-[9px] text-[#5BA4E6]">
              HYDRATION HISTORY ({gymState.hydrationLogs.length})
            </p>
            {gymState.hydrationLogs.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#6A739C] bg-white/80 rounded-2xl border border-dashed border-[#A8D8FF]">
                No hydration servings logged yet. Click +250 ml Drink when Sriya hydrates!
              </div>
            ) : (
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {gymState.hydrationLogs.slice(0, 25).map((entry) => (
                  <div
                    key={entry.id}
                    className="px-3 py-2 rounded-xl bg-white border border-[#D9EEFF] flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#1E254D]">{entry.label}</p>
                      <p className="text-[10px] text-[#6A739C]">
                        {new Date(entry.dateISO).toLocaleDateString()} ·{' '}
                        {new Date(entry.dateISO).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-pixel text-[9px] text-[#5BA4E6]">+{entry.amountMl}ml</span>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label="Delete hydration entry"
                        className="p-1 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
