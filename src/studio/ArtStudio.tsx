import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Frame, Palette, Smartphone, Trash2, X } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { usePersonal } from '../personal/PersonalContext';
import { ArtworkCanvas } from './ArtworkCanvas';
import { useCreativeStudio } from './CreativeStudioContext';

interface ArtStudioProps {
  onClose: () => void;
}

export const ArtStudio: React.FC<ArtStudioProps> = ({ onClose }) => {
  const { state, pushToast, recordActivity } = useApartment();
  const { snapApartmentPhoto } = usePersonal();
  const {
    studio,
    saveArtwork,
    toggleArtworkOnWall,
    markArtworkSavedToPhone,
    deleteArtwork,
  } = useCreativeStudio();

  const [tab, setTab] = useState<'canvas' | 'gallery'>('canvas');

  const sendExistingToPhone = (art: (typeof studio.artworks)[number]) => {
    snapApartmentPhoto({
      roomName: 'Creative Art Studio',
      timeOfDay: state.timeOfDay,
      weather: state.weather,
      caption: `🎨 "${art.title}" (${art.medium})`,
      accent: '#FF9FCB',
      imageDataUrl: art.imageDataUrl,
    });
    markArtworkSavedToPhone(art.id);
    pushToast('📱', `Saved "${art.title}" to Sriya's Blue iPhone 15 Gallery!`);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#E6F4FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-[#303B60]"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/70 via-[#CDBBFF]/60 to-[#A8D8FF]/70 border-b border-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-[#303B60]" />
            <div>
              <h2 className="font-pixel text-xs sm:text-sm">SRIYA&apos;S ART &amp; PAINTING STUDIO</h2>
              <p className="text-[11px] opacity-80">
                Paint watercolor, acrylic, sketch, marker &amp; digital art — hang on your studio wall or save to iPhone Gallery ♡
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/85">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-2 bg-white/75 border-b border-[#FF9FCB]/30 flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => setTab('canvas')}
            className={`px-3.5 py-1.5 rounded-xl font-bold ${
              tab === 'canvas' ? 'bg-[#FF6FAD] text-white' : 'bg-white border border-[#D9EEFF]'
            }`}
          >
            🎨 Paint &amp; Sketch Canvas
          </button>
          <button
            type="button"
            onClick={() => setTab('gallery')}
            className={`px-3.5 py-1.5 rounded-xl font-bold ${
              tab === 'gallery' ? 'bg-[#75BDF5] text-white' : 'bg-white border border-[#D9EEFF]'
            }`}
          >
            🖼️ My Studio Gallery ({studio.artworks.length})
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          {tab === 'canvas' ? (
            <ArtworkCanvas
              onSaveArtwork={({ title, medium, imageDataUrl, displayOnWall, saveToPhone }) => {
                const created = saveArtwork({
                  title,
                  medium,
                  imageDataUrl,
                  displayOnWall,
                  savedToPhone: saveToPhone,
                });
                recordActivity(`Created "${created.title}" in Art Studio`);
                if (saveToPhone) {
                  snapApartmentPhoto({
                    roomName: 'Creative Art Studio',
                    timeOfDay: state.timeOfDay,
                    weather: state.weather,
                    caption: `🎨 "${created.title}" (${created.medium})`,
                    accent: '#FF9FCB',
                    imageDataUrl: created.imageDataUrl,
                  });
                  pushToast('🎨', `Saved "${created.title}" to Studio Wall & iPhone Gallery ♡`);
                } else {
                  pushToast(
                    '🎨',
                    displayOnWall
                      ? `Saved "${created.title}" & hung on your Studio Wall!`
                      : `Saved "${created.title}" to your Art Portfolio!`
                  );
                }
                setTab('gallery');
              }}
            />
          ) : studio.artworks.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white/85 text-center space-y-2">
              <p className="text-3xl">🎨</p>
              <p className="font-bold text-sm">Your Studio Gallery is waiting for its first masterpiece!</p>
              <p className="text-xs text-[#6A739C]">
                Switch to Paint &amp; Sketch Canvas to create original watercolor, acrylic, or sketch artwork.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {studio.artworks.map((art) => (
                <div
                  key={art.id}
                  className="rounded-2xl bg-white border-2 border-[#FF9FCB]/45 overflow-hidden shadow-sm flex flex-col"
                >
                  <img
                    src={art.imageDataUrl}
                    alt={art.title}
                    className="w-full h-36 object-cover bg-[#FFFDF9] border-b border-[#F1E8FA]"
                  />
                  <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="font-bold text-xs truncate">{art.title}</p>
                      <p className="text-[10px] text-[#6A739C]">
                        {art.medium} · {art.createdAt}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          toggleArtworkOnWall(art.id);
                          pushToast(
                            '🖼️',
                            !art.displayOnWall
                              ? `Displayed "${art.title}" on your Studio Wall!`
                              : `Took "${art.title}" down from wall.`
                          );
                        }}
                        className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 ${
                          art.displayOnWall
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-[#F7EFFF] text-[#303B60]'
                        }`}
                      >
                        <Frame className="w-3 h-3" /> {art.displayOnWall ? 'On Wall ✓' : 'Hang on Wall'}
                      </button>
                      <button
                        type="button"
                        onClick={() => sendExistingToPhone(art)}
                        className="py-1 px-2 rounded-lg bg-[#D9EEFF] hover:bg-[#A8D8FF] text-[#303B60] text-[10px] font-bold flex items-center gap-1"
                        title="Save to Blue iPhone 15 Photo Gallery"
                      >
                        <Smartphone className="w-3 h-3" /> {art.savedToPhone ? 'In Phone ✓' : 'iPhone'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteArtwork(art.id)}
                        className="p-1 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100"
                        title="Delete artwork"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
