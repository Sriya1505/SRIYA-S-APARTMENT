import React, { useMemo } from 'react';
import { Bath, CheckCircle2, Flame, Power, Wind } from 'lucide-react';
import { CharacterSpriteHtml } from '../character/CharacterSprite';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { BeautyProductIcon } from './BeautyProduct';
import { useBeautyStudio } from './BeautyStudioContext';
import {
  DYSON_ATTACHMENTS,
  DYSON_HAIRSTYLE_GOALS,
  DysonAirflowSpeed,
  DysonDeviceId,
  DysonHeatLevel,
  HAIR_SECTIONS,
} from './HairStylingSystem';
import { BEAUTY_PRODUCTS } from './MakeupInventory';

interface DysonStylingStationProps {
  mode: 'dyson' | 'haircare';
  onGoToBathroom: () => void;
}

export const DysonStylingStation: React.FC<DysonStylingStationProps> = ({
  mode,
  onGoToBathroom,
}) => {
  const { pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const {
    beauty,
    pickUpDyson,
    returnDysonToCase,
    setDysonAttachment,
    toggleDysonPower,
    setDysonAirflow,
    setDysonHeat,
    setTargetHairstyle,
    styleHairSection,
    performHaircareProduct,
    toggleHairRollers,
  } = useBeautyStudio();

  const dyson = beauty.dyson;
  const haircareProducts = useMemo(
    () => BEAUTY_PRODUCTS.filter((p) => p.category === 'haircare'),
    []
  );

  const activeAttachmentSpec =
    DYSON_ATTACHMENTS.find((a) => a.id === dyson.attachment) ?? DYSON_ATTACHMENTS[0];

  if (mode === 'haircare') {
    return (
      <div className="space-y-4">
        {/* Haircare Routine Progress Banner + Bathroom Link */}
        <div className="p-4 rounded-3xl bg-gradient-to-r from-[#EBF6FF] via-[#FFF8F5] to-[#FFEBF4] border-2 border-[#A8D8FF] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="font-pixel text-[10px] text-[#3B82F6]">
              HAIRCARE SHELF &amp; WASH-TO-STYLE ROUTINE
            </p>
            <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
              <span className={`px-2 py-0.5 rounded-full ${dyson.hairWashedInBathroom ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-[#6A739C]'}`}>
                {dyson.hairWashedInBathroom ? '✓ Washed' : '1. Wash'}
              </span>
              <span className={`px-2 py-0.5 rounded-full ${dyson.hairConditioned ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-[#6A739C]'}`}>
                {dyson.hairConditioned ? '✓ Conditioned' : '2. Condition'}
              </span>
              <span className={`px-2 py-0.5 rounded-full ${dyson.hairBrushed ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-[#6A739C]'}`}>
                {dyson.hairBrushed ? '✓ Brushed' : '3. Brush'}
              </span>
              <span className={`px-2 py-0.5 rounded-full ${dyson.heatProtectantApplied ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-[#6A739C]'}`}>
                {dyson.heatProtectantApplied ? '✓ Heat Protected' : '4. Protect'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToBathroom}
            className="px-3.5 py-2 rounded-2xl bg-gradient-to-r from-[#5BA4E6] to-[#FF6FAD] text-white font-pixel text-[9px] flex items-center gap-1.5 shrink-0 shadow-sm"
          >
            <Bath className="w-3.5 h-3.5" /> WASH HAIR IN BATHROOM SHOWER
          </button>
        </div>

        {/* All 10 Haircare Shelf Products */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {haircareProducts.map((prod) => (
            <div
              key={prod.id}
              className="p-3 rounded-2xl bg-white border border-[#D9EEFF] hover:border-[#FF9FCB] flex items-center justify-between gap-2.5 transition"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <BeautyProductIcon product={prod} size={42} />
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase text-[#5BA4E6]">{prod.brand}</p>
                  <p className="font-bold text-xs text-[#303B60] truncate">{prod.name}</p>
                  <p className="text-[10px] text-[#6A739C] truncate">{prod.usageInstructions}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const msg = performHaircareProduct(prod.id);
                  pushToast('💆‍♀️', msg);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8.5px] shrink-0"
              >
                USE
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* LEFT: Live Dyson Airwrap Visual Unit + Sriya Live Hair Preview */}
      <div className="lg:col-span-5 space-y-3">
        <div className="p-4 rounded-3xl bg-gradient-to-b from-[#1E2540] via-[#2C3358] to-[#3A2B4F] text-white border-2 border-[#EC4899]/70 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-pixel text-[9px] text-[#F472B6]">DYSON AIRWRAP STUDIO</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                dyson.inCase
                  ? 'bg-white/15 text-[#CBD5E1]'
                  : dyson.powerOn
                  ? 'bg-[#EC4899] text-white animate-pulse'
                  : 'bg-[#38BDF8]/25 text-[#BAE6FD]'
              }`}
            >
              {dyson.inCase ? 'IN STORAGE CASE' : dyson.powerOn ? 'AIRFLOW ON 💨' : 'READY IN HAND'}
            </span>
          </div>

          {/* Live Sprite + Iconic Dyson Device Graphic Side-by-Side */}
          <div className="flex items-center justify-around py-1">
            <div className="w-32 h-36 rounded-2xl bg-gradient-to-b from-[#FFEBF4] to-[#EBF6FF] border-2 border-white/80 flex items-center justify-center overflow-hidden">
              <CharacterSpriteHtml
                appearance={appearance}
                animState={!dyson.inCase && dyson.powerOn ? 'DYSON_STYLING' : 'IDLE'}
                direction="front"
                frame={0}
                blinking={false}
                scale={2.2}
              />
            </div>

            {/* Recognizable Dyson Airwrap / Supersonic / Airstrait Vector Graphic */}
            <svg width="110" height="130" viewBox="0 0 110 130" className="pixel-crisp">
              {dyson.inCase ? (
                /* Luxury Velvet Dyson Storage Case */
                <g>
                  <rect x="10" y="34" width="90" height="62" rx="10" fill="#B68B6B" stroke="#F7D7C2" strokeWidth="2.5" />
                  <rect x="18" y="42" width="74" height="46" rx="6" fill="#3B2B3A" />
                  <rect x="26" y="54" width="58" height="10" rx="4" fill="#94A3B8" />
                  <rect x="66" y="54" width="16" height="10" rx="3" fill="#EC4899" />
                  <text x="55" y="80" textAnchor="middle" fill="#F7D7C2" fontFamily="'Silkscreen', monospace" fontSize="7">
                    DYSON CASE
                  </text>
                </g>
              ) : dyson.activeDevice === 'supersonic' ? (
                /* Iconic Dyson Supersonic Hollow-Head Hair Dryer */
                <g>
                  <rect x="46" y="58" width="16" height="58" rx="7" fill="#94A3B8" stroke="#FFFFFF" strokeWidth="1.5" />
                  <rect x="46" y="64" width="16" height="6" fill="#EC4899" />
                  <rect x="26" y="24" width="52" height="36" rx="14" fill="#EC4899" stroke="#FFFFFF" strokeWidth="2" />
                  <circle cx="52" cy="42" r="10" fill="#1E2540" stroke="#CBD5E1" strokeWidth="2" />
                  {dyson.powerOn && (
                    <g className="animate-twinkle">
                      <line x1="8" y1="34" x2="22" y2="34" stroke="#7DD3FC" strokeWidth="2.5" />
                      <line x1="4" y1="42" x2="22" y2="42" stroke="#F472B6" strokeWidth="2.5" />
                      <line x1="8" y1="50" x2="22" y2="50" stroke="#7DD3FC" strokeWidth="2.5" />
                    </g>
                  )}
                </g>
              ) : dyson.activeDevice === 'airstrait' ? (
                /* Sleek Dyson Airstrait Straightener */
                <g>
                  <rect x="34" y="16" width="14" height="96" rx="6" fill="#94A3B8" stroke="#FFFFFF" strokeWidth="1.5" />
                  <rect x="54" y="16" width="14" height="96" rx="6" fill="#94A3B8" stroke="#FFFFFF" strokeWidth="1.5" />
                  <rect x="36" y="22" width="10" height="44" rx="3" fill="#EC4899" />
                  <rect x="56" y="22" width="10" height="44" rx="3" fill="#EC4899" />
                  {dyson.powerOn && (
                    <line x1="51" y1="24" x2="51" y2="66" stroke="#7DD3FC" strokeWidth="3" className="animate-twinkle" />
                  )}
                </g>
              ) : (
                /* Iconic Dyson Airwrap Multi-Styler Handle + Active Attachment */
                <g>
                  {/* Nickel Metallic Main Handle */}
                  <rect x="44" y="56" width="22" height="62" rx="9" fill="#94A3B8" stroke="#FFFFFF" strokeWidth="1.6" />
                  <rect x="44" y="64" width="22" height="6" fill="#EC4899" />
                  <circle cx="55" cy="82" r="3.5" fill={dyson.powerOn ? '#F472B6' : '#475569'} />
                  <rect x="47" y="104" width="16" height="8" rx="3" fill="#475569" />
                  {/* Interchangeable Styling Head */}
                  {dyson.attachment === 'round-volumizing' ? (
                    <ellipse cx="55" cy="32" rx="18" ry="22" fill={activeAttachmentSpec.color} stroke="#FFFFFF" strokeWidth="1.6" />
                  ) : dyson.attachment === 'smoothing-brush' ? (
                    <rect x="38" y="12" width="34" height="42" rx="8" fill={activeAttachmentSpec.color} stroke="#FFFFFF" strokeWidth="1.6" />
                  ) : (
                    <rect x="45" y="10" width="20" height="46" rx="6" fill={activeAttachmentSpec.color} stroke="#FFFFFF" strokeWidth="1.6" />
                  )}
                  {dyson.powerOn && (
                    <g className="animate-twinkle">
                      <path d="M 28 22 Q 55 8 82 22" fill="none" stroke="#7DD3FC" strokeWidth="2.5" />
                      <path d="M 26 38 Q 55 24 84 38" fill="none" stroke="#F472B6" strokeWidth="2.5" />
                    </g>
                  )}
                </g>
              )}
            </svg>
          </div>

          {/* Device Picker: Airwrap / Supersonic / Airstrait */}
          <div className="grid grid-cols-3 gap-1.5 text-[10px]">
            {(
              [
                ['airwrap', 'Airwrap'],
                ['supersonic', 'Supersonic'],
                ['airstrait', 'Airstrait'],
              ] as [DysonDeviceId, string][]
            ).map(([devId, label]) => (
              <button
                key={devId}
                type="button"
                onClick={() => {
                  pickUpDyson(devId);
                  pushToast('💨', `Picked up Dyson ${label} from velvet case!`);
                }}
                className={`py-1.5 rounded-xl font-bold transition ${
                  !dyson.inCase && dyson.activeDevice === devId
                    ? 'bg-[#EC4899] text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Power / Case / Airflow / Heat Controls */}
          <div className="grid grid-cols-2 gap-2">
            {dyson.inCase ? (
              <button
                type="button"
                onClick={() => {
                  pickUpDyson('airwrap');
                  pushToast('💨', 'Picked up Dyson Airwrap Multi-Styler!');
                }}
                className="col-span-2 py-2 rounded-xl bg-gradient-to-r from-[#EC4899] to-[#75BDF5] text-white font-pixel text-[9px]"
              >
                PICK UP DYSON FROM STORAGE CASE
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    toggleDysonPower();
                    pushToast('💨', dyson.powerOn ? 'Switched Dyson OFF' : 'Switched Dyson ON — Coanda airflow active!');
                  }}
                  className={`py-2 rounded-xl font-pixel text-[9px] flex items-center justify-center gap-1 ${
                    dyson.powerOn ? 'bg-[#EC4899] text-white' : 'bg-white text-[#303B60]'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" /> {dyson.powerOn ? 'POWER ON' : 'POWER OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    returnDysonToCase();
                    pushToast('✨', 'Placed Dyson neatly back into its velvet storage case!');
                  }}
                  className="py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-pixel text-[9px]"
                >
                  STORE IN CASE
                </button>
              </>
            )}
          </div>

          {/* Airflow Speed & Heat Level */}
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div className="p-2 rounded-xl bg-white/10 space-y-1">
              <p className="font-bold flex items-center gap-1 text-[#BAE6FD]">
                <Wind className="w-3 h-3" /> Airflow Speed
              </p>
              <div className="flex gap-1">
                {([1, 2, 3] as DysonAirflowSpeed[]).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setDysonAirflow(spd)}
                    className={`flex-1 py-1 rounded-lg font-bold ${
                      dyson.airflow === spd ? 'bg-[#38BDF8] text-[#1E2540]' : 'bg-white/10'
                    }`}
                  >
                    {spd}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-white/10 space-y-1">
              <p className="font-bold flex items-center gap-1 text-[#FBCFE8]">
                <Flame className="w-3 h-3" /> Heat Mode
              </p>
              <div className="flex gap-1">
                {(['cool', 'medium', 'high'] as DysonHeatLevel[]).map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setDysonHeat(h)}
                    className={`flex-1 py-1 rounded-lg font-bold capitalize ${
                      dyson.heat === h ? 'bg-[#EC4899] text-white' : 'bg-white/10'
                    }`}
                  >
                    {h === 'cool' ? '❄️' : h === 'medium' ? 'Med' : 'Hi'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Prep Tools (Heat Protectant, Hair Oil, Rollers) */}
        <div className="p-3 rounded-2xl bg-white border border-[#FF9FCB]/50 flex flex-wrap gap-1.5 text-[10px]">
          <button
            type="button"
            onClick={() => pushToast('🛡️', performHaircareProduct('heat-protectant'))}
            className={`px-2.5 py-1.5 rounded-xl font-bold border ${
              dyson.heatProtectantApplied
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-[#FFF8F5] border-[#FF9FCB]/50'
            }`}
          >
            🛡️ Heat Protectant {dyson.heatProtectantApplied ? '✓' : ''}
          </button>
          <button
            type="button"
            onClick={() => pushToast('✨', performHaircareProduct('hair-serum'))}
            className="px-2.5 py-1.5 rounded-xl font-bold bg-[#EBF6FF] border border-[#A8D8FF]"
          >
            💧 Glass Hair Serum
          </button>
          <button
            type="button"
            onClick={() => pushToast('🪮', performHaircareProduct('paddle-hairbrush'))}
            className="px-2.5 py-1.5 rounded-xl font-bold bg-[#F7EFFF] border border-[#CDBBFF]"
          >
            🪮 Brush &amp; Comb
          </button>
          <button
            type="button"
            onClick={() => {
              toggleHairRollers();
              pushToast('🎀', dyson.rollersIn ? 'Removed velcro hair rollers!' : 'Set crown with pastel hair rollers!');
            }}
            className={`px-2.5 py-1.5 rounded-xl font-bold border ${
              dyson.rollersIn ? 'bg-[#FFEBF4] border-[#FF6FAD]' : 'bg-white border-[#D9EEFF]'
            }`}
          >
            🎀 Hair Rollers {dyson.rollersIn ? '(In)' : ''}
          </button>
        </div>
      </div>

      {/* RIGHT: Attachments, Target Hairstyle Selector & 4-Section Interactive Styling */}
      <div className="lg:col-span-7 space-y-3">
        {/* 1. Interchangeable Attachments */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#FF9FCB]/50 space-y-2">
          <p className="font-pixel text-[10px] text-[#303B60]">
            1. CHOOSE DYSON AIRWRAP ATTACHMENT
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {DYSON_ATTACHMENTS.map((att) => {
              const selected = dyson.attachment === att.id;
              return (
                <button
                  key={att.id}
                  type="button"
                  onClick={() => {
                    setDysonAttachment(att.id);
                    setTargetHairstyle(att.recommendedHairstyle);
                    pushToast('🔧', `Clicked on ${att.name}!`);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    selected
                      ? 'bg-[#FFEBF4] border-[#EC4899] ring-2 ring-[#F472B6]/40'
                      : 'bg-[#FFF8F5] border-[#D9EEFF] hover:border-[#FF9FCB]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: att.color }}
                    />
                    <span className="font-bold text-[11px] text-[#303B60] truncate">
                      {att.shortName}
                    </span>
                  </div>
                  <p className="text-[9px] text-[#6A739C] mt-1 leading-tight">{att.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Target Hairstyle Goal */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#A8D8FF] space-y-2">
          <p className="font-pixel text-[10px] text-[#303B60]">
            2. SELECT HAIRSTYLE (UPDATES SRIYA&apos;S LIVE SPRITE!)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {DYSON_HAIRSTYLE_GOALS.map((goal) => {
              const active = dyson.targetHairstyle === goal.id;
              const wearing = appearance.hairstyle === goal.id;
              return (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => {
                    setTargetHairstyle(goal.id);
                    setDysonAttachment(goal.bestAttachment);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    active
                      ? 'bg-[#EBF6FF] border-[#5BA4E6] ring-2 ring-[#A8D8FF]'
                      : 'bg-[#FFF8F5] border-[#D9EEFF]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-[11px]">
                      {goal.emoji} {goal.label}
                    </span>
                    {wearing && (
                      <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <p className="text-[9px] text-[#6A739C] mt-0.5 leading-tight">
                    {goal.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Style Individual Hair Sections */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF0F7] to-[#EBF6FF] border border-[#FF9FCB] space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="font-pixel text-[10px] text-[#FF6FAD]">
              3. STYLE HAIR SECTION BY SECTION ({dyson.styledSections.length}/{HAIR_SECTIONS.length})
            </p>
            <span className="text-[10px] font-bold text-[#54608C]">
              Keep Power ON to curl &amp; set!
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {HAIR_SECTIONS.map((sec) => {
              const done = dyson.styledSections.includes(sec.id);
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    const res = styleHairSection(sec.id);
                    pushToast(res.styledAll ? '✨' : '💨', res.message);
                  }}
                  className={`px-3 py-2.5 rounded-xl border font-bold text-xs flex items-center justify-between transition ${
                    done
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-white border-[#FF9FCB]/60 hover:bg-[#FFEBF4] text-[#303B60]'
                  }`}
                >
                  <span>{sec.label}</span>
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <span className="text-[10px] text-[#EC4899]">Style 💨</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
