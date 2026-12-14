import React from 'react';
import { Scissors } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { FABRIC_CARE_ACTIVITIES } from './LaundryInventory';
import { useLaundry } from './LaundryWorkflow';

export const FabricCareStation: React.FC = () => {
  const { pushToast } = useApartment();
  const { laundry, performFabricCare } = useLaundry();

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-3xl bg-gradient-to-r from-[#FFF0F7] via-[#F7EFFF] to-[#EBF6FF] border-2 border-[#CDBBFF] flex items-center justify-between gap-3">
        <div>
          <p className="font-pixel text-[10px] text-[#303B60] flex items-center gap-1.5">
            <Scissors className="w-3.5 h-3.5 text-[#FF6FAD]" /> CLOTHING CARE, SEWING &amp; REPAIR CORNER
          </p>
          <p className="text-[10px] text-[#54608C] mt-0.5">
            Pastel sewing machine, thread spools, buttons, patches, lint roller, fabric shaver &amp; shoe-cleaning kit
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-white border border-[#FF9FCB]/50 text-[10px] font-bold">
          {laundry.completedCareTasksCount} care tasks done
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {FABRIC_CARE_ACTIVITIES.map((act) => (
          <div
            key={act.id}
            className="p-3.5 rounded-2xl bg-white border border-[#D9EEFF] hover:border-[#FF9FCB] flex flex-col justify-between gap-2.5 transition"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">{act.emoji}</span>
                <div>
                  <p className="font-bold text-xs text-[#303B60]">{act.label}</p>
                  <p className="text-[9px] font-semibold text-[#FF6FAD]">{act.tool}</p>
                </div>
              </div>
              <p className="text-[10px] text-[#6A739C] mt-1.5 leading-snug">{act.description}</p>
            </div>
            <button
              type="button"
              onClick={() => pushToast(act.emoji, performFabricCare(act.id))}
              className="w-full py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#CDBBFF] text-white font-pixel text-[8.5px]"
            >
              DO CARE TASK ✨
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
