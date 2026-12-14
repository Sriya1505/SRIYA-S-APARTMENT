import React from 'react';
import { motion } from 'framer-motion';
import { Check, ChefHat, Sparkles, X } from 'lucide-react';
import { CharacterSpriteHtml } from '../character/CharacterSprite';
import { useCharacterState } from '../character/CharacterStateManager';
import { APRON_OPTIONS, CharacterApronId } from '../character/characterTypes';

interface ApronSystemProps {
  onClose: () => void;
  onFeedback?: (msg: string) => void;
}

/**
 * Interactive Kitchen Apron Hook Modal
 * Lets Sriya put on, customize, or remove her cute layered cooking apron
 * directly OVER her current outfit without changing her clothes underneath!
 */
export const ApronSystem: React.FC<ApronSystemProps> = ({ onClose, onFeedback }) => {
  const { appearance, setApron, playTransientAnim } = useCharacterState();
  const currentApron: CharacterApronId = appearance.apron ?? 'none';

  const handleSelect = (id: CharacterApronId, label: string) => {
    setApron(id);
    playTransientAnim('CELEBRATING', 900);
    onFeedback?.(
      id === 'none'
        ? 'Hung cooking apron back on the kitchen hook!'
        : `Put on ${label} right over your outfit!`
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#303B60]/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <motion.div
        initial={{ scale: 0.94, y: 18 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 14 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-t-3xl sm:rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#E8F5FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#FF9FCB]/70 via-[#FFE6F2] to-[#A8D8FF]/70 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ChefHat className="w-5 h-5 text-[#303B60]" />
            <div>
              <h2 className="font-pixel text-xs sm:text-sm text-[#303B60]">
                KITCHEN APRON HOOK · COOKING OUTFIT
              </h2>
              <p className="text-xs text-[#54608C]">
                Wear a cute pastel apron right over your current outfit — keeps your clothes underneath!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/85 hover:bg-white text-[#303B60]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          {/* Live Layered Preview */}
          <div className="sm:col-span-5 rounded-3xl p-4 bg-white/90 border-2 border-[#FF9FCB]/60 flex flex-col items-center justify-center gap-2">
            <span className="font-pixel text-[9px] text-[#FF6FAD] flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> LIVE PREVIEW
            </span>
            <div className="relative flex items-center justify-center py-2">
              <div className="absolute bottom-1 w-24 h-4 rounded-full bg-[#FF9FCB]/30 blur-sm" />
              <CharacterSpriteHtml
                appearance={appearance}
                animState={currentApron === 'none' ? 'IDLE' : 'COOKING'}
                direction="front"
                frame={0}
                scale={3.2}
                alt="Sriya wearing cooking apron"
              />
            </div>
            <p className="text-[11px] font-bold text-[#303B60] text-center">
              {APRON_OPTIONS.find((a) => a.id === currentApron)?.label ?? 'No Apron'}
            </p>
            <p className="text-[10px] text-[#54608C] text-center">
              Your glasses, hairstyle &amp; normal clothes remain intact underneath!
            </p>
          </div>

          {/* 6 Apron Styles + Remove Option */}
          <div className="sm:col-span-7 space-y-2">
            {APRON_OPTIONS.map((opt) => {
              const active = currentApron === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelect(opt.id, opt.label)}
                  className={`w-full p-2.5 rounded-2xl border-2 text-left flex items-center justify-between gap-2 transition ${
                    active
                      ? 'bg-[#FFF0F7] border-[#FF6FAD] shadow-sm'
                      : 'bg-white/90 border-[#D9EEFF] hover:border-[#FF9FCB]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {opt.id === 'none' ? (
                      <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">
                        ✕
                      </div>
                    ) : (
                      <div
                        className="w-9 h-9 rounded-xl border-2 border-white shadow-sm flex items-center justify-center shrink-0"
                        style={{ backgroundColor: opt.baseColor }}
                      >
                        <span style={{ color: opt.trimColor }} className="text-xs font-bold">
                          {opt.pattern === 'floral' ? '✿' : '♡'}
                        </span>
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#303B60] truncate">{opt.label}</div>
                      <div className="text-[10px] text-[#54608C] truncate">{opt.description}</div>
                    </div>
                  </div>
                  {active && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FF6FAD] text-white font-pixel text-[8px] flex items-center gap-0.5 shrink-0">
                      <Check className="w-2.5 h-2.5" /> Worn
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
