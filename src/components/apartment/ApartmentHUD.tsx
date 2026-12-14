import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  CloudRain,
  Compass,
  Cpu,
  Download,
  Headphones,
  Layers,
  Map,
  Maximize2,
  Moon,
  Paintbrush,
  RefreshCw,
  Settings,
  ShoppingBag,
  Sun,
  Sunset,
  Zap,
} from 'lucide-react';
import { useApartment } from '../../context/ApartmentContext';
import { APARTMENT_ROOMS } from '../../data/apartmentData';
import { useCustomization } from '../../editor/CustomizationContext';
import { MobileActionControls } from '../../mobile/MobileActionControls';
import { useMobile } from '../../mobile/MobileContext';
import { VirtualJoystick } from '../../mobile/VirtualJoystick';
import { usePersonal } from '../../personal/PersonalContext';
import { RoomId } from '../../types/apartment';

const MINI_GRID: (RoomId | null)[][] = [
  ['laundry', 'bathroom', 'bedroom', 'wardrobe', 'beauty'],
  ['lounge', 'garden', 'study', 'living', 'developer'],
  ['guest-bedroom', 'gym', 'dining', 'kitchen', 'theatre'],
  ['balcony', 'rooftop', 'pool', 'exterior', 'city'],
];

interface ApartmentHUDProps {
  onInteractKey: () => void;
  onActionKey: () => void;
  onSetTouchDir: (dx: number, dy: number) => void;
  onSetTouchRun: (running: boolean) => void;
  viewMode: '2d' | 'isometric';
  onToggleViewMode: () => void;
}

