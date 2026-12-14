import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApartment } from '../context/ApartmentContext';
import { useLaundry } from '../laundry/LaundryWorkflow';
import { useGuestBedroom } from './GuestBedroomContext';

interface GuestWardrobeProps {
  onClose: () => void;
}

const GARMENT_COLORS = [
  { label: 'Blush', hex: '#FFB8D6' },
  { label: 'Lavender', hex: '#CDBBFF' },
  { label: 'Baby Blue', hex: '#A8D8FF' },
  { label: 'Ivory', hex: '#FFF6EE' },
  { label: 'Mint', hex: '#B6EBD6' },
];

export const GuestWardrobe: React.FC<GuestWardrobeProps> = ({ onClose }) => {
  const { setActivePanel, pushToast, recordActivity } = useApartment();
  const { addWornOutfitToHamper } = useLaundry();
  const {
    guestState,
    toggleWardrobeOpen,
    addWardrobeGarment,
    toggleWardrobeItemType,
    toggleLuggageUnpacked,
    arrangeGuestShoes,
    addToGuestLaundryHamper,
    clearGuestLaundryHamper,
  } = useGuestBedroom();

  const [garmentName, setGarmentName] = useState('');
  const [garmentType, setGarmentType] = useState<'hanging' | 'folded'>('hanging');
  const [garmentColor, setGarmentColor] = useState(GARMENT_COLORS[0].hex);

  const handleAddGarment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!garmentName.trim()) return;
    addWardrobeGarment(garmentName, garmentColor, garmentType);
    pushToast('👗', `Placed "${garmentName.trim()}" in the Guest Wardrobe!`);
    setGarmentName('');
  };

  const handleSendToLaundryBoutique = () => {
    if (guestState.laundryHamperItems.length === 0) {
      pushToast('🧺', 'Guest laundry basket is already fresh & empty!');
      return;
    }
    const items = clearGuestLaundryHamper();
    items.forEach((item) => {
      addWornOutfitToHamper(`Guest: ${item}`, 'whites', '#FFE6F2');
    });
    pushToast('🫧', `Sent ${items.length} guest linen(s) to Sriya’s Luxury Laundry Boutique!`);
    recordActivity('Sent guest linens to Laundry Boutique');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2240]/45 backdrop-blur-sm p-3"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto rounded-3xl bg-[#FFF9FC] border-2 border-[#E2D4FF] shadow-2xl p-5 text-[#303B60]"
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EFE3FF]">
          <div>
            <h2 className="font-pixel text-sm sm:text-base text-[#303B60]">
              🚪 Guest Wardrobe, Luggage & Storage
            </h2>
            <p className="text-xs text-[#6E779F] mt-0.5">
              Open double doors, hang or fold guest outfits, unpack luggage, and sync with Laundry.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-[#F2EAFF] hover:bg-[#E5D7FF] text-xs font-bold"
          >
            ✕ Close
          </button>
        </div>

        {/* Door Toggle + Quick Links */}
        <div className="flex flex-wrap gap-2 mt-4">
          <button
            type="button"
            onClick={() => {
              toggleWardrobeOpen();
              pushToast(
                '🚪',
                guestState.wardrobeOpen ? 'Closed wardrobe double doors' : 'Opened guest wardrobe doors!'
              );
            }}
            className="px-4 py-2 rounded-2xl bg-[#CDBBFF] hover:bg-[#BFA7FF] text-[#303B60] text-xs font-bold"
          >
            {guestState.wardrobeOpen ? '🚪 Close Double Doors' : '🚪 Open Double Doors'}
          </button>
          <button
            type="button"
            onClick={() => {
              arrangeGuestShoes();
              pushToast('🥿', 'Arranged guest slippers & shoes neatly on the rack!');
            }}
            className="px-3.5 py-2 rounded-2xl bg-[#EBF6FF] hover:bg-[#D9EEFF] border border-[#B8DDFB] text-xs font-bold"
          >
            🥿 Arrange Shoe Rack {guestState.shoesArranged ? '✓' : ''}
          </button>
          <button
            type="button"
            onClick={() => setActivePanel('wardrobe')}
            className="px-3.5 py-2 rounded-2xl bg-[#FFE6F2] hover:bg-[#FFD3E7] border border-[#F5BCD7] text-xs font-bold"
          >
            👗 Change Sriya’s Outfit
          </button>
          <button
            type="button"
            onClick={() => setActivePanel('mirror')}
            className="px-3.5 py-2 rounded-2xl bg-[#FFF6EC] hover:bg-[#FFEBDA] border border-[#F0D5BA] text-xs font-bold"
          >
            🪞 Full-Length Mirror
          </button>
        </div>

        {/* Hanging & Folded Garments */}
        <div className="mt-4 p-3.5 rounded-2xl bg-white border border-[#EDE2FF]">
          <p className="text-xs font-bold text-[#303B60] mb-2">
            🧥 Wardrobe Hangers & Folded Shelves ({guestState.wardrobeItems.length} items)
          </p>
          <div className="grid sm:grid-cols-2 gap-2">
            {guestState.wardrobeItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FFFBFD] border border-[#F0E4F7]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-5 h-5 rounded-lg border border-black/10 shrink-0 flex items-center justify-center text-[11px]"
                    style={{ backgroundColor: item.color }}
                  >
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{item.name}</div>
                    <div className="text-[10px] text-[#7D85A8] capitalize">
                      {item.type === 'hanging' ? 'On brass hanger' : 'Folded on shelf'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    toggleWardrobeItemType(item.id);
                    pushToast(
                      '✨',
                      `Moved "${item.name}" to ${item.type === 'hanging' ? 'folded shelf' : 'hanger'}`
                    );
                  }}
                  className="px-2 py-1 rounded-lg bg-[#F4EDFF] hover:bg-[#E8DBFF] text-[10px] font-bold shrink-0"
                >
                  {item.type === 'hanging' ? 'Fold' : 'Hang'}
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddGarment} className="mt-3 flex flex-wrap gap-2 items-center">
            <input
              type="text"
              value={garmentName}
              onChange={(e) => setGarmentName(e.target.value)}
              placeholder="Add robe, dress, towel, or sweater..."
              className="flex-1 min-w-[160px] px-3 py-1.5 rounded-xl bg-[#FFF9FC] border border-[#E5D3F8] text-xs outline-none focus:border-[#A88BFF]"
            />
            <select
              value={garmentType}
              onChange={(e) => setGarmentType(e.target.value as 'hanging' | 'folded')}
              className="px-2.5 py-1.5 rounded-xl bg-[#FFF9FC] border border-[#E5D3F8] text-xs font-semibold"
            >
              <option value="hanging">Hang</option>
              <option value="folded">Fold</option>
            </select>
            <div className="flex gap-1">
              {GARMENT_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.label}
                  onClick={() => setGarmentColor(c.hex)}
                  className={`w-5 h-5 rounded-full border-2 ${
                    garmentColor === c.hex ? 'border-[#303B60] scale-110' : 'border-white'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-xl bg-[#FF9FCB] hover:bg-[#FF85BE] text-white text-xs font-bold"
            >
              + Add
            </button>
          </form>
        </div>

        {/* Luggage Storage & Guest Laundry Basket */}
        <div className="grid sm:grid-cols-2 gap-3 mt-4">
          <div className="p-3.5 rounded-2xl bg-white border border-[#EDE2FF]">
            <p className="text-xs font-bold text-[#303B60] mb-2">🧳 Guest Luggage Storage</p>
            <div className="space-y-2">
              {guestState.luggage.map((bag) => (
                <div
                  key={bag.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FBF9FF] border border-[#ECE1FF]"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-md border border-black/10"
                      style={{ backgroundColor: bag.color }}
                    />
                    <div>
                      <div className="text-xs font-semibold">{bag.label}</div>
                      <div className="text-[10px] text-[#7D85A8]">
                        {bag.unpacked ? 'Unpacked & neatly stowed' : 'Packed on luggage rack'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      toggleLuggageUnpacked(bag.id);
                      pushToast('🧳', bag.unpacked ? `Packed ${bag.label}` : `Unpacked ${bag.label}!`);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#D9EEFF] hover:bg-[#C2E3FF] text-[11px] font-bold"
                  >
                    {bag.unpacked ? 'Repack' : 'Unpack'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-[#EDE2FF] flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-[#303B60] mb-2">
                🧺 Guest Laundry Basket ({guestState.laundryHamperItems.length})
              </p>
              {guestState.laundryHamperItems.length === 0 ? (
                <p className="text-xs text-[#7D85A8]">All guest linens have been sent to Laundry ✨</p>
              ) : (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {guestState.laundryHamperItems.map((item, idx) => (
                    <span
                      key={`${item}-${idx}`}
                      className="px-2.5 py-1 rounded-xl bg-[#FFF0F7] text-[11px] font-semibold text-[#5E4E74]"
                    >
                      🧺 {item}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <button
                type="button"
                onClick={handleSendToLaundryBoutique}
                className="flex-1 px-3 py-2 rounded-xl bg-[#A8D8FF] hover:bg-[#8FCBFF] text-[#303B60] text-xs font-bold"
              >
                🫧 Send to Laundry Room
              </button>
              <button
                type="button"
                onClick={() => {
                  addToGuestLaundryHamper('Fresh Spa Towel');
                  pushToast('🧺', 'Added towel to guest laundry basket');
                }}
                className="px-2.5 py-2 rounded-xl bg-[#FFE6F2] hover:bg-[#FFD4E8] text-xs font-bold"
              >
                + Towel
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
