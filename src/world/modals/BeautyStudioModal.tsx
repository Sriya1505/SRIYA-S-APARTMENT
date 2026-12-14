import React from 'react';
import { motion } from 'framer-motion';
import { Palette, Sparkles, X } from 'lucide-react';
import { DysonStylingStation } from '../../beauty/DysonStylingStation';
import { JewelryOrganizer } from '../../beauty/JewelryOrganizer';
import { MakeupVanity } from '../../beauty/MakeupVanity';
import { NailCareStation } from '../../beauty/NailCareStation';
import { PerfumeDisplay } from '../../beauty/PerfumeDisplay';
import { SkincareStation } from '../../beauty/SkincareStation';
import { BeautyStationTab, useBeautyStudio } from '../../beauty/BeautyStudioContext';
import { useApartment } from '../../context/ApartmentContext';

interface BeautyStudioModalProps {
  onClose: () => void;
  onOpenWardrobe: () => void;
}

const STUDIO_TABS: { id: BeautyStationTab; label: string }[] = [
  { id: 'vanity', label: '💄 Makeup Vanity' },
  { id: 'skincare', label: '🫧 Skincare Shelf' },
  { id: 'dyson', label: '💨 Dyson Airwrap' },
  { id: 'haircare', label: '💆‍♀️ Haircare' },
  { id: 'perfume-jewelry', label: '🌸 Perfume & Jewelry' },
  { id: 'nails', label: '💅 Nails & Spa' },
];

export const BeautyStudioModal: React.FC<BeautyStudioModalProps> = ({
  onClose,
  onOpenWardrobe,
}) => {
  const { navigateToRoom, pushToast } = useApartment();
  const { activeTab, setActiveTab } = useBeautyStudio();

  const handleGoToBathroom = () => {
    onClose();
    navigateToRoom('bathroom', { x: 324, y: 675 });
    pushToast('🚿', 'Headed to the Bathroom shower for your hair wash routine!');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/45 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#E6F4FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/75 via-[#FFE6F2] to-[#CDBBFF]/70 border-b border-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-5 h-5 text-[#303B60] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-pixel text-xs sm:text-sm text-[#303B60] truncate">
                SRIYA&apos;S LUXURY BEAUTY STUDIO
              </h2>
              <p className="text-[11px] text-[#54608C] truncate">
                Real makeup, skincare, Dyson Airwrap styling, haircare, fragrances, jewelry &amp; nails — 100% free ♡
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenWardrobe}
              className="hidden sm:flex px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white text-[#303B60] font-bold text-[11px] items-center gap-1 border border-[#FF9FCB]/50"
            >
              <Palette className="w-3.5 h-3.5 text-[#FF6FAD]" /> Wardrobe
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/85 hover:bg-white text-[#303B60]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 6 Interactive Station Tabs (Horizontally scrollable on mobile!) */}
        <div className="px-4 py-2.5 bg-white/85 border-b border-[#FF9FCB]/30 flex gap-1.5 overflow-x-auto no-scrollbar">
          {STUDIO_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition ${
                activeTab === t.id
                  ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white shadow-sm'
                  : 'bg-[#FFF8F5] text-[#303B60] border border-[#FF9FCB]/40 hover:bg-[#FFEBF4]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Active Station View */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 text-xs text-[#303B60]">
          {activeTab === 'vanity' && <MakeupVanity />}
          {activeTab === 'skincare' && <SkincareStation />}
          {activeTab === 'dyson' && (
            <DysonStylingStation mode="dyson" onGoToBathroom={handleGoToBathroom} />
          )}
          {activeTab === 'haircare' && (
            <DysonStylingStation mode="haircare" onGoToBathroom={handleGoToBathroom} />
          )}
          {activeTab === 'perfume-jewelry' && (
            <div className="space-y-4">
              <PerfumeDisplay />
              <JewelryOrganizer />
            </div>
          )}
          {activeTab === 'nails' && <NailCareStation />}
        </div>
      </motion.div>
    </motion.div>
  );
};
