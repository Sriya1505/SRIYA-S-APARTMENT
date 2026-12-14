import React, { useState } from 'react';
import { Camera, Dumbbell, Flower2, Heart, PawPrint, Sparkles, UtensilsCrossed, Waves, X } from 'lucide-react';
import {
  PARK_FLOWERS_CATALOG,
  PARK_TREATS_CATALOG,
  SriyaParkGameId,
  SriyaParkPersistedState,
} from './sriyaParkData';

export type ParkModalKind =
  | 'pool'
  | 'flowers'
  | 'picnic'
  | 'carnival-treats'
  | 'pet-area'
  | 'fitness'
  | 'romantic-photo';

interface SriyaParkAttractionModalsProps {
  modalKind: ParkModalKind;
  state: SriyaParkPersistedState;
  onToggleSwimwear: () => void;
  onPoolAction: (mode: 'swim' | 'float' | 'dive' | 'lounge') => void;
  onWaterFlower: (flowerName: string) => void;
  onCraftBouquet: (name: string, flowers: string[]) => void;
  onEnjoyTreat: (treatName: string, kind: 'food' | 'drink') => void;
  onSwitchPet: (kind: 'puppy' | 'kitty') => void;
  onPetInteract: (action: 'pet' | 'treat' | 'tunnel') => void;
  onOutdoorWorkout: (kind: 'yoga' | 'skipping' | 'stretch') => void;
  onSnapRomanticPhoto: (spot: string, caption: string) => void;
  onOpenGame: (gameId: SriyaParkGameId) => void;
  onClose: () => void;
}

