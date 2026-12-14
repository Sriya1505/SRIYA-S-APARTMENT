import React from 'react';
import { motion } from 'framer-motion';
import { X, Cpu, Thermometer, CloudRain, Sparkles } from 'lucide-react';
import { useApartment } from '../../context/ApartmentContext';
import { ExtendedWeatherMode, useWorld } from '../WorldContext';
import { SEASON_OCCASIONS, SMART_HOME_MODES, SmartHomeModeDef } from '../worldData';

interface SmartHomeModalProps {
  onClose: () => void;
}

export const SmartHomeModal: React.FC<SmartHomeModalProps> = ({ onClose }) => {
  const { state, updateFurniture, setTimeOfDay, toggleWeather, pushToast } = useApartment();
  const {
    acTemp,
    setAcTemp,
    smartMode,
    setSmartMode,
    seasonOccasion,
    setSeasonOccasion,
    extendedWeather,
    setExtendedWeather,
  } = useWorld();

  const applySmartMode = (mode: SmartHomeModeDef) => {
    setSmartMode(mode.id);
    setAcTemp(mode.acTemp);
    setTimeOfDay(mode.targetTime);
    updateFurniture({
      livingLampOn: mode.lightsOn,
      bedLampOn: mode.lightsOn,
      diningLightOn: mode.lightsOn,
      studyLampOn: mode.lightsOn,
      livingCurtainsOpen: mode.curtainsOpen,
      bedroomCurtainsOpen: mode.curtainsOpen,
    });
    pushToast(mode.icon, `Activated Smart Home ${mode.label}!`);
  };

  const handleWeatherPick = (w: ExtendedWeatherMode) => {
    setExtendedWeather(w);
    const shouldRain = w === 'rain' || w === 'thunderstorm';
    if ((shouldRain && state.weather !== 'rain') || (!shouldRain && state.weather === 'rain')) {
      toggleWeather();
    }
    pushToast('🌤️', `Weather updated to ${w}!`);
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
        className="w-full max-w-3xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#E6F4FF] to-[#FFF0F7] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#A8D8FF]/75 via-[#CDBBFF]/65 to-[#FF9FCB]/70 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Cpu className="w-5 h-5 text-[#303B60]" />
            <div>
              <h2 className="font-pixel text-sm text-[#303B60]">
                SRIYA&apos;S SMART HOME &amp; ENVIRONMENT HUB
              </h2>
              <p className="text-xs text-[#54608C]">
                One-click apartment modes, lights, curtains, AC temperature, weather &amp; seasonal decor
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/85 text-[#303B60]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs text-[#303B60]">
          {/* 6 One-Click Smart Home Modes */}
          <div className="space-y-2">
            <p className="font-pixel text-[11px] text-[#FF6FAD]">ONE-CLICK APARTMENT MODES</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {SMART_HOME_MODES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => applySmartMode(m)}
                  className={`p-3 rounded-2xl border-2 text-left transition ${
                    smartMode === m.id
                      ? 'bg-[#FFF0F7] border-[#FF6FAD] shadow-sm'
                      : 'bg-white/95 border-[#A8D8FF]/55 hover:border-[#FF9FCB]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    <span className="text-base">{m.icon}</span>
                    <span>{m.label}</span>
                  </div>
                  <p className="text-[10px] text-[#6A739C] mt-1 leading-snug">{m.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* AC Temperature + Room Lights / Curtains */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-white/95 border border-[#A8D8FF] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-pixel text-[10px] flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-[#5BA4E6]" /> SMART AC
                </span>
                <span className="text-lg font-bold text-[#5BA4E6]">{acTemp}°C</span>
              </div>
              <input
                type="range"
                min={18}
                max={26}
                value={acTemp}
                onChange={(e) => setAcTemp(Number(e.target.value))}
                className="w-full accent-[#75BDF5]"
              />
            </div>

            <div className="p-4 rounded-2xl bg-white/95 border border-[#FF9FCB]/50 space-y-2">
              <p className="font-pixel text-[10px]">QUICK LIGHTS &amp; CURTAINS</p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Living Lamp', key: 'livingLampOn' as const },
                  { label: 'Bedroom Lamp', key: 'bedLampOn' as const },
                  { label: 'Study Lamp', key: 'studyLampOn' as const },
                  { label: 'Curtains', key: 'livingCurtainsOpen' as const },
                ].map((c) => (
                  <button
                    key={c.key}
                    onClick={() => updateFurniture({ [c.key]: !state.furniture[c.key] })}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold ${
                      state.furniture[c.key]
                        ? 'bg-[#FF6FAD] text-white'
                        : 'bg-[#F7EFFF] text-[#303B60]'
                    }`}
                  >
                    {c.label}: {state.furniture[c.key] ? 'ON' : 'OFF'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dynamic Weather & Seasonal Occasions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-white/95 border border-[#A8D8FF] space-y-2">
              <p className="font-pixel text-[10px] flex items-center gap-1">
                <CloudRain className="w-3.5 h-3.5 text-[#5BA4E6]" /> WEATHER ENGINE
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['clear', '☀️ Sunny Clear'],
                    ['rain', '🌧️ Pastel Rain'],
                    ['thunderstorm', '⛈️ Cozy Storm'],
                    ['windy', '🍃 Breezy Wind'],
                  ] as const
                ).map(([w, lbl]) => (
                  <button
                    key={w}
                    onClick={() => handleWeatherPick(w)}
                    className={`py-1.5 px-2 rounded-xl font-bold text-[11px] ${
                      extendedWeather === w
                        ? 'bg-[#303B60] text-white'
                        : 'bg-[#F7EFFF] hover:bg-[#D9EEFF]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/95 border border-[#CDBBFF] space-y-2">
              <p className="font-pixel text-[10px] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#FF6FAD]" /> SEASONAL DECORATIONS
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SEASON_OCCASIONS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSeasonOccasion(s.id);
                      pushToast(s.emoji, `Decor theme set to ${s.label}!`);
                    }}
                    className={`px-2.5 py-1.5 rounded-xl font-bold text-[10px] ${
                      seasonOccasion === s.id
                        ? 'bg-[#FF6FAD] text-white'
                        : 'bg-[#FFF8F5] border border-[#CDBBFF]'
                    }`}
                  >
                    {s.emoji} {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
