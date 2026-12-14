import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplets, Flower2, Scissors, Sparkles, Sprout, Sun, X } from 'lucide-react';
import {
  RIBBON_COLOR_OPTIONS,
  SavedFlowerBouquet,
  VASE_STYLE_OPTIONS,
} from './FlowerArrangementSystem';
import {
  FountainStyleId,
  GARDEN_LIGHTING_PRESETS,
  GardenModalTab,
  PathwayStyleId,
  useBotanicalGarden,
} from './GardeningInteractionSystem';
import {
  EDIBLE_CROPS,
  FLOWER_SPECIES,
  GREENHOUSE_PLANTS,
  GreenhousePotStyle,
  getGrowthStage,
} from './PlantGrowthSystem';

interface BotanicalGardenModalProps {
  onClose: () => void;
  onFeedback?: (msg: string) => void;
}

const TABS: { id: GardenModalTab; label: string; icon: React.ReactNode }[] = [
  { id: 'flowers', label: 'Flower Paradise (15)', icon: <Flower2 className="w-3.5 h-3.5" /> },
  { id: 'edibles', label: 'Fruit & Veg Beds (10)', icon: <Sprout className="w-3.5 h-3.5" /> },
  { id: 'greenhouse', label: 'Glass Greenhouse (11)', icon: <Droplets className="w-3.5 h-3.5" /> },
  { id: 'florist', label: 'Florist Studio', icon: <Scissors className="w-3.5 h-3.5" /> },
  { id: 'ambience', label: 'Lighting & Landscaping', icon: <Sun className="w-3.5 h-3.5" /> },
];

const POT_STYLES: { id: GreenhousePotStyle; label: string }[] = [
  { id: 'terracotta', label: 'Terracotta' },
  { id: 'pink-ceramic', label: 'Blush Ceramic' },
  { id: 'blue-ceramic', label: 'Sky Ceramic' },
  { id: 'lavender-ceramic', label: 'Lavender' },
  { id: 'cream-marble', label: 'Cream Marble' },
];

