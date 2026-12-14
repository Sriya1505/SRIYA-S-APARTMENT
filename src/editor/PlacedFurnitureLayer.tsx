import React, { useRef, useState } from 'react';
import { RoomId } from '../types/apartment';
import { CatalogItemSprite, getCatalogItem } from './catalog';
import { PlacedFurnitureItem, useCustomization } from './CustomizationContext';

interface PlacedFurnitureLayerProps {
  roomId: RoomId;
  layerFilter: 'rug' | 'non-rug';
}

export const PlacedFurnitureLayer: React.FC<PlacedFurnitureLayerProps> = ({
  roomId,
  layerFilter,
}) => {
  const {
    editMode,
    placedByRoom,
    selectedPlacedUid,
    setSelectedPlacedUid,
    movePlacedItem,
    updatePlacedItem,
  } = useCustomization();

  const [invalidUid, setInvalidUid] = useState<string | null>(null);
  const pinchResizeRef = useRef<{ uid: string; startDist: number; startScale: number } | null>(null);

  // Depth-sort by bottom Y so nearer furniture layers cleanly over farther furniture
  const items = (placedByRoom[roomId] ?? [])
    .filter((p) => {
      const meta = getCatalogItem(p.catalogId);
      if (!meta) return false;
      return layerFilter === 'rug' ? meta.layer === 'rug' : meta.layer !== 'rug';
    })
    .sort((a, b) => {
      const ma = getCatalogItem(a.catalogId);
      const mb = getCatalogItem(b.catalogId);
      const ay = a.y + (ma ? ma.h * a.scale : 0);
      const by = b.y + (mb ? mb.h * b.scale : 0);
      return ay - by;
    });

  const handleStartDrag = (
    e: React.PointerEvent<SVGGElement>,
    placed: PlacedFurnitureItem
  ) => {
    if (!editMode) return;
    e.stopPropagation();
    setSelectedPlacedUid(placed.uid);

    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;

    const toSvg = (clientX: number, clientY: number) => {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const ctm = svg.getScreenCTM();
      return ctm ? pt.matrixTransform(ctm.inverse()) : { x: placed.x, y: placed.y };
    };

    const startSvg = toSvg(e.clientX, e.clientY);
    const offsetX = startSvg.x - placed.x;
    const offsetY = startSvg.y - placed.y;

    const onMove = (ev: PointerEvent) => {
      const cur = toSvg(ev.clientX, ev.clientY);
      const res = movePlacedItem(roomId, placed.uid, cur.x - offsetX, cur.y - offsetY);
      setInvalidUid(res.ok ? null : placed.uid);
    };

    const onUp = () => {
      setInvalidUid(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <g>
      {items.map((placed) => {
        const meta = getCatalogItem(placed.catalogId);
        if (!meta) return null;
        const rot = placed.rotation ?? 0;
        const w = meta.w * placed.scale;
        const h = meta.h * placed.scale;
        const selected = editMode && selectedPlacedUid === placed.uid;
        const blocked = invalidUid === placed.uid;

        return (
          <g
            key={placed.uid}
            transform={`translate(${placed.x}, ${placed.y})`}
            onPointerDown={(e) => handleStartDrag(e, placed)}
            onTouchStart={(e) => {
              if (!editMode || e.touches.length !== 2) return;
              e.stopPropagation();
              setSelectedPlacedUid(placed.uid);
              const dist = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
              );
              pinchResizeRef.current = {
                uid: placed.uid,
                startDist: dist,
                startScale: placed.scale,
              };
            }}
            onTouchMove={(e) => {
              if (!editMode || e.touches.length !== 2) return;
              const p = pinchResizeRef.current;
              if (!p || p.uid !== placed.uid) return;
              e.stopPropagation();
              const dist = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
              );
              const ratio = dist / Math.max(1, p.startDist);
              const rawScale = p.startScale * ratio;
              const snapped = rawScale < 0.9 ? 0.8 : rawScale > 1.12 ? 1.25 : 1;
              if (snapped !== placed.scale) {
                updatePlacedItem(roomId, placed.uid, { scale: snapped });
              }
            }}
            onTouchEnd={() => {
              pinchResizeRef.current = null;
            }}
            style={{ cursor: editMode ? 'grab' : 'default', touchAction: editMode ? 'none' : 'auto' }}
          >
            {/* Soft floor grounding shadow */}
            {meta.layer === 'floor' && (
              <ellipse
                cx={w / 2}
                cy={h - 2}
                rx={w * 0.44}
                ry="8"
                fill="#303B60"
                opacity="0.14"
              />
            )}

            <g transform={`rotate(${rot}, ${w / 2}, ${h / 2})`}>
              <g
                transform={
                  placed.flipX
                    ? `translate(${w}, 0) scale(${-placed.scale}, ${placed.scale})`
                    : `scale(${placed.scale})`
                }
              >
                <CatalogItemSprite
                  item={meta}
                  color={placed.color}
                  material={placed.material ?? 'pastel'}
                />
              </g>
            </g>

            {editMode && (
              <>
                <rect
                  x="-5"
                  y="-5"
                  width={w + 10}
                  height={h + 10}
                  rx="8"
                  fill={blocked ? 'rgba(239,68,68,0.12)' : 'none'}
                  stroke={blocked ? '#EF4444' : selected ? '#FF6FAD' : '#A8D8FF'}
                  strokeWidth={selected ? '3.5' : '2'}
                  strokeDasharray={selected ? undefined : '6 4'}
                />

                {/* Interactive Rotation Handle on Top Center when selected */}
                {selected && (
                  <g
                    transform={`translate(${w / 2}, -22)`}
                    style={{ cursor: 'pointer' }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      const nextRot = ((placed.rotation ?? 0) + 90) % 360;
                      updatePlacedItem(roomId, placed.uid, { rotation: nextRot });
                    }}
                  >
                    <line x1="0" y1="10" x2="0" y2="17" stroke="#FF6FAD" strokeWidth="2.5" />
                    <circle
                      cx="0"
                      cy="0"
                      r="11"
                      fill="#FF6FAD"
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    <text
                      x="0"
                      y="4"
                      textAnchor="middle"
                      fontSize="11"
                      fill="#FFFFFF"
                      fontWeight="bold"
                    >
                      ↻
                    </text>
                  </g>
                )}
              </>
            )}
          </g>
        );
      })}
    </g>
  );
};
