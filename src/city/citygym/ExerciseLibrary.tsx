import React, { useMemo, useState } from 'react';
import { Dumbbell, Navigation, Plus, Search } from 'lucide-react';
import { MuscleGroup } from '../../gym/exerciseLibraryData';
import { CITY_GYM_EQUIPMENT } from './GymEquipment';
import { CityGymZoneId } from './WorkoutController';

export interface LibraryExerciseRow {
  id: string;
  name: string;
  machineId: string;
  machineName: string;
  zone: CityGymZoneId;
  muscleGroup: MuscleGroup;
  defaultReps: string;
  defaultWeightKg: number;
  cues: string[];
  icon: string;
}

interface ExerciseLibraryProps {
  onAddExercise: (item: {
    name: string;
    muscleGroup: MuscleGroup;
    equipment: string;
    sets: number;
    reps: string;
    restSeconds: number;
    notes: string;
  }) => void;
  onWalkToMachine?: (machineId: string) => void;
}

const ZONE_FILTERS: { id: 'all' | CityGymZoneId; label: string }[] = [
  { id: 'all', label: 'All Zones' },
  { id: 'cardio', label: 'Cardio' },
  { id: 'strength', label: 'Strength' },
  { id: 'functional', label: 'Functional' },
  { id: 'yoga', label: 'Yoga & Recovery' },
];

export const ExerciseLibrary: React.FC<ExerciseLibraryProps> = ({
  onAddExercise,
  onWalkToMachine,
}) => {
  const [query, setQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState<'all' | CityGymZoneId>('all');
  const [muscleFilter, setMuscleFilter] = useState<string>('all');

  const allRows = useMemo<LibraryExerciseRow[]>(() => {
    const rows: LibraryExerciseRow[] = [];
    for (const machine of CITY_GYM_EQUIPMENT) {
      if (machine.kind !== 'machine') continue;
      for (const ex of machine.exerciseOptions) {
        rows.push({
          id: `${machine.id}-${ex.name}`,
          name: ex.name,
          machineId: machine.id,
          machineName: machine.name,
          zone: machine.zone,
          muscleGroup: ex.muscleGroup,
          defaultReps: ex.defaultReps,
          defaultWeightKg: ex.defaultWeightKg ?? 0,
          cues: ex.cues,
          icon: machine.icon,
        });
      }
    }
    return rows;
  }, []);

  const muscles = useMemo(() => {
    const set = new Set<string>(allRows.map((r) => r.muscleGroup));
    return ['all', ...Array.from(set).sort()];
  }, [allRows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRows.filter((row) => {
      if (zoneFilter !== 'all' && row.zone !== zoneFilter) return false;
      if (muscleFilter !== 'all' && row.muscleGroup !== muscleFilter) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.machineName.toLowerCase().includes(q) ||
        row.muscleGroup.toLowerCase().includes(q)
      );
    });
  }, [allRows, query, zoneFilter, muscleFilter]);

  return (
    <div className="space-y-3">
      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-3 rounded-2xl border border-[#FFE0EE]">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 text-[#8E6DE0] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search exercises, machines, or muscles..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#FFE0EE] text-xs outline-none focus:border-[#FF6FAD]"
          />
        </div>

        <select
          value={muscleFilter}
          onChange={(e) => setMuscleFilter(e.target.value)}
          aria-label="Filter by muscle group"
          className="px-2.5 py-1.5 rounded-xl bg-[#EBF6FF] border border-[#A8D8FF] text-xs font-bold text-[#303B60] outline-none"
        >
          {muscles.map((m) => (
            <option key={m} value={m}>
              {m === 'all' ? 'All Muscles' : m}
            </option>
          ))}
        </select>
      </div>

      {/* Zone Pills */}
      <div className="flex flex-wrap gap-1.5">
        {ZONE_FILTERS.map((zf) => (
          <button
            key={zf.id}
            type="button"
            onClick={() => setZoneFilter(zf.id)}
            className={`px-3 py-1 rounded-xl font-pixel text-[8.5px] transition ${
              zoneFilter === zf.id
                ? 'bg-[#8E6DE0] text-white shadow-sm'
                : 'bg-white border border-[#E8E0FF] text-[#303B60] hover:border-[#8E6DE0]'
            }`}
          >
            {zf.label}
          </button>
        ))}
        <span className="ml-auto text-[11px] font-bold text-[#6A739C] self-center">
          {filtered.length} exercises
        </span>
      </div>

      {/* Exercise Cards */}
      {filtered.length === 0 ? (
        <div className="py-8 text-center text-xs text-[#6A739C] bg-white/80 rounded-2xl border border-dashed border-[#CDBBFF]">
          No exercises match that search. Try clearing filters!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[400px] overflow-y-auto pr-1">
          {filtered.map((row) => (
            <div
              key={row.id}
              className="p-3 rounded-2xl bg-white border border-[#FFE0EE] hover:border-[#FF9FCB] shadow-sm flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">{row.icon}</span>
                    <p className="text-xs font-bold text-[#1E254D]">{row.name}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#F3EBFF] text-[#8E6DE0] text-[9px] font-bold shrink-0">
                    {row.muscleGroup}
                  </span>
                </div>
                <p className="text-[10px] text-[#5BA4E6] font-semibold mt-0.5 flex items-center gap-1">
                  <Dumbbell className="w-3 h-3" /> {row.machineName} · Default {row.defaultReps}
                  {row.defaultWeightKg > 0 ? ` · ${row.defaultWeightKg} kg` : ''}
                </p>
                {row.cues[0] && (
                  <p className="text-[10px] text-[#6A739C] mt-1 leading-snug">
                    Tip: {row.cues[0]}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onAddExercise({
                      name: row.name,
                      muscleGroup: row.muscleGroup,
                      equipment: row.machineName,
                      sets: row.zone === 'cardio' || row.zone === 'yoga' ? 1 : 3,
                      reps: row.defaultReps,
                      restSeconds: 45,
                      notes: row.defaultWeightKg > 0 ? `${row.defaultWeightKg} kg` : '',
                    })
                  }
                  className="flex-1 py-1.5 rounded-xl bg-[#FFF0F7] hover:bg-[#FF6FAD] hover:text-white text-[#FF6FAD] font-pixel text-[8px] flex items-center justify-center gap-1 transition"
                >
                  <Plus className="w-3 h-3" /> Add to Today
                </button>
                {onWalkToMachine && (
                  <button
                    type="button"
                    onClick={() => onWalkToMachine(row.machineId)}
                    className="px-2.5 py-1.5 rounded-xl bg-[#EBF6FF] hover:bg-[#5BA4E6] hover:text-white text-[#303B60] font-pixel text-[8px] flex items-center gap-1 transition"
                  >
                    <Navigation className="w-3 h-3" /> Go Train
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
