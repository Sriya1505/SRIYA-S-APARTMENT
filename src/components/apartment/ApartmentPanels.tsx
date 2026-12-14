import React, { useEffect, useState } from 'react';
import {
  AlarmClock,
  BookOpen,
  Check,
  ChefHat,
  Flower2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react';
import { CharacterSpriteHtml } from '../../character/CharacterSprite';
import { useCharacterState } from '../../character/CharacterStateManager';
import { WardrobeInterface } from '../../wardrobe/WardrobeInterface';
import {
  ACCESSORY_OPTIONS,
  HAIRSTYLE_OPTIONS,
  OUTFIT_OPTIONS,
} from '../../character/characterTypes';
import { useApartment } from '../../context/ApartmentContext';
import {
  KITCHEN_INGREDIENTS,
  KITCHEN_RECIPES,
} from '../../data/apartmentData';
import { DiningDecorId, DiningSetupId } from '../../types/apartment';
import { ModalShell } from '../modals/ModalShell';

/* ==================== 1. WARDROBE STYLING PANEL (NEW 48x64 PROTAGONIST) ==================== */
export const WardrobePanel: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <WardrobeInterface onClose={onClose} />
);

/* ==================== 2. VIRTUAL RECIPE-MAKING PANEL ==================== */
export const CookingPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, cookRecipe, pushToast } = useApartment();
  const isNight = state.timeOfDay === 'night';
  const [selected, setSelected] = useState<string[]>(['strawberry', 'cream', 'flour']);

  const toggleIngredient = (id: string) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((i) => i !== id)
        : prev.length < 3
        ? [...prev, id]
        : [...prev.slice(1), id]
    );
  };

  const matchedRecipe = KITCHEN_RECIPES.find((r) =>
    r.ingredients.every((ing) => selected.includes(ing))
  );

  const handleCraft = () => {
    if (matchedRecipe) {
      cookRecipe(matchedRecipe.name);
    } else if (selected.length > 0) {
      cookRecipe('Pastel Mystery Treat');
    } else {
      pushToast('🍓', 'Pick up to 3 ingredients to cook!');
    }
  };

  return (
    <ModalShell
      title="Pastel Kitchen · Recipe Crafter"
      subtitle="Combine 3 ingredients or click a recipe to cook & serve in Dining Room"
      icon={<ChefHat className="w-5 h-5" />}
      theme={isNight ? 'night' : 'day'}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      {/* Ingredient Picker */}
      <div className="mb-4">
        <div className="font-pixel text-[11px] mb-2">
          Select Ingredients ({selected.length}/3)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {KITCHEN_INGREDIENTS.map((ing) => {
            const active = selected.includes(ing.id);
            return (
              <button
                key={ing.id}
                type="button"
                onClick={() => toggleIngredient(ing.id)}
                className={`p-2.5 rounded-xl text-xs font-bold border-2 transition flex items-center gap-2 ${
                  active
                    ? 'border-[#FF6FAD] bg-[#FF9FCB]/25'
                    : isNight
                    ? 'border-white/10 bg-white/5'
                    : 'border-[#D9EEFF] bg-white'
                }`}
              >
                <span className="text-lg">{ing.emoji}</span>
                <span>{ing.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Craft Button Banner */}
      <div className="rounded-2xl p-4 mb-5 bg-gradient-to-r from-[#FF9FCB]/30 via-[#CDBBFF]/25 to-[#A8D8FF]/30 border border-[#FF9FCB]/50 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-pixel text-[10px] text-[#FF6FAD]">MIXING BOWL PREVIEW</div>
          <div className="font-bold text-sm mt-0.5">
            {matchedRecipe
              ? `${matchedRecipe.emoji} ${matchedRecipe.name}`
              : '✨ Custom Pastel Fusion Dish'}
          </div>
        </div>
        <button
          type="button"
          onClick={handleCraft}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-xs hover:brightness-105 transition"
        >
          Cook & Serve 🍰
        </button>
      </div>

      {/* Recipe Book */}
      <h4 className="font-pixel text-[11px] mb-2">Apartment Recipe Book</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {KITCHEN_RECIPES.map((r) => (
          <div
            key={r.id}
            className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
              isNight ? 'bg-white/5 border-white/10' : 'bg-white border-[#FF9FCB]/40'
            }`}
          >
            <div>
              <div className="font-bold text-xs">
                {r.emoji} {r.name}
              </div>
              <div className="text-[11px] opacity-70">{r.description}</div>
            </div>
            <button
              type="button"
              onClick={() => cookRecipe(r.name)}
              className="px-3 py-1.5 rounded-xl bg-[#FF9FCB]/35 hover:bg-[#FF9FCB]/60 text-xs font-pixel shrink-0"
            >
              Cook
            </button>
          </div>
        ))}
      </div>
    </ModalShell>
  );
};

/* ==================== 3. DINING ROOM STYLING PANEL ==================== */
export const DiningPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, setDiningOptions } = useApartment();
  const isNight = state.timeOfDay === 'night';
  const { diningSetup, diningDecor, diningFood, cookedDishes } = state.furniture;

  const setups: { id: DiningSetupId; label: string; emoji: string }[] = [
    { id: 'breakfast', label: 'Sunny Breakfast', emoji: '🥞' },
    { id: 'tea-party', label: 'Sakura Tea Party', emoji: '🫖' },
    { id: 'dinner', label: 'Candlelight Dinner', emoji: '🍷' },
    { id: 'pizza-night', label: 'Cozy Pizza Night', emoji: '🍕' },
  ];

  const decors: { id: DiningDecorId; label: string; emoji: string }[] = [
    { id: 'sakura-vase', label: 'Sakura Vase', emoji: '🌸' },
    { id: 'candles', label: 'Pastel Candles', emoji: '🕯️' },
    { id: 'berry-bowl', label: 'Berry Centerpiece', emoji: '🍓' },
    { id: 'star-garland', label: 'Star Garland', emoji: '✨' },
  ];

  return (
    <ModalShell
      title="Dining Table Stylist"
      subtitle="Place cooked dishes on the table & switch dining ambiance"
      icon={<Utensils className="w-5 h-5" />}
      theme={isNight ? 'night' : 'day'}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        <div>
          <h4 className="font-pixel text-[11px] mb-2">Place Food on Table</h4>
          <div className="flex flex-wrap gap-2">
            {cookedDishes.map((dish) => (
              <button
                key={dish}
                type="button"
                onClick={() => setDiningOptions({ diningFood: dish })}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition ${
                  diningFood === dish
                    ? 'border-[#FF6FAD] bg-[#FF9FCB]/25'
                    : isNight
                    ? 'border-white/10 bg-white/5'
                    : 'border-[#D9EEFF] bg-white'
                }`}
              >
                🍰 {dish}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-pixel text-[11px] mb-2">Dining Setup Theme</h4>
          <div className="grid grid-cols-2 gap-2.5">
            {setups.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setDiningOptions({ diningSetup: s.id })}
                className={`p-3 rounded-xl text-xs font-bold border-2 text-left transition ${
                  diningSetup === s.id
                    ? 'border-[#FF6FAD] bg-[#FF9FCB]/25'
                    : isNight
                    ? 'border-white/10 bg-white/5'
                    : 'border-[#D9EEFF] bg-white'
                }`}
              >
                {s.emoji} {s.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-pixel text-[11px] mb-2">Table Centerpiece Decoration</h4>
          <div className="grid grid-cols-2 gap-2.5">
            {decors.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDiningOptions({ diningDecor: d.id })}
                className={`p-3 rounded-xl text-xs font-bold border-2 text-left transition ${
                  diningDecor === d.id
                    ? 'border-[#A8D8FF] bg-[#A8D8FF]/25'
                    : isNight
                    ? 'border-white/10 bg-white/5'
                    : 'border-[#FF9FCB]/40 bg-white'
                }`}
              >
                {d.emoji} {d.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </ModalShell>
  );
};

/* ==================== 4. BEDROOM ALARM MANAGER ==================== */
export const AlarmPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, addAlarm, toggleAlarm, deleteAlarm } = useApartment();
  const isNight = state.timeOfDay === 'night';
  const [time, setTime] = useState('08:00');
  const [label, setLabel] = useState('');

  return (
    <ModalShell
      title="Bedroom Alarm Clock"
      subtitle="Schedule cozy morning wakeups & evening reminders"
      icon={<AlarmClock className="w-5 h-5" />}
      theme={isNight ? 'night' : 'day'}
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-3 mb-4">
        {state.furniture.alarms.map((al) => (
          <div
            key={al.id}
            className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
              isNight ? 'bg-white/5 border-white/10' : 'bg-white border-[#FF9FCB]/50'
            }`}
          >
            <div>
              <div className="font-pixel text-base text-[#FF6FAD]">{al.time}</div>
              <div className="text-xs opacity-75">{al.label}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleAlarm(al.id)}
                className={`px-3 py-1 rounded-xl text-xs font-pixel ${
                  al.enabled ? 'bg-[#7CE0B8] text-[#1E3B2F]' : 'bg-gray-400/30 opacity-65'
                }`}
              >
                {al.enabled ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => deleteAlarm(al.id)}
                className="p-1.5 rounded-lg hover:bg-[#FF6FAD]/20 text-[#FF6FAD]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          addAlarm(time, label);
          setLabel('');
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className={`px-3 py-2 rounded-xl text-xs font-mono ${
            isNight ? 'bg-[#1A203B] text-white' : 'bg-white border border-[#D9EEFF]'
          }`}
        />
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Alarm label..."
          className={`flex-1 px-3 py-2 rounded-xl text-xs ${
            isNight ? 'bg-[#1A203B] text-white' : 'bg-white border border-[#D9EEFF]'
          }`}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#A8D8FF] text-white font-pixel text-xs"
        >
          Add
        </button>
      </form>
    </ModalShell>
  );
};

/* ==================== 5. MIRROR APPEARANCE REFLECTION ==================== */
export const MirrorPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, setActivePanel } = useApartment();
  const { appearance } = useCharacterState();
  const isNight = state.timeOfDay === 'night';
  const outfit = OUTFIT_OPTIONS.find((o) => o.id === appearance.outfit) ?? OUTFIT_OPTIONS[0];
  const acc = ACCESSORY_OPTIONS.find((a) => a.id === appearance.accessory) ?? ACCESSORY_OPTIONS[0];
  const hair = HAIRSTYLE_OPTIONS.find((h) => h.id === appearance.hairstyle) ?? HAIRSTYLE_OPTIONS[0];

  return (
    <ModalShell
      title="Pastel Mirror Reflection"
      subtitle="48×64 Chibi Protagonist · Live Appearance"
      icon={<Sparkles className="w-5 h-5" />}
      theme={isNight ? 'night' : 'day'}
      onClose={onClose}
      maxWidthClass="max-w-md"
    >
      <div className="flex flex-col items-center text-center">
        <div className="w-56 h-72 rounded-3xl bg-gradient-to-br from-[#D9EEFF] via-[#FFF8F5] to-[#FFE4F0] border-4 border-[#FF9FCB] flex items-center justify-center shadow-inner mb-4">
          <CharacterSpriteHtml
            appearance={appearance}
            animState="IDLE"
            direction="front"
            frame={0}
            scale={4}
          />
        </div>
        <div className="font-pixel text-sm">{outfit.label}</div>
        <div className="text-xs opacity-75 mt-1">
          Hair: {hair.label} · Accessory: {acc.label}
        </div>
        <button
          type="button"
          onClick={() => setActivePanel('wardrobe')}
          className="mt-4 px-5 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-xs"
        >
          Customize in Wardrobe 👗
        </button>
      </div>
    </ModalShell>
  );
};

/* ==================== 6. STUDY HUB (TIMER + TO-DO + NOTES) ==================== */
export const StudyHubPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const {
    state,
    addStudyTask,
    toggleStudyTask,
    deleteStudyTask,
    setStudyNotes,
    completeStudySession,
  } = useApartment();

  const isNight = state.timeOfDay === 'night';
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [taskInput, setTaskInput] = useState('');

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          completeStudySession();
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, completeStudySession]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <ModalShell
      title="Study Room Focus Hub"
      subtitle={`Completed Study Sessions: ${state.furniture.completedStudySessions} ★`}
      icon={<BookOpen className="w-5 h-5" />}
      theme={isNight ? 'night' : 'day'}
      onClose={onClose}
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Pomodoro Study Timer + To-Do List */}
        <div className="space-y-4">
          <div className="rounded-2xl p-4 bg-gradient-to-br from-[#FF9FCB]/30 to-[#A8D8FF]/30 border border-[#FF9FCB]/50 text-center">
            <div className="font-pixel text-[10px] text-[#FF6FAD]">STUDY POMODORO TIMER</div>
            <div className="font-pixel text-3xl my-2">
              {mins}:{secs}
            </div>
            <div className="flex items-center justify-center gap-2 mb-3">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-xs flex items-center gap-1.5"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {running ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(25 * 60);
                }}
                className="p-2 rounded-xl bg-white/30 hover:bg-white/50"
                title="Reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <div className="flex justify-center gap-1.5 text-[11px]">
              {[
                { label: '25m', s: 25 * 60 },
                { label: '15m', s: 15 * 60 },
                { label: '5m', s: 5 * 60 },
                { label: '10s Demo', s: 10 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setSecondsLeft(preset.s);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/40 hover:bg-white/70 font-bold"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive To-Do List */}
          <div
            className={`rounded-2xl p-4 border ${
              isNight ? 'bg-white/5 border-white/10' : 'bg-white border-[#D9EEFF]'
            }`}
          >
            <h4 className="font-pixel text-xs mb-2.5">Study To-Do List</h4>
            <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
              {state.furniture.studyTasks.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => toggleStudyTask(t.id)}
                    className="flex items-center gap-2 text-left flex-1"
                  >
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center border ${
                        t.done
                          ? 'bg-[#7CE0B8] border-[#7CE0B8] text-white'
                          : 'border-[#FF9FCB]'
                      }`}
                    >
                      {t.done && <Check className="w-3 h-3" />}
                    </span>
                    <span className={t.done ? 'line-through opacity-55' : ''}>{t.text}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteStudyTask(t.id)}
                    className="opacity-50 hover:opacity-100 text-[#FF6FAD]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addStudyTask(taskInput);
                setTaskInput('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                placeholder="Add a study task..."
                className={`flex-1 px-3 py-1.5 rounded-xl text-xs focus:outline-none ${
                  isNight ? 'bg-[#191E3A] text-white' : 'bg-[#F7EFFF] text-[#303B60]'
                }`}
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Auto-Saved Study Notes App */}
        <div
          className={`rounded-2xl p-4 border flex flex-col ${
            isNight ? 'bg-white/5 border-white/10' : 'bg-white border-[#FF9FCB]/50'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-pixel text-xs">Studio Notes App</h4>
            <span className="text-[10px] font-mono text-[#7CE0B8]">Auto-saved ✓</span>
          </div>
          <textarea
            value={state.furniture.studyNotes}
            onChange={(e) => setStudyNotes(e.target.value)}
            rows={12}
            className={`flex-1 w-full p-3 rounded-xl text-xs font-mono leading-relaxed focus:outline-none resize-none ${
              isNight ? 'bg-[#1A203B] text-[#FFF8F5]' : 'bg-[#FFF8F5] text-[#303B60]'
            }`}
          />
        </div>
      </div>
    </ModalShell>
  );
};

/* ==================== 7. INDOOR GARDEN BOTANICAL CARE HUB ==================== */
export const GardenHubPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, waterPlant, cyclePlantPot } = useApartment();
  const isNight = state.timeOfDay === 'night';

  return (
    <ModalShell
      title="Indoor Botanical Conservatory"
      subtitle="Water plants to bloom flowers & customize ceramic pots"
      icon={<Flower2 className="w-5 h-5" />}
      theme={isNight ? 'night' : 'day'}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-3">
        {state.furniture.plants.map((plant) => {
          const stageLabel =
            plant.growth >= 85
              ? '🌸 Full Bloom'
              : plant.growth >= 55
              ? '🌷 Budding'
              : plant.growth >= 25
              ? '🌱 Sprouting'
              : '🫘 Seedling';
          return (
            <div
              key={plant.id}
              className={`rounded-2xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isNight ? 'bg-white/5 border-white/10' : 'bg-white border-[#D9EEFF]'
              }`}
            >
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm">{plant.name}</span>
                  <span className="text-xs font-semibold text-[#FF6FAD]">{stageLabel}</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#CDBBFF]/30 overflow-hidden mb-1">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7CE0B8] to-[#FF9FCB] transition-all duration-300"
                    style={{ width: `${plant.growth}%` }}
                  />
                </div>
                <div className="text-[11px] opacity-65">
                  Growth: {plant.growth}% · Pot: {plant.potStyle} · Watered {plant.waterCount}×
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => waterPlant(plant.id)}
                  className="px-3 py-1.5 rounded-xl bg-[#A8D8FF] text-[#303B60] font-pixel text-[10px] hover:brightness-105"
                >
                  💧 Water
                </button>
                <button
                  type="button"
                  onClick={() => cyclePlantPot(plant.id)}
                  className="px-3 py-1.5 rounded-xl bg-[#FF9FCB]/40 hover:bg-[#FF9FCB]/70 font-pixel text-[10px]"
                >
                  🪴 Pot
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};
