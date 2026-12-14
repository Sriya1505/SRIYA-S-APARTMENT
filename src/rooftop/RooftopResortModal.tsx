import React from 'react';
import { motion } from 'framer-motion';
import { Coffee, Film, Flame, Sparkles, Waves, X } from 'lucide-react';
import {
  PersistedRooftopState,
  ROOFTOP_BAR_MENU,
  RooftopModalTab,
  useRooftop,
} from './RooftopInteractionSystem';

interface RooftopResortModalProps {
  onClose: () => void;
  onOpenCinema: () => void;
  onOpenYoga: () => void;
  onOpenMusic: () => void;
  onFeedback?: (msg: string) => void;
}

const TABS: { id: RooftopModalTab; label: string; icon: React.ReactNode }[] = [
  { id: 'pool', label: '🏊‍♀️ Infinity Pool', icon: <Waves className="w-3.5 h-3.5" /> },
  { id: 'jacuzzi', label: '🫧 Outdoor Jacuzzi', icon: <Flame className="w-3.5 h-3.5" /> },
  { id: 'bar', label: '🍹 Poolside Bar & Dining', icon: <Coffee className="w-3.5 h-3.5" /> },
  { id: 'cinema-yoga', label: '🎬 Sky Cinema & Yoga', icon: <Film className="w-3.5 h-3.5" /> },
  { id: 'ambience', label: '✨ Cabanas & Lights', icon: <Sparkles className="w-3.5 h-3.5" /> },
];

const POOL_LEDS = [
  { hex: '#75BDF5', label: 'Crystal Aqua' },
  { hex: '#FF9FCB', label: 'Blush Rose' },
  { hex: '#CDBBFF', label: 'Dream Lavender' },
  { hex: '#7CE0B8', label: 'Tropical Mint' },
  { hex: '#FDE68A', label: 'Champagne Gold' },
];

const CABANA_TINTS: { id: PersistedRooftopState['cabanaTint']; label: string }[] = [
  { id: '#FFFDF9', label: 'Ivory Silk' },
  { id: '#FFE6F2', label: 'Blush Pink' },
  { id: '#E6F4FF', label: 'Baby Blue' },
  { id: '#EFE6FF', label: 'Lavender Mist' },
];

