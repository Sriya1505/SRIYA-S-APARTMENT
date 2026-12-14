import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Play, Sparkles, X } from 'lucide-react';
import { CafeMenuItem, CafeOrderCustomization } from './CafeData';

interface CoffeePreparationSystemProps {
  item: CafeMenuItem;
  customization: CafeOrderCustomization;
  onComplete: () => void;
  onCancel: () => void;
}

interface PrepStepDef {
  id: number;
  label: string;
  actionText: string;
  baristaNote: string;
}

function getPrepSteps(item: CafeMenuItem, customization: CafeOrderCustomization): PrepStepDef[] {
  if (!item.isDrink) {
    return [
      {
        id: 0,
        label: '1. Pick Pastel Ceramic Plate & Tray',
        actionText: 'Place Lace Doily & Tray',
        baristaNote: 'Barista Mia selects a warm pastel tray...',
      },
      {
        id: 1,
        label: `2. Warm ${item.name} in Bakery Oven`,
        actionText: `Warm ${item.name} 🔥`,
        baristaNote: `Fresh bakery aroma fills ☁️ SRIYA CLOUD CAFE ♡!`,
      },
      {
        id: 2,
        label: `3. Add ${customization.topping === 'None' ? 'Signature Garnish' : customization.topping}`,
        actionText: 'Add Finishing Touches ✨',
        baristaNote: 'Adding delicate pastry toppings & napkins...',
      },
      {
        id: 3,
        label: '4. Serve on Café Counter',
        actionText: 'Ready for Pickup ♡',
        baristaNote: `${item.name} is freshly plated and steaming!`,
      },
    ];
  }

  const machineStep =
    item.prepStyle === 'blender'
      ? {
          id: 1,
          label: `2. Spin Pastel Blender for ${item.name}`,
          actionText: 'Blend Smooth & Frothy 🌪️',
          baristaNote: 'Blender rotating smoothly with ice & cream!',
        }
      : item.prepStyle === 'pour'
      ? {
          id: 1,
          label: `2. Pour Chilled ${item.name}`,
          actionText: 'Pour Fresh Chilled Base 🍊',
          baristaNote: 'Pouring cold-pressed juice over crystal ice...',
        }
      : {
          id: 1,
          label: `2. Pull Espresso / Brew ${item.name}`,
          actionText: 'Run Espresso Machine ☕',
          baristaNote: 'Grinding fresh beans & pulling rich aromatic shots!',
        };

  return [
    {
      id: 0,
      label: `1. Select ${customization.cupSize} ${customization.takeaway ? 'Takeaway' : 'Café'} Cup`,
      actionText: `Place ${customization.cupSize} Cup`,
      baristaNote: `Preparing a cute ${customization.cupSize.toLowerCase()} pastel cup!`,
    },
    machineStep,
    {
      id: 2,
      label: `3. Add ${customization.milk === 'No Milk' ? 'Silky Crema / Ice' : customization.milk + ' & Foam'}`,
      actionText: customization.milk === 'No Milk' ? 'Swirl Crema & Ice 🧊' : `Pour ${customization.milk} 🥛`,
      baristaNote:
        customization.milk === 'No Milk'
          ? 'Perfecting the sparkling finish!'
          : `Steaming & pouring velvety ${customization.milk}!`,
    },
    {
      id: 3,
      label: `4. Drizzle ${customization.syrup !== 'None' ? customization.syrup + ' Syrup' : 'House Glaze'} & ${
        customization.topping !== 'None' ? customization.topping : 'Latte Heart'
      }`,
      actionText: 'Add Syrup & Toppings ✨',
      baristaNote: 'Drawing a pastel sakura heart on top ♡',
    },
    {
      id: 4,
      label: '5. Serve Completed Order',
      actionText: 'Place on Serving Tray ♡',
      baristaNote: `Order up for Sriya! Your ${item.name} is ready!`,
    },
  ];
}

