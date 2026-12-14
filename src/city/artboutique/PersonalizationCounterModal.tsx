import React, { useState } from 'react';
import { Check, Sparkles, Wand2, X } from 'lucide-react';
import { CustomStationeryCreation } from './artBoutiqueData';

interface PersonalizationCounterModalProps {
  onCreateCustomItem: (item: Omit<CustomStationeryCreation, 'id' | 'createdAt'>) => boolean;
  onClose: () => void;
}

const ITEM_KINDS: {
  kind: CustomStationeryCreation['kind'];
  desc: string;
}[] = [
  { kind: 'Notebook', desc: 'Gold-foil monogrammed spiral or hardcover notebook' },
  { kind: 'Journal', desc: 'Bespoke linen keepsake journal with silk ribbon' },
  { kind: 'Greeting Card', desc: 'Embossed pastel greeting card with wax-sealed envelope' },
  { kind: 'Bookmark', desc: 'Laminated floral bookmark with satin tassel' },
  { kind: 'Gift Box', desc: 'Personalized magnetic luxury gift box with ribbon' },
];

const PATTERNS: { id: CustomStationeryCreation['coverPattern']; label: string }[] = [
  { id: 'sakura', label: 'Sakura Floral' },
  { id: 'celestial', label: 'Gold Celestial' },
  { id: 'pastel-check', label: 'Pastel Check' },
  { id: 'monogram', label: 'Minimal Monogram' },
  { id: 'botanical', label: 'Botanical Lace' },
];

const COVER_COLORS = [
  { label: 'Blush Pink', hex: '#FFD6E9' },
  { label: 'Ivory Cream', hex: '#FFF7EC' },
  { label: 'Soft Lavender', hex: '#E5DBFF' },
  { label: 'Baby Blue', hex: '#D4ECFF' },
  { label: 'Champagne', hex: '#F3DFBC' },
];

const FOIL_COLORS = [
  { label: 'Champagne Gold', hex: '#C9973E' },
  { label: 'Rose Gold', hex: '#E06D9E' },
  { label: 'Midnight Ink', hex: '#263052' },
];

const STICKER_CHOICES = ['♡', '✨', '🌸', '🦋', '🎀', '⭐', '🌙', '🌷'];

