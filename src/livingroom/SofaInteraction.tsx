import React from 'react';
import { motion } from 'framer-motion';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { ROOM_SEAT_ANCHORS } from '../engine/seatingSystem';
import { useKitchen } from '../kitchen/CookingController';
import { LIVING_REFRESHMENT_MENU, useLivingRoom } from './LivingRoomContext';

interface CoffeeTableRefreshmentsModalProps {
  onClose: () => void;
}

/**
 * Interactive Coffee Table & Kitchen Refreshments Bar:
 * Pick up a drink or snack, carry it over to the sofa, sit down & enjoy,
 * or serve fresh popcorn & Kitchen dishes onto the marble coffee table tray!
 */
export const CoffeeTableRefreshmentsModal: React.FC<CoffeeTableRefreshmentsModalProps> = ({
  onClose,
}) => {
  const { sitOnSeat, pushToast, recordActivity } = useApartment();
  const { playTransientAnim } = useCharacterState();
  const { inventory, servedDishes } = useKitchen();
  const {
    living,
    carriedRefreshment,
    pickUpRefreshment,
    addRefreshmentToTray,
    popFreshPopcorn,
  } = useLivingRoom();

  const totalKitchenItems = Object.values(inventory).reduce(
    (acc, entry) => acc + (entry?.quantity ?? 0),
    0
  );

  const handleCarryToSofa = (itemId: string) => {
    const item = LIVING_REFRESHMENT_MENU.find((i) => i.id === itemId);
    if (!item) return;
    addRefreshmentToTray(item.id);
    pickUpRefreshment(item.id);
    playTransientAnim(item.kind === 'drink' ? 'HOLDING_COFFEE' : 'SERVING', 1800);
    pushToast(item.emoji, `Picked up ${item.name}! Walk to the sofa or sit right down to enjoy.`);
  };

  const handleSitAndEnjoy = (itemId: string) => {
    const item = LIVING_REFRESHMENT_MENU.find((i) => i.id === itemId);
    if (!item) return;
    addRefreshmentToTray(item.id);
    pickUpRefreshment(null);
    const middleSeat =
      ROOM_SEAT_ANCHORS.living?.find((s) => s.id === 'living-sofa-middle') ??
      ROOM_SEAT_ANCHORS.living?.[0];
    if (middleSeat) sitOnSeat(middleSeat);
    playTransientAnim(
      item.kind === 'drink'
        ? 'DRINKING'
        : item.id === 'butter-popcorn'
        ? 'EATING_POPCORN'
        : 'EATING',
      2000
    );
    pushToast(item.emoji, `Relaxing on the sofa enjoying ${item.name}!`);
    recordActivity(`Enjoyed ${item.name} in the Living Room`);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181D3A]/45 backdrop-blur-sm p-3"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto rounded-3xl bg-[#FFF9FC] border-2 border-[#F5CBE0] shadow-2xl p-5 text-[#303B60]"
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#F4D9E8]">
          <div>
            <h2 className="font-pixel text-sm sm:text-base">
              ☕ Coffee Table & Lounge Refreshments
            </h2>
            <p className="text-xs text-[#6E779F] mt-0.5">
              Pick up a drink or snack, carry it to the sofa, or pop warm movie-night popcorn.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-[#FFE6F2] hover:bg-[#FFD4E8] text-xs font-bold"
          >
            ✕ Close
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-2xl bg-white border border-[#EFE2FA]">
          <div>
            <p className="text-xs font-bold text-[#303B60]">
              🍳 Synced with Sriya’s Kitchen ({totalKitchenItems} pantry items · {servedDishes.length} cooked dishes)
            </p>
            <p className="text-[11px] text-[#7A82A8]">
              {carriedRefreshment
                ? `Currently carrying: ${carriedRefreshment.emoji} ${carriedRefreshment.name}`
                : 'Pick up any drink or snack below to carry around the lounge!'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              popFreshPopcorn();
              playTransientAnim('EATING_POPCORN', 1500);
              pushToast('🍿', 'Popped fresh warm butter popcorn from the lounge popcorn machine!');
            }}
            className="px-3.5 py-2 rounded-xl bg-[#FFF2C6] hover:bg-[#FFE8A3] border border-[#EED286] text-xs font-bold"
          >
            🍿 {living.popcornPopped ? 'Pop Another Batch' : 'Pop Fresh Popcorn'}
          </button>
        </div>

        <div className="mt-4 grid sm:grid-cols-2 gap-2.5">
          {LIVING_REFRESHMENT_MENU.map((item) => {
            const onTray = living.tableTrayIds.includes(item.id);
            const carrying = carriedRefreshment?.id === item.id;
            return (
              <div
                key={item.id}
                className={`p-3 rounded-2xl border transition ${
                  carrying ? 'bg-[#FFF0F7] border-[#FF6FAD]' : 'bg-white border-[#F0DFEA]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 border border-black/10"
                    style={{ backgroundColor: item.color }}
                  >
                    {item.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      <span className="truncate">{item.name}</span>
                      {onTray && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#ECFBF4] text-[#2F6E52] shrink-0">
                          On Tray
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#7A82A8] mt-0.5 leading-snug">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex gap-1.5 mt-2.5">
                  <button
                    type="button"
                    onClick={() => handleCarryToSofa(item.id)}
                    className="flex-1 py-1.5 rounded-xl bg-[#EBF6FF] hover:bg-[#D7ECFF] text-[11px] font-bold"
                  >
                    {carrying ? '✓ Carrying' : '🤲 Carry'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSitAndEnjoy(item.id)}
                    className="flex-1 py-1.5 rounded-xl bg-[#FFE6F2] hover:bg-[#FFD3E7] text-[11px] font-bold"
                  >
                    🛋️ Sit & Enjoy
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {servedDishes.length > 0 && (
          <div className="mt-4 p-3.5 rounded-2xl bg-white border border-[#F0DFEA]">
            <p className="text-xs font-bold text-[#303B60] mb-2">
              🍽️ Freshly Cooked Dishes Available from Kitchen
            </p>
            <div className="flex flex-wrap gap-2">
              {servedDishes.map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => {
                    playTransientAnim('EATING', 1800);
                    pushToast('🍽️', `Brought ${dish.name} to the living room coffee table!`);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF7EC] hover:bg-[#FFECD6] border border-[#F0D3B0] text-xs font-semibold"
                >
                  🍽️ {dish.name} ({dish.servingsLeft} left)
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
