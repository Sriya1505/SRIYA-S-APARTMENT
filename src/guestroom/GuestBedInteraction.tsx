import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApartment } from '../context/ApartmentContext';
import { ROOM_SEAT_ANCHORS } from '../engine/seatingSystem';
import {
  COMFORTER_SWATCHES,
  GuestBedSheetColor,
  GuestComforterColor,
  GuestPillowColor,
  PILLOW_SWATCHES,
  SHEET_SWATCHES,
  useGuestBedroom,
} from './GuestBedroomContext';

interface GuestBedInteractionProps {
  onClose: () => void;
}

export const GuestBedInteraction: React.FC<GuestBedInteractionProps> = ({ onClose }) => {
  const {
    state,
    moveCharacterTo,
    sitOnSeat,
    standUpFromSeat,
    activeSeat,
    pushToast,
    recordActivity,
  } = useApartment();
  const {
    guestState,
    makeBed,
    rumpleBed,
    toggleCushionsArranged,
    toggleThrowFolded,
    setSheetColor,
    setComforterColor,
    setPillowColor,
    addUnderBedItem,
  } = useGuestBedroom();

  const [newStorageItem, setNewStorageItem] = useState('');
  const isSleeping = state.character.pose === 'sleeping';
  const isSeatedOnBed = activeSeat?.id === 'guest-bed-edge';

  const handleSitOnBed = () => {
    const bedSeat = ROOM_SEAT_ANCHORS['guest-bedroom']?.find((s) => s.id === 'guest-bed-edge');
    if (isSeatedOnBed) {
      standUpFromSeat();
      pushToast('✨', 'Stood up from the guest bed');
    } else if (bedSeat) {
      sitOnSeat(bedSeat);
      pushToast('🛏️', 'Sitting comfortably on the king-size guest bed');
    }
    onClose();
  };

  const handleSleepToggle = () => {
    if (isSleeping) {
      moveCharacterTo(720, 704, 'idle', 'Woke up refreshed in the Guest Suite ☀️');
      pushToast('☀️', 'Woke up refreshed and stood up naturally!');
    } else {
      rumpleBed();
      moveCharacterTo(720, 560, 'sleeping', 'Sleeping peacefully in the King Guest Bed 💤');
      pushToast('💤', 'Tucked into the plush king-size guest bed... Zzz');
      recordActivity('Rested in the Luxury Guest Bedroom');
    }
    onClose();
  };

  const handleAddUnderBed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStorageItem.trim()) return;
    addUnderBedItem(newStorageItem);
    pushToast('🧺', `Stored "${newStorageItem.trim()}" in under-bed drawer`);
    setNewStorageItem('');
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
              🛏️ King-Size Boutique Guest Bed
            </h2>
            <p className="text-xs text-[#6E779F] mt-0.5">
              Sit, rest, make the bed, customize luxury linens, and organize under-bed storage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-[#FFE6F2] hover:bg-[#FFD4E8] text-xs font-bold text-[#303B60]"
          >
            ✕ Close
          </button>
        </div>

        {/* Primary Bed Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
          <button
            type="button"
            onClick={handleSitOnBed}
            className="p-3 rounded-2xl bg-[#FFF0F7] hover:bg-[#FFE2F0] border border-[#F6C8DE] text-left transition"
          >
            <div className="text-lg">{isSeatedOnBed ? '🧍‍♀️' : '🪑'}</div>
            <div className="text-xs font-bold mt-1">
              {isSeatedOnBed ? 'Stand Up' : 'Sit on Bed'}
            </div>
            <div className="text-[11px] text-[#7A82A8]">Edge seating pose</div>
          </button>

          <button
            type="button"
            onClick={handleSleepToggle}
            className={`p-3 rounded-2xl border text-left transition ${
              isSleeping
                ? 'bg-[#E9F6FF] hover:bg-[#D8EEFF] border-[#9AC8F2]'
                : 'bg-[#F3ECFF] hover:bg-[#E7DCFF] border-[#CDBBFF]'
            }`}
          >
            <div className="text-lg">{isSleeping ? '☀️' : '💤'}</div>
            <div className="text-xs font-bold mt-1">
              {isSleeping ? 'Wake Up' : 'Lie Down & Sleep'}
            </div>
            <div className="text-[11px] text-[#7A82A8]">
              {isSleeping ? 'Stand up naturally' : 'Cozy sleep animation'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              makeBed();
              pushToast('✨', 'Made the king guest bed with crisp hotel folds!');
              recordActivity('Made the boutique guest bed');
            }}
            className="p-3 rounded-2xl bg-[#ECFBF4] hover:bg-[#DBF6E9] border border-[#A6DFC5] text-left transition"
          >
            <div className="text-lg">✨</div>
            <div className="text-xs font-bold mt-1">Make Bed</div>
            <div className="text-[11px] text-[#5B8B74]">
              {guestState.bedMade ? 'Freshly made ✓' : 'Needs tidying'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              toggleCushionsArranged();
              pushToast('🎀', guestState.cushionsArranged ? 'Cushions relaxed' : 'Cushions fluffed & styled!');
            }}
            className="p-3 rounded-2xl bg-[#FFF7EC] hover:bg-[#FFEED8] border border-[#F0D3B0] text-left transition"
          >
            <div className="text-lg">🎀</div>
            <div className="text-xs font-bold mt-1">Cushions</div>
            <div className="text-[11px] text-[#8B7662]">
              {guestState.cushionsArranged ? 'Styled neatly ✓' : 'Casual toss'}
            </div>
          </button>
        </div>

        {/* Folded Throw Toggle */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white border border-[#F2DCE8]">
          <span className="text-xs font-semibold text-[#4F5880]">
            🧶 Knitted Throw Blanket at Foot of Bed
          </span>
          <button
            type="button"
            onClick={() => {
              toggleThrowFolded();
              pushToast('🧶', guestState.throwFolded ? 'Unfolded throw blanket' : 'Folded throw neatly!');
            }}
            className="px-3 py-1 rounded-xl bg-[#FFE6F2] hover:bg-[#FFD4E8] text-xs font-bold"
          >
            {guestState.throwFolded ? 'Folded Neatly ✓' : 'Fold Blanket'}
          </button>
        </div>

        {/* Bedding Color Customization */}
        <div className="mt-4 space-y-3">
          <div className="p-3.5 rounded-2xl bg-white border border-[#F2DCE8]">
            <p className="text-xs font-bold text-[#303B60] mb-2">Comforter Color</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(COMFORTER_SWATCHES) as GuestComforterColor[]).map((key) => {
                const sw = COMFORTER_SWATCHES[key];
                const active = guestState.comforterColor === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setComforterColor(key);
                      pushToast('🛏️', `Changed comforter to ${sw.label}`);
                    }}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      active
                        ? 'border-[#FF6FAD] bg-[#FFF0F7] ring-2 ring-[#FF9FCB]/50'
                        : 'border-[#E9DCE6] bg-[#FFFDFB] hover:bg-[#FFF6FA]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/10"
                      style={{ backgroundColor: sw.main }}
                    />
                    {sw.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-white border border-[#F2DCE8]">
              <p className="text-xs font-bold text-[#303B60] mb-2">Crisp Bedsheets</p>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(SHEET_SWATCHES) as GuestBedSheetColor[]).map((key) => {
                  const sw = SHEET_SWATCHES[key];
                  const active = guestState.sheetColor === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setSheetColor(key);
                        pushToast('✨', `Switched bedsheets to ${sw.label}`);
                      }}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border ${
                        active ? 'border-[#FF6FAD] bg-[#FFF0F7]' : 'border-[#E9DCE6] bg-white'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: sw.hex }}
                      />
                      {sw.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-[#F2DCE8]">
              <p className="text-xs font-bold text-[#303B60] mb-2">Pillow Cases</p>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(PILLOW_SWATCHES) as GuestPillowColor[]).map((key) => {
                  const sw = PILLOW_SWATCHES[key];
                  const active = guestState.pillowColor === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setPillowColor(key);
                        pushToast('☁️', `Switched pillows to ${sw.label}`);
                      }}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border ${
                        active ? 'border-[#FF6FAD] bg-[#FFF0F7]' : 'border-[#E9DCE6] bg-white'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: sw.main }}
                      />
                      {sw.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Under-Bed Storage Drawers */}
          <div className="p-3.5 rounded-2xl bg-white border border-[#F2DCE8]">
            <p className="text-xs font-bold text-[#303B60] mb-2">
              🗄️ Under-Bed Storage Drawers ({guestState.underBedItems.length} items)
            </p>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {guestState.underBedItems.map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="px-2.5 py-1 rounded-xl bg-[#F7F1FF] text-[11px] font-semibold text-[#554D78] border border-[#E4D8FF]"
                >
                  ✦ {item}
                </span>
              ))}
            </div>
            <form onSubmit={handleAddUnderBed} className="flex gap-2">
              <input
                type="text"
                value={newStorageItem}
                onChange={(e) => setNewStorageItem(e.target.value)}
                placeholder="Add spare blanket, pillow, or guest amenity..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-[#FFF9FC] border border-[#EBCDE0] text-xs outline-none focus:border-[#FF6FAD]"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-[#FF9FCB] hover:bg-[#FF86BF] text-white text-xs font-bold"
              >
                + Store
              </button>
            </form>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
