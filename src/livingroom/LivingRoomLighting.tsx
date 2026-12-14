import React from 'react';
import { motion } from 'framer-motion';
import { useApartment } from '../context/ApartmentContext';
import { useCustomization } from '../editor/CustomizationContext';
import {
  CURTAIN_THEMES,
  CUSHION_STYLES,
  LIVING_LIGHTING_MODES,
  LivingCurtainTheme,
  LivingCushionStyle,
  LivingRugTheme,
  LivingSofaTheme,
  LivingWallpaperTheme,
  RUG_THEMES,
  SOFA_THEMES,
  WALLPAPER_THEMES,
  useLivingRoom,
} from './LivingRoomContext';
import { useMovieNightAction } from './MovieNightMode';

const LED_PRESETS = [
  { label: 'Blush Pink', hex: '#FF9FCB' },
  { label: 'Baby Blue', hex: '#A8D8FF' },
  { label: 'Lavender', hex: '#CDBBFF' },
  { label: 'Warm Gold', hex: '#FFE09E' },
  { label: 'Mint Glow', hex: '#9AEAC8' },
];

interface LivingRoomLightingProps {
  onClose: () => void;
}

export const LivingRoomLighting: React.FC<LivingRoomLightingProps> = ({ onClose }) => {
  const { pushToast } = useApartment();
  const { setEditMode } = useCustomization();
  const {
    living,
    setLightingMode,
    toggleChandelier,
    toggleFloorLamp,
    toggleLedStrip,
    setLedColor,
    toggleCurtains,
    setSofaTheme,
    setCushionStyle,
    setRugTheme,
    setCurtainTheme,
    setWallpaperTheme,
  } = useLivingRoom();
  const { startMovieNight, stopMovieNight } = useMovieNightAction();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181D3A]/50 backdrop-blur-sm p-3"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[89dvh] overflow-y-auto rounded-3xl bg-[#FFF9FC] border-2 border-[#EBCBE2] shadow-2xl p-5 text-[#303B60]"
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#F2DAE8]">
          <div>
            <h2 className="font-pixel text-sm sm:text-base">
              ✨ Living Room Smart Lighting & Customization
            </h2>
            <p className="text-xs text-[#6E779F] mt-0.5">
              Control lighting moods, LED strips, Movie Night Mode, sofa palette, cushions, rugs & curtains.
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

        {/* 1. Smart Lighting Moods + Movie Night Trigger */}
        <div className="mt-4 p-4 rounded-2xl bg-white border border-[#F2DCE8] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold">💡 Dynamic Lighting Moods</h3>
            <button
              type="button"
              onClick={() => {
                if (living.movieNightActive) {
                  stopMovieNight();
                } else {
                  onClose();
                  startMovieNight(true);
                }
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[#303B60] hover:bg-[#3F4D7B] text-[#FFE6F2] text-xs font-bold"
            >
              {living.movieNightActive ? '☀️ Exit Movie Night' : '🎬 Launch Movie Night Mode'}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {LIVING_LIGHTING_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setLightingMode(m.id);
                  pushToast(m.icon, `Living Room lighting: ${m.label}`);
                }}
                className={`p-2.5 rounded-2xl border text-center transition ${
                  living.lightingMode === m.id
                    ? 'bg-[#FFF0F7] border-[#FF6FAD] ring-2 ring-[#FF9FCB]/40'
                    : 'bg-[#FFFDFD] hover:bg-[#FFF6FA] border-[#EEDCE7]'
                }`}
              >
                <div className="text-lg">{m.icon}</div>
                <div className="text-xs font-bold mt-0.5">{m.label}</div>
                <div className="text-[10px] text-[#7A82A8] leading-tight mt-0.5">{m.desc}</div>
              </button>
            ))}
          </div>

          {/* Individual Fixture Toggles & LED Color Picker */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={toggleChandelier}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                living.chandelierOn ? 'bg-[#FFF5D9] border-[#EED08B]' : 'bg-white border-[#E5DCEB]'
              }`}
            >
              💎 Chandelier: {living.chandelierOn ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={toggleFloorLamp}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                living.floorLampOn ? 'bg-[#FFF0F7] border-[#F4B8D5]' : 'bg-white border-[#E5DCEB]'
              }`}
            >
              💡 Floor Lamp: {living.floorLampOn ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={toggleLedStrip}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                living.ledStripOn ? 'bg-[#F4ECFF] border-[#CDBBFF]' : 'bg-white border-[#E5DCEB]'
              }`}
            >
              🌈 Ambient LEDs: {living.ledStripOn ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={toggleCurtains}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border bg-[#EBF6FF] border-[#B8DCFA]"
            >
              🪟 Curtains: {living.curtainsOpen ? 'Open' : 'Drawn'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-[#6E779F]">TV Wall LED Glow:</span>
            {LED_PRESETS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setLedColor(c.hex)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
                  living.ledColor === c.hex ? 'border-[#303B60] bg-[#FFF0F7]' : 'border-[#E8DCE8] bg-white'
                }`}
              >
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: c.hex }} />
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Living Room Style Customization (Persisted & Synced to Dollhouse!) */}
        <div className="mt-4 p-4 rounded-2xl bg-white border border-[#EDE2FF] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold">🎨 Sofa, Cushions, Rug, Curtains & Wallpaper</h3>
            <button
              type="button"
              onClick={() => {
                onClose();
                setEditMode(true);
                pushToast('🛠️', 'Opened Edit Room Mode — move, rotate & place Living Room decor!');
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[#CDBBFF] hover:bg-[#BBA3FF] text-xs font-bold"
            >
              🛠️ Open Edit Room Mode
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] font-bold text-[#626A92] mb-1.5">L-Shaped Sofa Theme</p>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(SOFA_THEMES) as LivingSofaTheme[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSofaTheme(k)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
                      living.sofaTheme === k ? 'border-[#FF6FAD] bg-[#FFF0F7]' : 'border-[#E8DCE8]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: SOFA_THEMES[k].main }}
                    />
                    {SOFA_THEMES[k].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold text-[#626A92] mb-1.5">Cushion Design</p>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(CUSHION_STYLES) as LivingCushionStyle[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setCushionStyle(k)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
                      living.cushionStyle === k ? 'border-[#FF6FAD] bg-[#FFF0F7]' : 'border-[#E8DCE8]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: CUSHION_STYLES[k].c1 }}
                    />
                    {CUSHION_STYLES[k].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold text-[#626A92] mb-1.5">Pastel Area Rug</p>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(RUG_THEMES) as LivingRugTheme[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setRugTheme(k)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
                      living.rugTheme === k ? 'border-[#FF6FAD] bg-[#FFF0F7]' : 'border-[#E8DCE8]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: RUG_THEMES[k].outer }}
                    />
                    {RUG_THEMES[k].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold text-[#626A92] mb-1.5">Floor-to-Ceiling Curtains</p>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(CURTAIN_THEMES) as LivingCurtainTheme[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setCurtainTheme(k)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
                      living.curtainTheme === k ? 'border-[#FF6FAD] bg-[#FFF0F7]' : 'border-[#E8DCE8]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: CURTAIN_THEMES[k].main }}
                    />
                    {CURTAIN_THEMES[k].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold text-[#626A92] mb-1.5">Wallpaper & Feature Wall Palette</p>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(WALLPAPER_THEMES) as LivingWallpaperTheme[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setWallpaperTheme(k)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
                    living.wallpaperTheme === k ? 'border-[#FF6FAD] bg-[#FFF0F7]' : 'border-[#E8DCE8]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: WALLPAPER_THEMES[k].feature }}
                  />
                  {WALLPAPER_THEMES[k].label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
