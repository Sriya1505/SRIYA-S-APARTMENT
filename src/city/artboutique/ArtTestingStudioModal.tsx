import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Eraser,
  PaintBucket,
  Paintbrush,
  Pencil,
  Redo2,
  Save,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';

interface ArtTestingStudioModalProps {
  onSaveToGallery: (payload: { title: string; imageDataUrl: string }) => void;
  onClose: () => void;
}

type ToolMode = 'pencil' | 'brush' | 'eraser' | 'fill';
type CanvasBgId = 'ivory' | 'cream-linen' | 'blush' | 'midnight' | 'dot-grid';

const CANVAS_W = 640;
const CANVAS_H = 420;

const PALETTE_SWATCHES = [
  '#263052', '#FF6FAD', '#FF9FCB', '#FFB3D9', '#E8A5B8', '#DFC088',
  '#F4A261', '#FFE082', '#7CE0B8', '#58C482', '#A8D8FF', '#5BA4E6',
  '#CDBBFF', '#8E6DE0', '#6E473B', '#FFFFFF',
];

const BG_OPTIONS: { id: CanvasBgId; label: string; fill: string }[] = [
  { id: 'ivory', label: 'Ivory Paper', fill: '#FFFDF9' },
  { id: 'cream-linen', label: 'Cream Linen', fill: '#FAF2E6' },
  { id: 'blush', label: 'Blush Pastel', fill: '#FFF0F7' },
  { id: 'midnight', label: 'Starry Navy', fill: '#1E254D' },
  { id: 'dot-grid', label: 'Dotted Grid', fill: '#FFFFFF' },
];

function hexToRgba(hex: string): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255, 255];
}

