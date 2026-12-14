import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRightLeft, CheckCircle2, Layers, PackageMinus, PackagePlus, X } from 'lucide-react';
import { useKitchen } from './CookingController';
import { KITCHEN_STORAGE_ZONES, KitchenStorageZoneId } from './KitchenStorageData';

interface KitchenStorageProps {
  onClose: () => void;
  onRequestUpperCupboard: (zone: 'upper-left-cupboard' | 'upper-right-cupboard') => void;
}

/**
 * Complete Kitchen Storage & Organization Hub
 * Manages Lower Cabinets, Utensil Drawers, Plate Racks, Pot & Pan Storage, and Spice Racks.
 * Upper Cupboards route through the physical Step Stool climb sequence!
 */
export const KitchenStorage: React.FC<KitchenStorageProps> = ({
  onClose,
  onRequestUpperCupboard,
}) => {
  const { kitchenStorage, takeStorageItem, putBackStorageItem, moveStorageItemZone } = useKitchen();
  const [selectedZone, setSelectedZone] = useState<KitchenStorageZoneId>('utensil-drawer');
  const [feedback, setFeedback] = useState<string | null>(null);

  const zoneMeta = KITCHEN_STORAGE_ZONES.find((z) => z.id === selectedZone);
  const zoneItems = kitchenStorage.filter((it) => it.zone === selectedZone);

  const lowerZones = KITCHEN_STORAGE_ZONES.filter((z) => !z.requiresStepStool);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#303B60]/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <motion.div
        initial={{ scale: 0.94, y: 18 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 14 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-t-3xl sm:rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#F7EFFF] to-[#E8F5FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#CDBBFF]/70 via-[#FFE6F2] to-[#A8D8FF]/70 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-[#303B60]" />
            <div>
              <h2 className="font-pixel text-xs sm:text-sm text-[#303B60]">
                KITCHEN STORAGE, DRAWERS &amp; ORGANIZATION
              </h2>
              <p className="text-xs text-[#54608C]">
                Open drawers, grab utensils/plates/pans, put items away &amp; organize shelves
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/85 hover:bg-white text-[#303B60]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Storage Zone Selector */}
          <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto pb-1">
            {KITCHEN_STORAGE_ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => {
                  if (z.requiresStepStool) {
                    onClose();
                    onRequestUpperCupboard(z.id as 'upper-left-cupboard' | 'upper-right-cupboard');
                  } else {
                    setSelectedZone(z.id);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
                  selectedZone === z.id
                    ? 'bg-[#303B60] text-white shadow-sm'
                    : z.requiresStepStool
                    ? 'bg-[#FFF0F7] text-[#FF6FAD] border border-[#FF9FCB]'
                    : 'bg-white text-[#303B60] border border-[#D9EEFF] hover:bg-[#FFEBF4]'
                }`}
              >
                {z.emoji} {z.name} {z.requiresStepStool ? '🪜' : ''}
              </button>
            ))}
          </div>

          {feedback && (
            <div className="px-3 py-2 rounded-xl bg-[#D9EEFF] text-[#303B60] text-xs font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#4A96DF] shrink-0" />
              {feedback}
            </div>
          )}

          <div className="text-xs text-[#54608C] px-1">{zoneMeta?.description}</div>

          {/* Items inside selected drawer/rack/cabinet */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {zoneItems.map((item) => {
              const storedQty = item.quantity - item.inUseCount;
              return (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-white/95 border-2 border-[#D9EEFF] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-2xl">{item.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#303B60] truncate">{item.name}</div>
                        <div className="text-[10px] text-[#54608C]">
                          Stored: <strong>{storedQty}</strong> · Out on counter:{' '}
                          <strong className="text-[#FF6FAD]">{item.inUseCount}</strong>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={storedQty <= 0}
                        onClick={() => {
                          const res = takeStorageItem(item.id);
                          setFeedback(res.message);
                        }}
                        className="px-2 py-1 rounded-lg bg-[#FF6FAD] text-white text-[10px] font-bold disabled:opacity-35 flex items-center gap-0.5"
                      >
                        <PackageMinus className="w-3 h-3" /> Take
                      </button>
                      <button
                        type="button"
                        disabled={item.inUseCount <= 0}
                        onClick={() => {
                          const res = putBackStorageItem(item.id);
                          setFeedback(res.message);
                        }}
                        className="px-2 py-1 rounded-lg bg-[#D9EEFF] text-[#303B60] text-[10px] font-bold disabled:opacity-35 flex items-center gap-0.5"
                      >
                        <PackagePlus className="w-3 h-3" /> Put Away
                      </button>
                    </div>
                  </div>

                  {/* Organize / Move Item to another storage zone */}
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#F0EDF8] text-[10px]">
                    <span className="text-[#6A739C] flex items-center gap-1">
                      <ArrowRightLeft className="w-3 h-3" /> Organize in:
                    </span>
                    <select
                      value={item.zone}
                      onChange={(e) => {
                        const targetZone = e.target.value as KitchenStorageZoneId;
                        moveStorageItemZone(item.id, targetZone);
                        const targetName =
                          KITCHEN_STORAGE_ZONES.find((z) => z.id === targetZone)?.name ?? targetZone;
                        setFeedback(`Moved ${item.name} to ${targetName}!`);
                      }}
                      className="px-2 py-0.5 rounded-lg bg-[#FFF8F5] border border-[#D9EEFF] text-[#303B60] font-semibold"
                    >
                      {lowerZones.map((lz) => (
                        <option key={lz.id} value={lz.id}>
                          {lz.name}
                        </option>
                      ))}
                      <option value="upper-left-cupboard">Upper Left Cupboard 🪜</option>
                      <option value="upper-right-cupboard">Upper Right Cupboard 🪜</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
