import React, { useMemo, useState } from 'react';
import { Play, Plus, Search } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import {
  BUILTIN_EXERCISES,
  ExerciseDefinition,
  MUSCLE_GROUPS,
  MuscleGroup,
} from './exerciseLibraryData';
import { GYM_STATIONS, GymEquipmentId } from './FitnessCharacterAnimations';
import { useGym } from './GymInteractionManager';

interface ExerciseLibraryProps {
  onCloseAfterStart?: () => void;
}

export const ExerciseLibrary: React.FC<ExerciseLibraryProps> = ({ onCloseAfterStart }) => {
  const { moveCharacterTo, pushToast } = useApartment();
  const { customExercises, addTodayExercise, addCustomExercise, startEquipmentWorkout } = useGym();

  const [group, setGroup] = useState<'All' | MuscleGroup>('All');
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);

  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState<MuscleGroup>('Full body');
  const [newEquipment, setNewEquipment] = useState('Dumbbells');
  const [newStation, setNewStation] = useState<GymEquipmentId>('dumbbells');
  const [newSets, setNewSets] = useState(3);
  const [newReps, setNewReps] = useState('12');
  const [newRest, setNewRest] = useState(60);
  const [newInstructions, setNewInstructions] = useState('');

  const allExercises = useMemo(
    () => [...customExercises, ...BUILTIN_EXERCISES],
    [customExercises]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allExercises.filter((ex) => {
      if (group !== 'All' && ex.muscleGroup !== group) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q) ||
        ex.muscleGroup.toLowerCase().includes(q)
      );
    });
  }, [allExercises, group, search]);

  const handlePerform = (ex: ExerciseDefinition) => {
    const station = GYM_STATIONS[ex.stationId];
    moveCharacterTo(station.standX, station.standY, 'idle', `Performing ${ex.name}`);
    startEquipmentWorkout(ex.stationId, ex.name, ex.animState);
    pushToast('💪', `Started ${ex.name}!`);
    onCloseAfterStart?.();
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const station = GYM_STATIONS[newStation];
    addCustomExercise({
      name: newName.trim(),
      muscleGroup: newGroup,
      equipment: newEquipment.trim() || station.name,
      stationId: newStation,
      animState: station.animState,
      instructions: newInstructions.trim() || 'Perform with steady form and controlled breathing.',
      defaultSets: newSets,
      defaultReps: newReps || '10',
      defaultRestSeconds: newRest,
    });
    pushToast('✨', `Added custom exercise "${newName.trim()}"`);
    setNewName('');
    setNewInstructions('');
    setCreating(false);
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Search + Create Custom Exercise Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercises or equipment..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white text-[#303B60] border border-[#D9EEFF] focus:outline-none focus:border-[#FF91BD]"
          />
        </div>
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF91BD] to-[#A8D8FF] text-[#303B60] font-pixel text-[10px] flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Create Custom
        </button>
      </div>

      {/* Custom Exercise Creator Form */}
      {creating && (
        <form
          onSubmit={handleCreateCustom}
          className="p-3.5 rounded-2xl bg-[#FFF0F7] border border-[#FF91BD] text-[#303B60] space-y-2.5"
        >
          <div className="font-pixel text-[10px] text-[#FF6FAD]">NEW CUSTOM EXERCISE</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Exercise name..."
              required
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#D9EEFF]"
            />
            <select
              value={newGroup}
              onChange={(e) => setNewGroup(e.target.value as MuscleGroup)}
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#D9EEFF]"
            >
              {MUSCLE_GROUPS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={newEquipment}
              onChange={(e) => setNewEquipment(e.target.value)}
              placeholder="Equipment required"
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#D9EEFF]"
            />
            <select
              value={newStation}
              onChange={(e) => setNewStation(e.target.value as GymEquipmentId)}
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#D9EEFF]"
            >
              <option value="dumbbells">Station: Dumbbells</option>
              <option value="bench-barbell">Station: Bench & Barbell</option>
              <option value="smith-machine">Station: Smith Machine</option>
              <option value="cable-lat">Station: Cable / Lat</option>
              <option value="treadmill">Station: Treadmill</option>
              <option value="bicycle">Station: Stationary Bike</option>
              <option value="yoga-mat">Station: Yoga Mat</option>
              <option value="skipping-rope">Station: Skipping Rope</option>
              <option value="kettlebell">Station: Kettlebells</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <label className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold">Sets</span>
              <input
                type="number"
                min={1}
                max={12}
                value={newSets}
                onChange={(e) => setNewSets(Number(e.target.value))}
                className="px-2 py-1 rounded-lg bg-white border border-[#D9EEFF]"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold">Reps / Time</span>
              <input
                type="text"
                value={newReps}
                onChange={(e) => setNewReps(e.target.value)}
                className="px-2 py-1 rounded-lg bg-white border border-[#D9EEFF]"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold">Rest (sec)</span>
              <input
                type="number"
                min={10}
                max={300}
                value={newRest}
                onChange={(e) => setNewRest(Number(e.target.value))}
                className="px-2 py-1 rounded-lg bg-white border border-[#D9EEFF]"
              />
            </label>
          </div>
          <input
            type="text"
            value={newInstructions}
            onChange={(e) => setNewInstructions(e.target.value)}
            placeholder="Form cues & instructions..."
            className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-[#D9EEFF]"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCreating(false)} className="px-3 py-1 text-xs">
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[10px]"
            >
              Save Exercise
            </button>
          </div>
        </form>
      )}

      {/* 11 Muscle Group Filter Chips */}
      <div className="flex flex-wrap gap-1.5">
        {(['All', ...MUSCLE_GROUPS] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setGroup(m)}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition ${
              group === m
                ? 'bg-[#FF91BD] text-[#303B60] shadow-sm'
                : 'bg-white/80 text-[#303B60] border border-[#D9EEFF]'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Exercise Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[42vh] overflow-y-auto pr-1">
        {visible.map((ex) => (
          <div
            key={ex.id}
            className="p-3 rounded-2xl bg-white/90 text-[#303B60] border border-[#D9EEFF] flex flex-col justify-between gap-2"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="font-bold text-xs">{ex.name}</div>
                <span className="px-2 py-0.5 rounded-lg bg-[#E8EAF2] text-[10px] font-bold shrink-0">
                  {ex.muscleGroup}
                </span>
              </div>
              <div className="text-[10px] text-[#65A9E8] font-semibold mt-0.5">
                Equipment: {ex.equipment} · {ex.defaultSets}×{ex.defaultReps} · Rest {ex.defaultRestSeconds}s
              </div>
              <p className="text-[11px] opacity-75 mt-1 leading-snug">{ex.instructions}</p>
            </div>

            <div className="flex items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  addTodayExercise({
                    name: ex.name,
                    muscleGroup: ex.muscleGroup,
                    equipment: ex.equipment,
                    sets: ex.defaultSets,
                    reps: ex.defaultReps,
                    restSeconds: ex.defaultRestSeconds,
                    notes: '',
                  });
                  pushToast('📝', `Added ${ex.name} to Today's Workout`);
                }}
                className="flex-1 py-1.5 rounded-xl bg-[#A8D8FF]/45 hover:bg-[#A8D8FF]/80 font-bold text-[11px]"
              >
                + Add to Today
              </button>
              <button
                type="button"
                onClick={() => handlePerform(ex)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF91BD] to-[#65A9E8] text-white font-pixel text-[9px] flex items-center gap-1"
              >
                <Play className="w-3 h-3 fill-current" />
                Perform
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
