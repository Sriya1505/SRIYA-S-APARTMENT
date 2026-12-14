import React from 'react';
import { motion } from 'framer-motion';
import { useApartment } from '../context/ApartmentContext';
import { useCustomization } from '../editor/CustomizationContext';
import {
  CURTAIN_SWATCHES,
  GuestAmbienceMode,
  GuestCurtainColor,
  GuestRugColor,
  OPTIONAL_GUEST_PROFILES,
  RUG_SWATCHES,
  useGuestBedroom,
} from './GuestBedroomContext';

interface GuestHostingSystemProps {
  onClose: () => void;
}

const AMBIENCE_OPTIONS: { id: GuestAmbienceMode; label: string; icon: string }[] = [
  { id: 'off', label: 'Quiet', icon: '🔇' },
  { id: 'soft-chimes', label: 'Boutique Chimes', icon: '🎐' },
  { id: 'evening-lullaby', label: 'Warm Pad', icon: '🌙' },
  { id: 'rain-patio', label: 'Soft Rain', icon: '🌧️' },
];

export const GuestHostingSystem: React.FC<GuestHostingSystemProps> = ({ onClose }) => {
  const { pushToast, recordActivity, navigateToRoom } = useApartment();
  const { setEditMode } = useCustomization();
  const {
    guestState,
    prepChecklist,
    activeGuestProfile,
    toggleChandelier,
    toggleBedsideLamps,
    toggleFairyLights,
    toggleCurtains,
    toggleTv,
    setCurtainColor,
    setRugColor,
    setAmbienceMode,
    prepareFullGuestRoom,
    inviteGuest,
    setGuestActivity,
    dismissGuest,
  } = useGuestBedroom();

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
        className="w-full max-w-3xl max-h-[89dvh] overflow-y-auto rounded-3xl bg-[#FFF9FC] border-2 border-[#F5CBE0] shadow-2xl p-5 text-[#303B60]"
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#F4D9E8]">
          <div>
            <h2 className="font-pixel text-sm sm:text-base text-[#303B60]">
              🌸 Boutique Guest Suite & Optional Hosting
            </h2>
            <p className="text-xs text-[#6E779F] mt-0.5">
              Prepare the suite, customize curtains, rugs & lighting, or optionally invite a friend to stay.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-[#FFE6F2] hover:bg-[#FFD4E8] text-xs font-bold"
          >
            ✕ Close
          </button>
        </div>

        {/* 1. Boutique Room Preparation Checklist */}
        <div className="mt-4 p-4 rounded-2xl bg-white border border-[#F2DCE8]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div>
              <h3 className="text-xs font-bold text-[#303B60]">
                ✨ Guest Suite Preparation ({prepChecklist.completedCount}/{prepChecklist.totalCount} Ready)
              </h3>
              <p className="text-[11px] text-[#7A82A8]">
                Ensure the bedroom feels like a five-star pastel boutique hotel.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                prepareFullGuestRoom();
                pushToast('✨', 'Guest Bedroom is 100% boutique-hotel ready!');
                recordActivity('Prepared the Luxury Guest Bedroom');
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[#FF9FCB] hover:bg-[#FF85BE] text-white text-xs font-bold"
            >
              ✨ Prepare Full Suite
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {[
              { label: 'Bed Made', ok: prepChecklist.bedReady, icon: '🛏️' },
              { label: 'Cushions & Throw', ok: prepChecklist.cushionsReady, icon: '🎀' },
              { label: 'Fresh Flowers', ok: prepChecklist.flowersReady, icon: '💐' },
              { label: 'Tea & Welcome Tray', ok: prepChecklist.refreshmentsReady, icon: '🫖' },
              { label: 'Warm Lighting', ok: prepChecklist.lightingReady, icon: '💡' },
            ].map((item) => (
              <div
                key={item.label}
                className={`p-2 rounded-xl border text-center ${
                  item.ok
                    ? 'bg-[#ECFBF4] border-[#A8DEC5] text-[#2F6A50]'
                    : 'bg-[#FFF6FA] border-[#F2D8E6] text-[#847B9C]'
                }`}
              >
                <div className="text-base">{item.icon}</div>
                <div className="text-[11px] font-bold mt-0.5">{item.label}</div>
                <div className="text-[10px]">{item.ok ? 'Ready ✓' : 'Pending'}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. STRICTLY OPT-IN GUEST HOSTING */}
        <div className="mt-4 p-4 rounded-2xl bg-white border border-[#EDE2FF]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div>
              <h3 className="text-xs font-bold text-[#303B60]">
                💌 Optional Guest Hosting (Invite Only — Never Uninvited)
              </h3>
              <p className="text-[11px] text-[#7A82A8]">
                Guests only visit when you invite them. Total stays hosted: {guestState.hostedStaysCount}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigateToRoom('bathroom', { x: 720, y: 760 });
                pushToast('🛁', 'Stepped into the connected Luxury Bathroom');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#E8F4FF] hover:bg-[#D5ECFF] border border-[#B2D9FA] text-xs font-bold"
            >
              🛁 Connected Bathroom
            </button>
          </div>

          {activeGuestProfile && guestState.hostedGuest ? (
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF0F7] via-[#F7F1FF] to-[#EBF6FF] border border-[#E6CFEA]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg font-bold border-2 border-white shadow-sm"
                    style={{ backgroundColor: activeGuestProfile.outfitColor }}
                  >
                    🌸
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[#303B60]">
                      Hosting {activeGuestProfile.name} ({activeGuestProfile.title})
                    </div>
                    <div className="text-xs text-[#646D96]">{guestState.hostedGuest.moodNote}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    dismissGuest();
                    pushToast('👋', `${activeGuestProfile.name} thanked you for the lovely stay!`);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#FFE6F2] border border-[#F2C3DA] text-xs font-bold"
                >
                  👋 Say Goodbye
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => {
                    setGuestActivity('sitting');
                    pushToast('📖', `${activeGuestProfile.name} settled into the reading chair!`);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    guestState.hostedGuest.activity === 'sitting'
                      ? 'bg-[#FF9FCB] text-white border-[#FF6FAD]'
                      : 'bg-white border-[#E5D5F0]'
                  }`}
                >
                  📖 Sit in Reading Chair
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGuestActivity('relaxing');
                    pushToast('🫖', `${activeGuestProfile.name} is relaxing by the hospitality bar!`);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    guestState.hostedGuest.activity === 'relaxing'
                      ? 'bg-[#FF9FCB] text-white border-[#FF6FAD]'
                      : 'bg-white border-[#E5D5F0]'
                  }`}
                >
                  🫖 Relax with Tea
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGuestActivity('sleeping');
                    pushToast('💤', `${activeGuestProfile.name} tucked into the king guest bed for a nap!`);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    guestState.hostedGuest.activity === 'sleeping'
                      ? 'bg-[#A88BFF] text-white border-[#8E6EF2]'
                      : 'bg-white border-[#E5D5F0]'
                  }`}
                >
                  💤 Rest in King Bed
                </button>
              </div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-2.5">
              {OPTIONAL_GUEST_PROFILES.map((profile) => (
                <div
                  key={profile.id}
                  className="flex items-center justify-between gap-2.5 p-3 rounded-2xl bg-[#FFFBFD] border border-[#F0E1F2]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-9 h-9 rounded-xl shrink-0 border-2 border-white shadow-sm flex items-center justify-center text-sm"
                      style={{ backgroundColor: profile.outfitColor }}
                    >
                      ✨
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">
                        {profile.name}{' '}
                        <span className="font-normal text-[#7E86AC]">· {profile.title}</span>
                      </div>
                      <div className="text-[11px] text-[#7A82A8] truncate">{profile.bio}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const res = inviteGuest(profile.id);
                      pushToast('💌', res.message);
                      recordActivity(`Hosted ${profile.name} in the Guest Bedroom`);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#FFE6F2] hover:bg-[#FFD3E7] border border-[#F5B9D6] text-xs font-bold shrink-0"
                  >
                    Invite
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Atmosphere, Lighting, Curtains, Rug & Edit Room Mode */}
        <div className="mt-4 p-4 rounded-2xl bg-white border border-[#F2DCE8] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-[#303B60]">
              🎨 Lighting, Curtains, Rug & Full Room Customization
            </h3>
            <button
              type="button"
              onClick={() => {
                onClose();
                setEditMode(true);
                pushToast('🛠️', 'Opened Edit Room Mode — customize wallpaper, flooring & furniture!');
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[#CDBBFF] hover:bg-[#BCA5FF] text-xs font-bold"
            >
              🛠️ Open Edit Room Mode
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={toggleChandelier}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                guestState.chandelierOn ? 'bg-[#FFF5D9] border-[#F0D391]' : 'bg-white border-[#E4DCEB]'
              }`}
            >
              💎 Chandelier: {guestState.chandelierOn ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={toggleBedsideLamps}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                guestState.bedsideLampsOn ? 'bg-[#FFF0F7] border-[#F5B8D5]' : 'bg-white border-[#E4DCEB]'
              }`}
            >
              💡 Bedside Lamps: {guestState.bedsideLampsOn ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={toggleFairyLights}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                guestState.fairyLightsOn ? 'bg-[#F4EDFF] border-[#CDBBFF]' : 'bg-white border-[#E4DCEB]'
              }`}
            >
              ✨ Fairy Lights: {guestState.fairyLightsOn ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={toggleCurtains}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border bg-[#EBF6FF] border-[#B8DCFA]"
            >
              🪟 Curtains: {guestState.curtainsOpen ? 'Open' : 'Drawn'}
            </button>
            <button
              type="button"
              onClick={toggleTv}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border bg-[#F6F1FF] border-[#D8C8FF]"
            >
              📺 Smart TV: {guestState.tvOn ? 'ON' : 'Standby'}
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] font-bold text-[#626A92] mb-1.5">Curtain Fabric</p>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(CURTAIN_SWATCHES) as GuestCurtainColor[]).map((key) => {
                  const sw = CURTAIN_SWATCHES[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCurtainColor(key)}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
                        guestState.curtainColor === key
                          ? 'border-[#FF6FAD] bg-[#FFF0F7]'
                          : 'border-[#E9DCE6] bg-white'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/15"
                        style={{ backgroundColor: sw.main }}
                      />
                      {sw.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold text-[#626A92] mb-1.5">Fluffy Floor Rug</p>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(RUG_SWATCHES) as GuestRugColor[]).map((key) => {
                  const sw = RUG_SWATCHES[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setRugColor(key)}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
                        guestState.rugColor === key
                          ? 'border-[#FF6FAD] bg-[#FFF0F7]'
                          : 'border-[#E9DCE6] bg-white'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/15"
                        style={{ backgroundColor: sw.outer }}
                      />
                      {sw.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Optional Gentle Room Ambience Sound */}
          <div>
            <p className="text-[11px] font-bold text-[#626A92] mb-1.5">
              🎵 Optional Room Ambience Sound (Web Audio)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {AMBIENCE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setAmbienceMode(opt.id);
                    pushToast(opt.icon, `Guest Suite ambience: ${opt.label}`);
                  }}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold border ${
                    guestState.ambienceMode === opt.id
                      ? 'bg-[#FF9FCB] text-white border-[#FF6FAD]'
                      : 'bg-white border-[#E8DCE8]'
                  }`}
                >
                  {opt.icon} {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
