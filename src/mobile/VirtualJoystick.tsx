import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useMobile } from './MobileContext';

interface VirtualJoystickProps {
  onVectorChange: (dx: number, dy: number) => void;
}

/**
 * Smooth 360-degree pastel touch Virtual Joystick supporting Up, Down, Left, Right,
 * and normalized Diagonal movement. Reliably resets on pointer up, cancel, lost capture,
 * window blur, or component unmount so movement never gets stuck on touch devices.
 */
export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({ onVectorChange }) => {
  const { settings } = useMobile();
  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const onVectorRef = useRef(onVectorChange);
  onVectorRef.current = onVectorChange;

  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const diameter =
    settings.controlSize === 'sm' ? 96 : settings.controlSize === 'lg' ? 132 : 114;
  const maxRadius = diameter * 0.36;

  const resetStick = useCallback(() => {
    pointerIdRef.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    onVectorRef.current(0, 0);
  }, []);

  // Always clear joystick vector if unmounted (e.g., modal opens) or window loses focus
  useEffect(() => {
    window.addEventListener('blur', resetStick);
    return () => {
      window.removeEventListener('blur', resetStick);
      onVectorRef.current(0, 0);
    };
  }, [resetStick]);

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rawX = clientX - cx;
    const rawY = clientY - cy;
    const dist = Math.hypot(rawX, rawY);
    const deadzone = 7;

    if (dist < deadzone) {
      setKnob({ x: 0, y: 0 });
      onVectorRef.current(0, 0);
      return;
    }

    const clampedDist = Math.min(maxRadius, dist);
    const nx = rawX / dist;
    const ny = rawY / dist;
    setKnob({ x: nx * clampedDist, y: ny * clampedDist });

    // Apply touch sensitivity curve while keeping diagonal speed strictly bounded <= 1
    const mag = Math.min(1, (clampedDist / maxRadius) * settings.touchSensitivity);
    onVectorRef.current(nx * mag, ny * mag);
  };

  return (
    <div
      ref={baseRef}
      style={{ width: diameter, height: diameter, touchAction: 'none' }}
      onPointerDown={(e) => {
        e.stopPropagation();
        e.preventDefault();
        pointerIdRef.current = e.pointerId;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore unsupported pointer capture
        }
        setActive(true);
        updateFromClient(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        e.stopPropagation();
        updateFromClient(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        e.stopPropagation();
        resetStick();
      }}
      onPointerCancel={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        resetStick();
      }}
      onLostPointerCapture={() => {
        if (pointerIdRef.current !== null) resetStick();
      }}
      aria-label="Virtual movement joystick"
      className={`relative rounded-full select-none flex items-center justify-center border-2 transition-opacity ${
        active
          ? 'bg-[#FFF8F5]/75 border-[#FF6FAD] opacity-100 shadow-lg'
          : 'bg-[#FFF8F5]/48 border-white/80 opacity-85 shadow-md'
      } backdrop-blur-md`}
    >
      {/* Subtle cardinal dot guides */}
      <span className="absolute top-2.5 w-1.5 h-1.5 rounded-full bg-[#FF9FCB]" />
      <span className="absolute bottom-2.5 w-1.5 h-1.5 rounded-full bg-[#FF9FCB]" />
      <span className="absolute left-2.5 w-1.5 h-1.5 rounded-full bg-[#A8D8FF]" />
      <span className="absolute right-2.5 w-1.5 h-1.5 rounded-full bg-[#A8D8FF]" />

      {/* Draggable Pastel Thumb Knob */}
      <div
        style={{
          transform: `translate(${knob.x}px, ${knob.y}px)`,
          width: diameter * 0.42,
          height: diameter * 0.42,
        }}
        className="rounded-full bg-gradient-to-br from-[#FF8EBF] via-[#CDBBFF] to-[#8BC9FA] border-2 border-white shadow-md pointer-events-none"
      />
    </div>
  );
};
