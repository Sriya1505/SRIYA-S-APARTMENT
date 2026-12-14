import React from 'react';
import { Coffee, Popcorn, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { useKitchen } from '../kitchen/CookingController';
import { CINEMA_SNACK_CATALOG, useTheatre } from './MovieNightSystem';

interface SnackBarProps {
  onFeedback?: (msg: string) => void;
}

/**
 * Interactive Luxury Cinema Snack Bar & Popcorn Counter.
 * 100% free (zero coins), connected to Sriya's real Kitchen pantry/fridge ingredients where available.
 */
export const SnackBar: React.FC<SnackBarProps> = ({ onFeedback }) => {
  const { theatre, addSnackToTray, consumeTraySnack, refillAllTrayDrinks, clearSnackTray } =
    useTheatre();
  const { inventory } = useKitchen();

  const snacks = CINEMA_SNACK_CATALOG.filter((i) => i.kind === 'snack');
  const drinks = CINEMA_SNACK_CATALOG.filter((i) => i.kind === 'drink');

  const isInKitchen = (link?: string) => {
    if (!link) return false;
    const needle = link.toLowerCase();
    return Object.values(inventory).some(
      (entry) => entry.ingredientId.toLowerCase().includes(needle) && entry.quantity > 0
    );
  };

  return (
    <div className="space-y-4 text-xs text-white">
      {/* Live Carried Cinema Snack Tray */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#281E4A] via-[#232A52] to-[#1D2D52] border border-[#FF9FCB]/45 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-pixel text-[11px] text-[#FF9FCB] flex items-center gap-1.5">
              <Popcorn className="w-4 h-4" /> SRIYA&apos;S MOVIE SNACK TRAY ({theatre.traySnacks.length}/6)
            </p>
            <p className="text-[10px] text-[#D9EEFF]">
              All cinema snacks &amp; mini-fridge drinks are 100% free! Collect them to eat &amp; sip while watching.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                refillAllTrayDrinks();
                onFeedback?.('Refilled all chilled drinks on your cinema tray! 🥤');
              }}
              className="px-2.5 py-1.5 rounded-xl bg-[#75BDF5] text-[#141830] font-bold text-[10px] flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Refill Drinks
            </button>
            {theatre.traySnacks.length > 0 && (
              <button
                type="button"
                onClick={clearSnackTray}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#FDA4AF] font-bold text-[10px] flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Clear Tray
              </button>
            )}
          </div>
        </div>

        {theatre.traySnacks.length === 0 ? (
          <p className="text-[11px] text-slate-300 bg-black/20 rounded-xl p-3 text-center">
            Your tray is empty — pop fresh butter popcorn or grab snacks &amp; chilled drinks below!
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {theatre.traySnacks.map((item) => {
              const def = CINEMA_SNACK_CATALOG.find((c) => c.id === item.snackId);
              if (!def) return null;
              return (
                <button
                  key={item.snackId}
                  type="button"
                  onClick={() => {
                    const res = consumeTraySnack(item.snackId);
                    onFeedback?.(
                      res.finished
                        ? `Finished ${res.snackName}! Grab another free refill anytime ✨`
                        : res.kind === 'drink'
                        ? `Sipping chilled ${res.snackName} 🥤`
                        : `Enjoying ${res.snackName} 🍿`
                    );
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-[#FF6FAD]/35 border border-white/20 flex items-center gap-2 transition"
                >
                  <span className="text-base">{def.emoji}</span>
                  <div className="text-left">
                    <p className="font-bold text-[11px]">{def.name}</p>
                    <p className="text-[9px] text-[#FFE6F2]">
                      {item.bitesLeft}/4 left · Click to {def.kind === 'drink' ? 'sip' : 'eat'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Popcorn Machine & Cinema Snacks Grid */}
      <div className="space-y-2">
        <p className="font-pixel text-[10px] text-[#FFF3B0] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> POPCORN MACHINE, NACHOS, COOKIES &amp; CANDY JARS
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {snacks.map((item) => {
            const onTray = theatre.traySnacks.some((s) => s.snackId === item.id);
            const kitchenSynced = isInKitchen(item.kitchenLink);
            return (
              <div
                key={item.id}
                className="p-3 rounded-2xl bg-[#181E3B] border border-white/15 flex flex-col justify-between gap-2"
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border border-white/20"
                    style={{ backgroundColor: `${item.color}33` }}
                  >
                    {item.emoji}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-[11px] text-white">{item.name}</p>
                    <p className="text-[10px] text-[#CBD5E1] leading-snug mt-0.5">{item.description}</p>
                    {kitchenSynced && (
                      <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-[#7CE0B8]/20 text-[#7CE0B8] text-[9px] font-bold">
                        ✓ Fresh from Kitchen ({item.kitchenLink})
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addSnackToTray(item.id);
                    onFeedback?.(
                      item.id.includes('popcorn')
                        ? `Popped fresh ${item.name} & placed on your cinema tray! 🍿`
                        : `Added ${item.name} to your cinema snack tray! ✨`
                    );
                  }}
                  className={`w-full py-1.5 rounded-xl font-bold text-[10px] transition ${
                    onTray
                      ? 'bg-[#7CE0B8] text-[#141830]'
                      : 'bg-[#FF6FAD] hover:bg-[#FF559D] text-white'
                  }`}
                >
                  {onTray ? '✓ Refill Bucket on Tray' : item.id.includes('popcorn') ? '🍿 Pop Fresh & Add' : '+ Add to Tray'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mini Refrigerator & Chilled Cinema Drinks */}
      <div className="space-y-2">
        <p className="font-pixel text-[10px] text-[#A8D8FF] flex items-center gap-1.5">
          <Coffee className="w-3.5 h-3.5" /> MINI FRIDGE · SOFT DRINKS, JUICE &amp; CHILLED WATER
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {drinks.map((drink) => {
            const onTray = theatre.traySnacks.some((s) => s.snackId === drink.id);
            return (
              <div
                key={drink.id}
                className="p-3 rounded-2xl bg-[#181E3B] border border-[#75BDF5]/30 flex flex-col justify-between gap-2"
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border border-white/20"
                    style={{ backgroundColor: `${drink.color}33` }}
                  >
                    {drink.emoji}
                  </div>
                  <div>
                    <p className="font-bold text-[11px] text-white">{drink.name}</p>
                    <p className="text-[10px] text-[#CBD5E1] leading-snug mt-0.5">{drink.description}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addSnackToTray(drink.id);
                    onFeedback?.(`Grabbed chilled ${drink.name} from the Cinema Mini Fridge! 🥤`);
                  }}
                  className={`w-full py-1.5 rounded-xl font-bold text-[10px] transition ${
                    onTray
                      ? 'bg-[#A8D8FF] text-[#141830]'
                      : 'bg-[#5BA4E6] hover:bg-[#4993D8] text-white'
                  }`}
                >
                  {onTray ? '✓ Refill Cold Drink' : '🥤 Grab from Mini Fridge'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
