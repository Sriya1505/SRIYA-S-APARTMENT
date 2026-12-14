import React from 'react';
import { DoorOpen, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import {
  DETERGENT_PRODUCTS,
  LAUNDRY_BASKET_CATEGORIES,
  WASH_PROGRAMS,
  WashSpinId,
  WashTempId,
} from './LaundryInventory';
import { useLaundry } from './LaundryWorkflow';

export const WashingMachine: React.FC = () => {
  const { pushToast } = useApartment();
  const {
    laundry,
    toggleWasherDoor,
    loadBasketIntoWasher,
    selectDetergent,
    selectSoftener,
    selectBooster,
    addDetergentToWasher,
    refillDetergent,
    setWasherSettings,
    startOrPauseWasher,
    unloadWasherToWet,
    setActiveTab,
  } = useLaundry();

  const inWasher = laundry.garments.filter((g) => g.stage === 'in-washer');
  const sortedCategories = LAUNDRY_BASKET_CATEGORIES.filter((cat) =>
    laundry.garments.some((g) => g.stage === 'sorted-basket' && g.category === cat.id)
  );
  const washerDone = inWasher.length > 0 && laundry.washerProgress >= 100 && !laundry.washerRunning;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* LEFT: Smart Front-Load Washing Machine Visual & Controls */}
      <div className="lg:col-span-5 space-y-3">
        <div className="p-4 rounded-3xl bg-gradient-to-b from-[#F0F9FF] via-[#FFF8F5] to-[#FFEBF4] border-2 border-[#A8D8FF] space-y-3 text-center">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-pixel text-[#3B82F6]">SMART FRONT-LOAD WASHER</span>
            <span className="px-2 py-0.5 rounded-full bg-[#303B60] text-[#A8D8FF] font-mono font-bold">
              {laundry.washerRunning
                ? `${Math.round(laundry.washerProgress)}%`
                : washerDone
                ? 'DONE ✓'
                : `${inWasher.length} ITEMS`}
            </span>
          </div>

          {/* Animated Front-Loading Drum Preview */}
          <div className="flex justify-center py-1">
            <svg width="134" height="134" viewBox="0 0 134 134" className="pixel-crisp">
              <circle cx="67" cy="67" r="60" fill="#D9EEFF" stroke="#303B60" strokeWidth="3.5" />
              <circle
                cx="67"
                cy="67"
                r="46"
                fill={
                  laundry.washerDoorOpen
                    ? '#FFF8F5'
                    : laundry.washerRunning
                    ? '#75BDF5'
                    : '#EBF6FF'
                }
                stroke="#A8D8FF"
                strokeWidth="3"
              />
              {inWasher.length > 0 && (
                <g
                  className={laundry.washerRunning ? 'animate-fan-spin' : undefined}
                  style={{ transformOrigin: '67px 67px' }}
                >
                  {inWasher.slice(0, 4).map((g, i) => (
                    <rect
                      key={g.id}
                      x={46 + (i % 2) * 20}
                      y={50 + Math.floor(i / 2) * 18}
                      width="22"
                      height="16"
                      rx="6"
                      fill={g.color}
                      stroke="#303B60"
                      strokeWidth="1.4"
                    />
                  ))}
                  {laundry.washerRunning && (
                    <>
                      <circle cx="52" cy="48" r="6" fill="#FFFFFF" opacity="0.8" />
                      <circle cx="82" cy="78" r="5" fill="#FFFFFF" opacity="0.8" />
                    </>
                  )}
                </g>
              )}
              {laundry.washerDoorOpen && (
                <text x="67" y="106" textAnchor="middle" fill="#FF6FAD" fontFamily="'Silkscreen', monospace" fontSize="8">
                  DOOR OPEN
                </text>
              )}
            </svg>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 rounded-full bg-white border border-[#A8D8FF] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#5BA4E6] via-[#CDBBFF] to-[#FF6FAD] transition-all"
              style={{ width: `${Math.round(laundry.washerProgress)}%` }}
            />
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={toggleWasherDoor}
              disabled={laundry.washerRunning}
              className="py-2 rounded-xl bg-white border border-[#A8D8FF] font-bold text-[11px] flex items-center justify-center gap-1 disabled:opacity-50"
            >
              <DoorOpen className="w-3.5 h-3.5 text-[#3B82F6]" />
              {laundry.washerDoorOpen ? 'Close Door' : 'Open Door'}
            </button>

            <button
              type="button"
              onClick={() => {
                const res = startOrPauseWasher();
                pushToast(res.ok ? '🫧' : '💡', res.message);
              }}
              className="py-2 rounded-xl bg-gradient-to-r from-[#5BA4E6] to-[#FF6FAD] text-white font-pixel text-[9px] flex items-center justify-center gap-1 shadow-sm"
            >
              {laundry.washerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {laundry.washerRunning ? 'PAUSE' : 'START WASH'}
            </button>
          </div>

          {washerDone && (
            <button
              type="button"
              onClick={() => {
                const res = unloadWasherToWet();
                pushToast('✨', res.message);
                if (res.ok) setActiveTab('dryer');
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-pixel text-[9.5px] shadow"
            >
              REMOVE CLEAN WET CLOTHES → DRYER 🌀
            </button>
          )}
        </div>

        {/* Step 1: Load a Sorted Basket */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#FF9FCB]/50 space-y-2">
          <p className="font-pixel text-[10px] text-[#FF6FAD]">1. LOAD SORTED BASKET INTO DRUM</p>
          {sortedCategories.length === 0 ? (
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#6A739C]">
              <span>No sorted baskets waiting right now.</span>
              <button
                type="button"
                onClick={() => setActiveTab('sort')}
                className="px-2.5 py-1 rounded-lg bg-[#FFEBF4] text-[#FF6FAD] font-bold text-[10px]"
              >
                Go Sort →
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {sortedCategories.map((cat) => {
                const cnt = laundry.garments.filter(
                  (g) => g.stage === 'sorted-basket' && g.category === cat.id
                ).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      const res = loadBasketIntoWasher(cat.id);
                      pushToast(res.ok ? '🧺' : '💡', res.message);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#FFF8F5] hover:bg-[#FFEBF4] border border-[#FF9FCB]/60 font-bold text-[11px]"
                  >
                    {cat.emoji} Load {cat.label} ({cnt})
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: Recognizable Detergents Shelf + 9 Wash Programs + Temp/Spin */}
      <div className="lg:col-span-7 space-y-3">
        {/* Step 2: Recognizable Detergent, Softener & Stain Remover Shelf */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#A8D8FF] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-pixel text-[10px] text-[#303B60]">
              2. DETERGENT &amp; FABRIC-CARE SHELF (ARIEL · TIDE · SURF EXCEL · COMFORT · DOWNY · VANISH)
            </p>
            <button
              type="button"
              onClick={() => {
                const res = addDetergentToWasher();
                pushToast('🫧', res.message);
              }}
              className={`px-3 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1 ${
                laundry.washerDetergentAdded
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-[#FF6FAD] text-white shadow-sm'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              {laundry.washerDetergentAdded ? 'DETERGENT ADDED ✓' : 'POUR INTO DISPENSER'}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {DETERGENT_PRODUCTS.map((prod) => {
              const uses = laundry.detergentUses[prod.id] ?? prod.maxUses;
              const isSelected =
                laundry.selectedDetergentId === prod.id ||
                laundry.selectedSoftenerId === prod.id ||
                laundry.selectedBoosterId === prod.id;
              return (
                <div
                  key={prod.id}
                  onClick={() => {
                    if (prod.role === 'detergent') selectDetergent(prod.id);
                    else if (prod.role === 'softener')
                      selectSoftener(laundry.selectedSoftenerId === prod.id ? null : prod.id);
                    else selectBooster(laundry.selectedBoosterId === prod.id ? null : prod.id);
                  }}
                  className={`p-2 rounded-xl border cursor-pointer transition flex items-center gap-2 ${
                    isSelected
                      ? 'bg-[#EBF6FF] border-[#3B82F6] ring-1 ring-[#75BDF5]'
                      : 'bg-[#FFF8F5] border-[#D9EEFF] hover:border-[#FF9FCB]'
                  }`}
                >
                  {/* Mini Packaging-Inspired Bottle Icon */}
                  <svg width="28" height="32" viewBox="0 0 28 32" className="pixel-crisp shrink-0">
                    <rect x="5" y="9" width="18" height="20" rx={prod.shape === 'tub' ? 4 : 5} fill={prod.primaryColor} stroke="#303B60" strokeWidth="1.4" />
                    <rect x="9" y="3" width="10" height="6" rx="2" fill={prod.capColor} stroke="#303B60" strokeWidth="1.2" />
                    <rect x="8" y="14" width="12" height="8" rx="2" fill={prod.accentColor} opacity="0.9" />
                  </svg>
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] font-bold uppercase text-[#5BA4E6] truncate">
                      {prod.brand}
                    </p>
                    <p className="font-bold text-[10px] text-[#303B60] truncate">{prod.name}</p>
                    <div className="flex items-center justify-between text-[9px] text-[#6A739C]">
                      <span>{uses}/{prod.maxUses}</span>
                      {uses < prod.maxUses && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            refillDetergent(prod.id);
                            pushToast('✨', `Refilled ${prod.brand} for free!`);
                          }}
                          className="text-[#FF6FAD] font-bold flex items-center gap-0.5"
                        >
                          <RotateCcw className="w-2.5 h-2.5" /> Refill
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 3: 9 Washing Programs + Temperature + Spin Speed */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#CDBBFF] space-y-2.5">
          <p className="font-pixel text-[10px] text-[#303B60]">
            3. WASHING CYCLE, TEMPERATURE &amp; SPIN SPEED
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {WASH_PROGRAMS.map((prog) => (
              <button
                key={prog.id}
                type="button"
                onClick={() => setWasherSettings({ washerProgram: prog.id })}
                className={`px-2 py-1.5 rounded-xl border text-[10px] font-bold transition ${
                  laundry.washerProgram === prog.id
                    ? 'bg-[#FFEBF4] border-[#FF6FAD] text-[#303B60]'
                    : 'bg-[#FFF8F5] border-[#D9EEFF]'
                }`}
              >
                {prog.emoji} {prog.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-[#6A739C]">Temperature</p>
              <div className="flex gap-1">
                {(
                  [
                    ['cold-20', '❄️ 20°C'],
                    ['warm-40', '🌡️ 40°C'],
                    ['hot-60', '🔥 60°C'],
                  ] as [WashTempId, string][]
                ).map(([tId, label]) => (
                  <button
                    key={tId}
                    type="button"
                    onClick={() => setWasherSettings({ washerTemp: tId })}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold border ${
                      laundry.washerTemp === tId
                        ? 'bg-[#5BA4E6] text-white border-[#5BA4E6]'
                        : 'bg-white border-[#D9EEFF]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-[#6A739C]">Spin Speed</p>
              <div className="flex gap-1">
                {([600, 1000, 1400] as WashSpinId[]).map((rpm) => (
                  <button
                    key={rpm}
                    type="button"
                    onClick={() => setWasherSettings({ washerSpin: rpm })}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold border ${
                      laundry.washerSpin === rpm
                        ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                        : 'bg-white border-[#D9EEFF]'
                    }`}
                  >
                    {rpm}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
