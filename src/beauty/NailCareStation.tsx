import React from 'react';
import { Sparkles } from 'lucide-react';
import { CharacterSpriteHtml } from '../character/CharacterSprite';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { BeautyProductIcon } from './BeautyProduct';
import { useBeautyStudio } from './BeautyStudioContext';
import { BEAUTY_PRODUCTS, NAIL_POLISH_SHADES } from './MakeupInventory';

const NAIL_STICKERS = [
  { id: 'hearts', label: 'Pink Hearts', emoji: '💗' },
  { id: 'pearls', label: 'Mini Pearls', emoji: '🤍' },
  { id: 'stars', label: 'Gold Stars', emoji: '⭐' },
  { id: 'sakura', label: 'Sakura Petals', emoji: '🌸' },
];

export const NailCareStation: React.FC = () => {
  const { pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const {
    beauty,
    heldProductId,
    applyNailPolish,
    setNailSticker,
    toggleUvLamp,
    toggleFootSpa,
    pickUpAndUseProduct,
  } = useBeautyStudio();

  const nailTools = BEAUTY_PRODUCTS.filter((p) => p.category === 'nail-care');
  const activeHex = beauty.activeNailColor;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* LEFT: Live Hand Manicure Preview + UV Lamp + Foot Spa */}
      <div className="lg:col-span-5 space-y-3">
        <div className="p-4 rounded-3xl bg-gradient-to-b from-[#FFF0F7] via-[#FFF8F5] to-[#F5EEFF] border-2 border-[#FF9FCB] space-y-3 text-center">
          <span className="font-pixel text-[9px] text-[#FF6FAD]">MANICURE HAND &amp; NAIL PREVIEW</span>

          {/* Crisp SVG Stylized Hand Showing Active Nail Color & Stickers! */}
          <div className="flex items-center justify-center gap-4">
            <svg width="116" height="116" viewBox="0 0 120 120" className="pixel-crisp">
              {beauty.uvLampCuring && (
                <ellipse cx="60" cy="66" rx="52" ry="44" fill="#CDBBFF" opacity="0.35" className="animate-twinkle" />
              )}
              {/* Soft Palm */}
              <rect x="34" y="60" width="52" height="44" rx="18" fill="#FFD6C5" stroke="#303B60" strokeWidth="2" />
              {/* 5 Cute Fingers with Painted Nails */}
              {[
                { x: 24, y: 58, h: 24, r: -18 },
                { x: 36, y: 24, h: 42, r: -4 },
                { x: 52, y: 18, h: 48, r: 0 },
                { x: 68, y: 24, h: 42, r: 4 },
                { x: 82, y: 34, h: 34, r: 10 },
              ].map((f, idx) => (
                <g key={idx} transform={`rotate(${f.r} ${f.x + 6} ${f.y + f.h})`}>
                  <rect x={f.x} y={f.y} width="13" height={f.h} rx="6" fill="#FFD6C5" stroke="#303B60" strokeWidth="1.6" />
                  <rect
                    x={f.x + 2}
                    y={f.y + 1}
                    width="9"
                    height="12"
                    rx="4"
                    fill={activeHex ?? '#FFE8E0'}
                    stroke="#303B60"
                    strokeWidth="1.2"
                  />
                  {/* Nail gloss highlight */}
                  <rect x={f.x + 4} y={f.y + 3} width="2" height="6" rx="1" fill="#FFFFFF" opacity="0.65" />
                </g>
              ))}
            </svg>

            <div className="w-24 h-28 rounded-2xl bg-white border border-[#FF9FCB]/50 flex items-center justify-center overflow-hidden">
              <CharacterSpriteHtml
                appearance={appearance}
                animState={heldProductId ? 'MANICURE' : 'IDLE'}
                direction="front"
                frame={0}
                blinking={false}
                scale={1.8}
              />
            </div>
          </div>

          <p className="text-[11px] font-bold text-[#303B60]">
            Active Polish:{' '}
            <span className="text-[#FF6FAD]">
              {activeHex
                ? NAIL_POLISH_SHADES.find((s) => s.hex === activeHex)?.name ?? activeHex
                : 'Natural Bare Nails'}
            </span>
            {beauty.activeNailSticker && ` · ${beauty.activeNailSticker}`}
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                toggleUvLamp();
                pushToast(
                  '💡',
                  beauty.uvLampCuring
                    ? 'UV Manicure Lamp turned OFF'
                    : 'UV Gel Manicure Lamp curing nails with lavender glow ✨'
                );
              }}
              className={`py-2 rounded-xl font-bold text-[11px] border transition ${
                beauty.uvLampCuring
                  ? 'bg-[#CDBBFF] text-[#303B60] border-[#9C83F0]'
                  : 'bg-white border-[#CDBBFF]'
              }`}
            >
              💡 UV Lamp: {beauty.uvLampCuring ? 'CURING' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => {
                toggleFootSpa();
                pushToast(
                  '🫧',
                  beauty.footSpaRunning
                    ? 'Pastel Foot Spa paused'
                    : 'Warm bubbling rose-petal Foot Spa ON 🫧'
                );
              }}
              className={`py-2 rounded-xl font-bold text-[11px] border transition ${
                beauty.footSpaRunning
                  ? 'bg-[#A8D8FF] text-[#303B60] border-[#5BA4E6]'
                  : 'bg-white border-[#A8D8FF]'
              }`}
            >
              🫧 Foot Spa: {beauty.footSpaRunning ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Manicure Tools & Hand Cream */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#D9EEFF] space-y-2">
          <p className="font-pixel text-[10px] text-[#303B60]">NAIL CARE TOOLS &amp; HAND SPA</p>
          {nailTools.map((tool) => (
            <div
              key={tool.id}
              className="p-2.5 rounded-xl bg-[#FFF8F5] border border-[#FF9FCB]/30 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <BeautyProductIcon product={tool} size={34} activeShadeHex={activeHex ?? undefined} />
                <div className="min-w-0">
                  <p className="font-bold text-[11px] truncate">{tool.name}</p>
                  <p className="text-[9px] text-[#6A739C] truncate">{tool.usageInstructions}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (tool.id === 'nail-remover') {
                    applyNailPolish(null, 'Natural Bare Nails');
                    pushToast('🫧', 'Removed nail polish cleanly with rosewater remover!');
                  } else {
                    const msg = pickUpAndUseProduct(tool.id);
                    pushToast('💅', msg);
                  }
                }}
                className="px-2.5 py-1 rounded-lg bg-[#FF6FAD] text-white font-pixel text-[8px] shrink-0"
              >
                USE
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT: Nail Polish Color Rack & Nail Art Stickers */}
      <div className="lg:col-span-7 space-y-4">
        <div className="p-4 rounded-2xl bg-white border border-[#FF9FCB]/50 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-pixel text-[11px] text-[#FF6FAD]">GEL NAIL POLISH COLLECTION</h3>
            <button
              type="button"
              onClick={() => {
                applyNailPolish(null, 'Natural Bare Nails');
                pushToast('🫧', 'Reset nails to natural bare finish!');
              }}
              className="px-2.5 py-1 rounded-lg bg-[#FFF8F5] border border-[#FF9FCB]/50 text-[10px] font-bold"
            >
              Remove Polish
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {NAIL_POLISH_SHADES.map((shade) => {
              const isSelected = activeHex === shade.hex;
              return (
                <button
                  key={shade.id}
                  type="button"
                  onClick={() => {
                    applyNailPolish(shade.hex, shade.name);
                    pushToast('💅', `Painted nails ${shade.name} — synced onto Sriya’s hands ♡`);
                  }}
                  className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 transition ${
                    isSelected
                      ? 'bg-[#FFEBF4] border-[#FF6FAD] ring-2 ring-[#FF9FCB]'
                      : 'bg-[#FFF8F5] border-[#D9EEFF] hover:border-[#FF9FCB]'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-xl border-2 border-white shadow-sm shrink-0"
                    style={{ backgroundColor: shade.hex }}
                  />
                  <span className="font-bold text-xs text-[#303B60] leading-tight">{shade.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Nail Art Stickers */}
        <div className="p-4 rounded-2xl bg-white border border-[#CDBBFF] space-y-2.5">
          <h3 className="font-pixel text-[11px] text-[#303B60] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#FF6FAD]" /> NAIL ART STICKERS &amp; CHARMS
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {NAIL_STICKERS.map((st) => {
              const active = beauty.activeNailSticker === st.label;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setNailSticker(active ? null : st.label);
                    pushToast(st.emoji, active ? 'Removed nail stickers' : `Added ${st.label} nail art!`);
                  }}
                  className={`p-2.5 rounded-xl border text-center font-bold text-xs transition ${
                    active
                      ? 'bg-[#F7EFFF] border-[#9C83F0] ring-2 ring-[#CDBBFF]'
                      : 'bg-[#FFF8F5] border-[#D9EEFF]'
                  }`}
                >
                  <div className="text-lg">{st.emoji}</div>
                  <div className="text-[10px] mt-0.5">{st.label}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
