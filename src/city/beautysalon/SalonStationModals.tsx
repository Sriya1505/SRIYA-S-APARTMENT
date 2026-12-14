import React, { useState } from 'react';
import {
  CalendarCheck,
  Check,
  Coffee,
  Droplets,
  Heart,
  Palette,
  Receipt,
  Scissors,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CharacterSpriteHtml } from '../../character/CharacterSprite';
import {
  CharacterAppearance,
  CharacterMakeupState,
  HAIR_COLOR_PALETTES,
  HAIRSTYLE_OPTIONS,
  HairColorId,
  HairstyleId,
} from '../../character/characterTypes';
import { PixelBeautySprite } from './PixelBeautyArt';
import {
  BLUSH_SHADES,
  EYESHADOW_SHADES,
  LIPSTICK_SHADES,
  NAIL_ART_DESIGNS,
  NAIL_POLISH_SHADES,
  SALON_BOUTIQUE_PRODUCTS,
  SALON_SERVICES,
  SKINCARE_ROUTINE_STEPS,
  SalonBoutiqueProduct,
  SalonServiceCategory,
  SalonServiceDef,
  SavedSalonMakeupLook,
  VelvetSalonPersistedState,
} from './beautySalonData';

export type SalonModalTab = 'reception' | 'hair' | 'makeup' | 'skincare' | 'nails' | 'boutique';

interface SalonStationModalsProps {
  initialTab: SalonModalTab;
  appearance: CharacterAppearance;
  state: VelvetSalonPersistedState;
  basket: Record<string, number>;
  onBookService: (service: SalonServiceDef, customHair?: { hairstyle: HairstyleId; hairColor: HairColorId }) => boolean;
  onServeLoungeDrink: (drinkName: string) => void;
  onApplyMakeup: (makeup: CharacterMakeupState, saveLook?: Omit<SavedSalonMakeupLook, 'id' | 'createdAt'>) => void;
  onCompleteSkincareStep: (stepLabel: string, allDone: boolean) => void;
  onApplyNails: (
    polishHex: string,
    polishName: string,
    designName: string,
    treatmentType: 'Manicure' | 'Pedicure' | 'Mani + Pedi Spa',
    saveStyleName?: string
  ) => boolean;
  onAdjustBasket: (productId: string, delta: number) => void;
  onConfirmBoutiqueCheckout: () => boolean;
  onClose: () => void;
}

const SERVICE_CATEGORIES: SalonServiceCategory[] = [
  'Hair Services',
  'Makeup Services',
  'Skincare & Facials',
  'Manicure & Pedicure',
  'Hair Spa',
  'Relaxation Treatments',
];

