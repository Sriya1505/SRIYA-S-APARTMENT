import React from 'react';
import { DoorOpen, Pause, Play, Wind } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { DRY_PROGRAMS } from './LaundryInventory';
import { useLaundry } from './LaundryWorkflow';

export const Dryer: React.FC = () => {
  const { pushToast } = useApartment();
  const {
    laundry,
    toggleDryerDoor,
    transferWetToDryer,
    hangWetOnDryingRack,
    setDryerProgram,
    startOrPauseDryer,
    collectDryClothes,
    setActiveTab,
  } = useLaundry();

  const wetClean = laundry.garments.filter((g) => g.stage === 'wet-clean');
  const inDryer = laundry.garments.filter((g) => g.stage === 'in-dryer');
  const airDrying = laundry.garments.filter((g) => g.stage === 'air-drying');
  const dryerDone = inDryer.length > 0 && laundry.dryerProgress >= 100 && !laundry.dryerRunning;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* LEFT: Tumble Dryer Machine */}
      <div className="lg:col-span-6 space-y-3">
        <div className="p-4 rounded-3xl bg-gradient-to-b from-[#FFF0F7] via-[#FFF8F5] to-[#F5EEFF] border-2 border-[#FF9FCB] space-y-3 text-center">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-pixel text-[#FF6FAD]">PASTEL TUMBLE DRYER</span>
            <span className="px-2 py-0.5 rounded-full bg-[#303B60] text-[#FF9FCB] font-mono font-bold">
              {laundry.dryerRunning
                ? `${Math.round(laundry.dryerProgress)}%`
                : dryerDone
                ? 'DRY & FLUFFY ✓'
                : `${inDryer.length} IN DRUM`}
            </span>
          </div>

          <div className="flex justify-center">
            <svg width="130" height="130" viewBox="0 0 130 130" className="pixel-crisp">
              <circle cx="65" cy="65" r="58" fill="#FFE6F2" stroke="#303B60" strokeWidth="3.5" />
              <circle
                cx="65"
                cy="65"
                r="44"
                fill={laundry.dryerRunning ? '#FFE8A3' : '#FFF8F5'}
                stroke="#FF9FCB"
                strokeWidth="3"
              />
              {inDryer.length > 0 && (
                <g
                  className={laundry.dryerRunning ? 'animate-fan-spin' : undefined}
                  style={{ transformOrigin: '65px 65px' }}
                >
                  {inDryer.slice(0, 4).map((g, i) => (
                    <rect
                      key={g.id}
                      x={44 + (i % 2) * 20}
                      y={48 + Math.floor(i / 2) * 18}
                      width="22"
                      height="16"
                      rx="6"
                      fill={g.color}
                      stroke="#303B60"
                      strokeWidth="1.4"
                    />
                  ))}
                </g>
              )}
            </svg>
          </div>

          <div className="w-full h-2.5 rounded-full bg-white border border-[#FF9FCB] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#FF9FCB] via-[#FFD166] to-[#6BD490] transition-all"
              style={{ width: `${Math.round(laundry.dryerProgress)}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {DRY_PROGRAMS.map((dp) => (
              <button
                key={dp.id}
                type="button"
                onClick={() => setDryerProgram(dp.id)}
                className={`py-1.5 rounded-xl border text-[10px] font-bold ${
                  laundry.dryerProgram === dp.id
                    ? 'bg-[#FFEBF4] border-[#FF6FAD]'
                    : 'bg-white border-[#D9EEFF]'
                }`}
              >
                {dp.emoji} {dp.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={toggleDryerDoor}
              disabled={laundry.dryerRunning}
              className="py-2 rounded-xl bg-white border border-[#FF9FCB] font-bold text-[11px] flex items-center justify-center gap-1 disabled:opacity-50"
            >
              <DoorOpen className="w-3.5 h-3.5 text-[#FF6FAD]" />
              {laundry.dryerDoorOpen ? 'Close Door' : 'Open Door'}
            </button>
            <button
              type="button"
              onClick={() => {
                const res = startOrPauseDryer();
                pushToast(res.ok ? '🌀' : '💡', res.message);
              }}
              className="py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[9px] flex items-center justify-center gap-1"
            >
              {laundry.dryerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {laundry.dryerRunning ? 'PAUSE' : 'START DRY'}
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT: Wet-to-Dry Transfer + Manual Drying Rack & Clothesline */}
      <div className="lg:col-span-6 space-y-3">
        <div className="p-4 rounded-2xl bg-white border border-[#A8D8FF] space-y-2.5">
          <p className="font-pixel text-[10px] text-[#3B82F6]">
            CLEAN WET CLOTHES WAITING ({wetClean.length})
          </p>
          {wetClean.length === 0 ? (
            <p className="text-[11px] text-[#6A739C]">
              No wet clothes waiting — finish a wash cycle to transfer clean clothes here!
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-1.5">
                {wetClean.map((g) => (
                  <span
                    key={g.id}
                    className="px-2.5 py-1 rounded-xl bg-[#EBF6FF] border border-[#A8D8FF] text-[10px] font-bold flex items-center gap-1.5"
                  >
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: g.color }} />
                    💧 {g.name}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const res = transferWetToDryer();
                    pushToast('🌀', res.message);
                  }}
                  className="py-2 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
                >
                  LOAD TUMBLE DRYER 🌀
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = hangWetOnDryingRack();
                    pushToast('🌸', res.message);
                  }}
                  className="py-2 rounded-xl bg-[#EBF6FF] border border-[#5BA4E6] text-[#303B60] font-pixel text-[9px]"
                >
                  HANG ON DRYING RACK 🧺
                </button>
              </div>
            </>
          )}
        </div>

        {/* Manual Air-Drying Rack & Wall Clothesline */}
        <div className="p-4 rounded-2xl bg-white border border-[#CDBBFF] space-y-2.5">
          <p className="font-pixel text-[10px] text-[#303B60] flex items-center gap-1.5">
            <Wind className="w-3.5 h-3.5 text-[#5BA4E6]" /> FOLDABLE DRYING RACK &amp; CLOTHESLINE ({airDrying.length})
          </p>
          {airDrying.length === 0 ? (
            <p className="text-[11px] text-[#6A739C]">
              Hang delicate dresses, silks, or knitwear on wooden hangers &amp; pastel clothes pegs to air-dry gently.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {airDrying.map((g) => (
                <span
                  key={g.id}
                  className="px-2.5 py-1 rounded-xl bg-[#FFF8F5] border border-[#FF9FCB] text-[10px] font-bold"
                >
                  🪝 {g.name} (Air-Dry Ready ✨)
                </span>
              ))}
            </div>
          )}

          {(dryerDone || airDrying.length > 0) && (
            <button
              type="button"
              onClick={() => {
                const res = collectDryClothes();
                pushToast('✨', res.message);
                if (res.ok) setActiveTab('fold');
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#5CC99F] to-[#75BDF5] text-white font-pixel text-[9.5px] shadow"
            >
              COLLECT WARM DRY CLOTHES → FOLDING ISLAND 🧺
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
