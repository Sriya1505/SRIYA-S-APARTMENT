import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Utensils, GlassWater, Sparkles, ChefHat } from 'lucide-react';
import { useKitchen } from './CookingController';
import { FoodRenderer } from './FoodRenderer';

interface DiningInteractionProps {
  onClose: () => void;
  onOpenRecipeBook: () => void;
  onOpenSink: () => void;
}

export const DiningInteraction: React.FC<DiningInteractionProps> = ({
  onClose,
  onOpenRecipeBook,
  onOpenSink,
}) => {
  const { servedDishes, dirtyDishesCount, eatServedDish, drinkKitchenWater } = useKitchen();
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/45 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#E6F4FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#FF9FCB]/70 via-[#FFE6F2] to-[#CDBBFF]/65 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Utensils className="w-6 h-6 text-[#303B60]" />
            <div>
              <h2 className="font-pixel text-sm sm:text-base text-[#303B60]">
                DINING & SERVING TABLE
              </h2>
              <p className="text-xs text-[#54608C]">
                Sit down, enjoy your freshly cooked homemade dishes & hydrate!
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/85 hover:bg-white text-[#303B60]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {notice && (
            <div className="px-3.5 py-2 rounded-xl bg-[#D9EEFF] text-[#303B60] text-xs font-bold">
              {notice}
            </div>
          )}

          {servedDishes.length === 0 ? (
            <div className="p-8 rounded-3xl bg-white/90 border border-[#FF9FCB]/40 text-center space-y-3">
              <p className="text-3xl">🍽️</p>
              <p className="font-pixel text-xs text-[#303B60]">TABLE IS READY FOR YOUR NEXT MEAL</p>
              <p className="text-xs text-[#6A739C]">
                Cook a dish in the Kitchen to plate & serve it onto your dining table!
              </p>
              <button
                onClick={onOpenRecipeBook}
                className="px-5 py-2 rounded-2xl bg-[#FF6FAD] text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <ChefHat className="w-4 h-4" /> Cook Something Delicious
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {servedDishes.map((dish) => (
                <div
                  key={dish.id}
                  className="p-3.5 rounded-2xl bg-white/95 border-2 border-[#FF9FCB]/50 flex items-center gap-3"
                >
                  <FoodRenderer
                    stage="plated"
                    dishShape={dish.dishShape}
                    foodColor={dish.foodColor}
                    accentColor={dish.accentColor}
                    size={62}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#303B60] truncate">{dish.name}</p>
                    <p className="text-[10px] text-[#6A739C]">
                      {dish.servingsLeft}/{dish.totalServings} servings left · {dish.quality}
                    </p>
                    <button
                      onClick={() => {
                        const res = eatServedDish(dish.id);
                        setNotice(res.message);
                      }}
                      className="mt-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] text-white text-xs font-bold shadow-sm hover:brightness-105"
                    >
                      😋 Eat Serving
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Water & Cleanup Bar */}
          <div className="p-3.5 rounded-2xl bg-white/90 border border-[#A8D8FF] flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() => {
                drinkKitchenWater();
                setNotice('Sipped a chilled glass of pure water! 💧');
              }}
              className="px-4 py-2 rounded-xl bg-[#D9EEFF] text-[#303B60] text-xs font-bold hover:bg-[#A8D8FF] flex items-center gap-1.5"
            >
              <GlassWater className="w-4 h-4 text-[#5BA4E6]" /> Drink Chilled Water
            </button>

            <button
              onClick={onOpenSink}
              className="px-4 py-2 rounded-xl bg-[#F7EFFF] text-[#303B60] text-xs font-bold border border-[#CDBBFF] flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-[#FF6FAD]" />
              Sink & Cleanup ({dirtyDishesCount} dirty dish{dirtyDishesCount === 1 ? '' : 'es'})
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
