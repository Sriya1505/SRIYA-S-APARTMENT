import React from 'react';
import { motion } from 'framer-motion';
import { Droplets, Flame, Heart, Scissors, Shirt, Sparkles, X } from 'lucide-react';
import { BathroomModalTab, useBathroom } from './BathroomInteractionSystem';
import {
  BATHROOM_ROUTINES,
  BATH_EXPERIENCES,
  BathtubStyleId,
  SPA_LIGHTING_PRESETS,
  SPA_PRODUCTS,
} from './BubbleBathSystem';

interface LuxuryBathroomModalProps {
  onClose: () => void;
  onOpenMirror: () => void;
  onOpenBeautyStudio: () => void;
  onFeedback?: (msg: string) => void;
}

const TABS: { id: BathroomModalTab; label: string; icon: React.ReactNode }[] = [
  { id: 'bathtub', label: '🛁 Marble Bathtub', icon: <Droplets className="w-3.5 h-3.5" /> },
  { id: 'shower', label: '🚿 Rainfall Shower', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'vanity', label: '🪞 Double Vanity', icon: <Scissors className="w-3.5 h-3.5" /> },
  { id: 'skincare', label: '🧴 Skincare & Bodycare', icon: <Heart className="w-3.5 h-3.5" /> },
  { id: 'linens', label: '🧖‍♀️ Towels & Warmer', icon: <Shirt className="w-3.5 h-3.5" /> },
  { id: 'routines', label: '🕯️ Spa Lights & Routines', icon: <Flame className="w-3.5 h-3.5" /> },
];