export const ApartmentHUD: React.FC<ApartmentHUDProps> = ({
  onInteractKey,
  onActionKey,
  onSetTouchDir,
  onSetTouchRun,
  viewMode,
  onToggleViewMode,
}) => {
  const {
    state,
    activePanel,
    toasts,
    nearestDoor,
    nearestObject,
    approachAndUseDoor,
    setActivePanel,
    setTimeOfDay,
    toggleWeather,
    isMusicPlaying,
    selectedMapRoom,
    setSelectedMapRoom,
    fastTravelToRoom,
    navigateToRoom,
  } = useApartment();
  const { editMode, setEditMode, shopOpen, setShopOpen } = useCustomization();
  const { welcomeOpen } = usePersonal();
  const {
    settings: mobileSettings,
    shouldShowTouchControls,
    swUpdateReady,
    applySwUpdate,
    mobileHubOpen,
    setMobileHubOpen,
  } = useMobile();

  const [clock, setClock] = useState(() => new Date());
  const [minimapOpen, setMinimapOpen] = useState(state.currentRoom !== 'exterior');
  const [hoveredMiniRoom, setHoveredMiniRoom] = useState<RoomId | null>(null);
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);

  // Auto-collapse minimap on exterior entrance for a calm, uncluttered presentation
  useEffect(() => {
    if (state.currentRoom === 'exterior') {
      setMinimapOpen(false);
    }
  }, [state.currentRoom]);

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const isNight = state.timeOfDay === 'night';
  const timeStr = clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dayStr = clock.toLocaleDateString([], { weekday: 'short' });

  const pillClass = isNight
    ? 'bg-[#222848]/82 text-[#FFF8F5] backdrop-blur-md shadow-[0_4px_16px_rgba(12,16,38,0.35)]'
    : 'bg-[#FFF9F7]/85 text-[#303B60] backdrop-blur-md shadow-[0_4px_16px_rgba(148,132,190,0.16)]';

  const handleMinimapRoomClick = (rid: RoomId) => {
    if (rid === state.currentRoom) {
      setSelectedMapRoom(null);
      return;
    }
    setSelectedMapRoom(rid === selectedMapRoom ? null : rid);
  };

  const inspectRoomId = hoveredMiniRoom ?? selectedMapRoom ?? state.currentRoom;

  return (
    <>
      {/* MINIMAL, CALM PASTEL TOP NAVIGATION BAR (Safe-Area Aware) */}
      <header
        style={{
          top: 'calc(0.65rem + env(safe-area-inset-top, 0px))',
          left: 'calc(0.65rem + env(safe-area-inset-left, 0px))',
          right: 'calc(0.65rem + env(safe-area-inset-right, 0px))',
        }}
        className="fixed z-30 flex items-center justify-between gap-1.5 sm:gap-2 pointer-events-none"
      >
        {/* Left Essential Group: Dollhouse · Time & Day */}
        <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={onToggleViewMode}
            className={`h-9 px-2.5 sm:px-3 rounded-full flex items-center gap-1.5 text-xs font-semibold hover:brightness-98 transition ${
              viewMode === 'isometric'
                ? 'bg-gradient-to-r from-[#FF8EBF] to-[#B598F7] text-white shadow-sm'
                : pillClass
            }`}
            title={
              viewMode === 'isometric'
                ? 'Return to 2D Gameplay View'
                : "Open Sriya's Isometric Apartment Dollhouse"
            }
          >
            <Layers
              className={`w-3.5 h-3.5 ${
                viewMode === 'isometric' ? 'text-white' : 'text-[#FF6FAD]'
              }`}
            />
            <span className="hidden xs:inline sm:inline font-pixel text-[9px]">
              {viewMode === 'isometric' ? '2D View' : 'Dollhouse'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActivePanel('map')}
            className={`sm:hidden h-8 px-2.5 rounded-full flex items-center gap-1 text-[11px] font-bold ${pillClass}`}
            title="Open Floor Plan"
          >
            <span>{APARTMENT_ROOMS[state.currentRoom]?.icon}</span>
            <span className="font-pixel text-[8px] max-w-[92px] truncate">
              {APARTMENT_ROOMS[state.currentRoom]?.shortName}
            </span>
          </button>

          <div
            className={`hidden sm:flex h-9 items-center gap-1.5 px-3 rounded-full text-xs font-semibold ${pillClass}`}
            title="Current in-game time and day"
          >
            <span className="font-pixel text-[9px] text-[#FF6FAD]">{timeStr}</span>
            <span className="hidden md:inline opacity-55 text-[11px]">{dayStr}</span>
          </div>
        </div>

        {/* Right Essential Group: Day/Night & Weather · Edit Room · Decor · Explore City · Settings */}
        <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5 flex-wrap justify-end relative">
          {/* Weather & Day/Night Compact Pill (hidden on very narrow phones, accessible via Settings) */}
          <div className={`hidden sm:flex h-9 px-1 rounded-full items-center gap-0.5 ${pillClass}`}>
            {[
              { id: 'morning' as const, icon: <Sun className="w-3.5 h-3.5" />, label: 'Morning' },
              { id: 'evening' as const, icon: <Sunset className="w-3.5 h-3.5" />, label: 'Evening' },
              { id: 'night' as const, icon: <Moon className="w-3.5 h-3.5" />, label: 'Night' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setTimeOfDay(m.id)}
                title={`${m.label} lighting`}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                  state.timeOfDay === m.id
                    ? 'bg-[#FF8EBF] text-white'
                    : 'opacity-65 hover:opacity-100'
                }`}
              >
                {m.icon}
              </button>
            ))}
            <span className="w-px h-4 bg-current opacity-15 mx-0.5" />
            <button
              type="button"
              onClick={toggleWeather}
              title="Toggle Rainy Weather"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                state.weather === 'rain'
                  ? 'bg-[#75BDF5] text-white'
                  : 'opacity-65 hover:opacity-100'
              }`}
            >
              <CloudRain className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Edit Room */}
          <button
            type="button"
            onClick={() => setEditMode((v) => !v)}
            title="Edit Room (move, rotate & style furniture)"
            className={`h-9 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
              editMode ? 'bg-[#FF6FAD] text-white shadow-sm' : pillClass
            }`}
          >
            <Paintbrush className="w-3.5 h-3.5" />
            <span className="hidden lg:inline font-pixel text-[9px]">
              {editMode ? 'Done' : 'Edit Room'}
            </span>
          </button>

          {/* Furniture & Decor Showroom (100% Free Collection) */}
          <button
            type="button"
            onClick={() => setShopOpen(true)}
            title="Open Furniture & Decor Collection"
            className={`h-9 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${pillClass}`}
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#FF6FAD]" />
            <span className="hidden sm:inline font-pixel text-[9px]">Decor</span>
          </button>

          {/* Explore City */}
          <button
            type="button"
            onClick={() =>
              navigateToRoom(state.currentRoom === 'city' ? 'exterior' : 'city')
            }
            title={
              state.currentRoom === 'city'
                ? 'Return to APT #15 ♡ Entrance'
                : 'Explore Sriya’s Open City World'
            }
            className={`h-9 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
              state.currentRoom === 'city'
                ? 'bg-[#75BDF5] text-white shadow-sm'
                : pillClass
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-[#75BDF5]" />
            <span className="hidden md:inline font-pixel text-[9px]">
              {state.currentRoom === 'city' ? 'Home' : 'Explore City'}
            </span>
          </button>

          {/* Settings & Quick Tools Popover */}
          <button
            type="button"
            onClick={() => setSettingsMenuOpen((v) => !v)}
            title="Settings, Isometric Dollhouse, Music & World Tools"
            className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
              settingsMenuOpen ? 'bg-[#303B60] text-white' : pillClass
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>

          <AnimatePresence>
            {settingsMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className={`absolute top-11 right-0 w-52 p-2 rounded-2xl space-y-1 z-40 ${pillClass}`}
              >
                <div className="sm:hidden flex items-center justify-between gap-1 px-2 py-1.5 mb-1 rounded-xl bg-white/50 border border-current/10">
                  {[
                    { id: 'morning' as const, icon: <Sun className="w-3.5 h-3.5" />, label: 'Morning' },
                    { id: 'evening' as const, icon: <Sunset className="w-3.5 h-3.5" />, label: 'Evening' },
                    { id: 'night' as const, icon: <Moon className="w-3.5 h-3.5" />, label: 'Night' },
                  ].map((m) => (
                    <button
                      key={`mob-${m.id}`}
                      type="button"
                      onClick={() => setTimeOfDay(m.id)}
                      title={`${m.label} lighting`}
                      className={`flex-1 py-1 rounded-lg flex items-center justify-center ${
                        state.timeOfDay === m.id ? 'bg-[#FF8EBF] text-white' : 'opacity-70'
                      }`}
                    >
                      {m.icon}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={toggleWeather}
                    title="Toggle Rain"
                    className={`flex-1 py-1 rounded-lg flex items-center justify-center ${
                      state.weather === 'rain' ? 'bg-[#75BDF5] text-white' : 'opacity-70'
                    }`}
                  >
                    <CloudRain className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActivePanel('map');
                    setSettingsMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold hover:bg-[#FF9FCB]/20 flex items-center gap-2"
                >
                  <Map className="w-3.5 h-3.5 text-[#75BDF5]" />
                  <span>Full Floor Plan</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivePanel('music');
                    setSettingsMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold hover:bg-[#FF9FCB]/20 flex items-center gap-2"
                >
                  <Headphones className="w-3.5 h-3.5 text-[#FF6FAD]" />
                  <span>{isMusicPlaying ? 'Music Playing ♪' : 'Ambient Music'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivePanel('smart-home');
                    setSettingsMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold hover:bg-[#FF9FCB]/20 flex items-center gap-2"
                >
                  <Cpu className="w-3.5 h-3.5 text-[#75BDF5]" />
                  <span>Smart Home Modes</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileHubOpen(true);
                    setSettingsMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold hover:bg-[#FF9FCB]/20 flex items-center gap-2 text-[#FF6FAD] border-t border-current/10 pt-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Phone App, Touch &amp; Sync</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* SERVICE WORKER UPDATE NOTIFICATION PILL */}
      {swUpdateReady && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-40">
          <button
            type="button"
            onClick={applySwUpdate}
            className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[9px] shadow-lg flex items-center gap-1.5"
          >
            <RefreshCw className="w-3 h-3" /> App Update Ready · Tap to Refresh
          </button>
        </div>
      )}

      {/* SUBTLE FLOATING TOAST NOTIFICATIONS */}
      <div className="fixed top-14 right-3 z-30 flex flex-col gap-1.5 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 20, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 16, scale: 0.94 }}
              className={`px-3.5 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 ${pillClass}`}
            >
              <span>{t.emoji}</span>
              <span>{t.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* CLEAN COLLAPSIBLE FLOOR PLAN MINIMAP (BOTTOM-RIGHT) */}
      <aside
        aria-label="Apartment floor plan minimap"
        className="fixed bottom-3 right-3 z-30 hidden sm:block"
      >
        {!minimapOpen ? (
          <button
            type="button"
            onClick={() => setMinimapOpen(true)}
            className={`h-9 px-3.5 rounded-full flex items-center gap-2 text-xs font-semibold transition hover:scale-[1.02] ${pillClass}`}
            title="Show Apartment Minimap"
          >
            <Map className="w-3.5 h-3.5 text-[#FF6FAD]" />
            <span className="font-pixel text-[9px]">Floor Plan</span>
          </button>
        ) : (
          <div className={`p-2.5 rounded-2xl w-[192px] space-y-2 ${pillClass}`}>
            <div className="flex items-center justify-between px-0.5">
              <span className="font-pixel text-[8px] opacity-75 truncate">
                {APARTMENT_ROOMS[inspectRoomId]?.shortName ?? 'Floor Plan'}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActivePanel('map')}
                  className="p-1 rounded-lg hover:bg-[#FF9FCB]/20 opacity-75 hover:opacity-100"
                  title="Expand Full Floor Plan"
                >
                  <Maximize2 className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setMinimapOpen(false)}
                  className="p-1 rounded-lg hover:bg-[#FF9FCB]/20 opacity-75 hover:opacity-100"
                  title="Collapse Minimap"
                >
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1">
              {MINI_GRID.flat().map((rid, idx) => {
                if (!rid) return <div key={`m-empty-${idx}`} className="h-6" />;
                const r = APARTMENT_ROOMS[rid];
                const isCurrent = state.currentRoom === rid;
                const isSelected = selectedMapRoom === rid;

                return (
                  <button
                    key={rid}
                    type="button"
                    onClick={() => handleMinimapRoomClick(rid)}
                    onMouseEnter={() => setHoveredMiniRoom(rid)}
                    onMouseLeave={() => setHoveredMiniRoom(null)}
                    title={r.name}
                    className={`h-6 rounded-lg flex items-center justify-center text-[11px] transition ${
                      isCurrent
                        ? 'bg-[#FF8EBF] text-white shadow-sm'
                        : isSelected
                        ? 'bg-[#A8D8FF]/70 text-[#303B60]'
                        : isNight
                        ? 'bg-white/10 hover:bg-white/20'
                        : 'bg-white/70 hover:bg-[#FFEBF4]'
                    }`}
                  >
                    {r.icon}
                  </button>
                );
              })}
            </div>

            {/* Explicit optional Fast-Travel ONLY when user clicks a different room */}
            {selectedMapRoom && selectedMapRoom !== state.currentRoom && (
              <div className="pt-1.5 border-t border-current/10 flex items-center justify-between gap-1 text-[10px]">
                <span className="font-semibold truncate opacity-85">
                  {APARTMENT_ROOMS[selectedMapRoom].shortName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    fastTravelToRoom(selectedMapRoom);
                    setSelectedMapRoom(null);
                  }}
                  className="px-2 py-0.5 rounded-full bg-[#FF8EBF] text-white font-pixel text-[8px] flex items-center gap-0.5 shrink-0"
                  title="Optional instant fast travel"
                >
                  <Zap className="w-2.5 h-2.5" /> Go
                </button>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* MOBILE CONTEXTUAL DOOR ENTER / EXIT BUTTON (Always easy to tap near any door!) */}
      {shouldShowTouchControls &&
        !welcomeOpen &&
        activePanel === null &&
        !editMode &&
        !shopOpen &&
        !mobileHubOpen &&
        viewMode === '2d' &&
        state.currentRoom !== 'city' &&
        nearestDoor && (
          <div
            style={{
              bottom: 'calc(8.6rem + env(safe-area-inset-bottom, 0px))',
            }}
            className="fixed left-1/2 -translate-x-1/2 z-30 pointer-events-auto"
          >
            <button
              type="button"
              onClick={() => approachAndUseDoor(nearestDoor)}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FF6FAD] via-[#FF8EBF] to-[#9B7CF6] text-white border-2 border-white shadow-xl font-pixel text-[9px] flex items-center gap-1.5 active:scale-95 transition"
            >
              <span>
                {nearestDoor.side === 'bottom'
                  ? `EXIT → ${APARTMENT_ROOMS[nearestDoor.targetRoom]?.shortName.toUpperCase() ?? 'OUT'}`
                  : `ENTER ${APARTMENT_ROOMS[nearestDoor.targetRoom]?.shortName.toUpperCase() ?? ''} ♡`}
              </span>
            </button>
          </div>
        )}

      {/* MOBILE TOUCH CONTROLS OVERLAY (Virtual 360° Joystick + 5 Action Buttons) */}
      {shouldShowTouchControls &&
        !welcomeOpen &&
        activePanel === null &&
        !editMode &&
        !shopOpen &&
        !mobileHubOpen &&
        viewMode === '2d' &&
        state.currentRoom !== 'city' && (
          <div
            style={{
              bottom: 'calc(0.9rem + env(safe-area-inset-bottom, 0px))',
              left: 'calc(0.9rem + env(safe-area-inset-left, 0px))',
              right: 'calc(0.9rem + env(safe-area-inset-right, 0px))',
            }}
            className={`fixed z-30 flex items-end justify-between pointer-events-none ${
              mobileSettings.controlLayout === 'swapped' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div className="pointer-events-auto">
              <VirtualJoystick onVectorChange={onSetTouchDir} />
            </div>
            <div className="pointer-events-auto">
              <MobileActionControls
                onInteract={onInteractKey}
                onAction={onActionKey}
                onRunChange={onSetTouchRun}
                onOpenPhone={() => setActivePanel(activePanel === 'iphone' ? null : 'iphone')}
                onOpenInventory={() => setActivePanel('wardrobe')}
                interactLabel={
                  nearestDoor
                    ? nearestDoor.side === 'bottom'
                      ? 'Exit'
                      : 'Enter ♡'
                    : nearestObject
                      ? 'Use'
                      : 'Interact'
                }
              />
            </div>
          </div>
        )}
    </>
  );
};
