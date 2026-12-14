import React from 'react';
import { Paintbrush, Sparkles } from 'lucide-react';
import { useCustomization } from '../editor/CustomizationContext';
import { LibraryRoomStyle, useLibrary } from './LibraryContext';

const WOOD_PASTEL_SWATCHES = [
  { name: 'Warm Oak', hex: '#D9A782' },
  { name: 'Cream Ivory', hex: '#FFF8F5' },
  { name: 'Blush Pink', hex: '#FF9FCB' },
  { name: 'Baby Blue', hex: '#A8D8FF' },
  { name: 'Soft Lavender', hex: '#CDBBFF' },
  { name: 'Espresso Walnut', hex: '#6B4C43' },
  { name: 'Midnight Navy', hex: '#303B60' },
];

interface LibraryCustomizationProps {
  onOpenFullEditMode: () => void;
}

export const LibraryCustomization: React.FC<LibraryCustomizationProps> = ({
  onOpenFullEditMode,
}) => {
  const { libraryStyle, updateLibraryStyle } = useLibrary();
  const { setShopOpen } = useCustomization();

  const colorRows: { label: string; key: keyof Pick<LibraryRoomStyle, 'bookshelfColor' | 'chairColor' | 'deskColor' | 'lampColor' | 'rugColor' | 'cushionsColor'> }[] = [
    { label: 'BOOKSHELF FINISH', key: 'bookshelfColor' },
    { label: 'READING CHAIR & SOFA', key: 'chairColor' },
    { label: 'STUDY & CHECKOUT DESK', key: 'deskColor' },
    { label: 'WARM TABLE LAMP', key: 'lampColor' },
    { label: 'LIBRARY RUG', key: 'rugColor' },
    { label: 'READING CORNER CUSHIONS', key: 'cushionsColor' },
  ];

  return (
    <div className="space-y-4 text-[#303B60]">
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFEBF4] via-[#F7EFFF] to-[#E6F4FF] border border-[#FF9FCB]/60 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-pixel text-xs text-[#FF6FAD] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" /> CUSTOMIZE SRIYA&apos;S LIBRARY ROOM
          </div>
          <p className="text-[11px] opacity-75">
            All finishes update the 2D Library Room &amp; Isometric Dollhouse immediately and save automatically.
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={onOpenFullEditMode}
            className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white font-pixel text-[9px] flex items-center gap-1"
          >
            <Paintbrush className="w-3.5 h-3.5 text-[#FF9FCB]" /> Room Edit Mode
          </button>
          <button
            type="button"
            onClick={() => setShopOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
          >
            Furniture Shop
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Colors */}
        <div className="p-4 rounded-3xl bg-white border border-[#D9EEFF] space-y-3">
          {colorRows.map((row) => (
            <div key={row.key}>
              <div className="font-pixel text-[9px] mb-1.5 opacity-80">{row.label}</div>
              <div className="flex flex-wrap gap-1.5">
                {WOOD_PASTEL_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => updateLibraryStyle({ [row.key]: sw.hex })}
                    title={sw.name}
                    className={`w-6 h-6 rounded-full border-2 transition ${
                      libraryStyle[row.key] === sw.hex
                        ? 'border-[#FF6FAD] scale-110 ring-2 ring-[#FF9FCB]/50'
                        : 'border-[#303B60]/20'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Shelf Arrangement, Wall Posters & Cozy Toggles */}
        <div className="p-4 rounded-3xl bg-white border border-[#D9EEFF] space-y-4">
          <div>
            <div className="font-pixel text-[9px] text-[#FF6FAD] mb-1.5">SHELF ARRANGEMENT THEME</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ['classic-wood', 'Classic Wood'],
                  ['pastel-cream', 'Pastel Cream'],
                  ['blush-boutique', 'Blush Boutique'],
                  ['midnight-luxe', 'Midnight Luxe'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => updateLibraryStyle({ shelfArrangement: id })}
                  className={`p-2 rounded-xl border text-left text-xs font-bold ${
                    libraryStyle.shelfArrangement === id
                      ? 'bg-[#FFEBF4] border-[#FF6FAD]'
                      : 'bg-[#FFF8F5] border-[#D9EEFF]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="font-pixel text-[9px] text-[#75BDF5] mb-1.5">WALL POSTERS &amp; ART</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['bookish-quotes', 'Bookish Art'],
                  ['pastel-botanical', 'Botanical'],
                  ['starry-night', 'Starry Sky'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => updateLibraryStyle({ posterTheme: id })}
                  className={`p-2 rounded-xl border text-center text-[11px] font-bold ${
                    libraryStyle.posterTheme === id
                      ? 'bg-[#E6F4FF] border-[#75BDF5]'
                      : 'bg-[#FFF8F5] border-[#D9EEFF]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-1 border-t border-[#D9EEFF] text-xs">
            {[
              { label: '✨ Warm Fairy Lights Garland', key: 'fairyLightsOn' as const },
              { label: '🌿 Indoor Plants & Flower Vases', key: 'plantsVisible' as const },
              { label: '📖 Featured Book Display Stand', key: 'displayStandVisible' as const },
            ].map((toggle) => (
              <label
                key={toggle.key}
                className="flex items-center justify-between p-2 rounded-xl bg-[#FFF8F5] cursor-pointer"
              >
                <span className="font-bold">{toggle.label}</span>
                <input
                  type="checkbox"
                  checked={libraryStyle[toggle.key]}
                  onChange={(e) => updateLibraryStyle({ [toggle.key]: e.target.checked })}
                  className="accent-[#FF6FAD] w-4 h-4"
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
