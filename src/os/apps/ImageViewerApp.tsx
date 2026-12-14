import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  RotateCw,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { usePersonal } from '../../personal/PersonalContext';
import { useOS } from '../OSContext';
import { PICTURES_ID, isImageFileName } from '../vfs';

export const ImageViewerApp: React.FC = () => {
  const { vfsNodes, activeImageId, setActiveImageId, createFile } = useOS();
  const { phonePhotos: galleryPhotos } = usePersonal();
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [selectedGalleryId, setSelectedGalleryId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const vfsImages = useMemo(
    () =>
      vfsNodes.filter(
        (n) =>
          n.type === 'file' &&
          (n.mimeType?.startsWith('image/') || isImageFileName(n.name)) &&
          Boolean(n.content)
      ),
    [vfsNodes]
  );

  const activeIdx = vfsImages.findIndex((i) => i.id === activeImageId);
  const activeVfsImg = activeIdx >= 0 ? vfsImages[activeIdx] : vfsImages[0] ?? null;
  const activeGalleryPhoto =
    galleryPhotos.find((p) => p.id === selectedGalleryId) ??
    (!activeVfsImg ? galleryPhotos[0] ?? null : null);

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    for (const file of Array.from(files)) {
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.readAsDataURL(file);
      });
      const node = await createFile(
        PICTURES_ID,
        file.name,
        dataUrl,
        'text',
        file.type || 'image/png'
      );
      if (node) {
        setSelectedGalleryId(null);
        setActiveImageId(node.id);
        setZoom(1);
        setRotation(0);
      }
    }
    e.target.value = '';
  };

  const stepImage = (dir: -1 | 1) => {
    if (vfsImages.length < 2) return;
    const cur = activeIdx >= 0 ? activeIdx : 0;
    const next = (cur + dir + vfsImages.length) % vfsImages.length;
    setSelectedGalleryId(null);
    setActiveImageId(vfsImages[next].id);
    setZoom(1);
    setRotation(0);
  };

  const handleDownload = () => {
    if (!activeVfsImg || !activeVfsImg.content) return;
    const a = document.createElement('a');
    a.href = activeVfsImg.content;
    a.download = activeVfsImg.name;
    a.click();
  };

  return (
    <div className="flex h-full bg-[#1C213D] text-[#FFF8F5] text-xs">
      {/* Sidebar Library */}
      {!fullscreen && (
        <aside className="w-52 shrink-0 bg-[#161B33] border-r border-[#CDBBFF]/20 flex flex-col">
          <div className="p-2.5 border-b border-[#CDBBFF]/20 flex items-center justify-between">
            <span className="font-pixel text-[10px] text-[#FF9FCB]">PICTURES</span>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-2 py-1 rounded-lg bg-[#FF6FAD] text-white text-[10px] font-bold flex items-center gap-1"
            >
              <Upload className="w-3 h-3" /> Import
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              multiple
              className="hidden"
              onChange={handleUploadImage}
            />
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-3">
            <div>
              <div className="text-[10px] font-pixel text-[#A8D8FF] mb-1">
                UPLOADED FILES ({vfsImages.length})
              </div>
              {vfsImages.length === 0 ? (
                <div className="text-[11px] opacity-50">No uploaded images yet.</div>
              ) : (
                <div className="space-y-1">
                  {vfsImages.map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => {
                        setSelectedGalleryId(null);
                        setActiveImageId(img.id);
                        setZoom(1);
                        setRotation(0);
                      }}
                      className={`w-full px-2 py-1.5 rounded-lg text-left truncate ${
                        activeVfsImg?.id === img.id && !selectedGalleryId
                          ? 'bg-[#FF9FCB]/25'
                          : 'hover:bg-white/10'
                      }`}
                    >
                      🖼️ {img.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="text-[10px] font-pixel text-[#CDBBFF] mb-1">
                IPHONE 15 PHOTOS ({galleryPhotos.length})
              </div>
              {galleryPhotos.length === 0 ? (
                <div className="text-[11px] opacity-50">
                  Take photos in Sakura Park or on Sriya&apos;s iPhone 15 to view them here!
                </div>
              ) : (
                <div className="space-y-1">
                  {galleryPhotos.map((ph) => (
                    <button
                      key={ph.id}
                      type="button"
                      onClick={() => {
                        setSelectedGalleryId(ph.id);
                        setZoom(1);
                        setRotation(0);
                      }}
                      className={`w-full px-2 py-1.5 rounded-lg text-left truncate ${
                        selectedGalleryId === ph.id ? 'bg-[#A8D8FF]/25' : 'hover:bg-white/10'
                      }`}
                    >
                      📸 {ph.caption}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* Main Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-3 py-2 bg-[#232A4D] border-b border-[#CDBBFF]/20 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mono truncate text-[#A8D8FF] font-bold">
              {activeVfsImg && !selectedGalleryId
                ? activeVfsImg.name
                : activeGalleryPhoto
                ? `${activeGalleryPhoto.caption} · ${activeGalleryPhoto.roomName}`
                : 'Image Viewer'}
            </div>
            {activeVfsImg && !selectedGalleryId && (
              <div className="text-[10px] opacity-65">
                {activeVfsImg.mimeType || 'image'}
                {dims ? ` · ${dims.w}×${dims.h}px` : ''} ·{' '}
                {Math.round(((activeVfsImg.content?.length || 0) * 0.75) / 1024)} KB
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            {vfsImages.length > 1 && !selectedGalleryId && (
              <>
                <button
                  type="button"
                  onClick={() => stepImage(-1)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                  title="Previous image"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepImage(1)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                  title="Next image"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setRotation(0);
              }}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-mono text-[10px]"
              title="Fit to screen"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              title="Rotate 90°"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            {activeVfsImg && !selectedGalleryId && (
              <button
                type="button"
                onClick={handleDownload}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                title="Download image"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setFullscreen((f) => !f)}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              title="Toggle fullscreen canvas"
            >
              {fullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto flex items-center justify-center p-6">
          {activeVfsImg && activeVfsImg.content && !selectedGalleryId ? (
            <img
              src={activeVfsImg.content}
              alt={activeVfsImg.name}
              onLoad={(e) => {
                const el = e.currentTarget;
                setDims({ w: el.naturalWidth, h: el.naturalHeight });
              }}
              style={{
                transform: `scale(${zoom}) rotate(${rotation}deg)`,
                transition: 'transform 160ms ease',
              }}
              className="max-w-full max-h-full rounded-xl shadow-lg"
            />
          ) : activeGalleryPhoto ? (
            <div
              style={{
                transform: `scale(${zoom}) rotate(${rotation}deg)`,
                transition: 'transform 160ms ease',
              }}
              className="w-80 rounded-3xl overflow-hidden border-2 border-[#FF9FCB]/60 bg-gradient-to-br from-[#FFEBF4] via-[#F7EFFF] to-[#D9EEFF] text-[#303B60] p-6 text-center shadow-xl"
            >
              <div className="text-5xl mb-3">📸</div>
              <div className="font-pixel text-xs text-[#FF6FAD]">{activeGalleryPhoto.roomName}</div>
              <div className="font-bold text-sm mt-1">{activeGalleryPhoto.caption}</div>
              <div className="text-[11px] opacity-65 mt-2 font-mono">
                {activeGalleryPhoto.takenAt}
              </div>
            </div>
          ) : (
            <div className="text-center opacity-60 space-y-2">
              <ImageIcon className="w-12 h-12 mx-auto text-[#CDBBFF]" />
              <div className="font-pixel text-xs">No Image Selected</div>
              <p className="text-xs max-w-xs">
                Import PNG, JPG, WEBP, or GIF images into Pictures or open any image from File Explorer!
              </p>
            </div>
          )}
        </div>

        {/* Bottom Thumbnail Strip */}
        {vfsImages.length > 0 && (
          <div className="px-3 py-2 bg-[#161B33] border-t border-[#CDBBFF]/20 flex items-center gap-2 overflow-x-auto">
            {vfsImages.map((img) => (
              <button
                key={img.id}
                type="button"
                onClick={() => {
                  setSelectedGalleryId(null);
                  setActiveImageId(img.id);
                  setZoom(1);
                  setRotation(0);
                }}
                className={`w-12 h-10 rounded-lg overflow-hidden border-2 shrink-0 ${
                  activeVfsImg?.id === img.id && !selectedGalleryId
                    ? 'border-[#FF6FAD]'
                    : 'border-transparent opacity-65 hover:opacity-100'
                }`}
              >
                <img src={img.content} alt={img.name} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