export const ArtTestingStudioModal: React.FC<ArtTestingStudioModalProps> = ({
  onSaveToGallery,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const [tool, setTool] = useState<ToolMode>('brush');
  const [color, setColor] = useState('#FF6FAD');
  const [brushSize, setBrushSize] = useState(8);
  const [bgId, setBgId] = useState<CanvasBgId>('ivory');
  const [title, setTitle] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const paintBackground = (ctx: CanvasRenderingContext2D, targetBg: CanvasBgId) => {
    const opt = BG_OPTIONS.find((b) => b.id === targetBg) ?? BG_OPTIONS[0];
    ctx.fillStyle = opt.fill;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    if (targetBg === 'dot-grid') {
      ctx.fillStyle = '#D5CCE8';
      for (let gx = 20; gx < CANVAS_W; gx += 20) {
        for (let gy = 20; gy < CANVAS_H; gy += 20) {
          ctx.fillRect(gx, gy, 2, 2);
        }
      }
    }
  };

  const pushSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIdx + 1);
      const next = [...sliced, url].slice(-25);
      setHistoryIdx(next.length - 1);
      return next;
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    paintBackground(ctx, 'ivory');
    const initUrl = canvas.toDataURL('image/png');
    setHistory([initUrl]);
    setHistoryIdx(0);
  }, []);

  const restoreDataUrl = (url: string) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.drawImage(img, 0, 0);
    };
    img.src = url;
  };

  const handleUndo = () => {
    if (historyIdx <= 0) return;
    const nextIdx = historyIdx - 1;
    setHistoryIdx(nextIdx);
    restoreDataUrl(history[nextIdx]);
  };

  const handleRedo = () => {
    if (historyIdx >= history.length - 1) return;
    const nextIdx = historyIdx + 1;
    setHistoryIdx(nextIdx);
    restoreDataUrl(history[nextIdx]);
  };

  const handleChangeBg = (nextBg: CanvasBgId) => {
    setBgId(nextBg);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    paintBackground(ctx, nextBg);
    pushSnapshot();
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * CANVAS_W),
      y: Math.round(((e.clientY - rect.top) / rect.height) * CANVAS_H),
    };
  };

  // True scanline flood-fill for the Fill tool!
  const floodFill = (startX: number, startY: number, fillHex: string) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const img = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    const data = img.data;
    const idx0 = (startY * CANVAS_W + startX) * 4;
    const targetR = data[idx0];
    const targetG = data[idx0 + 1];
    const targetB = data[idx0 + 2];
    const [fR, fG, fB, fA] = hexToRgba(fillHex);

    if (targetR === fR && targetG === fG && targetB === fB) return;

    const match = (i: number) =>
      Math.abs(data[i] - targetR) <= 18 &&
      Math.abs(data[i + 1] - targetG) <= 18 &&
      Math.abs(data[i + 2] - targetB) <= 18;

    const visited = new Uint8Array(CANVAS_W * CANVAS_H);
    const stack: number[] = [startX, startY];
    while (stack.length > 0) {
      const y = stack.pop()!;
      const x = stack.pop()!;
      if (x < 0 || x >= CANVAS_W || y < 0 || y >= CANVAS_H) continue;
      const pIdx = y * CANVAS_W + x;
      if (visited[pIdx]) continue;
      const dIdx = pIdx * 4;
      if (!match(dIdx)) continue;
      visited[pIdx] = 1;
      data[dIdx] = fR;
      data[dIdx + 1] = fG;
      data[dIdx + 2] = fB;
      data[dIdx + 3] = fA;
      stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
    }
    ctx.putImageData(img, 0, 0);
    pushSnapshot();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e);
    if (tool === 'fill') {
      floodFill(pt.x, pt.y, color);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    lastPtRef.current = pt;

    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const bgHex = BG_OPTIONS.find((b) => b.id === bgId)?.fill ?? '#FFFDF9';
    ctx.fillStyle = tool === 'eraser' ? bgHex : color;
    const r = tool === 'pencil' ? Math.max(1, Math.round(brushSize * 0.45)) : Math.max(2, brushSize / 2);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPtRef.current) return;
    const pt = getCanvasPoint(e);
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const bgHex = BG_OPTIONS.find((b) => b.id === bgId)?.fill ?? '#FFFDF9';
    ctx.strokeStyle = tool === 'eraser' ? bgHex : color;
    ctx.lineWidth = tool === 'pencil' ? Math.max(1.5, brushSize * 0.6) : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = tool === 'brush' ? 0.85 : 1;
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.globalAlpha = 1;
    lastPtRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPtRef.current = null;
    pushSnapshot();
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${(title.trim() || 'sriya-boutique-artwork').replace(/\s+/g, '-').toLowerCase()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onSaveToGallery({
      title: title.trim() || 'Pastel Boutique Masterpiece',
      imageDataUrl: canvas.toDataURL('image/png'),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E254D]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl bg-gradient-to-br from-[#FFFBF6] via-[#FFF3F9] to-[#F1ECFF] border-2 border-[#E8D2A6] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-[#263052]"
      >
        <div className="px-5 py-3 bg-gradient-to-r from-[#FFE3F0] via-[#F7E9CF] to-[#E5F2FF] border-b border-[#E8D2A6] flex items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm text-[#1E254D]">
              🎨 LUXURY ART TESTING STUDIO · INTERACTIVE CANVAS
            </h2>
            <p className="text-[11px] text-[#54608C]">
              Test pencils, brushes, flood fill &amp; paper textures — saved artworks appear in Sriya&apos;s Apartment Gallery!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close art testing studio"
            className="p-2 rounded-xl bg-white/90 hover:bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Tools Sidebar */}
          <div className="lg:col-span-4 space-y-3 bg-white/90 p-3.5 rounded-2xl border border-[#F2E4CE]">
            <div>
              <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">Drawing Tools</p>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'pencil', label: 'Pencil', icon: Pencil },
                    { id: 'brush', label: 'Brush', icon: Paintbrush },
                    { id: 'fill', label: 'Fill Tool', icon: PaintBucket },
                    { id: 'eraser', label: 'Eraser', icon: Eraser },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTool(t.id)}
                      className={`py-2 px-2.5 rounded-xl font-pixel text-[8.5px] flex items-center justify-center gap-1.5 border transition ${
                        tool === t.id
                          ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                          : 'bg-[#FFFBF6] text-[#263052] border-[#F2E4CE]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" /> {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Brush Size */}
            <div>
              <div className="flex justify-between text-[10px] font-bold text-[#6A739C]">
                <span>Brush / Pencil Size</span>
                <span className="text-[#1E254D]">{brushSize}px</span>
              </div>
              <input
                type="range"
                min={1}
                max={32}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-full accent-[#FF6FAD]"
              />
            </div>

            {/* Color Picker + Swatches */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-[10px] font-bold uppercase text-[#6A739C]">Color Picker</p>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  aria-label="Custom color picker"
                  className="w-7 h-6 rounded border border-gray-300 cursor-pointer"
                />
              </div>
              <div className="grid grid-cols-8 gap-1.5">
                {PALETTE_SWATCHES.map((sw) => (
                  <button
                    key={sw}
                    type="button"
                    onClick={() => {
                      setColor(sw);
                      if (tool === 'eraser') setTool('brush');
                    }}
                    className={`w-6 h-6 rounded-lg border-2 ${
                      color.toLowerCase() === sw.toLowerCase()
                        ? 'border-[#1E254D] scale-110'
                        : 'border-gray-200'
                    }`}
                    style={{ backgroundColor: sw }}
                    title={sw}
                  />
                ))}
              </div>
            </div>

            {/* Canvas Background */}
            <div>
              <p className="text-[10px] font-bold uppercase text-[#6A739C] mb-1.5">Canvas Background</p>
              <div className="flex flex-wrap gap-1">
                {BG_OPTIONS.map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => handleChangeBg(bg.id)}
                    className={`px-2 py-1 rounded-lg text-[9.5px] font-bold border ${
                      bgId === bg.id
                        ? 'bg-[#1E254D] text-white border-[#1E254D]'
                        : 'bg-white border-gray-200 text-[#263052]'
                    }`}
                  >
                    {bg.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Undo / Redo / Clear */}
            <div className="flex gap-1.5 pt-1">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyIdx <= 0}
                className="flex-1 py-1.5 rounded-xl bg-[#EBF6FF] disabled:opacity-40 text-[10px] font-bold flex items-center justify-center gap-1"
              >
                <Undo2 className="w-3.5 h-3.5" /> Undo
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyIdx >= history.length - 1}
                className="flex-1 py-1.5 rounded-xl bg-[#F3EBFF] disabled:opacity-40 text-[10px] font-bold flex items-center justify-center gap-1"
              >
                <Redo2 className="w-3.5 h-3.5" /> Redo
              </button>
              <button
                type="button"
                onClick={() => handleChangeBg(bgId)}
                className="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 text-[10px] font-bold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
          </div>

          {/* Right: Live Interactive Canvas + Save & Download */}
          <div className="lg:col-span-8 space-y-3">
            <div className="p-2.5 rounded-2xl bg-white border-2 border-[#E8D2A6] shadow-inner">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="w-full h-auto rounded-xl border border-[#F2E4CE] touch-none cursor-crosshair bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Name your artwork (e.g. Sakura Pastel Sunset)..."
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-white border border-[#E8D2A6] text-xs outline-none"
              />
              <button
                type="button"
                onClick={handleDownload}
                className="px-3.5 py-2 rounded-xl bg-[#EBF6FF] border border-[#A8D8FF] text-[#1E254D] font-pixel text-[8.5px] flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Download PNG
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#8E6DE0] text-white font-pixel text-[8.5px] flex items-center gap-1.5 shadow-md"
              >
                <Save className="w-3.5 h-3.5" /> Save to Apartment Gallery ♡
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
