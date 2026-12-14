import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Sparkles, X } from 'lucide-react';
import { CharacterSpriteHtml } from '../character/CharacterSprite';
import { CharacterAppearance } from '../character/characterTypes';
import { TimeOfDay, WeatherMode } from '../types/apartment';

interface CityCameraModalProps {
  locationLabel: string;
  timeOfDay: TimeOfDay;
  weather: WeatherMode;
  appearance: CharacterAppearance;
  onCapture: (caption: string, accent: string) => void;
  onClose: () => void;
}

const FILTERS = [
  { id: 'sakura', label: 'Sakura Pink', overlay: 'rgba(255, 159, 203, 0.24)', accent: '#FF9FCB' },
  { id: 'daylight', label: 'Crisp Daylight', overlay: 'transparent', accent: '#A8D8FF' },
  { id: 'sunset', label: 'Golden Sunset', overlay: 'rgba(253, 186, 116, 0.26)', accent: '#FDBA74' },
  { id: 'neon', label: 'Midnight Neon', overlay: 'rgba(139, 92, 246, 0.28)', accent: '#CDBBFF' },
];

export const CityCameraModal: React.FC<CityCameraModalProps> = ({
  locationLabel,
  timeOfDay,
  weather,
  appearance,
  onCapture,
  onClose,
}) => {
  const [filterId, setFilterId] = useState('sakura');
  const [selfieMode, setSelfieMode] = useState(true);
  const [caption, setCaption] = useState(`Exploring ${locationLabel} 🌸`);
  const [flashed, setFlashed] = useState(false);

  const filter = FILTERS.find((f) => f.id === filterId) ?? FILTERS[0];

  const handleSnap = () => {
    setFlashed(true);
    window.setTimeout(() => setFlashed(false), 260);
    onCapture(`${caption} (${filter.label})`, filter.accent);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#1B2244]/60 backdrop-blur-sm flex items-center justify-center p-3"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 10 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[32px] bg-[#141830] border-4 border-[#93C5FD] shadow-2xl overflow-hidden text-white p-4 space-y-3"
      >
        <div className="flex items-center justify-between">
          <span className="font-pixel text-[10px] text-[#A8D8FF] flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5 text-[#FF9FCB]" /> IPHONE 15 · CITY CAMERA
          </span>
          <button onClick={onClose} className="p-1.5 rounded-full bg-white/15">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Viewfinder Preview */}
        <div className="relative h-56 rounded-2xl overflow-hidden bg-gradient-to-b from-[#85C8FF] via-[#FFE6F2] to-[#CDBBFF] border border-white/25 flex flex-col items-center justify-end p-4">
          <div className="absolute inset-0" style={{ backgroundColor: filter.overlay }} />
          {flashed && <div className="absolute inset-0 bg-white z-20" />}
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/50 text-[9px] font-bold">
            📍 {locationLabel} · {timeOfDay} {weather === 'rain' ? '🌧️' : '☀️'}
          </span>
          {selfieMode && (
            <div className="relative z-10">
              <CharacterSpriteHtml
                appearance={appearance}
                animState="CELEBRATING"
                direction="front"
                frame={1}
                scale={2.4}
              />
            </div>
          )}
        </div>

        {/* Filter Chips & Selfie Toggle */}
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterId(f.id)}
              className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border ${
                filterId === f.id ? 'bg-[#FF6FAD] border-white' : 'bg-white/10 border-white/15'
              }`}
            >
              {f.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSelfieMode((v) => !v)}
            className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-[#75BDF5] text-[#141830] ml-auto"
          >
            {selfieMode ? '🤳 Selfie ON' : '🏙️ Scenery Only'}
          </button>
        </div>

        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white"
        />

        <button
          type="button"
          onClick={handleSnap}
          className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[11px] flex items-center justify-center gap-1.5 shadow-lg"
        >
          <Sparkles className="w-4 h-4" /> SNAP &amp; SAVE TO IPHONE GALLERY 📸
        </button>
      </motion.div>
    </motion.div>
  );
};
