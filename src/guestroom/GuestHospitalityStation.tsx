import React from 'react';
import { motion } from 'framer-motion';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { useKitchen } from '../kitchen/CookingController';
import { GUEST_DRINK_MENU, useGuestBedroom } from './GuestBedroomContext';

interface GuestHospitalityStationProps {
  onClose: () => void;
}

export const GuestHospitalityStation: React.FC<GuestHospitalityStationProps> = ({ onClose }) => {
  const { pushToast, recordActivity } = useApartment();
  const { playTransientAnim } = useCharacterState();
  const { servedDishes, inventory } = useKitchen();
  const {
    guestState,
    activeGuestProfile,
    boilKettle,
    brewGuestDrink,
    arrangeWelcomeTray,
    takeOrRestockSnack,
    restockAllSnacks,
    serveRefreshmentToGuest,
  } = useGuestBedroom();

  const kitchenStockCount = Object.values(inventory).reduce((sum, entry) => sum + (entry?.quantity ?? 0), 0);
  const currentDrink =
    GUEST_DRINK_MENU.find((d) => d.id === guestState.preparedDrinkId) ?? GUEST_DRINK_MENU[0];

  const handleBrew = (drinkId: string) => {
    const brewed = brewGuestDrink(drinkId);
    playTransientAnim('DRINKING', 1800);
    pushToast(brewed.icon, `Brewed fresh ${brewed.name} at the Guest Hospitality Bar!`);
    recordActivity(`Brewed ${brewed.name} in Guest Bedroom`);
  };

  const handleServe = () => {
    const res = serveRefreshmentToGuest();
    playTransientAnim('SERVING', 1600);
    pushToast('🫖', res.message);
    recordActivity('Served hospitality refreshments in Guest Bedroom');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2240]/45 backdrop-blur-sm p-3"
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
            <h2 className="font-pixel text-sm sm:text-base text-[#303B60]">
              🫖 Guest Hospitality Tea, Coffee & Mini Fridge
            </h2>
            <p className="text-xs text-[#6E779F] mt-0.5">
              Boil the kettle, brew boutique teas & lattes, arrange welcome trays, and restock from Sriya’s Kitchen.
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

        {/* Status Bar + Kettle & Welcome Tray Controls */}
        <div className="grid sm:grid-cols-3 gap-2.5 mt-4">
          <button
            type="button"
            onClick={() => {
              boilKettle();
              pushToast('♨️', 'Electric kettle boiled — hot water ready!');
            }}
            className={`p-3 rounded-2xl border text-left transition ${
              guestState.kettleBoiled
                ? 'bg-[#FFF0F7] border-[#FF9FCB]'
                : 'bg-white hover:bg-[#FFF6FA] border-[#EEDCE7]'
            }`}
          >
            <div className="text-lg">♨️</div>
            <div className="text-xs font-bold mt-1">Electric Kettle</div>
            <div className="text-[11px] text-[#7A82A8]">
              {guestState.kettleBoiled ? 'Hot & Steaming ✓' : 'Click to boil water'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              arrangeWelcomeTray();
              pushToast('💐', 'Welcome tray & fresh flowers arranged beautifully!');
            }}
            className="p-3 rounded-2xl bg-[#ECFBF4] hover:bg-[#DCF6EA] border border-[#A8DEC5] text-left transition"
          >
            <div className="text-lg">💐</div>
            <div className="text-xs font-bold mt-1">Welcome Tray & Flowers</div>
            <div className="text-[11px] text-[#5B8B74]">
              {guestState.welcomeTrayArranged ? 'Boutique-ready ✓' : 'Arrange tray'}
            </div>
          </button>

          <button
            type="button"
            onClick={handleServe}
            className="p-3 rounded-2xl bg-[#F3ECFF] hover:bg-[#E7DCFF] border border-[#CDBBFF] text-left transition"
          >
            <div className="text-lg">{currentDrink.icon}</div>
            <div className="text-xs font-bold mt-1">
              {activeGuestProfile ? `Serve ${activeGuestProfile.name}` : 'Set Out Drink'}
            </div>
            <div className="text-[11px] text-[#6D6494]">
              {currentDrink.name} · Served {guestState.drinksServedCount}×
            </div>
          </button>
        </div>

        {/* Tea & Coffee Selection */}
        <div className="mt-4 p-3.5 rounded-2xl bg-white border border-[#F2DCE8]">
          <p className="text-xs font-bold text-[#303B60] mb-2">
            ☕ Brew Coffee & Herbal Tea Selection
          </p>
          <div className="grid sm:grid-cols-2 gap-2">
            {GUEST_DRINK_MENU.map((drink) => {
              const active = guestState.preparedDrinkId === drink.id;
              return (
                <button
                  key={drink.id}
                  type="button"
                  onClick={() => handleBrew(drink.id)}
                  className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition ${
                    active
                      ? 'bg-[#FFF0F7] border-[#FF6FAD] ring-1 ring-[#FF9FCB]'
                      : 'bg-[#FFFDFD] hover:bg-[#FFF6FA] border-[#F0DFEA]'
                  }`}
                >
                  <span className="text-xl leading-none mt-0.5">{drink.icon}</span>
                  <div>
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      {drink.name}
                      {active && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#FF9FCB] text-white">
                          Ready
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#7A82A8] mt-0.5">{drink.description}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mini Fridge & Snack Basket + Real Kitchen Connection */}
        <div className="mt-4 p-3.5 rounded-2xl bg-white border border-[#F2DCE8]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div>
              <p className="text-xs font-bold text-[#303B60]">🧊 Compact Mini Fridge & Snack Basket</p>
              <p className="text-[11px] text-[#7A82A8]">
                Connected to Sriya’s Kitchen Pantry ({kitchenStockCount} kitchen items · {servedDishes.length} freshly cooked dishes)
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                restockAllSnacks();
                pushToast('🥐', 'Restocked guest mini fridge & snack basket from Kitchen!');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#D9EEFF] hover:bg-[#C3E4FF] text-xs font-bold"
            >
              ✨ Restock All
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-2">
            {guestState.fridgeSnacks.map((snack) => (
              <div
                key={snack.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FBF9FF] border border-[#EFE3FF]"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{snack.icon}</span>
                  <div>
                    <div className="text-xs font-semibold">{snack.name}</div>
                    <div className="text-[10px] text-[#7A82A8]">{snack.count} stocked</div>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={snack.count <= 0}
                    onClick={() => {
                      takeOrRestockSnack(snack.id, 'take');
                      playTransientAnim('EATING', 1500);
                      pushToast(snack.icon, `Enjoyed ${snack.name}!`);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#FFE6F2] hover:bg-[#FFD3E7] disabled:opacity-40 text-[11px] font-bold"
                  >
                    Enjoy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      takeOrRestockSnack(snack.id, 'restock');
                      pushToast('🧊', `Restocked ${snack.name}`);
                    }}
                    className="px-2 py-1 rounded-lg bg-[#E8F4FF] hover:bg-[#D5ECFF] text-[11px] font-bold"
                  >
                    +2
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
