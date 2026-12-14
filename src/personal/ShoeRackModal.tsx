import React from 'react';
import { motion } from 'framer-motion';
import { X, Check, Footprints, DoorOpen, Home } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { APARTMENT_ROOMS } from '../data/apartmentData';
import { SHOE_RACK_ITEMS, usePersonal } from './PersonalContext';
import { ShoeArt } from './ShoeArt';

interface ShoeRackModalProps {
  onClose: () => void;
}

export const ShoeRackModal: React.FC<ShoeRackModalProps> = ({ onClose }) => {
  const { state, pushToast, approachAndUseDoor } = useApartment();
  const {
    currentShoe,
    lastOutdoorShoe,
    isWearingOutdoorShoes,
    equipShoe,
    switchToIndoorFootwear,
    switchToOutdoorFootwear,
  } = usePersonal();

  const isOutside = state.currentRoom === 'exterior';

  const handleEquip = (id: (typeof SHOE_RACK_ITEMS)[number]['id'], label: string) => {
    equipShoe(id);
    pushToast('👟', `Sriya put on ${label}!`);
  };

  const handleIndoorRoutine = (mode: 'cute-slippers' | 'barefoot') => {
    switchToIndoorFootwear(mode);
    pushToast(
      mode === 'cute-slippers' ? '🐰' : '🦶',
      mode === 'cute-slippers'
        ? 'Placed outdoor shoes on rack & slipped into Cute Slippers!'
        : 'Placed outdoor shoes on rack — walking barefoot indoors!'
    );
    onClose();
  };

  const handleLeaveRoutine = () => {
    const chosen = switchToOutdoorFootwear(lastOutdoorShoe);
    const label = SHOE_RACK_ITEMS.find((s) => s.id === chosen)?.name ?? 'Nike Sneakers';
    pushToast('👟', `Put on ${label} & heading out the front door!`);
    onClose();
    if (!isOutside && state.currentRoom === 'living') {
      const exitDoor = APARTMENT_ROOMS.living.doors.find((d) => d.targetRoom === 'exterior');
      if (exitDoor) {
        window.setTimeout(() => approachAndUseDoor(exitDoor), 350);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/45 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#E6F4FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#FF9FCB]/70 via-[#FFE6F2] to-[#A8D8FF]/70 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">👟</span>
            <div>
              <h2 className="font-pixel text-sm sm:text-base text-[#303B60]">
                SRIYA&apos;S SHOE RACK & FOOTWEAR
              </h2>
              <p className="text-xs text-[#54608C]">
                Choose outdoor Nike sneakers & sandals or switch into cozy indoor slippers
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/85 hover:bg-white text-[#303B60]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Quick Entry / Exit Routine Bar */}
          <div className="p-3.5 rounded-2xl bg-white/95 border-2 border-[#FF9FCB]/50 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-xl bg-[#FFF8F5] border border-[#FF9FCB]/40">
                <ShoeArt shoeId={currentShoe} size={46} />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#303B60]">
                  Currently Wearing:{' '}
                  <span className="text-[#FF6FAD]">
                    {currentShoe === 'barefoot'
                      ? 'Barefoot (Indoor)'
                      : SHOE_RACK_ITEMS.find((s) => s.id === currentShoe)?.name ?? currentShoe}
                  </span>
                </p>
                <p className="text-[11px] text-[#6A739C]">
                  {isWearingOutdoorShoes
                    ? 'Outdoor footwear — place on rack when coming inside!'
                    : 'Cozy indoor feet — grab Nike sneakers before heading outside!'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {!isOutside && isWearingOutdoorShoes && (
                <>
                  <button
                    onClick={() => handleIndoorRoutine('cute-slippers')}
                    className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white text-xs font-bold shadow-sm flex items-center gap-1"
                  >
                    <Home className="w-3.5 h-3.5" /> Change to Slippers
                  </button>
                  <button
                    onClick={() => handleIndoorRoutine('barefoot')}
                    className="px-3 py-1.5 rounded-xl bg-[#F7EFFF] text-[#303B60] text-xs font-bold border border-[#CDBBFF] flex items-center gap-1"
                  >
                    <Footprints className="w-3.5 h-3.5" /> Barefoot
                  </button>
                </>
              )}
              {isOutside && (
                <button
                  onClick={() => {
                    onClose();
                    const enterDoor = APARTMENT_ROOMS.exterior.doors.find(
                      (d) => d.targetRoom === 'living'
                    );
                    if (enterDoor) {
                      window.setTimeout(() => approachAndUseDoor(enterDoor), 220);
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#A8D8FF] text-white text-xs font-bold shadow flex items-center gap-1.5"
                >
                  <DoorOpen className="w-3.5 h-3.5" /> Walk Inside APT 015
                </button>
              )}
              {!isOutside && !isWearingOutdoorShoes && (
                <button
                  onClick={handleLeaveRoutine}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#5BA4E6] to-[#FF6FAD] text-white text-xs font-bold shadow flex items-center gap-1.5"
                >
                  <DoorOpen className="w-3.5 h-3.5" /> Put On Nike &amp; Go Outside
                </button>
              )}
            </div>
          </div>

          {/* 3-Shelf Footwear Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {SHOE_RACK_ITEMS.map((item) => {
              const worn = currentShoe === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleEquip(item.id, item.name)}
                  className={`text-left p-3.5 rounded-2xl border-2 transition-all flex flex-col justify-between gap-2 ${
                    worn
                      ? 'bg-[#FFF0F7] border-[#FF6FAD] ring-2 ring-[#FF9FCB]/40 shadow-sm'
                      : 'bg-white/95 border-[#A8D8FF]/55 hover:border-[#FF9FCB]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase ${
                        item.brand === 'Nike'
                          ? 'bg-[#303B60] text-white'
                          : item.category === 'indoor'
                          ? 'bg-[#FFE6F2] text-[#FF6FAD]'
                          : 'bg-[#D9EEFF] text-[#303B60]'
                      }`}
                    >
                      {item.brand} · {item.category}
                    </span>
                    {worn && (
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-700 text-[9px] font-bold flex items-center gap-0.5">
                        <Check className="w-3 h-3" /> Worn
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-center py-1">
                    <ShoeArt shoeId={item.id} size={74} />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#303B60]">{item.name}</p>
                    <p className="text-[10px] text-[#6A739C] leading-snug mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Remove Shoes / Barefoot Bar */}
          <div className="pt-2 border-t border-[#FF9FCB]/30 flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() => {
                switchToIndoorFootwear('barefoot');
                pushToast('🦶', 'Sriya placed her shoes neatly on the rack (Barefoot)');
              }}
              className={`px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 border ${
                currentShoe === 'barefoot'
                  ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                  : 'bg-white text-[#303B60] border-[#CDBBFF] hover:bg-[#F7EFFF]'
              }`}
            >
              <Footprints className="w-3.5 h-3.5" />
              {currentShoe === 'barefoot' ? 'Currently Barefoot ✓' : 'Remove Shoes (Place on Rack)'}
            </button>

            <button
              onClick={onClose}
              className="px-5 py-2 rounded-2xl bg-[#303B60] text-white text-xs font-bold hover:bg-[#43507E]"
            >
              Done
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
