import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, CheckCircle2, DoorClosed, DoorOpen, PackageMinus, PackagePlus, RotateCcw, X } from 'lucide-react';
import { useKitchen } from './CookingController';
import { KITCHEN_STORAGE_ZONES, KitchenStorageZoneId } from './KitchenStorageData';

interface CupboardProps {
  cupboardZone: 'upper-left-cupboard' | 'upper-right-cupboard';
  onCloseAndClimbDown: () => void;
  onReturnStool: () => void;
}

/**
 * Interactive Upper Kitchen Cupboard Modal
 * Accessible ONLY after Sriya moves and climbs onto the kitchen step stool!
 * Supports opening/closing doors and collecting/storing plates, bowls, cups,
 * glasses, cooking pans, pots, baking trays, containers, spices & baking staples.
 */
export const Cupboard: React.FC<CupboardProps> = ({
  cupboardZone,
  onCloseAndClimbDown,
  onReturnStool,
}) => {
  const { kitchenStorage, takeStorageItem, putBackStorageItem } = useKitchen();
  const [doorsOpen, setDoorsOpen] = useState(true);
  const [activeZone, setActiveZone] = useState<KitchenStorageZoneId>(cupboardZone);
  const [feedback, setFeedback] = useState<string | null>(null);

  const zoneMeta = KITCHEN_STORAGE_ZONES.find((z) => z.id === activeZone);
  const items = kitchenStorage.filter((it) => it.zone === activeZone);
  const carriedItems = kitchenStorage.filter((it) => it.inUseCount > 0);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onCloseAndClimbDown}
      className="fixed inset-0 z-50 bg-[#303B60]/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <motion.div
        initial={{ scale: 0.94, y: 18 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 14 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-t-3xl sm:rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#E8F5FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#FF9FCB]/65 via-[#FFE6F2] to-[#A8D8FF]/70 border-b border-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-2xl">{zoneMeta?.emoji ?? '🍽️'}</span>
            <div className="min-w-0">
              <h2 className="font-pixel text-xs sm:text-sm text-[#303B60] truncate">
                {zoneMeta?.name.toUpperCase() ?? 'UPPER KITCHEN CUPBOARD'}
              </h2>
              <p className="text-xs text-[#54608C] truncate">
                Standing safely on the Step Stool · Open doors &amp; take plates, cookware, trays or spices
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseAndClimbDown}
            className="p-2 rounded-xl bg-white/85 hover:bg-white text-[#303B60]"
            title="Climb down from step stool"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Switch Left / Right Upper Cupboard + Open/Close Door Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {(['upper-left-cupboard', 'upper-right-cupboard'] as const).map((zId) => {
                const m = KITCHEN_STORAGE_ZONES.find((z) => z.id === zId);
                return (
                  <button
                    key={zId}
                    type="button"
                    onClick={() => setActiveZone(zId)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      activeZone === zId
                        ? 'bg-[#303B60] text-white shadow-sm'
                        : 'bg-white text-[#303B60] border border-[#D9EEFF]'
                    }`}
                  >
                    {m?.emoji} {m?.name}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setDoorsOpen((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#FF9FCB] text-[#303B60] text-xs font-bold flex items-center gap-1.5"
            >
              {doorsOpen ? (
                <>
                  <DoorOpen className="w-3.5 h-3.5 text-[#FF6FAD]" /> Doors Open (Close)
                </>
              ) : (
                <>
                  <DoorClosed className="w-3.5 h-3.5 text-[#5BA4E6]" /> Doors Closed (Open)
                </>
              )}
            </button>
          </div>

          {feedback && (
            <div className="px-3 py-2 rounded-xl bg-[#D9EEFF] text-[#303B60] text-xs font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#4A96DF] shrink-0" />
              {feedback}
            </div>
          )}

          {/* Cupboard Visual Interior / Closed Doors */}
          {!doorsOpen ? (
            <div className="p-8 rounded-3xl bg-gradient-to-r from-[#FFE6F2] via-[#FFF8F5] to-[#D9EEFF] border-2 border-[#FF9FCB]/60 text-center space-y-3">
              <p className="font-pixel text-xs text-[#303B60]">CUPBOARD DOORS CLOSED</p>
              <p className="text-xs text-[#54608C]">
                Click Open Doors to inspect shelves and reach plates, bowls, pots, pans &amp; baking supplies.
              </p>
              <button
                type="button"
                onClick={() => setDoorsOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[10px]"
              >
                Open Cupboard Doors
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {items.map((item) => {
                const storedQty = item.quantity - item.inUseCount;
                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-white/95 border-2 border-[#D9EEFF] flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl shrink-0">{item.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#303B60] truncate">{item.name}</div>
                        <div className="text-[10px] text-[#54608C]">
                          On shelf: <strong>{storedQty}</strong> · On counter:{' '}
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
                        className="px-2.5 py-1.5 rounded-xl bg-[#FF6FAD] text-white text-[10px] font-bold disabled:opacity-35 flex items-center gap-1"
                        title="Take item down to counter"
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
                        className="px-2.5 py-1.5 rounded-xl bg-[#D9EEFF] text-[#303B60] text-[10px] font-bold disabled:opacity-35 flex items-center gap-1"
                        title="Store item back on upper shelf"
                      >
                        <PackagePlus className="w-3 h-3" /> Store
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Counter / Carried Tray Summary */}
          <div className="p-3 rounded-2xl bg-white/90 border border-[#FF9FCB]/50 space-y-1.5">
            <p className="font-pixel text-[9px] text-[#FF6FAD]">
              ITEMS CURRENTLY ON COUNTER ({carriedItems.reduce((s, i) => s + i.inUseCount, 0)})
            </p>
            {carriedItems.length === 0 ? (
              <p className="text-[11px] text-[#6A739C]">
                Everything is neatly stored away. Take plates, pans, or bowls whenever you cook!
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {carriedItems.map((ci) => (
                  <span
                    key={ci.id}
                    className="px-2 py-0.5 rounded-lg bg-[#FFF0F7] border border-[#FF9FCB]/50 text-[10px] font-bold text-[#303B60]"
                  >
                    {ci.emoji} {ci.name} ×{ci.inUseCount}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Climb Down / Return Step Stool Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#FF9FCB]/30">
            <button
              type="button"
              onClick={onReturnStool}
              className="px-3.5 py-2 rounded-xl bg-[#F7EFFF] border border-[#CDBBFF] text-[#303B60] text-xs font-bold flex items-center gap-1.5 hover:bg-[#EDE4FF]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Climb Down &amp; Return Stool to Storage
            </button>
            <button
              type="button"
              onClick={onCloseAndClimbDown}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[9px] shadow flex items-center gap-1.5"
            >
              <ArrowDown className="w-3.5 h-3.5" /> Climb Down Safely
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
