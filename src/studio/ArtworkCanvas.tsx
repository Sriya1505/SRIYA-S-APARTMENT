import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Paintbrush, RotateCcw, Save, Smartphone, Trash2 } from 'lucide-react';
import { ART_PALETTE_COLORS, ArtMedium } from './CreativeInventory';

export type CanvasPaperStyle = 'cream' | 'sketch-grid' | 'blush' | 'night';

interface ArtworkCanvasProps {
  onSaveArtwork: (payload: {
    title: string;
    medium: ArtMedium;
    imageDataUrl: string;
    displayOnWall: boolean;
    saveToPhone: boolean;
  }) => void;
}

const PAPER_BG: Record<CanvasPaperStyle, { label: string; color: string; grid?: string }> = {
  cream: { label: 'Cream Canvas', color: '#FFFDF9' },
  'sketch-grid': { label: 'Sketchbook', color: '#FFFBF7', grid: '#EBDDFD' },
  blush: { label: 'Blush Pastel', color: '#FFF0F7' },
  night: { label: 'Starry Night', color: '#1F2547' },
};

const MEDIUMS: { id: ArtMedium; alpha: number; lineCap: CanvasLineCap; blur: number }[] = [
  { id: 'Watercolor', alpha: 0.28, lineCap: 'round', blur: 3 },
  { id: 'Acrylic', alpha: 0.96, lineCap: 'round', blur: 0 },
  { id: 'Pencil Sketch', alpha: 0.72, lineCap: 'round', blur: 0 },
  { id: 'Pastel Marker', alpha: 0.55, lineCap: 'square', blur: 0 },
  { id: 'Crayon', alpha: 0.85, lineCap: 'butt', blur: 1 },
  { id: 'Digital Tablet', alpha: 1, lineCap: 'round', blur: 0 },
];

