import React, { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Save, Sparkles, Trash2 } from 'lucide-react';
import { CharacterAnimationController } from './CharacterAnimationController';
import { CharacterSpriteHtml } from './CharacterSprite';
import { useCharacterState } from './CharacterStateManager';
import {
  ACCESSORY_OPTIONS,
  CharacterAnimState,
  CharacterDirection,
  HAIR_COLOR_PALETTES,
  HAIRSTYLE_OPTIONS,
  HairColorId,
  OUTFIT_OPTIONS,
  SHOE_OPTIONS,
} from './characterTypes';
import { getSpriteSheetPng } from './pixelSpriteRenderer';

interface CharacterCustomizationProps {
  isNight?: boolean;
  onNotify?: (emoji: string, msg: string) => void;
}

export const CharacterCustomization: React.FC<CharacterCustomizationProps> = ({
  isNight = false,
  onNotify,
}) => {
  const {
    appearance,
    savedOutfits,
    setHairstyle,
    setHairColor,
    setOutfit,
    setAccessory,
    setShoes,
    applyAppearance,
    saveCurrentOutfit,
    deleteSavedOutfit,
    resetAppearance,
  } = useCharacterState();

  const [previewDir, setPreviewDir] = useState<CharacterDirection>('front');
  const [previewAnim, setPreviewAnim] = useState<CharacterAnimState>('IDLE');
  const [lookName, setLookName] = useState('');
  const [activeTab, setActiveTab] = useState<
    'hair' | 'outfits' | 'fitness' | 'cooking' | 'accessories' | 'shoes' | 'saved'
  >('hair');

  const animCtrlRef = useRef(new CharacterAnimationController());
  const previewAnimRef = useRef(previewAnim);
  previewAnimRef.current = previewAnim;
  const [animState, setAnimState] = useState({ frame: 0, blinking: false });

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(80, now - last);
      last = now;
      const next = animCtrlRef.current.update(dt, previewAnimRef.current);
      setAnimState((prev) =>
        prev.frame === next.frame && prev.blinking === next.blinking ? prev : next
      );
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookName.trim()) return;
    saveCurrentOutfit(lookName);
    onNotify?.('💖', `Saved outfit "${lookName.trim()}"`);
    setLookName('');
  };

  const handleExportSheet = () => {
    const png = getSpriteSheetPng(appearance, previewAnim, previewDir);
    const a = document.createElement('a');
    a.href = png;
    a.download = `protagonist-${previewAnim.toLowerCase()}-${previewDir}.png`;
    a.click();
    onNotify?.('🖼️', `Exported 48x64 transparent PNG sprite sheet!`);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
      {/* Left Live 4x Integer-Scaled Character Sprite Preview */}
      <div
        className={`md:col-span-5 rounded-3xl p-4 flex flex-col items-center justify-between border-2 ${
          isNight
            ? 'bg-[#212748] border-[#CDBBFF]/30'
            : 'bg-gradient-to-b from-[#FFEAF3] via-[#FFF8F5] to-[#D9EEFF]/80 border-[#FF9FCB]/70'
        }`}
      >
        <div className="w-full flex items-center justify-between mb-1">
          <span className="font-pixel text-[10px] text-[#FF6FAD]">48×64 LIVE SPRITE (4×)</span>
          <button
            type="button"
            onClick={handleExportSheet}
            title="Download transparent 48x64 PNG sprite sheet"
            className="p-1.5 rounded-lg bg-white/75 hover:bg-white text-[#303B60]"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Live Animated Protagonist Preview */}
        <div className="relative my-2 flex items-center justify-center min-h-[264px]">
          <div className="absolute bottom-3 w-28 h-6 rounded-full bg-[#30202A]/15" />
          <CharacterSpriteHtml
            appearance={appearance}
            animState={previewAnim}
            direction={previewDir}
            frame={animState.frame}
            blinking={animState.blinking}
            scale={4}
          />
        </div>

        {/* Direction Switcher */}
        <div className="w-full space-y-2">
          <div className="grid grid-cols-4 gap-1">
            {(['front', 'back', 'left', 'right'] as CharacterDirection[]).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => setPreviewDir(dir)}
                className={`py-1 rounded-xl font-pixel text-[9px] capitalize transition ${
                  previewDir === dir
                    ? 'bg-[#FF6FAD] text-white'
                    : isNight
                    ? 'bg-white/10 text-[#D9EEFF]'
                    : 'bg-white/85 text-[#303B60]'
                }`}
              >
                {dir}
              </button>
            ))}
          </div>

          {/* Animation Preview Switcher */}
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                ['IDLE', 'Idle'],
                ['WALKING', 'Walk'],
                ['RUNNING', 'Run'],
                ['DRINKING', 'Coffee'],
                ['READING', 'Read'],
                ['CELEBRATING', 'Cheer'],
              ] as [CharacterAnimState, string][]
            ).map(([st, label]) => (
              <button
                key={st}
                type="button"
                onClick={() => setPreviewAnim(st)}
                className={`py-1 rounded-xl text-[10px] font-bold transition ${
                  previewAnim === st
                    ? 'bg-[#75BDF5] text-white'
                    : isNight
                    ? 'bg-white/10 text-[#D9EEFF]'
                    : 'bg-white/80 text-[#303B60]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Save Outfit & Reset Appearance */}
          <form onSubmit={handleSave} className="flex gap-1.5 pt-1">
            <input
              type="text"
              value={lookName}
              onChange={(e) => setLookName(e.target.value)}
              placeholder="Name this outfit..."
              className={`flex-1 px-2.5 py-1.5 rounded-xl text-xs focus:outline-none ${
                isNight ? 'bg-[#151933] text-white' : 'bg-white text-[#303B60]'
              }`}
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[9px] flex items-center gap-1"
            >
              <Save className="w-3 h-3" />
              Save
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              resetAppearance();
              onNotify?.('✨', 'Appearance reset to default protagonist look!');
            }}
            className="w-full py-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 bg-[#CDBBFF]/30 hover:bg-[#CDBBFF]/55 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Default Appearance
          </button>
        </div>
      </div>

      {/* Right Customization Selectors */}
      <div className="md:col-span-7 flex flex-col gap-4">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['hair', 'Hair'],
              ['outfits', 'Outfits'],
              ['fitness', 'Fitness'],
              ['cooking', 'Cooking'],
              ['accessories', 'Accessories'],
              ['shoes', 'Shoes'],
              ['saved', `Saved (${savedOutfits.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-3 py-1.5 rounded-xl font-pixel text-[10px] transition ${
                activeTab === id
                  ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white shadow-sm'
                  : isNight
                  ? 'bg-white/10 text-[#D9EEFF]'
                  : 'bg-white border border-[#FF9FCB]/50 text-[#303B60]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* HAIR: 6 Hairstyles + 5 Hair Colors */}
        {activeTab === 'hair' && (
          <div className="space-y-4">
            <div>
              <div className="font-pixel text-[10px] text-[#FF6FAD] mb-2">HAIRSTYLE (6)</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {HAIRSTYLE_OPTIONS.map((hs) => (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => setHairstyle(hs.id)}
                    className={`p-2.5 rounded-2xl text-xs font-bold border-2 transition ${
                      appearance.hairstyle === hs.id
                        ? 'border-[#FF6FAD] bg-[#FF9FCB]/25'
                        : isNight
                        ? 'border-white/10 bg-white/5'
                        : 'border-[#D9EEFF] bg-white hover:border-[#FF9FCB]'
                    }`}
                  >
                    {hs.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="font-pixel text-[10px] text-[#75BDF5] mb-2">HAIR COLOR (5)</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(Object.keys(HAIR_COLOR_PALETTES) as HairColorId[]).map((cid) => {
                  const pal = HAIR_COLOR_PALETTES[cid];
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => setHairColor(cid)}
                      className={`p-2.5 rounded-2xl text-xs font-bold border-2 flex items-center gap-2.5 transition ${
                        appearance.hairColor === cid
                          ? 'border-[#FF6FAD] bg-[#FF9FCB]/25'
                          : isNight
                          ? 'border-white/10 bg-white/5'
                          : 'border-[#D9EEFF] bg-white hover:border-[#FF9FCB]'
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full border-2 border-white shadow-sm shrink-0"
                        style={{ backgroundColor: pal.main }}
                      />
                      <span>{pal.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* OUTFITS: Regular, Fitness & Cooking Dedicated Categories */}
        {(activeTab === 'outfits' || activeTab === 'fitness' || activeTab === 'cooking') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {OUTFIT_OPTIONS.filter((o) =>
              activeTab === 'fitness'
                ? o.category === 'Fitness'
                : activeTab === 'cooking'
                ? o.category === 'Cooking'
                : o.category === 'Regular'
            ).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setOutfit(o.id)}
                className={`p-3 rounded-2xl text-left border-2 flex items-center gap-3 transition ${
                  appearance.outfit === o.id
                    ? 'border-[#FF6FAD] bg-[#FF9FCB]/25'
                    : isNight
                    ? 'border-white/10 bg-white/5'
                    : 'border-[#D9EEFF] bg-white hover:border-[#FF9FCB]'
                }`}
              >
                <div className="w-10 h-10 rounded-xl overflow-hidden flex flex-col border border-white shrink-0">
                  <div className="flex-1" style={{ backgroundColor: o.topSwatch }} />
                  <div className="flex-1" style={{ backgroundColor: o.bottomSwatch }} />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-xs truncate">{o.label}</div>
                  <div className="text-[11px] opacity-70 line-clamp-2">{o.description}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ACCESSORIES: All 6 Accessories + None */}
        {activeTab === 'accessories' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {ACCESSORY_OPTIONS.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => setAccessory(acc.id)}
                className={`p-3 rounded-2xl text-xs font-bold border-2 transition ${
                  appearance.accessory === acc.id
                    ? 'border-[#FF6FAD] bg-[#FF9FCB]/25'
                    : isNight
                    ? 'border-white/10 bg-white/5'
                    : 'border-[#D9EEFF] bg-white hover:border-[#FF9FCB]'
                }`}
              >
                {acc.label}
              </button>
            ))}
          </div>
        )}

        {/* SHOES: All 5 Shoe Options */}
        {activeTab === 'shoes' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {SHOE_OPTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setShoes(s.id)}
                className={`p-3 rounded-2xl text-xs font-bold border-2 flex items-center gap-2.5 transition ${
                  appearance.shoes === s.id
                    ? 'border-[#FF6FAD] bg-[#FF9FCB]/25'
                    : isNight
                    ? 'border-white/10 bg-white/5'
                    : 'border-[#D9EEFF] bg-white hover:border-[#FF9FCB]'
                }`}
              >
                <span
                  className="w-5 h-5 rounded-lg border border-[#30202A]/25 shrink-0"
                  style={{ backgroundColor: s.swatch }}
                />
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* SAVED OUTFITS */}
        {activeTab === 'saved' && (
          <div className="space-y-2">
            {savedOutfits.length === 0 ? (
              <div className="p-6 rounded-2xl border border-dashed border-[#CDBBFF] text-center text-xs opacity-70">
                No saved outfits yet. Style your character and use the Save box on the left!
              </div>
            ) : (
              savedOutfits.map((look) => (
                <div
                  key={look.id}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
                    isNight ? 'bg-white/5 border-white/10' : 'bg-white border-[#D9EEFF]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      applyAppearance(look.appearance);
                      onNotify?.('👗', `Equipped "${look.name}"`);
                    }}
                    className="flex items-center gap-2 text-left flex-1 font-bold text-xs"
                  >
                    <Sparkles className="w-4 h-4 text-[#FF6FAD]" />
                    <span>{look.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSavedOutfit(look.id)}
                    className="p-1.5 rounded-lg text-[#FF6FAD] hover:bg-[#FFE4F0]"
                    title="Delete saved outfit"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