export const CoffeePreparationSystem: React.FC<CoffeePreparationSystemProps> = ({
  item,
  customization,
  onComplete,
  onCancel,
}) => {
  const steps = getPrepSteps(item, customization);
  const [completedStep, setCompletedStep] = useState<number>(0); // 0 = nothing done yet, steps.length = done!
  const [autoMode, setAutoMode] = useState(true);
  const [pouringNow, setPouringNow] = useState(false);

  const isFinished = completedStep >= steps.length;
  const currentStepObj = steps[Math.min(completedStep, steps.length - 1)];

  const advanceOneStep = () => {
    if (isFinished || pouringNow) return;
    setPouringNow(true);
    window.setTimeout(() => {
      setCompletedStep((s) => Math.min(steps.length, s + 1));
      setPouringNow(false);
    }, 680);
  };

  // Automatic live barista animation mode (user can also pause & click each step manually!)
  useEffect(() => {
    if (!autoMode || isFinished || pouringNow) return;
    const t = window.setTimeout(() => {
      advanceOneStep();
    }, 780);
    return () => window.clearTimeout(t);
  }, [autoMode, completedStep, isFinished, pouringNow]);

  // Visual progress metrics for live SVG drink/pastry rendering
  const hasCup = completedStep >= 1;
  const hasBase = completedStep >= 2;
  const hasMilkOrGarnish = completedStep >= 3;
  const hasToppings = completedStep >= (item.isDrink ? 4 : 3);
  const isBlender = item.prepStyle === 'blender';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
    >
      <motion.div
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-3xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/75 via-[#CDBBFF]/55 to-[#A8D8FF]/70 border-b border-white flex items-center justify-between">
          <div>
            <p className="font-pixel text-[10px] text-[#303B60]/80">
              BARISTA MIA’S ESPRESSO &amp; BAKERY BAR
            </p>
            <h2 className="font-pixel text-sm text-[#303B60]">
              Preparing {item.emoji} {item.name}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {!isFinished && (
              <button
                type="button"
                onClick={() => setAutoMode((v) => !v)}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-pixel flex items-center gap-1 border ${
                  autoMode
                    ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                    : 'bg-white text-[#303B60] border-[#CDBBFF]'
                }`}
              >
                <Play className="w-3 h-3" /> {autoMode ? 'Auto-Brewing' : 'Manual Mode'}
              </button>
            )}
            <button
              type="button"
              onClick={onCancel}
              className="p-2 rounded-xl bg-white/90 text-[#303B60]"
              title="Cancel Order"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Animated Visual Prep Stage */}
        <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center text-[#303B60]">
          {/* Interactive SVG Espresso Machine / Blender / Pastry Tray */}
          <div className="md:col-span-6 rounded-3xl bg-[#FFFDF9] border-2 border-[#FF9FCB]/60 p-3 shadow-inner flex flex-col items-center">
            <svg viewBox="0 0 320 230" className="w-full h-52 pixel-crisp">
              {/* Café Backsplash Tile */}
              <rect x="0" y="0" width="320" height="175" rx="14" fill="#FFF3F8" />
              <rect x="0" y="170" width="320" height="60" rx="10" fill="#F2D0B6" stroke="#303B60" strokeWidth="2" />
              <rect x="12" y="176" width="296" height="8" rx="4" fill="#FFF8F5" opacity="0.65" />

              {item.isDrink ? (
                <g>
                  {isBlender ? (
                    /* Rotating Pastel Smoothie / Cold Coffee Blender */
                    <g>
                      <rect x="118" y="128" width="84" height="44" rx="10" fill="#FF9FCB" stroke="#303B60" strokeWidth="2" />
                      <circle cx="160" cy="150" r="10" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.5" />
                      {/* Blender Pitcher */}
                      <polygon
                        points="126,38 194,38 184,128 136,128"
                        fill="#EBF6FF"
                        fillOpacity="0.82"
                        stroke="#303B60"
                        strokeWidth="2"
                      />
                      {hasBase && (
                        <polygon
                          points="132,68 188,68 182,126 138,126"
                          fill={item.liquidColor}
                          opacity="0.92"
                        />
                      )}
                      {/* Spinning Vortex Blades when pouring/blending */}
                      {pouringNow && completedStep === 1 && (
                        <g className="animate-spin" style={{ transformOrigin: '160px 100px' }}>
                          <ellipse cx="160" cy="100" rx="22" ry="6" fill="#FFFFFF" opacity="0.7" />
                          <circle cx="152" cy="94" r="4" fill="#FF9FCB" />
                          <circle cx="168" cy="104" r="4" fill="#FFF8F5" />
                        </g>
                      )}
                      <rect x="122" y="30" width="76" height="10" rx="4" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.8" />
                    </g>
                  ) : (
                    /* Pastel Pink & Chrome Espresso Machine */
                    <g>
                      <rect x="74" y="18" width="172" height="154" rx="12" fill="#FFE6F2" stroke="#303B60" strokeWidth="2.2" />
                      <rect x="86" y="28" width="148" height="36" rx="6" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.6" />
                      {/* Pressure Gauge & Chrome Buttons */}
                      <circle cx="110" cy="46" r="11" fill="#FFFDF9" stroke="#303B60" strokeWidth="1.5" />
                      <line x1="110" y1="46" x2={pouringNow ? 117 : 105} y2="39" stroke="#FF6FAD" strokeWidth="2" />
                      <circle cx="196" cy="46" r="5" fill="#7CE0B8" stroke="#303B60" strokeWidth="1.2" />
                      <circle cx="214" cy="46" r="5" fill="#FFD166" stroke="#303B60" strokeWidth="1.2" />
                      {/* Grouphead & Portafilter */}
                      <rect x="136" y="64" width="48" height="16" rx="3" fill="#B8C4DA" stroke="#303B60" strokeWidth="1.6" />
                      <rect x="148" y="80" width="24" height="8" rx="2" fill="#303B60" />
                      {/* Milk Steam Wand */}
                      <path d="M 212 64 L 222 102" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
                      {/* Drip Tray */}
                      <rect x="92" y="156" width="136" height="14" rx="3" fill="#CBD5E1" stroke="#303B60" strokeWidth="1.5" />
                    </g>
                  )}

                  {/* Animated Pouring Coffee / Milk Stream */}
                  {pouringNow && completedStep === 1 && !isBlender && (
                    <rect
                      x="156"
                      y="88"
                      width="8"
                      height="64"
                      fill={item.liquidColor}
                      rx="3"
                      className="animate-pulse"
                    />
                  )}
                  {pouringNow && completedStep === 2 && (
                    <rect
                      x="157"
                      y="88"
                      width="7"
                      height="56"
                      fill={item.foamColor}
                      rx="3"
                      className="animate-pulse"
                    />
                  )}

                  {/* The Cup Visually Filling & Changing Step-by-Step! */}
                  {hasCup && (
                    <g>
                      {/* Cup Body */}
                      <polygon
                        points={
                          customization.cupSize === 'Tall'
                            ? '132,96 188,96 180,156 140,156'
                            : customization.cupSize === 'Small'
                            ? '140,114 180,114 174,156 146,156'
                            : '136,104 184,104 178,156 142,156'
                        }
                        fill="#FFFDF9"
                        stroke="#303B60"
                        strokeWidth="2"
                      />
                      {/* Liquid Fill Layer */}
                      {hasBase && (
                        <polygon
                          points={
                            customization.cupSize === 'Tall'
                              ? '136,112 184,112 178,154 142,154'
                              : '140,120 180,120 176,154 144,154'
                          }
                          fill={item.liquidColor}
                        />
                      )}
                      {/* Ice Cubes when Iced */}
                      {hasBase && customization.iced && (
                        <g opacity="0.82">
                          <rect x="148" y="122" width="9" height="9" rx="2" fill="#EBF6FF" stroke="#A8D8FF" strokeWidth="1" />
                          <rect x="162" y="126" width="9" height="9" rx="2" fill="#EBF6FF" stroke="#A8D8FF" strokeWidth="1" />
                        </g>
                      )}
                      {/* Steamed Milk / Froth Layer */}
                      {hasMilkOrGarnish && (
                        <ellipse
                          cx="160"
                          cy={customization.cupSize === 'Tall' ? 108 : 116}
                          rx="22"
                          ry="7"
                          fill={item.foamColor}
                          stroke="#303B60"
                          strokeWidth="1.2"
                        />
                      )}
                      {/* Pastel Cup Sleeve */}
                      <rect x="142" y="128" width="36" height="15" rx="3" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
                      <text x="160" y="139" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="bold">
                        ♡
                      </text>
                      {/* Whipped Cream / Syrup / Sprinkles Toppings */}
                      {hasToppings && (
                        <g>
                          <path
                            d="M 144 106 Q 160 84 176 106 Z"
                            fill="#FFFDF9"
                            stroke="#E8C58E"
                            strokeWidth="1.4"
                          />
                          <circle cx="155" cy="98" r="2.5" fill="#FF6FAD" />
                          <circle cx="164" cy="96" r="2.5" fill="#A8D8FF" />
                          <circle cx="160" cy="91" r="2.5" fill="#FFD166" />
                        </g>
                      )}
                      {/* Cute Pastel Straw for Iced / Takeaway */}
                      {(customization.iced || customization.takeaway) && (
                        <line x1="168" y1="74" x2="162" y2="108" stroke="#FF6FAD" strokeWidth="4" strokeLinecap="round" />
                      )}
                      {/* Rising Warm Steam when Hot & Finished */}
                      {!customization.iced && hasBase && (
                        <g className="animate-twinkle" opacity="0.85">
                          <path d="M 148 84 Q 144 74 150 66" fill="none" stroke="#FF9FCB" strokeWidth="2.5" strokeLinecap="round" />
                          <path d="M 162 80 Q 158 70 164 62" fill="none" stroke="#CDBBFF" strokeWidth="2.5" strokeLinecap="round" />
                          <path d="M 174 84 Q 170 74 176 66" fill="none" stroke="#FF9FCB" strokeWidth="2.5" strokeLinecap="round" />
                        </g>
                      )}
                    </g>
                  )}
                </g>
              ) : (
                /* Bakery Serving Tray & Pastry Animation */
                <g>
                  {/* Pastel Serving Tray */}
                  {hasCup && (
                    <g>
                      <rect x="66" y="138" width="188" height="24" rx="10" fill="#FFE6F2" stroke="#303B60" strokeWidth="2" />
                      <ellipse cx="160" cy="144" rx="64" ry="12" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.4" />
                    </g>
                  )}
                  {hasBase && (
                    <g>
                      <circle cx="160" cy="118" r="34" fill={item.liquidColor} stroke="#303B60" strokeWidth="2" />
                      <text x="160" y="129" textAnchor="middle" fontSize="34">
                        {item.emoji}
                      </text>
                    </g>
                  )}
                  {hasToppings && (
                    <g className="animate-twinkle">
                      <circle cx="122" cy="96" r="5" fill="#FFD166" />
                      <circle cx="198" cy="94" r="5" fill="#FF6FAD" />
                      <circle cx="160" cy="74" r="4" fill="#A8D8FF" />
                    </g>
                  )}
                </g>
              )}
            </svg>

            <p className="mt-2 text-xs font-bold text-center text-[#FF6FAD]">
              {isFinished
                ? `✨ Ready! ${item.name} served on a pastel tray ♡`
                : currentStepObj.baristaNote}
            </p>
          </div>

          {/* Step Checklist & Action Button */}
          <div className="md:col-span-6 space-y-2.5">
            <div className="space-y-1.5">
              {steps.map((st, idx) => {
                const done = completedStep > idx;
                const active = completedStep === idx;
                return (
                  <div
                    key={st.id}
                    className={`px-3 py-2 rounded-2xl border text-xs flex items-center justify-between gap-2 transition ${
                      done
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : active
                        ? 'bg-[#FFF0F7] border-[#FF6FAD] text-[#303B60] font-bold shadow-sm'
                        : 'bg-white/75 border-white text-[#8A93B8]'
                    }`}
                  >
                    <span>{st.label}</span>
                    {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                    {active && pouringNow && (
                      <Sparkles className="w-4 h-4 text-[#FF6FAD] animate-spin shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>

            {!isFinished ? (
              <button
                type="button"
                disabled={pouringNow}
                onClick={advanceOneStep}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#9B7EDE] text-white font-pixel text-[11px] shadow-md disabled:opacity-60"
              >
                {pouringNow ? 'PREPARING... ✨' : currentStepObj.actionText}
              </button>
            ) : (
              <button
                type="button"
                onClick={onComplete}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#58C482] via-[#7CE0B8] to-[#5BA4E6] text-[#303B60] font-pixel text-xs shadow-lg hover:brightness-105 transition"
              >
                COLLECT ORDER &amp; CARRY TO TABLE ♡
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
