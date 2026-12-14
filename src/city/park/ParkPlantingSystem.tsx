import React, { useState } from 'react';
import { Droplets, Flower2, Scissors, Sparkles, X } from 'lucide-react';
import { useBotanicalGarden } from '../../garden/GardeningInteractionSystem';
import { FLOWER_SPECIES } from '../../garden/PlantGrowthSystem';

interface ParkPlantingSystemProps {
  onWaterAnim: () => void;
  onNotify: (emoji: string, msg: string) => void;
  onClose: () => void;
}

/**
 * Interactive Sakura Park Flower Bed & Seed Planting System.
 * Directly reads and persists flower beds inside BotanicalGardenContext so park gardening
 * and apartment Indoor Garden progress stay 100% synchronized across reloads!
 */
export const ParkPlantingSystem: React.FC<ParkPlantingSystemProps> = ({
  onWaterAnim,
  onNotify,
  onClose,
}) => {
  const { garden, plantFlowerInSlot, careForSlot, harvestSlot, waterAllGarden } =
    useBotanicalGarden();
  const [selectedSpeciesId, setSelectedSpeciesId] = useState(FLOWER_SPECIES[0].id);

  const featuredFlowers = FLOWER_SPECIES.slice(0, 10);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#303B60]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#E9FFF4] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-[#303B60]"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/80 via-[#FFE6F2] to-[#8EEBC6]/80 border-b border-white flex items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-sm">🌸 SAKURA PARK FLOWER GARDENS (100% FREE)</h2>
            <p className="text-[11px] text-[#303B60]/80">
              Plant flower seeds, water with your watering can, trim petals &amp; sync directly with your Indoor Garden!
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onWaterAnim();
                waterAllGarden();
                onNotify('💧', 'Watered every flower bed in Sakura Park & Indoor Garden! 🌸');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#5BA4E6] text-white font-pixel text-[9px] flex items-center gap-1"
            >
              <Droplets className="w-3.5 h-3.5" /> Water All
            </button>
            <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/90">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {/* Seed Selector */}
          <div>
            <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
              1. Choose Free Flower Seeds to Plant
            </p>
            <div className="flex flex-wrap gap-1.5">
              {featuredFlowers.map((fl) => (
                <button
                  key={fl.id}
                  type="button"
                  onClick={() => setSelectedSpeciesId(fl.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1.5 ${
                    selectedSpeciesId === fl.id
                      ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                      : 'bg-white text-[#303B60] border-[#FFE0EE]'
                  }`}
                >
                  <span>{fl.emoji}</span>
                  <span>{fl.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Flower Beds */}
          <div>
            <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-2">
              2. Sakura Park &amp; Synchronized Indoor Garden Beds ({garden.flowerSlots.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {garden.flowerSlots.map((slot, idx) => {
                const sp = FLOWER_SPECIES.find((f) => f.id === slot.speciesId);
                return (
                  <div
                    key={slot.slotId}
                    className="p-3.5 rounded-2xl bg-white/95 border-2 border-emerald-100 shadow-sm space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-pixel text-[9px] text-[#58C482]">
                        BED #{idx + 1}
                      </span>
                      <span className="text-xs font-bold text-[#FF6FAD]">
                        {slot.speciesId ? `${slot.growth}% Grown` : 'Empty Soil'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">{sp ? sp.emoji : '🌱'}</span>
                      <div>
                        <p className="font-bold text-xs">{sp ? sp.name : 'Ready for Seeds'}</p>
                        <div className="w-32 h-2 rounded-full bg-emerald-100 mt-1 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#58C482] to-[#FF6FAD] transition-all"
                            style={{ width: `${slot.growth}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onWaterAnim();
                          plantFlowerInSlot(slot.slotId, selectedSpeciesId);
                          const chosen = FLOWER_SPECIES.find((f) => f.id === selectedSpeciesId);
                          onNotify('🌱', `Planted ${chosen?.name ?? 'flower'} seeds in Bed #${idx + 1}!`);
                        }}
                        className="flex-1 py-1.5 px-2 rounded-xl bg-[#FFF0F7] text-[#303B60] text-[10px] font-bold flex items-center justify-center gap-1"
                      >
                        <Flower2 className="w-3 h-3 text-[#FF6FAD]" /> Plant
                      </button>

                      {slot.speciesId && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onWaterAnim();
                              careForSlot('flower', slot.slotId, 'water');
                              onNotify('💧', `Watered ${sp?.name ?? 'flowers'} in Bed #${idx + 1}!`);
                            }}
                            className="flex-1 py-1.5 px-2 rounded-xl bg-[#EBF6FF] text-[#303B60] text-[10px] font-bold flex items-center justify-center gap-1"
                          >
                            <Droplets className="w-3 h-3 text-[#5BA4E6]" /> Water
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              careForSlot('flower', slot.slotId, 'prune');
                              onNotify('✂️', `Trimmed & maintained ${sp?.name ?? 'plants'} neatly!`);
                            }}
                            className="py-1.5 px-2 rounded-xl bg-emerald-50 text-emerald-800 text-[10px] font-bold flex items-center gap-1"
                          >
                            <Scissors className="w-3 h-3" /> Trim
                          </button>
                        </>
                      )}

                      {slot.speciesId && slot.growth >= 100 && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = harvestSlot('flower', slot.slotId);
                            onNotify('💐', res.message);
                          }}
                          className="w-full py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px] flex items-center justify-center gap-1"
                        >
                          <Sparkles className="w-3 h-3" /> Harvest to Indoor Garden ♡
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