export const RooftopResortModal: React.FC<RooftopResortModalProps> = ({
  onClose,
  onOpenCinema,
  onOpenYoga,
  onOpenMusic,
  onFeedback,
}) => {
  const {
    rooftop,
    activeTab,
    setActiveTab,
    setPoolActivity,
    toggleSwimwear,
    setPoolLedColor,
    toggleJacuzzi,
    toggleJacuzziJets,
    setJacuzziTemp,
    enterOrExitJacuzzi,
    toggleOutdoorShower,
    toggleFairyLights,
    toggleFirePit,
    setCabanaTint,
    orderBarItem,
    waterTropicalPlants,
  } = useRooftop();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#1B2244]/55 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#EBF6FF] via-[#FFF8F5] to-[#FFEBF4] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-[#303B60]"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#A8D8FF]/85 via-[#FFE6F2] to-[#CDBBFF]/80 border-b border-white flex items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm">
              SRIYA&apos;S FIVE-STAR SKY RESORT &amp; BEACH CLUB 🌴
            </h2>
            <p className="text-[11px] text-[#54608C]">
              Infinity Pool · Marble Jacuzzi · Private Cabanas · Smoothie Bar · Open-Air Cinema &amp; Yoga
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/85">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2.5 bg-white/85 border-b border-[#A8D8FF]/35 flex gap-1.5 overflow-x-auto no-scrollbar">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition ${
                activeTab === t.id
                  ? 'bg-gradient-to-r from-[#5BA4E6] to-[#FF6FAD] text-white shadow-sm'
                  : 'bg-[#FFF8F5] border border-[#A8D8FF]/45 hover:bg-[#EBF6FF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4 text-xs">
          {activeTab === 'pool' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/95 border border-[#75BDF5]/60 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-pixel text-[11px] text-[#5BA4E6]">
                    🏊‍♀️ INFINITY POOL STATUS: {rooftop.poolActivity.toUpperCase()}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      toggleSwimwear();
                      onFeedback?.(rooftop.wearingSwimwear ? 'Changed back into regular resort clothes!' : 'Changed into pastel resort swimwear! 🩱');
                    }}
                    className={`px-3 py-1.5 rounded-xl font-bold text-[11px] ${
                      rooftop.wearingSwimwear ? 'bg-[#FF6FAD] text-white' : 'bg-[#FFE6F2]'
                    }`}
                  >
                    🩱 {rooftop.wearingSwimwear ? 'Swimwear ON (Change Back)' : 'Put On Resort Swimwear'}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { mode: 'swimming' as const, label: '🏊‍♀️ Swim Freely' },
                    { mode: 'floating' as const, label: '🦩 Float on Flamingo' },
                    { mode: 'pool-edge' as const, label: '✨ Sit at Pool Edge' },
                    { mode: 'out' as const, label: '🧖‍♀️ Climb Out Safely' },
                  ].map((b) => (
                    <button
                      key={b.mode}
                      type="button"
                      onClick={() => onFeedback?.(setPoolActivity(b.mode))}
                      className={`py-2.5 px-3 rounded-xl font-bold text-xs border-2 transition ${
                        rooftop.poolActivity === b.mode
                          ? 'bg-[#D9EEFF] border-[#5BA4E6]'
                          : 'bg-[#FFF8F5] border-slate-200 hover:border-[#A8D8FF]'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="font-bold">Underwater Pool LEDs:</span>
                  {POOL_LEDS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setPoolLedColor(c.hex)}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border flex items-center gap-1.5 ${
                        rooftop.poolLedColor === c.hex ? 'border-[#303B60] bg-[#FFF0F7]' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: c.hex }} />
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'jacuzzi' && (
            <div className="p-4 rounded-2xl bg-white/95 border border-[#FF9FCB]/60 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-pixel text-[11px] text-[#FF6FAD]">
                  🫧 LUXURY OUTDOOR MARBLE JACUZZI · {rooftop.jacuzziTempC}°C
                </p>
                <div className="flex gap-1.5">
                  <button type="button" onClick={toggleJacuzzi} className={`px-3 py-1.5 rounded-xl font-bold text-[11px] ${rooftop.jacuzziOn ? 'bg-[#7CE0B8]' : 'bg-slate-200'}`}>
                    Power: {rooftop.jacuzziOn ? 'ON' : 'OFF'}
                  </button>
                  <button type="button" onClick={toggleJacuzziJets} className={`px-3 py-1.5 rounded-xl font-bold text-[11px] ${rooftop.jacuzziJetsOn ? 'bg-[#A8D8FF]' : 'bg-slate-200'}`}>
                    Jets: {rooftop.jacuzziJetsOn ? 'BUBBLING' : 'CALM'}
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold">Water Temp:</span>
                <input
                  type="range"
                  min={36}
                  max={41}
                  value={rooftop.jacuzziTempC}
                  onChange={(e) => setJacuzziTemp(Number(e.target.value))}
                  className="flex-1 accent-[#FF6FAD]"
                />
                <span className="font-pixel text-[11px] text-[#FF6FAD]">{rooftop.jacuzziTempC}°C</span>
              </div>
              <button
                type="button"
                onClick={() => onFeedback?.(enterOrExitJacuzzi())}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-bold text-xs shadow"
              >
                {rooftop.inJacuzzi ? '🧖‍♀️ Step Out of Outdoor Jacuzzi' : '🫧 Enter & Relax in Warm Jacuzzi'}
              </button>
            </div>
          )}

          {activeTab === 'bar' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {ROOFTOP_BAR_MENU.map((item) => (
                <div key={item.id} className="p-3.5 rounded-2xl bg-white/95 border border-[#FF9FCB]/50 flex flex-col justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span className="text-2xl">{item.emoji}</span>
                    <div>
                      <p className="font-bold text-xs">{item.name}</p>
                      <p className="text-[10px] text-[#6A739C] mt-0.5">{item.description}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onFeedback?.(orderBarItem(item.id))}
                    className={`w-full py-1.5 rounded-xl font-bold text-[10px] ${
                      rooftop.carriedBarItemId === item.id ? 'bg-[#7CE0B8]' : 'bg-[#FFE6F2] hover:bg-[#FF9FCB] hover:text-white'
                    }`}
                  >
                    {rooftop.carriedBarItemId === item.id ? '✓ Enjoying Poolside' : '🍹 Enjoy Free Treat'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'cinema-yoga' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={onOpenCinema}
                className="p-4 rounded-2xl bg-gradient-to-br from-[#232A54] to-[#3B2667] text-white text-left space-y-1.5 shadow-md"
              >
                <p className="font-pixel text-[11px] text-[#FF9FCB]">🎬 OPEN-AIR ROOFTOP CINEMA</p>
                <p className="text-[11px] text-[#D9EEFF]">
                  Watch real YouTube movies under the starry city skyline using your connected Home Theatre player!
                </p>
              </button>
              <button
                type="button"
                onClick={onOpenYoga}
                className="p-4 rounded-2xl bg-white/95 border-2 border-[#7CE0B8] text-left space-y-1.5"
              >
                <p className="font-pixel text-[11px] text-[#15803D]">🧘‍♀️ ROOFTOP YOGA &amp; MEDITATION</p>
                <p className="text-[11px] text-[#6A739C]">
                  Stretch, flow &amp; log rooftop yoga sessions synced straight to Sriya&apos;s Home Gym Fitness Tracker!
                </p>
              </button>
              <button
                type="button"
                onClick={onOpenMusic}
                className="p-4 rounded-2xl bg-white/95 border-2 border-[#CDBBFF] text-left space-y-1.5"
              >
                <p className="font-pixel text-[11px] text-[#7C3AED]">🔊 POOLSIDE BLUETOOTH SPEAKER</p>
                <p className="text-[11px] text-[#6A739C]">
                  Play relaxing sunset lo-fi &amp; chill resort beats across the rooftop deck.
                </p>
              </button>
            </div>
          )}

          {activeTab === 'ambience' && (
            <div className="p-4 rounded-2xl bg-white/95 border border-[#E8C58E]/60 space-y-3">
              <p className="font-pixel text-[11px] text-[#FF6FAD]">✨ RESORT CABANAS, FIRE PIT &amp; PLANTS</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={toggleFairyLights} className={`px-3 py-1.5 rounded-xl font-bold text-xs ${rooftop.fairyLightsOn ? 'bg-[#FDE68A]' : 'bg-slate-200'}`}>
                  ✨ Fairy Lights: {rooftop.fairyLightsOn ? 'ON' : 'OFF'}
                </button>
                <button type="button" onClick={toggleFirePit} className={`px-3 py-1.5 rounded-xl font-bold text-xs ${rooftop.firePitOn ? 'bg-[#FDBA74]' : 'bg-slate-200'}`}>
                  🔥 Sunset Fire Pit: {rooftop.firePitOn ? 'GLOWING' : 'OFF'}
                </button>
                <button type="button" onClick={toggleOutdoorShower} className={`px-3 py-1.5 rounded-xl font-bold text-xs ${rooftop.outdoorShowerOn ? 'bg-[#75BDF5] text-white' : 'bg-slate-200'}`}>
                  🚿 Outdoor Shower: {rooftop.outdoorShowerOn ? 'ON' : 'OFF'}
                </button>
                <button type="button" onClick={() => onFeedback?.(waterTropicalPlants())} className="px-3 py-1.5 rounded-xl bg-[#DCFCE7] font-bold text-xs">
                  🌴 Water Tropical Plants ({rooftop.rooftopPlantsWatered}×)
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="font-bold">Cabana Drape Fabric:</span>
                {CABANA_TINTS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCabanaTint(c.id)}
                    className={`px-3 py-1 rounded-xl text-[10px] font-bold border ${
                      rooftop.cabanaTint === c.id ? 'border-[#303B60] bg-[#FFF0F7]' : 'border-slate-200 bg-white'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