export const ArtworkCanvas: React.FC<ArtworkCanvasProps> = ({ onSaveArtwork }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const undoStackRef = useRef<string[]>([]);

  const [medium, setMedium] = useState<ArtMedium>('Watercolor');
  const [color, setColor] = useState('#FF6FAD');
  const [brushSize, setBrushSize] = useState(8);
  const [erasing, setErasing] = useState(false);
  const [paper, setPaper] = useState<CanvasPaperStyle>('cream');
  const [title, setTitle] = useState('');
  const [displayOnWall, setDisplayOnWall] = useState(true);
  const [undoCount, setUndoCount] = useState(0);

  const paintPaperBackground = (ctx: CanvasRenderingContext2D, style: CanvasPaperStyle) => {
    const { width, height } = ctx.canvas;
    const cfg = PAPER_BG[style];
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.fillStyle = cfg.color;
    ctx.fillRect(0, 0, width, height);
    if (cfg.grid) {
      ctx.strokeStyle = cfg.grid;
      ctx.lineWidth = 1;
      for (let x = 24; x < width; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 24; y < height; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    paintPaperBackground(ctx, paper);
    undoStackRef.current = [];
    setUndoCount(0);
  }, [paper]);

  const pushUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    undoStackRef.current = [...undoStackRef.current.slice(-14), canvas.toDataURL('image/png')];
    setUndoCount(undoStackRef.current.length);
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || undoStackRef.current.length === 0) return;
    const prevUrl = undoStackRef.current[undoStackRef.current.length - 1];
    undoStackRef.current = undoStackRef.current.slice(0, -1);
    setUndoCount(undoStackRef.current.length);
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = prevUrl;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    pushUndo();
    paintPaperBackground(ctx, paper);
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const drawSegment = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const spec = MEDIUMS.find((m) => m.id === medium) ?? MEDIUMS[0];
    ctx.save();
    ctx.lineCap = spec.lineCap;
    ctx.lineJoin = 'round';
    ctx.lineWidth = erasing ? brushSize * 2 : medium === 'Pencil Sketch' ? Math.max(1.5, brushSize * 0.45) : brushSize;
    ctx.strokeStyle = erasing ? PAPER_BG[paper].color : color;
    ctx.globalAlpha = erasing ? 1 : spec.alpha;
    if (!erasing && spec.blur > 0) {
      ctx.shadowColor = color;
      ctx.shadowBlur = spec.blur;
    }
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();

    // Subtle stipple grain for Crayon medium
    if (!erasing && medium === 'Crayon') {
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.4;
      for (let i = 0; i < 4; i++) {
        const jx = (Math.random() - 0.5) * brushSize;
        const jy = (Math.random() - 0.5) * brushSize;
        ctx.fillRect(to.x + jx, to.y + jy, 2, 2);
      }
    }
    ctx.restore();
  };

  const exportAndSave = (saveToPhone: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const imageDataUrl = canvas.toDataURL('image/png');
    onSaveArtwork({
      title: title.trim() || `${medium} Creation`,
      medium,
      imageDataUrl,
      displayOnWall,
      saveToPhone,
    });
    setTitle('');
  };

  return (
    <div className="space-y-3">
      {/* Medium & Paper Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {MEDIUMS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMedium(m.id);
                setErasing(false);
              }}
              className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border transition ${
                !erasing && medium === m.id
                  ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                  : 'bg-white text-[#303B60] border-[#D9EEFF] hover:bg-[#FFF0F7]'
              }`}
            >
              {m.id}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setErasing((v) => !v)}
            className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border flex items-center gap-1 ${
              erasing
                ? 'bg-[#303B60] text-white border-[#303B60]'
                : 'bg-white text-[#303B60] border-[#D9EEFF]'
            }`}
          >
            <Eraser className="w-3 h-3" /> Eraser
          </button>
        </div>

        <div className="flex items-center gap-1">
          {(Object.keys(PAPER_BG) as CanvasPaperStyle[]).map((pid) => (
            <button
              key={pid}
              type="button"
              onClick={() => setPaper(pid)}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                paper === pid
                  ? 'bg-[#75BDF5] text-white border-[#75BDF5]'
                  : 'bg-white text-[#303B60] border-[#D9EEFF]'
              }`}
            >
              {PAPER_BG[pid].label}
            </button>
          ))}
        </div>
      </div>

      {/* Color Swatches + Brush Size + Undo/Clear */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-white border border-[#FF9FCB]/40">
        <div className="flex items-center gap-1.5 flex-wrap">
          {ART_PALETTE_COLORS.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => {
                setColor(hex);
                setErasing(false);
              }}
              style={{ backgroundColor: hex }}
              aria-label={`Select color ${hex}`}
              className={`w-5 h-5 rounded-full border-2 transition ${
                !erasing && color === hex ? 'border-[#303B60] scale-125' : 'border-[#D9EEFF]'
              }`}
            />
          ))}
          <input
            type="color"
            value={color}
            onChange={(e) => {
              setColor(e.target.value);
              setErasing(false);
            }}
            title="Custom color"
            className="w-6 h-6 rounded-full cursor-pointer border border-[#CDBBFF]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Paintbrush className="w-3.5 h-3.5 text-[#FF6FAD]" />
          <input
            type="range"
            min={2}
            max={28}
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="w-20 accent-[#FF6FAD]"
            aria-label="Brush size"
          />
          <span className="text-[10px] font-mono w-6">{brushSize}px</span>
          <button
            type="button"
            disabled={undoCount === 0}
            onClick={handleUndo}
            className="p-1.5 rounded-lg bg-[#F7EFFF] disabled:opacity-40"
            title="Undo stroke"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
            title="Clear canvas"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive HTML5 Drawing Surface */}
      <div className="rounded-2xl overflow-hidden border-2 border-[#CDBBFF] shadow-inner bg-white">
        <canvas
          ref={canvasRef}
          width={640}
          height={360}
          style={{ touchAction: 'none' }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            pushUndo();
            drawingRef.current = true;
            const pt = getCanvasPoint(e);
            lastPtRef.current = pt;
            drawSegment(pt, { x: pt.x + 0.2, y: pt.y + 0.2 });
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current || !lastPtRef.current) return;
            const pt = getCanvasPoint(e);
            drawSegment(lastPtRef.current, pt);
            lastPtRef.current = pt;
          }}
          onPointerUp={() => {
            drawingRef.current = false;
            lastPtRef.current = null;
          }}
          onPointerCancel={() => {
            drawingRef.current = false;
            lastPtRef.current = null;
          }}
          className="w-full h-[240px] sm:h-[290px] cursor-crosshair block"
        />
      </div>

      {/* Save Artwork Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Name your artwork (e.g. Sakura Sunset)..."
          className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-white border border-[#CDBBFF] text-xs focus:outline-none focus:border-[#FF6FAD]"
        />
        <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-[#FF9FCB]/50 text-[11px] font-bold cursor-pointer">
          <input
            type="checkbox"
            checked={displayOnWall}
            onChange={(e) => setDisplayOnWall(e.target.checked)}
            className="accent-[#FF6FAD]"
          />
          Display on Wall
        </label>
        <button
          type="button"
          onClick={() => exportAndSave(false)}
          className="px-3.5 py-2 rounded-xl bg-[#FF6FAD] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
        >
          <Save className="w-3.5 h-3.5" /> Save Artwork
        </button>
        <button
          type="button"
          onClick={() => exportAndSave(true)}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#75BDF5] to-[#FF6FAD] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
        >
          <Smartphone className="w-3.5 h-3.5" /> Save &amp; Send to iPhone Gallery
        </button>
      </div>
    </div>
  );
};