export const SriyaParkAttractionModals: React.FC<SriyaParkAttractionModalsProps> = ({
  modalKind,
  state,
  onToggleSwimwear,
  onPoolAction,
  onWaterFlower,
  onCraftBouquet,
  onEnjoyTreat,
  onSwitchPet,
  onPetInteract,
  onOutdoorWorkout,
  onSnapRomanticPhoto,
  onOpenGame,
  onClose,
}) => {
  const [selectedFlowers, setSelectedFlowers] = useState<string[]>(['Blush Rose', 'Pastel Tulip', 'Dream Lavender']);
  const [bouquetName, setBouquetName] = useState("Sriya's Park Bouquet ♡");
  const [photoCaption, setPhotoCaption] = useState('Magical evening under the SRIYA PARK ♡ fairy lights ✨💖');

  const toggleFlowerPick = (name: string) => {
    setSelectedFlowers((prev) =>
      prev.includes(name) ? (prev.length > 1 ? prev.filter((x) => x !== name) : prev) : [...prev, name]
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B2144]/68 backdrop-blur-sm flex items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF4F8] to-[#EFF8FF] border-2 border-[#DFC088] shadow-2xl overflow-hidden flex flex-col text-[#263052]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFE5F1] via-[#FFF8EC] to-[#E6F4FF] border-b border-[#DFC088]/60 flex items-center justify-between">
          <p className="font-pixel text-xs flex items-center gap-2">
            {modalKind === 'pool' && <><Waves className="w-4 h-4 text-[#5BA4E6]" /> PASTEL LAGOON SWIMMING POOL</>}
            {modalKind === 'flowers' && <><Flower2 className="w-4 h-4 text-[#58C482]" /> BLOSSOM FLOWER GARDEN &amp; BOUQUETS</>}
            {modalKind === 'picnic' && <><UtensilsCrossed className="w-4 h-4 text-[#F2A365]" /> PASTEL PICNIC &amp; OUTDOOR DINING</>}
            {modalKind === 'carnival-treats' && <><Sparkles className="w-4 h-4 text-[#FF6FAD]" /> CARNIVAL COTTON CANDY &amp; POPCORN</>}
            {modalKind === 'pet-area' && <><PawPrint className="w-4 h-4 text-[#FF85B8]" /> PASTEL PET PLAYGROUND</>}
            {modalKind === 'fitness' && <><Dumbbell className="w-4 h-4 text-[#4FB8A0]" /> OUTDOOR GARDEN FITNESS ZONE</>}
            {modalKind === 'romantic-photo' && <><Heart className="w-4 h-4 text-[#FF6FAD]" /> ROMANTIC GARDEN &amp; PHOTO SPOT</>}
          </p>
          <button type="button" onClick={onClose} className="p-1.5 rounded-xl bg-white border border-[#F2C7DB]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* 1. SWIMMING POOL */}
          {modalKind === 'pool' && (
            <>
              <div className="p-3.5 rounded-2xl bg-[#EBF7FF] border border-[#9CD0FA] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold">Swimwear Status: {state.swimwearOn ? 'Pastel Swimwear Equipped 👙✨' : 'Everyday Park Outfit'}</p>
                  <p className="text-[11px] text-[#5B6488]">Switch freely into pastel swimwear before diving in! (Swims: {state.swimsCompleted})</p>
                </div>
                <button
                  type="button"
                  onClick={onToggleSwimwear}
                  className="px-4 py-2 rounded-xl bg-[#5BA4E6] text-white font-pixel text-[8px]"
                >
                  {state.swimwearOn ? 'WEAR PARK OUTFIT' : 'CHANGE TO SWIMWEAR'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'swim' as const, emoji: '🏊‍♀️', title: 'Swim in Pool', desc: 'Hop into the shimmering blue lagoon & swim laps!' },
                  { id: 'float' as const, emoji: '🦩', title: 'Pink Flamingo Float', desc: 'Drift peacefully on the giant pastel flamingo float!' },
                  { id: 'dive' as const, emoji: '💦', title: 'Diving Board Splash', desc: 'Bounce off the pastel diving board with a sparkling splash!' },
                  { id: 'lounge' as const, emoji: '⛱️', title: 'Poolside Lounge Chair', desc: 'Relax under the striped pastel umbrella with a towel!' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onPoolAction(opt.id);
                      onClose();
                    }}
                    className="p-3.5 rounded-2xl bg-white border-2 border-[#D9EEFF] hover:border-[#5BA4E6] text-left transition"
                  >
                    <span className="text-2xl">{opt.emoji}</span>
                    <p className="font-bold text-xs mt-1">{opt.title}</p>
                    <p className="text-[10px] text-[#5B6488] mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* 2. FLOWER GARDEN */}
          {modalKind === 'flowers' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {PARK_FLOWERS_CATALOG.map((fl) => {
                  const picked = selectedFlowers.includes(fl.name);
                  return (
                    <div key={fl.id} className="p-2.5 rounded-2xl bg-white border border-[#EFE0EC] text-center space-y-1.5">
                      <span className="text-2xl">{fl.emoji}</span>
                      <p className="text-[11px] font-bold">{fl.name}</p>
                      <button
                        type="button"
                        onClick={() => onWaterFlower(fl.name)}
                        className="w-full py-1 rounded-lg bg-[#EBF7FF] text-[#2B6CB0] text-[10px] font-bold"
                      >
                        💧 Water
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFlowerPick(fl.name)}
                        className={`w-full py-1 rounded-lg text-[10px] font-bold ${
                          picked ? 'bg-[#FF6FAD] text-white' : 'bg-[#FFF0F7] text-[#C8437C]'
                        }`}
                      >
                        {picked ? 'Picked ✓' : '+ Pick'}
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#DFC088] space-y-2.5">
                <p className="font-pixel text-[9px] text-[#C8437C]">💐 CRAFT FREE GARDEN BOUQUET</p>
                <input
                  type="text"
                  value={bouquetName}
                  onChange={(e) => setBouquetName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#EFE0EC] text-xs font-bold outline-none"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onCraftBouquet(bouquetName.trim() || 'SRIYA PARK Bouquet ♡', selectedFlowers)}
                    className="flex-1 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[8px]"
                  >
                    CRAFT &amp; COLLECT FREE ({selectedFlowers.length} FLOWERS) ♡
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenGame('water-flowers')}
                    className="px-3 py-2 rounded-xl bg-[#75BDF5] text-[#1D254A] font-pixel text-[8px]"
                  >
                    PLAY WATERING GAME 💧
                  </button>
                </div>
              </div>
            </>
          )}

          {/* 3. PICNIC & CARNIVAL TREATS */}
          {(modalKind === 'picnic' || modalKind === 'carnival-treats') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PARK_TREATS_CATALOG.filter((t) =>
                modalKind === 'picnic' ? t.area === 'picnic' : t.area === 'carnival'
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onEnjoyTreat(t.name, t.kind);
                    onClose();
                  }}
                  className="p-3.5 rounded-2xl bg-white border-2 border-[#EFE0EC] hover:border-[#FF6FAD] flex items-center justify-between gap-3 text-left transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{t.emoji}</span>
                    <div>
                      <p className="font-bold text-xs">{t.name}</p>
                      <p className="text-[10px] text-[#2F855A] font-bold">100% FREE · Enjoy at Park ♡</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8px]">
                    {t.kind === 'drink' ? 'SIP' : 'EAT'}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* 4. PET PLAYGROUND */}
          {modalKind === 'pet-area' && (
            <>
              <div className="p-3.5 rounded-2xl bg-[#FFF0F7] border border-[#FFB3D9] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-xs">
                    Following Companion: {state.petCompanion === 'puppy' ? '🐶 Mochi the Pastel Puppy' : '🐱 Luna the Pastel Kitty'}
                  </p>
                  <p className="text-[10px] text-[#5B6488]">Your pet follows Sriya happily through SRIYA PARK ♡!</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSwitchPet('puppy')}
                    className={`px-3 py-1.5 rounded-xl font-pixel text-[8px] ${state.petCompanion === 'puppy' ? 'bg-[#FF6FAD] text-white' : 'bg-white border'}`}
                  >
                    🐶 MOCHI
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchPet('kitty')}
                    className={`px-3 py-1.5 rounded-xl font-pixel text-[8px] ${state.petCompanion === 'kitty' ? 'bg-[#8E6DE0] text-white' : 'bg-white border'}`}
                  >
                    🐱 LUNA
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => { onPetInteract('pet'); onClose(); }} className="p-3.5 rounded-2xl bg-white border-2 border-[#EFE0EC] hover:border-[#FF6FAD] text-left">
                  <span className="text-2xl">💕</span>
                  <p className="font-bold text-xs mt-1">Cuddle &amp; Pet {state.petName}</p>
                </button>
                <button type="button" onClick={() => { onPetInteract('treat'); onClose(); }} className="p-3.5 rounded-2xl bg-white border-2 border-[#EFE0EC] hover:border-[#58C482] text-left">
                  <span className="text-2xl">🦴</span>
                  <p className="font-bold text-xs mt-1">Give Free Pet Treats &amp; Water</p>
                </button>
                <button type="button" onClick={() => { onPetInteract('tunnel'); onClose(); }} className="p-3.5 rounded-2xl bg-white border-2 border-[#EFE0EC] hover:border-[#75BDF5] text-left">
                  <span className="text-2xl">🌈</span>
                  <p className="font-bold text-xs mt-1">Run Agility Tunnel</p>
                </button>
                <button type="button" onClick={() => onOpenGame('pet-fetch')} className="p-3.5 rounded-2xl bg-[#FFE5F1] border-2 border-[#FF6FAD] text-left">
                  <span className="text-2xl">🎾</span>
                  <p className="font-bold text-xs mt-1 text-[#C8437C]">Play Ball-Catching Game ▶</p>
                </button>
              </div>
            </>
          )}

          {/* 5. OUTDOOR FITNESS */}
          {modalKind === 'fitness' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'yoga' as const, emoji: '🧘‍♀️', title: 'Garden Yoga Flow', desc: 'Breathe & stretch on the mint pastel yoga mat!' },
                { id: 'skipping' as const, emoji: '🪢', title: 'Skipping Rope Cardio', desc: 'Energetic jump-rope session in the fresh breeze!' },
                { id: 'stretch' as const, emoji: '✨', title: 'Full-Body Stretching', desc: 'Loosen shoulders & legs at the outdoor wellness deck!' },
              ].map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    onOutdoorWorkout(w.id);
                    onClose();
                  }}
                  className="p-4 rounded-2xl bg-white border-2 border-[#D9F5EC] hover:border-[#4FB8A0] text-left transition"
                >
                  <span className="text-3xl">{w.emoji}</span>
                  <p className="font-bold text-xs mt-1.5">{w.title}</p>
                  <p className="text-[10px] text-[#5B6488] mt-0.5">{w.desc}</p>
                </button>
              ))}
            </div>
          )}

          {/* 6. ROMANTIC GARDEN PHOTO BOOTH */}
          {modalKind === 'romantic-photo' && (
            <div className="space-y-3 text-center">
              <div className="p-6 rounded-3xl bg-gradient-to-br from-[#FFE5F1] via-[#FFF6EB] to-[#E6F4FF] border-4 border-[#DFC088]">
                <p className="font-pixel text-[9px] text-[#C8437C]">💖 ROMANTIC HEART GARDEN · PHOTO SPOT</p>
                <div className="text-5xl my-3 flex justify-center gap-3"><span>🏛️</span><span>💖</span><span>⛲</span><span>✨</span></div>
                <input
                  type="text"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  className="w-full max-w-md px-3 py-2 rounded-xl bg-white border border-[#DFC088] text-xs font-bold text-center outline-none"
                />
              </div>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSnapRomanticPhoto('Romantic Heart Gazebo', photoCaption);
                    onClose();
                  }}
                  className="px-5 py-2.5 rounded-2xl bg-[#FF6FAD] text-white font-pixel text-[9px] flex items-center gap-1.5"
                >
                  <Camera className="w-4 h-4" /> SAVE TO IPHONE GALLERY ♡
                </button>
                <button
                  type="button"
                  onClick={() => onOpenGame('hidden-hearts')}
                  className="px-4 py-2.5 rounded-2xl bg-[#FFF0F7] border border-[#FF9FCB] text-[#C8437C] font-pixel text-[9px]"
                >
                  💗 FIND HIDDEN HEARTS
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
