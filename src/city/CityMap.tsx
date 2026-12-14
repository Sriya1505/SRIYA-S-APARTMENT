import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { X, Navigation, ZoomIn, ZoomOut, MapPin, CheckCircle2 } from 'lucide-react';
import { useCity } from './CityContext';
import { CITY_LOCATIONS, CITY_WORLD_H, CITY_WORLD_W } from './cityData';
import { CityLocationId } from './cityTypes';

interface CityMapProps {
  onClose: () => void;
}

/**
 * Interactive Zoom & Pan Open City Map
 * Displays APT #15 ♡, all 11 destinations, Bus Stops, discovered vs undiscovered places,
 * Sriya's live position, and sets route guidance WITHOUT auto-teleporting.
 */
export const CityMap: React.FC<CityMapProps> = ({ onClose }) => {
  const {
    playerX,
    playerY,
    discoveredLocations,
    guidedDestination,
    setGuidedDestination,
  } = useCity();

  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<CityLocationId>(guidedDestination ?? 'cafe');
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);

  const selectedLoc = CITY_LOCATIONS.find((l) => l.id === selectedId) ?? CITY_LOCATIONS[0];
  const discoveredCount = discoveredLocations.length;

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
        className="w-full max-w-5xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#EBF6FF] to-[#FFF0F7] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#A8D8FF]/75 via-[#CDBBFF]/65 to-[#FF9FCB]/70 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-[#303B60]" />
            <div>
              <h2 className="font-pixel text-sm sm:text-base text-[#303B60]">
                SRIYA&apos;S WORLD · INTERACTIVE CITY MAP
              </h2>
              <p className="text-xs text-[#303B60]/80">
                Discovered {discoveredCount}/{CITY_LOCATIONS.length} locations · Click any spot to set walking guidance!
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoom((z) => Math.max(0.85, z - 0.15))}
              className="p-2 rounded-xl bg-white/85 text-[#303B60]"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.min(1.5, z + 0.15))}
              className="p-2 rounded-xl bg-white/85 text-[#303B60]"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="p-2 rounded-xl bg-white/85 text-[#303B60]">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 flex-1 overflow-auto flex flex-col gap-3">
          {/* Interactive Map Canvas (supports touch pan & two-finger pinch-to-zoom) */}
          <div
            className="w-full rounded-2xl overflow-auto border-2 border-[#A8D8FF]/70 bg-[#EBF6FF] p-2"
            onTouchStart={(e) => {
              if (e.touches.length === 2) {
                const dist = Math.hypot(
                  e.touches[0].clientX - e.touches[1].clientX,
                  e.touches[0].clientY - e.touches[1].clientY
                );
                pinchRef.current = { dist, zoom };
              }
            }}
            onTouchMove={(e) => {
              if (e.touches.length === 2 && pinchRef.current) {
                const dist = Math.hypot(
                  e.touches[0].clientX - e.touches[1].clientX,
                  e.touches[0].clientY - e.touches[1].clientY
                );
                const nextZoom = Math.max(
                  0.85,
                  Math.min(1.6, Number((pinchRef.current.zoom * (dist / pinchRef.current.dist)).toFixed(2)))
                );
                setZoom(nextZoom);
              }
            }}
            onTouchEnd={() => {
              pinchRef.current = null;
            }}
          >
            <svg
              viewBox={`0 0 ${CITY_WORLD_W} ${CITY_WORLD_H}`}
              style={{ width: `${Math.round(zoom * 100)}%`, minWidth: '640px' }}
              className="mx-auto block pixel-crisp"
            >
              {/* Pastel Map Background & Boulevard */}
              <rect x="0" y="0" width={CITY_WORLD_W} height={CITY_WORLD_H} fill="#F7EFFF" />
              <rect x="0" y="560" width={CITY_WORLD_W} height="165" fill="#CBD5E1" />
              <line x1="0" y1="642" x2={CITY_WORLD_W} y2="642" stroke="#FFF8F5" strokeWidth="6" strokeDasharray="36 28" />

              {/* Destinations */}
              {CITY_LOCATIONS.map((loc) => {
                const isDisc = discoveredLocations.includes(loc.id);
                const isSel = selectedId === loc.id;
                const isGuided = guidedDestination === loc.id;
                return (
                  <g
                    key={loc.id}
                    onClick={() => setSelectedId(loc.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <rect
                      x={loc.x}
                      y={loc.y}
                      width={loc.w}
                      height={loc.h}
                      rx="18"
                      fill={isDisc ? loc.roofColor : '#E2E8F0'}
                      stroke={isSel || isGuided ? '#FF6FAD' : '#FFFFFF'}
                      strokeWidth={isSel || isGuided ? '12' : '6'}
                    />
                    <text
                      x={loc.x + loc.w / 2}
                      y={loc.y + loc.h / 2 - 8}
                      textAnchor="middle"
                      fontSize="48"
                    >
                      {loc.icon}
                    </text>
                    <text
                      x={loc.x + loc.w / 2}
                      y={loc.y + loc.h / 2 + 42}
                      textAnchor="middle"
                      fill="#303B60"
                      fontFamily="'Silkscreen', monospace"
                      fontSize="24"
                      fontWeight="bold"
                    >
                      {isDisc ? loc.shortName : '???'}
                    </text>
                  </g>
                );
              })}

              {/* Guided Dotted Line from Sriya to Target */}
              {guidedDestination && (() => {
                const target = CITY_LOCATIONS.find((l) => l.id === guidedDestination);
                if (!target) return null;
                return (
                  <line
                    x1={playerX}
                    y1={playerY}
                    x2={target.doorX}
                    y2={target.doorY}
                    stroke="#FF6FAD"
                    strokeWidth="12"
                    strokeDasharray="24 18"
                  />
                );
              })()}

              {/* Sriya Live Location Pin */}
              <g transform={`translate(${playerX}, ${playerY})`}>
                <circle cx="0" cy="0" r="36" fill="#FF6FAD" stroke="#FFFFFF" strokeWidth="8" />
                <text x="0" y="12" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="26">
                  ♡
                </text>
              </g>
            </svg>
          </div>

          {/* Selected Destination Footer */}
          <div className="p-3.5 rounded-2xl bg-white/95 border border-[#FF9FCB]/50 flex flex-wrap items-center justify-between gap-3 text-xs text-[#303B60]">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{selectedLoc.icon}</span>
              <div>
                <p className="font-pixel text-xs flex items-center gap-2">
                  {selectedLoc.name}
                  {discoveredLocations.includes(selectedLoc.id) ? (
                    <span className="text-[10px] text-emerald-600 font-sans font-bold flex items-center gap-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Discovered
                    </span>
                  ) : (
                    <span className="text-[10px] text-amber-600 font-sans font-bold">
                      Walk there to discover!
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-[#54608C] mt-0.5">{selectedLoc.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {guidedDestination && (
                <button
                  onClick={() => setGuidedDestination(null)}
                  className="px-3 py-2 rounded-xl bg-[#F7EFFF] text-[#303B60] font-bold"
                >
                  Clear Route
                </button>
              )}
              <button
                onClick={() => {
                  setGuidedDestination(selectedLoc.id);
                  onClose();
                }}
                className="px-4 py-2 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] shadow flex items-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5" /> Guide Sriya Here
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
