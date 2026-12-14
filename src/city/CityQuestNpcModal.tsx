import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, CheckCircle2, ClipboardList, MessageCircle } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { useCity } from './CityContext';
import { CITY_QUESTS } from './cityData';
import { CityNpcDef } from './cityTypes';

export const CityQuestModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { completedQuestIds, collectionHistory, collectedBooks, homeBouquets } = useCity();
  const [tab, setTab] = useState<'quests' | 'history'>('quests');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#FF9FCB]/70 via-[#CDBBFF]/65 to-[#A8D8FF]/70 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="w-5 h-5 text-[#303B60]" />
            <div>
              <h2 className="font-pixel text-sm text-[#303B60]">
                CITY PASSPORT &amp; STAMPS ({completedQuestIds.length}/{CITY_QUESTS.length})
              </h2>
              <p className="text-xs text-[#303B60]/80">
                Cozy neighborhood activities and passport stamps across Blossom City ♡
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/85 text-[#303B60]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-2.5 bg-white/75 border-b border-[#FF9FCB]/30 flex gap-2 text-xs">
          <button
            onClick={() => setTab('quests')}
            className={`px-3.5 py-1.5 rounded-xl font-bold ${
              tab === 'quests' ? 'bg-[#FF6FAD] text-white' : 'bg-white text-[#303B60]'
            }`}
          >
            ✨ City Stamps
          </button>
          <button
            onClick={() => setTab('history')}
            className={`px-3.5 py-1.5 rounded-xl font-bold ${
              tab === 'history' ? 'bg-[#75BDF5] text-white' : 'bg-white text-[#303B60]'
            }`}
          >
            🎀 City Collections ({collectionHistory.length})
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 text-xs text-[#303B60]">
          {tab === 'quests' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CITY_QUESTS.map((q) => {
                const done = completedQuestIds.includes(q.id);
                return (
                  <div
                    key={q.id}
                    className={`p-3.5 rounded-2xl border-2 flex items-start gap-3 ${
                      done ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-[#A8D8FF]/55'
                    }`}
                  >
                    <span className="text-2xl">{q.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <p className="font-bold">{q.title}</p>
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <span className="text-[10px] font-bold text-[#FF6FAD]">
                            {q.badgeLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-[#6A739C] mt-0.5">{q.description}</p>
                      <div className="mt-2 h-1.5 rounded-full bg-[#F1E8FA] overflow-hidden">
                        <div
                          className={`h-full ${done ? 'bg-emerald-500 w-full' : 'bg-[#FF9FCB] w-0'}`}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-2xl bg-white border border-[#CDBBFF]">
                  <p className="font-bold">📚 Books Collected: {collectedBooks.length}</p>
                </div>
                <div className="p-3 rounded-2xl bg-white border border-[#FF9FCB]/60">
                  <p className="font-bold">💐 Bouquets Brought Home: {homeBouquets.length}</p>
                </div>
              </div>
              {collectionHistory.length === 0 ? (
                <p className="text-center py-6 text-[#6A739C]">
                  No city stops logged yet — visit the Café, Mall, Grocery, or Flower Shop!
                </p>
              ) : (
                collectionHistory.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-2xl bg-white border border-[#A8D8FF]/50 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold">{p.itemName}</p>
                      <p className="text-[10px] text-[#6A739C]">
                        {p.storeName} · {p.collectedAt}
                      </p>
                    </div>
                    <span className="font-bold text-[#FF6FAD]">Collected ♡</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export const CityNpcDialogueModal: React.FC<{
  npc: CityNpcDef;
  onClose: () => void;
}> = ({ npc, onClose }) => {
  const { pushToast } = useApartment();
  const { completeCityQuest, markNpcHelped } = useCity();
  const [replyText, setReplyText] = useState<string>(npc.greeting);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/40 backdrop-blur-[2px] flex items-end justify-center p-4 pb-16"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl bg-white/95 border-2 border-[#FF9FCB] shadow-2xl p-5 space-y-3 text-[#303B60]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-[#FF6FAD]" />
            <div>
              <p className="font-pixel text-xs">{npc.name}</p>
              <p className="text-[10px] text-[#6A739C]">{npc.role}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-[#FFF0F7]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="p-3.5 rounded-2xl bg-[#FFF8F5] border border-[#FF9FCB]/40 text-xs sm:text-sm font-semibold leading-relaxed">
          &ldquo;{replyText}&rdquo;
        </p>

        <div className="flex flex-wrap gap-2">
          {npc.dialogueOptions.map((opt) => (
            <button
              key={opt.label}
              onClick={() => {
                setReplyText(opt.reply);
                completeCityQuest('q-npc');
                if (opt.friendlyReward) {
                  const granted = markNpcHelped(npc.id);
                  if (granted) {
                    pushToast('🎀', `${npc.name} shared a ${opt.friendlyReward} with you!`);
                  }
                }
              }}
              className="px-3.5 py-2 rounded-2xl bg-gradient-to-r from-[#FFE6F2] to-[#D9EEFF] hover:brightness-95 text-xs font-bold border border-[#FF9FCB]/50"
            >
              💬 {opt.label}
            </button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};
