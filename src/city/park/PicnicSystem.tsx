import React, { useState } from 'react';
import { BookOpen, Camera, Sparkles, UtensilsCrossed, X } from 'lucide-react';

export interface PicnicBasketState {
  blanketPlaced: boolean;
  items: { id: string; name: string; emoji: string; isDrink?: boolean }[];
}

const PICNIC_TREATS = [
  { id: 'pic-sand', name: 'Strawberry Cream Sando', emoji: '🥪', isDrink: false },
  { id: 'pic-mochi', name: 'Sakura Mochi Box', emoji: '🍡', isDrink: false },
  { id: 'pic-crois', name: 'Warm Butter Croissants', emoji: '🥐', isDrink: false },
  { id: 'pic-fruit', name: 'Fresh Berry & Peach Bowl', emoji: '🍓', isDrink: false },
  { id: 'pic-matcha', name: 'Iced Sakura Matcha', emoji: '🍵', isDrink: true },
  { id: 'pic-lemon', name: 'Honey Rose Lemonade', emoji: '🍋', isDrink: true },
];

interface PicnicSystemProps {
  picnic: PicnicBasketState;
  onUpdatePicnic: (next: PicnicBasketState) => void;
  onEatTreat: (treat: { name: string; emoji: string; isDrink?: boolean }) => void;
  onReadBook: () => void;
  onSnapPhoto: () => void;
  onClose: () => void;
}

export const PicnicSystem: React.FC<PicnicSystemProps> = ({
  picnic,
  onUpdatePicnic,
  onEatTreat,
  onReadBook,
  onSnapPhoto,
  onClose,
}) => {
  const [status, setStatus] = useState<string | null>(null);

  const toggleItem = (treat: (typeof PICNIC_TREATS)[number]) => {
    const exists = picnic.items.some((i) => i.id === treat.id);
    const nextItems = exists
      ? picnic.items.filter((i) => i.id !== treat.id)
      : [...picnic.items, treat];
    onUpdatePicnic({ blanketPlaced: true, items: nextItems });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#303B60]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#E9FFF4] border-2 border-white shadow-2xl overflow-hidden text-[#303B60]"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/80 via-[#FFE6F2] to-[#B8F0D2]/80 border-b border-white flex items-center justify-between">
          <div>
            <h2 className="font-pixel text-sm">🧺 SAKURA BLOSSOM PICNIC BLANKET</h2>
            <p className="text-[11px] text-[#303B60]/80">
              Arrange your free picnic basket under the cherry blossoms, dine, read &amp; snap photos!
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/90">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {status && (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold">
              {status}
            </div>
          )}

          {/* Blanket Toggle */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-[#FFE0EE]">
            <div>
              <p className="font-bold text-xs">Pastel Gingham Picnic Blanket &amp; Wicker Basket</p>
              <p className="text-[10px] text-[#6A739C]">
                {picnic.blanketPlaced
                  ? 'Spread out neatly under the falling cherry blossom petals 🌸'
                  : 'Click to lay out your cozy pastel blanket on the grass'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdatePicnic({
                  ...picnic,
                  blanketPlaced: !picnic.blanketPlaced,
                })
              }
              className="px-3.5 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
            >
              {picnic.blanketPlaced ? 'Pack Up' : 'Place Blanket ♡'}
            </button>
          </div>

          {/* Arrange Snacks & Drinks */}
          <div>
            <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">
              Arrange Free Food &amp; Drinks on Your Blanket ({picnic.items.length} placed)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PICNIC_TREATS.map((tr) => {
                const placed = picnic.items.some((i) => i.id === tr.id);
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => toggleItem(tr)}
                    className={`p-2.5 rounded-2xl border-2 text-left transition ${
                      placed
                        ? 'bg-[#FFF0F7] border-[#FF6FAD]'
                        : 'bg-white border-white hover:border-[#FF9FCB]'
                    }`}
                  >
                    <span className="text-2xl">{tr.emoji}</span>
                    <p className="font-bold text-[11px] mt-1 leading-tight">{tr.name}</p>
                    <p className="text-[9px] text-[#FF6FAD] mt-0.5">
                      {placed ? 'Placed on Blanket ✓' : '+ Add to Blanket (Free)'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Picnic Activities */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                const treat = picnic.items[0] ?? PICNIC_TREATS[0];
                if (!picnic.blanketPlaced) {
                  onUpdatePicnic({ blanketPlaced: true, items: [treat] });
                }
                onEatTreat(treat);
                setStatus(`Enjoyed ${treat.emoji} ${treat.name} under the cherry blossoms! ♡`);
              }}
              className="flex-1 py-2.5 px-3 rounded-2xl bg-[#FF6FAD] text-white font-pixel text-[9px] flex items-center justify-center gap-1"
            >
              <UtensilsCrossed className="w-3.5 h-3.5" /> Eat &amp; Sip Picnic ♡
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onReadBook();
              }}
              className="py-2.5 px-3 rounded-2xl bg-[#F3EBFF] border border-[#CDBBFF] text-[#303B60] font-pixel text-[9px] flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#8E6DE0]" /> Read Book
            </button>
            <button
              type="button"
              onClick={() => {
                onSnapPhoto();
                setStatus('📸 Saved Sakura Picnic Photo to Sriya’s Blue iPhone 15 Gallery!');
              }}
              className="py-2.5 px-3 rounded-2xl bg-[#EBF6FF] border border-[#75BDF5] text-[#303B60] font-pixel text-[9px] flex items-center gap-1"
            >
              <Camera className="w-3.5 h-3.5 text-[#5BA4E6]" /> Photo
            </button>
          </div>
          <p className="text-[10px] text-center text-[#6A739C] flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-[#FF6FAD]" /> All picnic treats, books &amp; photos are 100% Free!
          </p>
        </div>
      </div>
    </div>
  );
};
