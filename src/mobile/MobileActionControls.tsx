import React, { useEffect, useRef, useState } from 'react';
import { Backpack, Hand, Smartphone, Sparkles, Zap } from 'lucide-react';
import { useMobile } from './MobileContext';

interface MobileActionControlsProps {
  onInteract: () => void;
  onAction: () => void;
  onRunChange: (running: boolean) => void;
  onOpenPhone: () => void;
  onOpenInventory: () => void;
  interactLabel?: string;
}

export const MobileActionControls: React.FC<MobileActionControlsProps> = ({
  onInteract,
  onAction,
  onRunChange,
  onOpenPhone,
  onOpenInventory,
  interactLabel = 'Interact',
}) => {
  const { settings, vibrate } = useMobile();
  const [running, setRunning] = useState(false);
  const onRunRef = useRef(onRunChange);
  onRunRef.current = onRunChange;

  useEffect(() => {
    const clearRun = () => {
      setRunning(false);
      onRunRef.current(false);
    };
    window.addEventListener('blur', clearRun);
    return () => {
      window.removeEventListener('blur', clearRun);
      onRunRef.current(false);
    };
  }, []);

  const primarySize =
    settings.controlSize === 'sm'
      ? 'w-12 h-12 text-[9px]'
      : settings.controlSize === 'lg'
      ? 'w-16 h-16 text-[10px]'
      : 'w-14 h-14 text-[9px]';

  const secondarySize =
    settings.controlSize === 'sm'
      ? 'w-10 h-10 text-[8px]'
      : settings.controlSize === 'lg'
      ? 'w-13 h-13 text-[9px]'
      : 'w-11 h-11 text-[8px]';

  return (
    <div
      style={{ touchAction: 'none' }}
      onPointerDown={(e) => e.stopPropagation()}
      className="flex flex-col items-end gap-2 select-none"
    >
      {/* Upper Utility Row: Phone + Inventory */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            vibrate(10);
            onOpenPhone();
          }}
          className={`${secondarySize} rounded-full bg-[#60A5FA]/90 text-white border-2 border-white shadow-md flex flex-col items-center justify-center active:scale-95 transition`}
          aria-label="Open Sriya's iPhone"
        >
          <Smartphone className="w-4 h-4" />
          <span className="font-pixel text-[7px] mt-0.5">Phone</span>
        </button>

        <button
          type="button"
          onClick={() => {
            vibrate(10);
            onOpenInventory();
          }}
          className={`${secondarySize} rounded-full bg-[#CDBBFF]/95 text-[#303B60] border-2 border-white shadow-md flex flex-col items-center justify-center active:scale-95 transition`}
          aria-label="Open Wardrobe & Inventory"
        >
          <Backpack className="w-4 h-4" />
          <span className="font-pixel text-[7px] mt-0.5">Bag</span>
        </button>
      </div>

      {/* Primary Gameplay Action Cluster: RUN · ACTION · INTERACT */}
      <div className="flex items-end gap-2">
        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
            e.preventDefault();
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // ignore
            }
            vibrate(8);
            setRunning(true);
            onRunChange(true);
          }}
          onPointerUp={(e) => {
            e.stopPropagation();
            setRunning(false);
            onRunChange(false);
          }}
          onPointerCancel={() => {
            setRunning(false);
            onRunChange(false);
          }}
          onLostPointerCapture={() => {
            setRunning(false);
            onRunChange(false);
          }}
          className={`${secondarySize} rounded-full border-2 border-white shadow-md flex flex-col items-center justify-center transition ${
            running
              ? 'bg-[#75BDF5] text-white scale-95'
              : 'bg-[#FFF8F5]/88 text-[#303B60]'
          }`}
          aria-label="Hold to Run"
        >
          <Zap className="w-4 h-4" />
          <span className="font-pixel text-[7px]">Run</span>
        </button>

        <button
          type="button"
          onClick={() => {
            vibrate(12);
            onAction();
          }}
          className={`${primarySize} rounded-full bg-[#A8D8FF]/95 text-[#303B60] border-2 border-white shadow-md flex flex-col items-center justify-center active:scale-95 transition`}
          aria-label="Perform Contextual Action"
        >
          <Sparkles className="w-4 h-4" />
          <span className="font-pixel text-[7px] mt-0.5">Action</span>
        </button>

        <button
          type="button"
          onClick={() => {
            vibrate(15);
            onInteract();
          }}
          className={`${primarySize} rounded-full bg-gradient-to-br from-[#FF6FAD] to-[#FF9FCB] text-white border-2 border-white shadow-lg flex flex-col items-center justify-center active:scale-95 transition`}
          aria-label="Interact / Open Door"
        >
          <Hand className="w-5 h-5" />
          <span className="font-pixel text-[7px] mt-0.5 leading-none">{interactLabel}</span>
        </button>
      </div>
    </div>
  );
};