export const BotanicalGardenModal: React.FC<BotanicalGardenModalProps> = ({
  onClose,
  onFeedback,
}) => {
  const {
    garden,
    activeTab,
    setActiveTab,
    plantFlowerInSlot,
    plantEdibleInSlot,
    careForSlot,
    harvestSlot,
    waterAllGarden,
    careGreenhousePlant,
    createBouquet,
    setDisplayedBouquet,
    updateGardenStyle,
  } = useBotanicalGarden();

  const [selectedSpeciesId, setSelectedSpeciesId] = useState(FLOWER_SPECIES[0].id);
  const [selectedCropId, setSelectedCropId] = useState(EDIBLE_CROPS[0].id);
  const [bouquetName, setBouquetName] = useState("Sriya's Blush Rose Bouquet");
  const [pickedFlowers, setPickedFlowers] = useState<string[]>(['pink-rose', 'lavender', 'tulip']);
  const [vaseStyle, setVaseStyle] = useState<SavedFlowerBouquet['vaseStyle']>('crystal');
  const [ribbonColor, setRibbonColor] = useState(RIBBON_COLOR_OPTIONS[0].id);

  const togglePickedFlower = (id: string) => {
    setPickedFlowers((prev) =>
      prev.includes(id)
        ? prev.filter((f) => f !== id)
        : prev.length < 5
        ? [...prev, id]
        : [...prev.slice(1), id]
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#25333A]/50 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl bg-gradient-to-br from-[#F3FFF8] via-[#FFF8F5] to-[#FFEBF4] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-[#303B60]"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#B8F0D2]/85 via-[#FFE6F2] to-[#D9EEFF]/85 border-b border-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-5 h-5 text-[#FF6FAD] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-pixel text-xs sm:text-sm truncate">
                WHERE FLOWERS BLOOM, SO DOES HAPPINESS ♡
              </h2>
              <p className="text-[11px] text-[#54608C] truncate">
                Magical Botanical Paradise · 15 Flowers · 10 Kitchen Crops · Glass Greenhouse · Florist Studio
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                waterAllGarden();
                onFeedback?.('Watered every flower bed, edible crop & greenhouse plant! 💧🌸');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#75BDF5] text-white font-bold text-[11px] flex items-center gap-1 shadow-sm"
            >
              <Droplets className="w-3.5 h-3.5" /> Water All
            </button>
            <button onClick={onClose} className="p-2 rounded-xl bg-white/85 text-[#303B60]">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-4 py-2.5 bg-white/85 border-b border-[#7CE0B8]/35 flex gap-1.5 overflow-x-auto no-scrollbar">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap flex items-center gap-1.5 transition ${
                activeTab === t.id
                  ? 'bg-gradient-to-r from-[#5CC99F] to-[#FF6FAD] text-white shadow-sm'
                  : 'bg-[#F3FFF8] text-[#303B60] border border-[#7CE0B8]/50 hover:bg-[#FFEBF4]'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4 text-xs">
          {activeTab === 'flowers' && (
            <div className="space-y-4">
              <div className="p-3 rounded-2xl bg-white/95 border border-[#FF9FCB]/50 space-y-2">
                <p className="font-pixel text-[10px] text-[#FF6FAD]">
                  SELECT FLOWER SEEDS TO PLANT (15 SPECIES · 100% FREE)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {FLOWER_SPECIES.map((fl) => (
                    <button
                      key={fl.id}
                      type="button"
                      onClick={() => setSelectedSpeciesId(fl.id)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition ${
                        selectedSpeciesId === fl.id
                          ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                          : 'bg-[#FFF8F5] border-[#FF9FCB]/40 hover:bg-[#FFEBF4]'
                      }`}
                    >
                      {fl.emoji} {fl.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {garden.flowerSlots.map((slot) => {
                  const sp = FLOWER_SPECIES.find((f) => f.id === slot.speciesId) ?? FLOWER_SPECIES[0];
                  const stage = getGrowthStage(slot.growth);
                  return (
                    <div
                      key={slot.slotId}
                      className="p-3 rounded-2xl bg-white/95 border border-[#7CE0B8]/55 shadow-sm flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs">
                            {sp.emoji} {sp.name}
                          </span>
                          <span className="px-1.5 py-0.5 rounded-full bg-[#F3FFF8] border border-[#7CE0B8] text-[9px] font-bold uppercase">
                            {stage}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#E6F4FF] mt-2 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${slot.growth}%`, backgroundColor: sp.petalColor }}
                          />
                        </div>
                        <p className="text-[10px] text-[#6A739C] mt-1">
                          Growth {slot.growth}% {slot.hasWeeds ? '· 🌿 Needs weeding' : '· Clean bed'}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-1 text-[10px] font-bold">
                        <button type="button" onClick={() => careForSlot('flower', slot.slotId, 'water')} className="py-1 rounded-lg bg-[#D9EEFF]">💧 Water</button>
                        <button type="button" onClick={() => careForSlot('flower', slot.slotId, 'fertilize')} className="py-1 rounded-lg bg-[#DCFCE7]">🌱 Fertilize</button>
                        <button type="button" onClick={() => careForSlot('flower', slot.slotId, slot.hasWeeds ? 'weed' : 'prune')} className="py-1 rounded-lg bg-[#EFE6FF]">{slot.hasWeeds ? '🌿 Weed' : '✂️ Prune'}</button>
                        <button type="button" onClick={() => { plantFlowerInSlot(slot.slotId, selectedSpeciesId); onFeedback?.('Planted fresh pastel flower seeds! 🌱'); }} className="py-1 rounded-lg bg-[#FFF0F7]">🌰 Replant</button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const res = harvestSlot('flower', slot.slotId);
                          onFeedback?.(res.message);
                        }}
                        className={`w-full py-1.5 rounded-xl font-bold text-[10px] ${
                          slot.growth >= 90
                            ? 'bg-gradient-to-r from-[#FF6FAD] to-[#5CC99F] text-white'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {slot.growth >= 90 ? '💐 Pick Fresh Flowers' : 'Grow to 90% to Pick'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'edibles' && (
            <div className="space-y-4">
              <div className="p-3 rounded-2xl bg-white/95 border border-[#7CE0B8]/60 space-y-2">
                <p className="font-pixel text-[10px] text-[#15803D]">
                  SELECT ORGANIC SEEDS — HARVESTS ADD STRAIGHT TO SRIYA&apos;S KITCHEN!
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {EDIBLE_CROPS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCropId(c.id)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border ${
                        selectedCropId === c.id ? 'bg-[#22C55E] text-white border-[#22C55E]' : 'bg-[#F3FFF8] border-[#7CE0B8]/50'
                      }`}
                    >
                      {c.emoji} {c.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {garden.edibleSlots.map((slot) => {
                  const crop = EDIBLE_CROPS.find((c) => c.id === slot.speciesId) ?? EDIBLE_CROPS[0];
                  return (
                    <div key={slot.slotId} className="p-3.5 rounded-2xl bg-white/95 border border-[#7CE0B8]/60 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs">{crop.emoji} {crop.name}</span>
                        <span className="text-[10px] font-bold text-[#15803D]">{slot.growth}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#DCFCE7] overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${slot.growth}%`, backgroundColor: crop.color }} />
                      </div>
                      <div className="flex gap-1.5 text-[10px] font-bold">
                        <button type="button" onClick={() => careForSlot('edible', slot.slotId, 'water')} className="flex-1 py-1.5 rounded-xl bg-[#D9EEFF]">💧 Water</button>
                        <button type="button" onClick={() => { plantEdibleInSlot(slot.slotId, selectedCropId); onFeedback?.('Planted organic kitchen seeds! 🌱'); }} className="flex-1 py-1.5 rounded-xl bg-[#EFE6FF]">🌱 Plant</button>
                        <button type="button" onClick={() => { const res = harvestSlot('edible', slot.slotId); onFeedback?.(res.message); }} className={`flex-1 py-1.5 rounded-xl ${slot.growth >= 90 ? 'bg-[#22C55E] text-white' : 'bg-slate-100 text-slate-400'}`}>🧺 Harvest</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'greenhouse' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {garden.greenhousePlants.map((gp) => {
                const def = GREENHOUSE_PLANTS.find((p) => p.id === gp.plantId);
                if (!def) return null;
                return (
                  <div key={gp.plantId} className="p-3 rounded-2xl bg-white/95 border border-[#A8D8FF]/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs">{def.emoji} {def.name}</span>
                      <span className="text-[10px] font-bold text-[#15803D]">{gp.health}% · 💧{gp.wateredCount}×</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {POT_STYLES.map((ps) => (
                        <button
                          key={ps.id}
                          type="button"
                          onClick={() => {
                            careGreenhousePlant(gp.plantId, 'repot', ps.id);
                            onFeedback?.(`Repotted ${def.name} into ${ps.label}! 🪴`);
                          }}
                          className={`px-2 py-0.5 rounded-lg text-[9px] font-bold border ${
                            gp.potStyle === ps.id ? 'border-[#303B60] bg-[#FFEBF4]' : 'border-slate-200 bg-white'
                          }`}
                        >
                          {ps.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        careGreenhousePlant(gp.plantId, 'water');
                        onFeedback?.(`Watered & misted ${def.name}! 💧`);
                      }}
                      className="w-full py-1.5 rounded-xl bg-[#D9EEFF] font-bold text-[10px]"
                    >
                      💧 Water &amp; Mist Leaves
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'florist' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/95 border border-[#FF9FCB]/60 space-y-3">
                <p className="font-pixel text-[11px] text-[#FF6FAD]">✂️ CRAFT A LUXURY PASTEL BOUQUET</p>
                <input
                  type="text"
                  value={bouquetName}
                  onChange={(e) => setBouquetName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#FF9FCB]/60 bg-[#FFF8F5] text-xs font-bold"
                />
                <div className="flex flex-wrap gap-1.5">
                  {FLOWER_SPECIES.map((fl) => (
                    <button
                      key={fl.id}
                      type="button"
                      onClick={() => togglePickedFlower(fl.id)}
                      className={`px-2 py-1 rounded-xl text-[10px] font-bold border ${
                        pickedFlowers.includes(fl.id) ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]' : 'bg-[#FFF8F5] border-[#FF9FCB]/40'
                      }`}
                    >
                      {fl.emoji} {fl.name}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {VASE_STYLE_OPTIONS.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVaseStyle(v.id)}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border ${
                        vaseStyle === v.id ? 'bg-[#CDBBFF] border-[#303B60]' : 'bg-white border-slate-200'
                      }`}
                    >
                      {v.emoji} {v.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold">Ribbon:</span>
                  {RIBBON_COLOR_OPTIONS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRibbonColor(r.id)}
                      className={`w-6 h-6 rounded-full border-2 ${ribbonColor === r.id ? 'border-[#303B60] scale-110' : 'border-white'}`}
                      style={{ backgroundColor: r.id }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const res = createBouquet(bouquetName, pickedFlowers, vaseStyle, ribbonColor);
                    onFeedback?.(res.message);
                  }}
                  className="w-full py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#5CC99F] text-white font-bold text-xs shadow"
                >
                  💐 Arrange &amp; Display Bouquet
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-white/95 border border-[#CDBBFF]/60 space-y-2.5">
                <p className="font-pixel text-[11px] text-[#7C3AED]">SAVED BOUQUETS ({garden.savedBouquets.length})</p>
                {garden.savedBouquets.length === 0 ? (
                  <p className="text-xs text-[#6A739C] py-6 text-center">No bouquets yet — arrange blooms on the left!</p>
                ) : (
                  garden.savedBouquets.map((bq) => (
                    <div key={bq.id} className="p-2.5 rounded-xl border border-[#FF9FCB]/50 bg-[#FFF8F5] flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-xs">{bq.name}</p>
                        <p className="text-[10px] text-[#6A739C]">{bq.flowerIds.map((id) => FLOWER_SPECIES.find((f) => f.id === id)?.emoji).join(' ')}</p>
                      </div>
                      <button type="button" onClick={() => setDisplayedBouquet(bq.id)} className="px-2.5 py-1 rounded-lg bg-[#FF9FCB] text-white font-bold text-[10px]">
                        {garden.displayedBouquetId === bq.id ? '✓ Displayed' : 'Display'}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'ambience' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/95 border border-[#FF9FCB]/50 space-y-2.5">
                <p className="font-pixel text-[11px] text-[#FF6FAD]">✨ 6 BOTANICAL LIGHTING PRESETS</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {GARDEN_LIGHTING_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        updateGardenStyle({ lightingPreset: p.id });
                        onFeedback?.(`Garden lighting: ${p.emoji} ${p.label}!`);
                      }}
                      className={`p-2.5 rounded-xl border-2 font-bold text-xs text-left ${
                        garden.lightingPreset === p.id ? 'bg-[#FFF0F7] border-[#FF6FAD]' : 'bg-[#FFF8F5] border-slate-200'
                      }`}
                    >
                      {p.emoji} {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-white/95 border border-[#A8D8FF]/60 space-y-2">
                  <p className="font-pixel text-[10px] text-[#5BA4E6]">⛲ MARBLE FOUNTAIN DESIGN</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(['pastel-marble', 'rose-quartz', 'sky-ceramic'] as FountainStyleId[]).map((f) => (
                      <button key={f} type="button" onClick={() => updateGardenStyle({ fountainStyle: f })} className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border capitalize ${garden.fountainStyle === f ? 'bg-[#75BDF5] text-white' : 'bg-[#EBF6FF]'}`}>
                        {f.replace('-', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white/95 border border-[#7CE0B8]/60 space-y-2">
                  <p className="font-pixel text-[10px] text-[#15803D]">🪨 PATHWAYS &amp; FAIRY LIGHTS</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(['pastel-stepping', 'curved-stone', 'rose-brick'] as PathwayStyleId[]).map((p) => (
                      <button key={p} type="button" onClick={() => updateGardenStyle({ pathwayStyle: p })} className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border capitalize ${garden.pathwayStyle === p ? 'bg-[#5CC99F] text-white' : 'bg-[#F3FFF8]'}`}>
                        {p.replace('-', ' ')}
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 pt-1 text-[11px] font-bold cursor-pointer">
                    <input type="checkbox" checked={garden.fairyLightsOn} onChange={() => updateGardenStyle({ fairyLightsOn: !garden.fairyLightsOn })} className="accent-[#FF6FAD]" />
                    Magical Hanging Fairy Lights ✨
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