export const LuxuryBathroomModal: React.FC<LuxuryBathroomModalProps> = ({
  onClose,
  onOpenMirror,
  onOpenBeautyStudio,
  onFeedback,
}) => {
  const {
    bath,
    activeTab,
    setActiveTab,
    toggleTubTap,
    fillTubInstantly,
    drainTub,
    setTubTemp,
    setTubExperience,
    addTubSaltsOrBomb,
    enterOrExitTub,
    toggleShower,
    setShowerTemp,
    performShowerStep,
    performVanityAction,
    useSpaProduct,
    toggleBathrobe,
    toggleTowelWarmer,
    dryWithFreshTowel,
    sendUsedTowelsToLaundry,
    setLightingPreset,
    setTubStyle,
    startRoutine,
  } = useBathroom();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#2A2C48]/50 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF4F8] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-[#303B60]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFE6F2] via-[#FFF8F0] to-[#D9EEFF] border-b border-[#E8C58E]/50 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xl">🛁</span>
            <div className="min-w-0">
              <h2 className="font-pixel text-xs sm:text-sm truncate">
                SRIYA&apos;S FIVE-STAR LUXURY SPA BATHROOM ♡
              </h2>
              <p className="text-[11px] text-[#54608C] truncate">
                Freestanding Marble Tub · Rainfall Shower · Double Vanity · Real Skincare · Synced to Beauty Studio &amp; Laundry
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenBeautyStudio}
              className="hidden sm:inline-flex px-3 py-1.5 rounded-xl bg-white/90 border border-[#FF9FCB]/60 text-[10px] font-bold"
            >
              💄 Go to Dyson / Beauty
            </button>
            <button onClick={onClose} className="p-2 rounded-xl bg-white/85">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 py-2.5 bg-white/90 border-b border-[#E8C58E]/30 flex gap-1.5 overflow-x-auto no-scrollbar">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap flex items-center gap-1.5 transition ${
                activeTab === t.id
                  ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white shadow-sm'
                  : 'bg-[#FFF8F5] text-[#303B60] border border-[#E8C58E]/40 hover:bg-[#FFEBF4]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4 text-xs">
          {/* TAB 1: FREESTANDING MARBLE BATHTUB */}
          {activeTab === 'bathtub' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/95 border border-[#E8C58E]/60 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-pixel text-[11px] text-[#FF6FAD]">
                      FREESTANDING MARBLE SOAKING TUB · {bath.tubFillLevel}% FULL · {bath.tubTempC}°C
                    </p>
                    <p className="text-[11px] text-[#6A739C]">
                      {bath.inBathtub
                        ? 'Sriya is relaxing inside the warm bubbly spa bath 🫧'
                        : 'Step 1: Turn on tap → Step 2: Set temp & add salts/bath bomb → Step 3: Enter & relax!'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" onClick={toggleTubTap} className={`px-3 py-1.5 rounded-xl font-bold text-[11px] ${bath.tubTapOn ? 'bg-[#5BA4E6] text-white' : 'bg-[#D9EEFF]'}`}>
                      {bath.tubTapOn ? '🚰 Stop Tap' : '🚰 Turn On Tap'}
                    </button>
                    <button type="button" onClick={fillTubInstantly} className="px-3 py-1.5 rounded-xl bg-[#FFE6F2] font-bold text-[11px]">
                      💧 Fill Full
                    </button>
                    <button type="button" onClick={drainTub} className="px-3 py-1.5 rounded-xl bg-slate-100 font-bold text-[11px]">
                      Drain &amp; Clean
                    </button>
                  </div>
                </div>

                {/* Live Water Fill Progress */}
                <div className="w-full h-3 rounded-full bg-[#E6F4FF] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${bath.tubFillLevel}%`,
                      backgroundColor:
                        BATH_EXPERIENCES.find((e) => e.id === bath.tubExperience)?.waterColor ?? '#BAE6FD',
                    }}
                  />
                </div>

                {/* Temp + Salts/Bomb + Enter Tub */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold">Water Temp:</span>
                    <input
                      type="range"
                      min={34}
                      max={42}
                      value={bath.tubTempC}
                      onChange={(e) => setTubTemp(Number(e.target.value))}
                      className="accent-[#FF6FAD]"
                    />
                    <span className="font-pixel text-[10px] text-[#FF6FAD]">{bath.tubTempC}°C</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        addTubSaltsOrBomb('salts');
                        onFeedback?.('Added aromatic Himalayan pink bath salts! 🧂');
                      }}
                      className={`px-3 py-1.5 rounded-xl font-bold text-[11px] ${bath.tubSaltsAdded ? 'bg-[#FF9FCB] text-white' : 'bg-[#FFF0F7]'}`}
                    >
                      🧂 {bath.tubSaltsAdded ? 'Salts Added ✓' : 'Add Bath Salts'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addTubSaltsOrBomb('bomb');
                        onFeedback?.('Dropped a fizzing pastel bath bomb into the tub! 🫧');
                      }}
                      className={`px-3 py-1.5 rounded-xl font-bold text-[11px] ${bath.tubBombAdded ? 'bg-[#CDBBFF] text-[#303B60]' : 'bg-[#EFE6FF]'}`}
                    >
                      🫧 {bath.tubBombAdded ? 'Bath Bomb Fizzing ✓' : 'Drop Bath Bomb'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const res = enterOrExitTub();
                        onFeedback?.(res.message);
                      }}
                      className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-bold text-[11px] shadow"
                    >
                      {bath.inBathtub ? '🧖‍♀️ Step Out of Tub' : '🛁 Enter & Relax in Bath'}
                    </button>
                  </div>
                </div>
              </div>

              {/* 5 Bath Experiences + Marble Finishes */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {BATH_EXPERIENCES.map((exp) => (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => {
                      setTubExperience(exp.id);
                      onFeedback?.(`Selected ${exp.emoji} ${exp.label}!`);
                    }}
                    className={`p-3 rounded-2xl border-2 text-left transition ${
                      bath.tubExperience === exp.id ? 'bg-[#FFF0F7] border-[#FF6FAD]' : 'bg-white border-slate-200'
                    }`}
                  >
                    <p className="font-bold text-xs">{exp.emoji} {exp.label}</p>
                    <p className="text-[10px] text-[#6A739C] mt-1 leading-snug">{exp.description}</p>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-pixel text-[10px]">MARBLE TUB FINISH:</span>
                {(['cream-marble', 'blush-marble', 'champagne-gold'] as BathtubStyleId[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setTubStyle(st)}
                    className={`px-3 py-1 rounded-xl text-[10px] font-bold border capitalize ${
                      bath.tubStyle === st ? 'bg-[#E8C58E] text-[#303B60] border-[#303B60]' : 'bg-white border-slate-200'
                    }`}
                  >
                    {st.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: LUXURY RAINFALL SHOWER */}
          {activeTab === 'shower' && (
            <div className="p-4 rounded-2xl bg-white/95 border border-[#A8D8FF]/70 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-pixel text-[11px] text-[#5BA4E6]">
                    GLASS RAINFALL SHOWER · {bath.showerOn ? `RUNNING (${bath.showerTempC}°C)` : 'OFF'}
                  </p>
                  <p className="text-[11px] text-[#6A739C]">
                    Washing hair here syncs live with your Beauty Studio Dyson Airwrap styling station!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    toggleShower();
                    onFeedback?.(bath.showerOn ? 'Turned rainfall shower OFF 🚿' : 'Warm rainfall shower ON 🚿');
                  }}
                  className={`px-4 py-2 rounded-xl font-bold text-xs ${
                    bath.showerOn ? 'bg-[#5BA4E6] text-white' : 'bg-[#D9EEFF] text-[#303B60]'
                  }`}
                >
                  {bath.showerOn ? '🚿 Turn Shower OFF' : '🚿 Turn Shower ON'}
                </button>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold">Temperature:</span>
                <input
                  type="range"
                  min={32}
                  max={42}
                  value={bath.showerTempC}
                  onChange={(e) => setShowerTemp(Number(e.target.value))}
                  className="flex-1 accent-[#5BA4E6]"
                />
                <span className="font-pixel text-[10px] text-[#5BA4E6]">{bath.showerTempC}°C</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: 'shampoo' as const, label: '🫧 Wash Hair (Shampoo)', done: bath.showerHairWashed },
                  { id: 'conditioner' as const, label: '🎀 Apply Conditioner', done: bath.showerConditioned },
                  { id: 'bodywash' as const, label: '🕊️ Dove Body Wash', done: bath.showerBodyWashed },
                  { id: 'rinse' as const, label: '✨ Rinse & Finish', done: false },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onFeedback?.(performShowerStep(s.id))}
                    className={`p-3 rounded-2xl border-2 font-bold text-xs transition ${
                      s.done ? 'bg-[#F3FFF8] border-[#5CC99F]' : 'bg-[#FFF8F5] border-[#A8D8FF]/60 hover:bg-[#EBF6FF]'
                    }`}
                  >
                    {s.label} {s.done ? '✓' : ''}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: DOUBLE MARBLE VANITY & HOLLYWOOD MIRROR */}
          {activeTab === 'vanity' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { label: '🪥 Brush Teeth', sub: bath.teethBrushed ? 'Minty fresh ✓' : 'Mint toothpaste & ceramic cup', action: () => onFeedback?.(performVanityAction('brush-teeth')) },
                { label: '🫧 Wash Face', sub: bath.faceWashed ? 'Clean & glowing ✓' : 'Gentle lukewarm splash', action: () => onFeedback?.(performVanityAction('wash-face')) },
                { label: '💇‍♀️ Brush Hair', sub: 'Detangle in front of LED mirror', action: () => onFeedback?.(performVanityAction('brush-hair')) },
                { label: '✨ Polish Marble Sink', sub: 'Keep gold faucets sparkling', action: () => onFeedback?.(performVanityAction('clean-sink')) },
                { label: '🪞 Open Appearance Mirror', sub: 'Change hairstyle, spectacles & look', action: onOpenMirror },
                { label: '💄 Go to Beauty Studio', sub: 'Apply makeup & Dyson Airwrap', action: onOpenBeautyStudio },
              ].map((card) => (
                <button
                  key={card.label}
                  type="button"
                  onClick={card.action}
                  className="p-4 rounded-2xl bg-white/95 border border-[#FF9FCB]/50 hover:border-[#FF6FAD] text-left transition shadow-sm"
                >
                  <p className="font-bold text-sm">{card.label}</p>
                  <p className="text-[11px] text-[#6A739C] mt-1">{card.sub}</p>
                </button>
              ))}
            </div>
          )}

          {/* TAB 4: REAL SKINCARE, BODYCARE & HAIRCARE COLLECTION */}
          {activeTab === 'skincare' && (
            <div className="space-y-4">
              {(['skincare', 'bodycare', 'haircare'] as const).map((grp) => (
                <div key={grp} className="space-y-2">
                  <p className="font-pixel text-[10px] text-[#FF6FAD] uppercase">
                    {grp === 'skincare' ? '🧴 REAL SKINCARE SHELF' : grp === 'bodycare' ? '🕊️ LUXURY BODYCARE' : '🎀 HAIR WASH & HAIRCARE'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {SPA_PRODUCTS.filter((p) => p.group === grp).map((prod) => {
                      const used = bath.usedProductsSession.includes(prod.id);
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => onFeedback?.(useSpaProduct(prod.id))}
                          className={`p-3 rounded-2xl border text-left transition ${
                            used ? 'bg-[#FFF0F7] border-[#FF6FAD]' : 'bg-white/95 border-slate-200 hover:border-[#A8D8FF]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-lg">{prod.emoji}</span>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-white" style={{ backgroundColor: prod.color }}>
                              {prod.brand}
                            </span>
                          </div>
                          <p className="font-bold text-xs mt-1.5">{prod.name}</p>
                          <p className="text-[10px] text-[#6A739C] mt-0.5">{used ? 'Used this session ✓' : 'Click to use (FREE)'}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: LUXURY TOWEL WARMER, BATHROBE & LAUNDRY SYNC */}
          {activeTab === 'linens' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/95 border border-[#FF9FCB]/60 space-y-3">
                <p className="font-pixel text-[11px] text-[#FF6FAD]">
                  🧖‍♀️ HEATED TOWELS &amp; SPA BATHROBE
                </p>
                <p className="text-xs text-[#6A739C]">
                  Fresh heated towels: <strong>{bath.cleanTowelsCount}</strong> · Used towels awaiting laundry: <strong>{bath.usedTowelsCount}</strong>
                </p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => onFeedback?.(dryWithFreshTowel())} className="px-3.5 py-2 rounded-xl bg-[#FF6FAD] text-white font-bold text-xs">
                    🧖‍♀️ Dry with Fluffy Warm Towel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleBathrobe();
                      onFeedback?.(bath.wearingBathrobe ? 'Changed back out of spa bathrobe!' : 'Wrapped up in a plush pastel pink spa bathrobe! 👘');
                    }}
                    className={`px-3.5 py-2 rounded-xl font-bold text-xs ${bath.wearingBathrobe ? 'bg-[#CDBBFF]' : 'bg-[#EFE6FF]'}`}
                  >
                    👘 {bath.wearingBathrobe ? 'Remove Spa Bathrobe' : 'Wear Plush Bathrobe'}
                  </button>
                  <button type="button" onClick={toggleTowelWarmer} className="px-3.5 py-2 rounded-xl bg-[#FFF8F5] border border-[#E8C58E] font-bold text-xs">
                    🔥 Towel Warmer: {bath.towelWarmerOn ? 'WARM' : 'OFF'}
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/95 border border-[#A8D8FF]/70 space-y-3">
                <p className="font-pixel text-[11px] text-[#5BA4E6]">
                  🧺 SYNCED WITH LUXURY LAUNDRY BOUTIQUE
                </p>
                <p className="text-xs text-[#6A739C]">
                  Send used spa towels straight into Sriya&apos;s Laundry Room hamper and restock freshly warmed pink, white &amp; blue towels!
                </p>
                <button
                  type="button"
                  onClick={() => onFeedback?.(sendUsedTowelsToLaundry())}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#5BA4E6] to-[#FF6FAD] text-white font-bold text-xs shadow"
                >
                  🧺 Send Used Towels to Laundry Room ({bath.usedTowelsCount})
                </button>
              </div>
            </div>
          )}

          {/* TAB 6: SPA LIGHTING PRESETS & OPTIONAL ROUTINES */}
          {activeTab === 'routines' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/95 border border-[#E8C58E]/60 space-y-2.5">
                <p className="font-pixel text-[11px] text-[#FF6FAD]">🕯️ 6 LUXURY SPA LIGHTING PRESETS</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SPA_LIGHTING_PRESETS.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => {
                        setLightingPreset(l.id);
                        onFeedback?.(`Spa lighting set to ${l.emoji} ${l.label}!`);
                      }}
                      className={`p-2.5 rounded-xl border-2 font-bold text-xs text-left ${
                        bath.lightingPreset === l.id ? 'bg-[#FFF0F7] border-[#FF6FAD]' : 'bg-[#FFF8F5] border-slate-200'
                      }`}
                    >
                      {l.emoji} {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {BATHROOM_ROUTINES.map((r) => (
                  <div key={r.id} className="p-3.5 rounded-2xl bg-white/95 border border-[#CDBBFF]/60 flex flex-col justify-between gap-2.5">
                    <div>
                      <p className="font-bold text-xs">{r.emoji} {r.label}</p>
                      <ul className="mt-1.5 space-y-0.5 text-[10px] text-[#6A739C]">
                        {r.steps.map((st) => (
                          <li key={st}>• {st}</li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        startRoutine(r.id);
                        onFeedback?.(`Activated ${r.emoji} ${r.label} — every step is ready to enjoy!`);
                      }}
                      className={`w-full py-1.5 rounded-xl font-bold text-[10px] ${
                        bath.activeRoutine === r.id ? 'bg-[#5CC99F] text-white' : 'bg-[#FFE6F2] text-[#303B60]'
                      }`}
                    >
                      {bath.activeRoutine === r.id ? '✓ Routine Active' : 'Select Routine'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
