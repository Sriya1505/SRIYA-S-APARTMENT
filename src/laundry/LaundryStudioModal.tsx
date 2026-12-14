import React from 'react';
import { motion } from 'framer-motion';
import { Shirt, Sparkles, X } from 'lucide-react';
import { Dryer } from './Dryer';
import { FabricCareStation } from './FabricCareStation';
import { FoldingIsland } from './FoldingIsland';
import { IroningStation } from './IroningStation';
import { LaundrySortingStation } from './LaundrySortingStation';
import { LaundryStorage } from './LaundryStorage';
import { LaundryModalTab, useLaundry } from './LaundryWorkflow';
import { WashingMachine } from './WashingMachine';

interface LaundryStudioModalProps {
  onClose: () => void;
  onOpenWardrobe: () => void;
}

const TABS: { id: LaundryModalTab; label: string }[] = [
  { id: 'board', label: '📋 Laundry Board' },
  { id: 'sort', label: '🧺 Sort Baskets' },
  { id: 'washer', label: '🫧 Washer & Detergents' },
  { id: 'dryer', label: '🌀 Dryer & Rack' },
  { id: 'fold', label: '✨ Folding Island' },
  { id: 'iron', label: '💨 Iron & Steam' },
  { id: 'care', label: '🧵 Repair & Care' },
  { id: 'linens', label: '🗄️ Linen Closet' },
];

export const LaundryStudioModal: React.FC<LaundryStudioModalProps> = ({
  onClose,
  onOpenWardrobe,
}) => {
  const { laundry, activeTab, setActiveTab } = useLaundry();

  const dirtyCount = laundry.garments.filter(
    (g) => g.stage === 'dirty-hamper' || g.stage === 'sorted-basket'
  ).length;
  const washingCount = laundry.garments.filter((g) => g.stage === 'in-washer').length;
  const dryingCount = laundry.garments.filter(
    (g) => g.stage === 'wet-clean' || g.stage === 'in-dryer' || g.stage === 'air-drying'
  ).length;
  const foldCount = laundry.garments.filter((g) => g.stage === 'dry-unfolded').length;
  const ironCount = laundry.garments.filter(
    (g) => (g.stage === 'dry-unfolded' || g.stage === 'folded') && g.needsIroning
  ).length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/45 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#E6F4FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#A8D8FF]/80 via-[#FFE6F2] to-[#CDBBFF]/75 border-b border-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-5 h-5 text-[#303B60] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-pixel text-xs sm:text-sm text-[#303B60] truncate">
                FRESH &amp; FABULOUS ♡ · LUXURY LAUNDRY BOUTIQUE
              </h2>
              <p className="text-[11px] text-[#54608C] truncate">
                Sort → Wash with Ariel/Tide/Comfort → Dry → Fold → Iron &amp; Steam → Store in Wardrobe
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenWardrobe}
              className="hidden sm:flex px-3 py-1.5 rounded-xl bg-white/90 text-[#303B60] font-bold text-[11px] items-center gap-1 border border-[#FF9FCB]/50"
            >
              <Shirt className="w-3.5 h-3.5 text-[#FF6FAD]" /> Wardrobe
            </button>
            <button onClick={onClose} className="p-2 rounded-xl bg-white/85 text-[#303B60]">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 py-2.5 bg-white/85 border-b border-[#FF9FCB]/30 flex gap-1.5 overflow-x-auto no-scrollbar">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition ${
                activeTab === t.id
                  ? 'bg-gradient-to-r from-[#5BA4E6] to-[#FF6FAD] text-white shadow-sm'
                  : 'bg-[#FFF8F5] text-[#303B60] border border-[#FF9FCB]/40 hover:bg-[#FFEBF4]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 text-xs text-[#303B60]">
          {activeTab === 'board' && (
            <div className="space-y-4">
              {/* Live Real Digital Laundry Management Board (Zero Fabricated Stats!) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center">
                {[
                  { label: 'Dirty / Baskets', val: dirtyCount, tab: 'sort' as const, accent: 'border-[#FF9FCB]' },
                  {
                    label: 'Washing',
                    val: laundry.washerRunning ? `${Math.round(laundry.washerProgress)}%` : washingCount,
                    tab: 'washer' as const,
                    accent: 'border-[#75BDF5]',
                  },
                  {
                    label: 'Drying',
                    val: laundry.dryerRunning ? `${Math.round(laundry.dryerProgress)}%` : dryingCount,
                    tab: 'dryer' as const,
                    accent: 'border-[#FFD166]',
                  },
                  { label: 'Ready to Fold', val: foldCount, tab: 'fold' as const, accent: 'border-[#CDBBFF]' },
                  { label: 'Waiting Iron', val: ironCount, tab: 'iron' as const, accent: 'border-[#FF9FCB]' },
                  {
                    label: 'Completed Loads',
                    val: laundry.completedLoadsCount,
                    tab: 'fold' as const,
                    accent: 'border-emerald-300',
                  },
                ].map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => setActiveTab(c.tab)}
                    className={`p-3 rounded-2xl bg-white border-2 ${c.accent} hover:scale-[1.02] transition`}
                  >
                    <p className="text-xl font-bold text-[#303B60]">{c.val}</p>
                    <p className="text-[10px] font-bold text-[#6A739C] mt-0.5">{c.label}</p>
                  </button>
                ))}
              </div>

              {/* Guided End-to-End Workflow Quick Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { step: 'Step 1 · Sort Clothes', desc: 'Sort dirty garments into 7 pastel baskets & pick Casual or Realistic Wardrobe mode.', tab: 'sort' as const, emoji: '🧺' },
                  { step: 'Step 2 · Wash & Detergents', desc: 'Load drum, pour Ariel/Tide/Surf Excel/Comfort/Vanish & run 9 wash cycles.', tab: 'washer' as const, emoji: '🫧' },
                  { step: 'Step 3 · Dry or Air-Hang', desc: 'Transfer wet clothes to Tumble Dryer or hang delicates on the drying rack.', tab: 'dryer' as const, emoji: '🌀' },
                  { step: 'Step 4 · Marble Folding Island', desc: 'Fold shirts, skirts, towels & sheets into stacks and store back in Wardrobe.', tab: 'fold' as const, emoji: '✨' },
                  { step: 'Step 5 · Iron & Steam', desc: 'Press clothes with fabric-safe heat settings or use the upright garment steamer.', tab: 'iron' as const, emoji: '💨' },
                  { step: 'Step 6 · Repair & Linen Closet', desc: 'Sew buttons, remove lint, clean shoes & organize pastel towel cupboards.', tab: 'care' as const, emoji: '🧵' },
                ].map((card) => (
                  <button
                    key={card.step}
                    type="button"
                    onClick={() => setActiveTab(card.tab)}
                    className="p-4 rounded-2xl bg-white border border-[#D9EEFF] hover:border-[#FF9FCB] text-left space-y-1 transition"
                  >
                    <p className="font-bold text-xs text-[#303B60]">
                      {card.emoji} {card.step}
                    </p>
                    <p className="text-[10px] text-[#6A739C] leading-snug">{card.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'sort' && <LaundrySortingStation />}
          {activeTab === 'washer' && <WashingMachine />}
          {activeTab === 'dryer' && <Dryer />}
          {activeTab === 'fold' && <FoldingIsland onOpenWardrobe={onOpenWardrobe} />}
          {activeTab === 'iron' && <IroningStation />}
          {activeTab === 'care' && <FabricCareStation />}
          {activeTab === 'linens' && <LaundryStorage />}
        </div>
      </motion.div>
    </motion.div>
  );
};