export const SalonStationModals: React.FC<SalonStationModalsProps> = ({
  initialTab,
  appearance,
  state,
  basket,
  onBookService,
  onServeLoungeDrink,
  onApplyMakeup,
  onCompleteSkincareStep,
  onApplyNails,
  onAdjustBasket,
  onConfirmBoutiqueCheckout,
  onClose,
}) => {
  const [tab, setTab] = useState<SalonModalTab>(initialTab);

  // Reception booking
  const [serviceCat, setServiceCat] = useState<SalonServiceCategory>('Hair Services');
  const [pendingService, setPendingService] = useState<SalonServiceDef | null>(null);

  // Hair Studio state
  const [draftHairstyle, setDraftHairstyle] = useState<HairstyleId>(appearance.hairstyle);
  const [draftHairColor, setDraftHairColor] = useState<HairColorId>(appearance.hairColor);
  const [selectedHairServiceId, setSelectedHairServiceId] = useState<string>('sv-blowdry');
  const [confirmHairOpen, setConfirmHairOpen] = useState(false);

  // Makeup Studio state
  const [draftMakeup, setDraftMakeup] = useState<CharacterMakeupState>(appearance.makeup ?? {});
  const [makeupIntensity, setMakeupIntensity] = useState<'Soft' | 'Medium' | 'Glam'>('Medium');
  const [lookName, setLookName] = useState('Parisian Rose Glow');

  // Skincare 7-Step Routine
  const [doneSkinSteps, setDoneSkinSteps] = useState<string[]>([]);

  // Nail Lounge state
  const [selectedPolish, setSelectedPolish] = useState(NAIL_POLISH_SHADES[0]);
  const [selectedDesign, setSelectedDesign] = useState(NAIL_ART_DESIGNS[0]);
  const [nailTreatment, setNailTreatment] = useState<'Manicure' | 'Pedicure' | 'Mani + Pedi Spa'>('Manicure');
  const [nailStyleName, setNailStyleName] = useState('Sakura Pearl Gel');
  const [uvCuring, setUvCuring] = useState(false);
  const [confirmNailOpen, setConfirmNailOpen] = useState(false);

  // Boutique Checkout confirm
  const [confirmBoutiqueOpen, setConfirmBoutiqueOpen] = useState(false);

  const basketItems = Object.entries(basket)
    .filter(([, q]) => q > 0)
    .map(([id, qty]) => ({ product: SALON_BOUTIQUE_PRODUCTS.find((p) => p.id === id)!, qty }))
    .filter((x) => Boolean(x.product));
  const basketCount = basketItems.reduce((s, i) => s + i.qty, 0);

  const hairServices = SALON_SERVICES.filter(
    (s) => s.category === 'Hair Services' || s.category === 'Hair Spa'
  );
  const activeHairService =
    hairServices.find((s) => s.id === selectedHairServiceId) ?? hairServices[0];

  const previewAppearance: CharacterAppearance = {
    ...appearance,
    hairstyle: tab === 'hair' ? draftHairstyle : appearance.hairstyle,
    hairColor: tab === 'hair' ? draftHairColor : appearance.hairColor,
    makeup: tab === 'makeup' ? draftMakeup : tab === 'nails' ? { ...(appearance.makeup ?? {}), nailColor: selectedPolish.hex } : appearance.makeup,
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#263052]/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF4F8] to-[#F8F3FF] border-2 border-[#DFC088] shadow-2xl overflow-hidden flex flex-col text-[#263052]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFE5F1] via-[#FFF6EB] to-[#F0E8FF] border-b border-[#DFC088]/60 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm text-[#C8437C]">✦ LUXURY SALON ♡ · FIVE-STAR BEAUTY &amp; SPA ✦</h2>
            <p className="text-[11px] text-[#5B6488]">
              Korean Beauty Studio · Dubai Wellness Lounge · Parisian Styling Atelier · 100% Free
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white border border-[#DFC088] text-xs font-bold text-[#C8437C]">
              COMPLIMENTARY ♡
            </span>
            <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white border border-[#F2C7DB]" aria-label="Close Luxury Salon">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 6 Station Tabs */}
        <div className="px-4 py-2 bg-white/85 border-b border-[#F2DCE8] flex flex-wrap gap-1.5">
          {[
            { id: 'reception' as const, label: 'Reception & Booking', icon: <CalendarCheck className="w-3.5 h-3.5" /> },
            { id: 'hair' as const, label: 'Hair Studio (10)', icon: <Scissors className="w-3.5 h-3.5" /> },
            { id: 'makeup' as const, label: 'Makeup Vanity', icon: <Palette className="w-3.5 h-3.5" /> },
            { id: 'skincare' as const, label: 'Skincare Spa (7)', icon: <Droplets className="w-3.5 h-3.5" /> },
            { id: 'nails' as const, label: 'Nail Art Lounge', icon: <Sparkles className="w-3.5 h-3.5" /> },
            { id: 'boutique' as const, label: `Boutique (${basketCount})`, icon: <ShoppingBag className="w-3.5 h-3.5" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl font-pixel text-[8px] flex items-center gap-1.5 ${
                tab === t.id ? 'bg-[#E8669E] text-white' : 'bg-white border border-[#EFE0EC] text-[#5B6488]'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* TAB 1: RECEPTION & APPOINTMENT BOOKING */}
          {tab === 'reception' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF6EB] to-[#FFF0F7] border border-[#DFC088] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-pixel text-[9px] text-[#9E7835]">☕ COMPLIMENTARY VELVET LOUNGE REFRESHMENTS</p>
                  <p className="text-xs text-[#5B6488]">Enjoy luxury beverage service while Receptionist Sofia prepares your treatment suite!</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['Rose Petal Latte', 'Chamomile Spa Tea', 'Cucumber Mint Water'].map((dr) => (
                    <button
                      key={dr}
                      type="button"
                      onClick={() => onServeLoungeDrink(dr)}
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-[#DFC088] text-[10px] font-bold flex items-center gap-1 hover:bg-[#FFF0F7]"
                    >
                      <Coffee className="w-3 h-3 text-[#C99438]" /> {dr}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {SERVICE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setServiceCat(cat)}
                    className={`px-3 py-1.5 rounded-full text-[10px] font-bold border ${
                      serviceCat === cat ? 'bg-[#263052] text-white border-[#263052]' : 'bg-white border-[#ECE0EA]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {pendingService && (
                <div className="p-3.5 rounded-2xl bg-[#FFF6EB] border-2 border-[#DFC088] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold">
                      Confirm Appointment: <strong>{pendingService.name}</strong> (FREE · {pendingService.durationLabel})
                    </p>
                    <p className="text-[11px] text-[#6E5329]">
                      Sriya will physically walk to the <strong>{pendingService.stationId.replace('-', ' ')}</strong> station &amp; enjoy the full animated treatment!
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (onBookService(pendingService)) {
                          setPendingService(null);
                          onClose();
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[8px] flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> CONFIRM &amp; BEGIN FREE
                    </button>
                    <button type="button" onClick={() => setPendingService(null)} className="px-3 py-2 rounded-xl bg-white border text-xs font-bold">Cancel</button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {SALON_SERVICES.filter((s) => s.category === serviceCat).map((sv) => (
                  <div key={sv.id} className="p-3.5 rounded-2xl bg-white border border-[#F0DCE8] flex flex-col justify-between gap-2.5 shadow-sm">
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-pixel text-[7.5px] px-2 py-0.5 rounded-md bg-[#FFF0F7] text-[#C8437C]">
                          {sv.durationLabel.toUpperCase()}
                        </span>
                        <span className="text-[10px] font-bold text-[#7A82A3] capitalize">
                          {sv.stationId.replace('-', ' ')}
                        </span>
                      </div>
                      <p className="font-bold text-xs mt-1.5">{sv.name}</p>
                      <p className="text-[11px] text-[#5B6488] mt-0.5">{sv.description}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#F6EAF0]">
                      <span className="font-pixel text-[8px] text-[#3F9B66]">FREE ♡</span>
                      <button
                        type="button"
                        onClick={() => setPendingService(sv)}
                        className="px-3 py-1.5 rounded-xl bg-[#E8669E] text-white font-pixel text-[8px]"
                      >
                        BOOK FREE
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: PREMIUM HAIR STYLING & HAIR WASH STUDIO */}
          {tab === 'hair' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 space-y-3">
                <div className="p-3.5 rounded-2xl bg-white border border-[#F0DCE8]">
                  <p className="font-pixel text-[8.5px] text-[#E8669E] mb-2">1. SELECT SALON HAIR SERVICE (ALL 10 SERVICES)</p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {hairServices.map((hs) => (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => {
                          setSelectedHairServiceId(hs.id);
                          if (hs.resultHairstyle) setDraftHairstyle(hs.resultHairstyle);
                        }}
                        className={`p-2 rounded-xl border text-left transition ${
                          selectedHairServiceId === hs.id ? 'bg-[#FFF0F7] border-[#E8669E]' : 'bg-[#FFFDF9] border-[#EFE3E9]'
                        }`}
                      >
                        <p className="font-bold text-[10px] leading-tight">{hs.name}</p>
                        <p className="text-[9px] font-bold text-[#3F9B66] mt-0.5">FREE ♡</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#F0DCE8]">
                  <p className="font-pixel text-[8.5px] text-[#E8669E] mb-2">2. CUSTOMIZE HAIRSTYLE &amp; HAIR COLOR</p>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {HAIRSTYLE_OPTIONS.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => setDraftHairstyle(h.id)}
                        className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${
                          draftHairstyle === h.id ? 'bg-[#263052] text-white border-[#263052]' : 'bg-white border-[#E9DCE4]'
                        }`}
                      >
                        {h.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(HAIR_COLOR_PALETTES) as HairColorId[]).map((cid) => (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => setDraftHairColor(cid)}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border flex items-center gap-1.5 ${
                          draftHairColor === cid ? 'bg-[#FFF0F7] border-[#E8669E]' : 'bg-white border-[#E9DCE4]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#263052]/30"
                          style={{ backgroundColor: HAIR_COLOR_PALETTES[cid].main }}
                        />
                        {cid.replace('-', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 p-4 rounded-3xl bg-gradient-to-b from-[#FFFDF9] to-[#FFF2F8] border-2 border-[#DFC088] flex flex-col items-center justify-between text-center">
                <span className="font-pixel text-[8px] px-2.5 py-1 rounded-full bg-white border border-[#DFC088]">
                  ✨ ILLUMINATED MIRROR PREVIEW
                </span>
                <div className="my-2">
                  <CharacterSpriteHtml
                    appearance={previewAppearance}
                    animState="DYSON_STYLING"
                    direction="front"
                    frame={0}
                    scale={3}
                  />
                </div>
                <p className="font-bold text-xs">{activeHairService.name}</p>
                <p className="text-[10px] text-[#5B6488]">{activeHairService.description}</p>
                <div className="w-full mt-3">
                  {!confirmHairOpen ? (
                    <button
                      type="button"
                      onClick={() => setConfirmHairOpen(true)}
                      className="w-full py-2.5 rounded-2xl bg-[#E8669E] text-white font-pixel text-[9px]"
                    >
                      BEGIN FREE TREATMENT ♡
                    </button>
                  ) : (
                    <div className="p-2.5 rounded-xl bg-[#FFF6EB] border border-[#DFC088] space-y-2">
                      <p className="text-[10px] font-bold">Begin complimentary <strong>{activeHairService.name}</strong>?</p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (onBookService(activeHairService, { hairstyle: draftHairstyle, hairColor: draftHairColor })) {
                              setConfirmHairOpen(false);
                              onClose();
                            }
                          }}
                          className="flex-1 py-1.5 rounded-lg bg-[#58C482] text-white font-pixel text-[8px]"
                        >
                          CONFIRM
                        </button>
                        <button type="button" onClick={() => setConfirmHairOpen(false)} className="px-2.5 py-1.5 rounded-lg bg-white border text-[10px] font-bold">Cancel</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LUXURY MAKEUP STUDIO */}
          {tab === 'makeup' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 space-y-3">
                <div className="p-3.5 rounded-2xl bg-white border border-[#F0DCE8] grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="font-pixel text-[8px] text-[#E8669E] mb-1.5">LIPSTICK SHADE</p>
                    <div className="flex flex-wrap gap-1.5">
                      {LIPSTICK_SHADES.map((l) => (
                        <button
                          key={l.name}
                          type="button"
                          onClick={() => setDraftMakeup((m) => ({ ...m, lipColor: l.hex, lipGloss: true }))}
                          className={`px-2 py-1 rounded-xl text-[10px] font-bold border flex items-center gap-1 ${
                            draftMakeup.lipColor === l.hex ? 'border-[#263052] bg-[#FFF0F7]' : 'bg-white'
                          }`}
                        >
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: l.hex }} /> {l.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-pixel text-[8px] text-[#E8669E] mb-1.5">BLUSH &amp; HIGHLIGHTER</p>
                    <div className="flex flex-wrap gap-1.5">
                      {BLUSH_SHADES.map((b) => (
                        <button
                          key={b.name}
                          type="button"
                          onClick={() => setDraftMakeup((m) => ({ ...m, blushColor: b.hex, highlighterColor: '#FFF3D1' }))}
                          className={`px-2 py-1 rounded-xl text-[10px] font-bold border flex items-center gap-1 ${
                            draftMakeup.blushColor === b.hex ? 'border-[#263052] bg-[#FFF0F7]' : 'bg-white'
                          }`}
                        >
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: b.hex }} /> {b.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#F0DCE8] grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="font-pixel text-[8px] text-[#7D63C8] mb-1.5">EYESHADOW PALETTE</p>
                    <div className="flex flex-wrap gap-1.5">
                      {EYESHADOW_SHADES.map((e) => (
                        <button
                          key={e.name}
                          type="button"
                          onClick={() => setDraftMakeup((m) => ({ ...m, eyeshadowColor: e.hex, mascara: true }))}
                          className={`px-2 py-1 rounded-xl text-[10px] font-bold border flex items-center gap-1 ${
                            draftMakeup.eyeshadowColor === e.hex ? 'border-[#263052] bg-[#F5EEFF]' : 'bg-white'
                          }`}
                        >
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: e.hex }} /> {e.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-pixel text-[8px] text-[#7D63C8] mb-1.5">EYELINER &amp; INTENSITY</p>
                    <div className="flex gap-1.5 mb-2">
                      {(['none', 'classic', 'winged'] as const).map((el) => (
                        <button
                          key={el}
                          type="button"
                          onClick={() => setDraftMakeup((m) => ({ ...m, eyelinerStyle: el, foundationGlow: true, concealer: true }))}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border capitalize ${
                            (draftMakeup.eyelinerStyle ?? 'none') === el ? 'bg-[#263052] text-white' : 'bg-white'
                          }`}
                        >
                          {el}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-1.5">
                      {(['Soft', 'Medium', 'Glam'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => {
                            setMakeupIntensity(lvl);
                            setDraftMakeup((m) => ({ ...m, foundationGlow: true, concealer: lvl !== 'Soft', mascara: lvl !== 'Soft' }));
                          }}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border ${
                            makeupIntensity === lvl ? 'bg-[#E8669E] text-white' : 'bg-white'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Saved Favorite Makeup Looks */}
                {state.savedMakeupLooks.length > 0 && (
                  <div className="p-3 rounded-2xl bg-white border border-[#F0DCE8]">
                    <p className="font-pixel text-[8px] text-[#5B6488] mb-1.5">💖 SAVED FAVORITE MAKEUP LOOKS</p>
                    <div className="flex flex-wrap gap-1.5">
                      {state.savedMakeupLooks.map((lk) => (
                        <button
                          key={lk.id}
                          type="button"
                          onClick={() => {
                            setDraftMakeup(lk.makeup);
                            setMakeupIntensity(lk.intensity);
                          }}
                          className="px-2.5 py-1 rounded-xl bg-[#FFF0F7] border border-[#FFADD1] text-[10px] font-bold"
                        >
                          {lk.name} ({lk.intensity})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 p-4 rounded-3xl bg-gradient-to-b from-[#FFFDF9] to-[#FFF2F8] border-2 border-[#DFC088] flex flex-col items-center justify-between text-center gap-2">
                <span className="font-pixel text-[8px] px-2.5 py-1 rounded-full bg-white border border-[#DFC088]">
                  💡 HOLLYWOOD VANITY MIRROR
                </span>
                <CharacterSpriteHtml appearance={previewAppearance} animState="APPLYING_MAKEUP" direction="front" frame={0} scale={3} />
                <input
                  type="text"
                  value={lookName}
                  onChange={(e) => setLookName(e.target.value)}
                  placeholder="Name this favorite look..."
                  className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#DFC088] text-xs font-bold text-center outline-none"
                />
                <div className="w-full space-y-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onApplyMakeup(draftMakeup, {
                        name: lookName.trim() || 'Velvet Look',
                        intensity: makeupIntensity,
                        makeup: draftMakeup,
                      })
                    }
                    className="w-full py-2.5 rounded-xl bg-[#E8669E] text-white font-pixel text-[8px] flex items-center justify-center gap-1"
                  >
                    <Heart className="w-3.5 h-3.5" /> APPLY TO SRIYA &amp; SAVE LOOK
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const clean: CharacterMakeupState = { nailColor: appearance.makeup?.nailColor ?? null };
                      setDraftMakeup(clean);
                      onApplyMakeup(clean);
                    }}
                    className="w-full py-1.5 rounded-xl bg-white border text-[10px] font-bold text-[#6A739C]"
                  >
                    Remove Makeup (Bare Fresh Face)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SKINCARE & FACIAL SPA ROOM (7 ROUTINE STEPS) */}
          {tab === 'skincare' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#EDFFF4] via-[#FFFDF9] to-[#F5EEFF] border border-[#CBEBD6] flex items-center justify-between">
                <div>
                  <p className="font-pixel text-[9px] text-[#3F9B66]">🧖‍♀️ 7-STEP LUXURY KOREAN FACIAL SPA ROUTINE</p>
                  <p className="text-xs text-[#5B6488]">Perform each treatment step on the plush facial bed with steamer, sheet mask, jade roller &amp; gua sha!</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-white border border-[#58C482] font-bold text-xs text-[#3F9B66]">
                  {doneSkinSteps.length} / {SKINCARE_ROUTINE_STEPS.length} Complete
                </span>
              </div>

              <div className="w-full h-3 rounded-full bg-[#EAF4EE] overflow-hidden border border-[#CBEBD6]">
                <div
                  className="h-full bg-gradient-to-r from-[#58C482] to-[#FF85B8] transition-all duration-300"
                  style={{ width: `${(doneSkinSteps.length / SKINCARE_ROUTINE_STEPS.length) * 100}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {SKINCARE_ROUTINE_STEPS.map((st) => {
                  const done = doneSkinSteps.includes(st.id);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        if (done) return;
                        const next = [...doneSkinSteps, st.id];
                        setDoneSkinSteps(next);
                        onCompleteSkincareStep(st.label, next.length === SKINCARE_ROUTINE_STEPS.length);
                      }}
                      className={`p-3.5 rounded-2xl border-2 text-left transition ${
                        done ? 'bg-[#EDFFF4] border-[#58C482]' : 'bg-white border-[#EFE0EC] hover:border-[#8EEBC6]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-pixel text-[8px] text-[#3F9B66]">{st.tool.toUpperCase()}</span>
                        {done && <Check className="w-4 h-4 text-[#58C482]" />}
                      </div>
                      <p className="font-bold text-xs mt-1">{st.label}</p>
                      <p className="text-[11px] text-[#5B6488] mt-0.5">{st.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: NAIL ART & MANICURE/PEDICURE LOUNGE */}
          {tab === 'nails' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 space-y-3">
                <div className="p-3.5 rounded-2xl bg-white border border-[#F0DCE8]">
                  <p className="font-pixel text-[8.5px] text-[#E8669E] mb-2">1. CHOOSE GEL POLISH SHADE</p>
                  <div className="flex flex-wrap gap-2">
                    {NAIL_POLISH_SHADES.map((sh) => (
                      <button
                        key={sh.name}
                        type="button"
                        onClick={() => setSelectedPolish(sh)}
                        className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border flex items-center gap-1.5 ${
                          selectedPolish.name === sh.name ? 'bg-[#FFF0F7] border-[#E8669E]' : 'bg-white'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full border border-[#263052]/30" style={{ backgroundColor: sh.hex }} />
                        {sh.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#F0DCE8]">
                  <p className="font-pixel text-[8.5px] text-[#E8669E] mb-2">2. SELECT NAIL ART DESIGN &amp; TREATMENT</p>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {NAIL_ART_DESIGNS.map((des) => (
                      <button
                        key={des}
                        type="button"
                        onClick={() => setSelectedDesign(des)}
                        className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${
                          selectedDesign === des ? 'bg-[#263052] text-white' : 'bg-white'
                        }`}
                      >
                        {des}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Manicure', 'Pedicure', 'Mani + Pedi Spa'] as const).map((tr) => (
                      <button
                        key={tr}
                        type="button"
                        onClick={() => setNailTreatment(tr)}
                        className={`py-2 rounded-xl text-[10px] font-bold border ${
                          nailTreatment === tr ? 'bg-[#FFF0F7] border-[#E8669E]' : 'bg-white'
                        }`}
                      >
                        {tr}
                      </button>
                    ))}
                  </div>
                </div>

                {state.savedNailStyles.length > 0 && (
                  <div className="p-3 rounded-2xl bg-white border border-[#F0DCE8]">
                    <p className="font-pixel text-[8px] text-[#5B6488] mb-1.5">💅 SAVED FAVORITE NAIL STYLES</p>
                    <div className="flex flex-wrap gap-1.5">
                      {state.savedNailStyles.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            setSelectedPolish({ name: st.polishName, hex: st.polishHex });
                            setSelectedDesign(st.designName);
                          }}
                          className="px-2.5 py-1 rounded-xl bg-[#FFF0F7] border border-[#FFADD1] text-[10px] font-bold flex items-center gap-1"
                        >
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: st.polishHex }} /> {st.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 p-4 rounded-3xl bg-gradient-to-b from-[#FFFDF9] to-[#FFF2F8] border-2 border-[#DFC088] flex flex-col items-center text-center gap-2.5">
                <span className="font-pixel text-[8px] px-2.5 py-1 rounded-full bg-white border border-[#DFC088]">
                  💅 UV NAIL LAMP STUDIO PREVIEW
                </span>
                {/* Stylized 5-nail glossy gel swatch preview */}
                <div className={`flex items-end gap-2 my-3 px-5 py-4 rounded-2xl border-2 ${uvCuring ? 'bg-[#EDE3FF] border-[#9B7FE6] animate-pulse' : 'bg-white border-[#F2DCE6]'}`}>
                  {[28, 36, 40, 36, 26].map((h, i) => (
                    <div
                      key={i}
                      style={{ height: h, backgroundColor: selectedPolish.hex }}
                      className="w-6 rounded-t-full rounded-b-md border-2 border-[#263052] flex items-start justify-center pt-1 shadow-sm"
                    >
                      <span className="w-2 h-2 rounded-full bg-white/75" />
                    </div>
                  ))}
                </div>
                <p className="font-bold text-xs">{selectedPolish.name} · {selectedDesign}</p>
                <input
                  type="text"
                  value={nailStyleName}
                  onChange={(e) => setNailStyleName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#DFC088] text-xs font-bold text-center outline-none"
                />
                {!confirmNailOpen ? (
                  <button
                    type="button"
                    onClick={() => setConfirmNailOpen(true)}
                    className="w-full py-2.5 rounded-2xl bg-[#E8669E] text-white font-pixel text-[9px]"
                  >
                    CURE UNDER UV LAMP &amp; SAVE FREE ♡
                  </button>
                ) : (
                  <div className="w-full p-2.5 rounded-xl bg-[#FFF6EB] border border-[#DFC088] space-y-2">
                    <p className="text-[10px] font-bold">Begin complimentary <strong>{nailTreatment}</strong>?</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setUvCuring(true);
                          window.setTimeout(() => {
                            onApplyNails(selectedPolish.hex, selectedPolish.name, selectedDesign, nailTreatment, nailStyleName);
                            setUvCuring(false);
                            setConfirmNailOpen(false);
                          }, 700);
                        }}
                        className="flex-1 py-1.5 rounded-lg bg-[#58C482] text-white font-pixel text-[8px]"
                      >
                        CONFIRM FREE
                      </button>
                      <button type="button" onClick={() => setConfirmNailOpen(false)} className="px-2.5 py-1.5 rounded-lg bg-white border text-[10px] font-bold">Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: LUXURY HAIR & BEAUTY PRODUCT BOUTIQUE + EMPTY-START RECEIPTS */}
          {tab === 'boutique' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SALON_BOUTIQUE_PRODUCTS.map((prod: SalonBoutiqueProduct) => {
                  const qty = basket[prod.id] ?? 0;
                  return (
                    <div key={prod.id} className="p-3 rounded-2xl bg-white border border-[#F0DCE8] flex flex-col justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <div className="w-12 h-12 rounded-2xl bg-[#FFF7FB] border border-[#F6DCE8] flex items-center justify-center shrink-0">
                          <PixelBeautySprite kind={prod.sprite} color={prod.colorHex} accent={prod.accentHex} size={38} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[9px] font-pixel text-[#C8437C]">{prod.category.toUpperCase()}</p>
                          <p className="font-bold text-xs leading-tight">{prod.name}</p>
                          <p className="text-[10px] font-pixel text-[#3F9B66] mt-0.5">FREE ♡</p>
                        </div>
                      </div>
                      <p className="text-[10px] text-[#5B6488]">{prod.description}</p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] text-[#46A86E] font-bold">{qty > 0 ? `In basket: ${qty}` : 'Salon Display'}</span>
                        <div className="flex items-center gap-1">
                          <button type="button" disabled={qty === 0} onClick={() => onAdjustBasket(prod.id, -1)} className="w-6 h-6 rounded-lg bg-white border text-xs font-bold disabled:opacity-35">-</button>
                          <span className="w-5 text-center text-xs font-bold">{qty}</span>
                          <button type="button" onClick={() => onAdjustBasket(prod.id, 1)} className="w-6 h-6 rounded-lg bg-[#E8669E] text-white text-xs font-bold">+</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="lg:col-span-5 space-y-3">
                <div className="p-4 rounded-2xl bg-white border-2 border-[#DFC088] space-y-2.5">
                  <div className="flex justify-between items-center">
                    <p className="font-pixel text-[9px]">🛍️ LUXURY SALON BASKET</p>
                    <span className="font-pixel text-[8px] text-[#3F9B66]">FREE ({basketCount})</span>
                  </div>
                  {basketItems.length === 0 ? (
                    <p className="text-xs text-[#6A739C] py-5 text-center">Empty — add luxury shampoos, oils, perfumes, masks or tools for FREE!</p>
                  ) : (
                    <>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {basketItems.map(({ product, qty }) => (
                          <div key={product.id} className="flex justify-between items-center text-xs">
                            <span className="truncate">{qty}× {product.name}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="font-pixel text-[7.5px] text-[#3F9B66]">FREE</span>
                              <button type="button" onClick={() => onAdjustBasket(product.id, -qty)} className="text-rose-500"><Trash2 className="w-3 h-3" /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                      {!confirmBoutiqueOpen ? (
                        <button
                          type="button"
                          onClick={() => setConfirmBoutiqueOpen(true)}
                          className="w-full py-2.5 rounded-xl bg-[#E8669E] text-white font-pixel text-[9px]"
                        >
                          COLLECT FREE BEAUTY ITEMS ({basketCount})
                        </button>
                      ) : (
                        <div className="p-2.5 rounded-xl bg-[#FFF6EB] border border-[#DFC088] space-y-2">
                          <p className="text-[10px] font-bold">Pack &amp; collect {basketCount} complimentary items into Sriya’s Inventory?</p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (onConfirmBoutiqueCheckout()) setConfirmBoutiqueOpen(false);
                              }}
                              className="flex-1 py-1.5 rounded-lg bg-[#58C482] text-white font-pixel text-[8px]"
                            >
                              COLLECT FREE
                            </button>
                            <button type="button" onClick={() => setConfirmBoutiqueOpen(false)} className="px-2.5 py-1.5 rounded-lg bg-white border text-[10px] font-bold">Cancel</button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="p-3 rounded-2xl bg-gradient-to-r from-[#FFF6E4] to-[#FFF0F7] border border-[#DFC088] flex items-center justify-between gap-2">
                  <div>
                    <p className="font-pixel text-[8px] text-[#C8437C]">✨ 100% COMPLIMENTARY LUXURY SALON ♡</p>
                    <p className="text-[10px] text-[#5B6488]">Every hair ritual, makeup look, facial spa, nail art &amp; beauty bottle is completely FREE!</p>
                  </div>
                  <span className="px-2.5 py-1.5 rounded-xl bg-[#E8669E] text-white font-pixel text-[8px] shrink-0">
                    FREE ♡
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#F0DCE8]">
                  <p className="font-pixel text-[9px] flex items-center gap-1.5 mb-2">
                    <Receipt className="w-3.5 h-3.5 text-[#C99438]" /> SALON ACTIVITY LOG ({state.purchaseHistory.length})
                  </p>
                  {state.purchaseHistory.length === 0 ? (
                    <p className="text-[11px] text-[#6A739C] py-3 text-center">Empty — real salon bookings &amp; collected beauty items appear here.</p>
                  ) : (
                    <div className="space-y-1 max-h-36 overflow-y-auto">
                      {state.purchaseHistory.map((r) => (
                        <div key={r.id} className="text-[10px] flex justify-between bg-[#FFFDF9] px-2.5 py-1.5 rounded-xl border border-[#EFE2CA]">
                          <span className="truncate">{r.receiptNo} · {r.summary}</span>
                          <span className="font-pixel text-[7.5px] text-[#3F9B66] shrink-0">FREE ♡</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