export const PersonalizationCounterModal: React.FC<PersonalizationCounterModalProps> = ({
  onCreateCustomItem,
  onClose,
}) => {
  const [kindIdx, setKindIdx] = useState(0);
  const [customName, setCustomName] = useState('Sriya');
  const [coverPattern, setCoverPattern] = useState<CustomStationeryCreation['coverPattern']>('sakura');
  const [coverColor, setCoverColor] = useState(COVER_COLORS[0].hex);
  const [foilColor, setFoilColor] = useState(FOIL_COLORS[0].hex);
  const [stickerSet, setStickerSet] = useState<string[]>(['🌸', '✨', '♡']);

  const selectedKind = ITEM_KINDS[kindIdx];

  const toggleSticker = (st: string) => {
    setStickerSet((prev) =>
      prev.includes(st) ? prev.filter((s) => s !== st) : [...prev, st].slice(0, 4)
    );
  };

  const handleConfirm = () => {
    const ok = onCreateCustomItem({
      kind: selectedKind.kind,
      customName: customName.trim() || 'Sriya',
      coverPattern,
      coverColor,
      foilColor,
      stickerSet,
      price: 0,
    });
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E254D]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFFBF6] via-[#FFF3F9] to-[#F3F0FF] border-2 border-[#E8D2A6] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-[#263052]"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFE3F0] via-[#F7E9CF] to-[#E5F2FF] border-b border-[#E8D2A6] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Wand2 className="w-5 h-5 text-[#B88B4A]" />
            <div>
              <h2 className="font-pixel text-xs sm:text-sm text-[#1E254D]">
                ✨ PERSONALIZATION &amp; MONOGRAMMING COUNTER
              </h2>
              <p className="text-[11px] text-[#54608C]">
                Design bespoke notebooks, journals, greeting cards, bookmarks &amp; luxury gift boxes
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-2xl bg-white border border-[#E8D2A6] font-pixel text-[8.5px] text-emerald-600">
              FREE ♡
            </span>
            <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/90">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* Live Bespoke Stationery Preview */}
          <div className="md:col-span-5 flex flex-col items-center gap-3">
            <div
              className="w-56 h-72 rounded-3xl border-4 shadow-xl p-5 flex flex-col items-center justify-between text-center relative overflow-hidden transition-all"
              style={{
                backgroundColor: coverColor,
                borderColor: foilColor,
              }}
            >
              {/* Pattern Accent */}
              <div className="w-full flex justify-between text-xs opacity-80">
                <span>{stickerSet[0] ?? '✨'}</span>
                <span className="font-pixel text-[7.5px] uppercase" style={{ color: foilColor }}>
                  {coverPattern}
                </span>
                <span>{stickerSet[1] ?? '♡'}</span>
              </div>

              <div
                className="w-full py-5 px-3 rounded-2xl bg-white/75 border-2 space-y-1 shadow-sm"
                style={{ borderColor: foilColor }}
              >
                <p className="font-pixel text-[8px] uppercase tracking-widest opacity-70">
                  BESPOKE {selectedKind.kind}
                </p>
                <p
                  className="font-serif text-2xl font-bold break-words"
                  style={{ color: foilColor }}
                >
                  {customName.trim() || 'Sriya'}
                </p>
                <p className="text-sm">{stickerSet.join(' ')}</p>
              </div>

              <p className="font-pixel text-[7.5px]" style={{ color: foilColor }}>
                PASTEL PALETTE ATELIER
              </p>
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#B88B4A] text-white font-pixel text-[9px] flex items-center justify-center gap-1.5 shadow-md"
            >
              <Check className="w-4 h-4" /> FREE COLLECT &amp; SAVE ♡
            </button>
          </div>

          {/* Customization Controls */}
          <div className="md:col-span-7 space-y-3.5">
            <div>
              <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                1. Stationery Item Type
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {ITEM_KINDS.map((it, idx) => (
                  <button
                    key={it.kind}
                    type="button"
                    onClick={() => setKindIdx(idx)}
                    className={`p-2 rounded-xl border-2 text-left transition ${
                      kindIdx === idx
                        ? 'bg-[#FFF0F7] border-[#FF6FAD]'
                        : 'bg-white border-[#F2E4CE]'
                    }`}
                  >
                    <p className="text-xs font-bold">{it.kind}</p>
                    <p className="font-pixel text-[8px] text-emerald-600">FREE ♡</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1">
                2. Personalized Name / Monogram
              </p>
              <input
                type="text"
                maxLength={24}
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Enter name (e.g. Sriya)..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8D2A6] text-xs font-bold outline-none"
              />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                3. Cover Design Pattern
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PATTERNS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setCoverPattern(p.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${
                      coverPattern === p.id
                        ? 'bg-[#1E254D] text-white border-[#1E254D]'
                        : 'bg-white border-gray-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                  4. Cover Pastel Color
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {COVER_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setCoverColor(c.hex)}
                      className={`w-7 h-7 rounded-full border-2 ${
                        coverColor === c.hex ? 'border-[#1E254D] scale-110' : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
                  5. Gold Foil / Ink Color
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {FOIL_COLORS.map((f) => (
                    <button
                      key={f.hex}
                      type="button"
                      onClick={() => setFoilColor(f.hex)}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border ${
                        foilColor === f.hex ? 'bg-[#FFF0F7] border-[#FF6FAD]' : 'bg-white border-gray-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#FF6FAD]" /> 6. Decorative Stickers (up to 4)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {STICKER_CHOICES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => toggleSticker(st)}
                    className={`w-9 h-9 rounded-xl border-2 text-base flex items-center justify-center transition ${
                      stickerSet.includes(st)
                        ? 'bg-[#FFE6F2] border-[#FF6FAD]'
                        : 'bg-white border-gray-200'
                    }`}
                  >
                    {st}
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
