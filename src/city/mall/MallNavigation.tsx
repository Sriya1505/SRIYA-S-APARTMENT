import React from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  Camera,
  LogOut,
  Map as MapIcon,
  Music,
  ShoppingBag,
} from 'lucide-react';
import { MALL_STORES, MallFloor, MallStoreId, getMallStoreMeta } from './StoreInventory';

interface MallNavigationProps {
  floor: MallFloor;
  activeStoreId: MallStoreId | null;
  bagCount: number;
  isMusicPlaying: boolean;
  directoryOpen: boolean;
  onToggleDirectory: () => void;
  onSwitchFloor: (floor: MallFloor) => void;
  onEnterStore: (storeId: MallStoreId) => void;
  onBackToAtrium: () => void;
  onOpenBag: () => void;
  onToggleMusic: () => void;
  onTakeMallPhoto: () => void;
  onExitMall: () => void;
}

export const MallNavigation: React.FC<MallNavigationProps> = ({
  floor,
  activeStoreId,
  bagCount,
  isMusicPlaying,
  directoryOpen,
  onToggleDirectory,
  onSwitchFloor,
  onEnterStore,
  onBackToAtrium,
  onOpenBag,
  onToggleMusic,
  onTakeMallPhoto,
  onExitMall,
}) => {
  const activeStore = activeStoreId ? getMallStoreMeta(activeStoreId) : null;

  return (
    <>
      {/* Top Floating Mall Bar */}
      <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 flex flex-wrap items-center justify-center gap-1.5 px-3 py-1.5 rounded-2xl glass-pastel border border-white shadow-lg max-w-[96vw]">
        {activeStore ? (
          <button
            type="button"
            onClick={onBackToAtrium}
            className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px] flex items-center gap-1 shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Mall Atrium
          </button>
        ) : (
          <span className="font-pixel text-[9.5px] text-[#5BA4E6] px-1.5">
            🛍️ DREAMLIGHT MALL · F{floor}
          </span>
        )}

        {activeStore && (
          <span className="font-pixel text-[9px] text-[#303B60] px-1.5">
            {activeStore.icon} {activeStore.shortName}
          </span>
        )}

        {!activeStore && (
          <button
            type="button"
            onClick={() => onSwitchFloor(floor === 1 ? 2 : 1)}
            className="px-2.5 py-1.5 rounded-xl bg-[#EBF6FF] border border-[#75BDF5] text-[#303B60] font-pixel text-[9px] flex items-center gap-1"
          >
            <ArrowUpDown className="w-3 h-3 text-[#5BA4E6]" />
            {floor === 1 ? 'Go to Floor 2 ↑' : 'Go to Floor 1 ↓'}
          </button>
        )}

        <button
          type="button"
          onClick={onToggleDirectory}
          className="px-2.5 py-1.5 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60] font-pixel text-[9px] flex items-center gap-1"
        >
          <MapIcon className="w-3 h-3 text-[#8E6DE0]" /> Directory
        </button>

        <button
          type="button"
          onClick={onOpenBag}
          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#9B7EDE] text-white font-pixel text-[9px] flex items-center gap-1 shadow-sm"
        >
          <ShoppingBag className="w-3 h-3" /> Bag ({bagCount})
        </button>

        <button
          type="button"
          onClick={onToggleMusic}
          className={`px-2.5 py-1.5 rounded-xl border font-pixel text-[9px] flex items-center gap-1 ${
            isMusicPlaying
              ? 'bg-[#FFF0F7] border-[#FF6FAD] text-[#FF6FAD]'
              : 'bg-white border-gray-200 text-[#6A739C]'
          }`}
          title="Toggle Ambient Mall Music"
        >
          <Music className="w-3 h-3" /> {isMusicPlaying ? 'Music ON' : 'Music'}
        </button>

        <button
          type="button"
          onClick={onTakeMallPhoto}
          className="px-2.5 py-1.5 rounded-xl bg-white border border-[#FF9FCB]/60 text-[#303B60] font-pixel text-[9px] flex items-center gap-1"
        >
          <Camera className="w-3 h-3 text-[#FF6FAD]" /> Photo
        </button>

        <button
          type="button"
          onClick={onExitMall}
          className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white font-pixel text-[9px] flex items-center gap-1"
        >
          <LogOut className="w-3 h-3" /> Exit Mall
        </button>
      </div>

      {/* Collapsible Mall Directory Overlay */}
      {directoryOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#303B60]/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onToggleDirectory}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl p-5 space-y-4 text-[#303B60]"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-pixel text-sm text-[#FF6FAD]">
                  🛍️ DREAMLIGHT MALL DIRECTORY (7 STORES)
                </h3>
                <p className="text-xs text-[#6A739C]">
                  Click any store to walk straight inside — 100% Free Shopping ♡
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleDirectory}
                className="px-3 py-1.5 rounded-xl bg-white text-xs font-bold border border-[#FF9FCB]"
              >
                Close
              </button>
            </div>

            {([1, 2] as const).map((fl) => (
              <div key={fl} className="space-y-2">
                <p className="font-pixel text-[10px] text-[#5BA4E6]">
                  {fl === 1 ? 'FLOOR 1 · GRAND ATRIUM' : 'FLOOR 2 · UPPER SKYWALK GALLERY'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {MALL_STORES.filter((s) => s.floor === fl).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        onToggleDirectory();
                        onEnterStore(st.id);
                      }}
                      className="p-3 rounded-2xl bg-white/95 hover:bg-[#FFF0F7] border-2 border-white hover:border-[#FF9FCB] text-left flex items-center gap-3 transition shadow-sm"
                    >
                      <span className="text-2xl">{st.icon}</span>
                      <div className="min-w-0">
                        <p className="font-bold text-xs truncate">{st.name}</p>
                        <p className="text-[10px] text-[#6A739C] truncate">{st.tagline}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};
