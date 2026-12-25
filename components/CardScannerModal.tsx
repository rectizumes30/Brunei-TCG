'use client';
import { useState, useRef, useEffect } from 'react';
import { Camera, Upload, RotateCw, Sparkles, Check, X, ZoomIn } from 'lucide-react';

interface CardScannerModalProps {
  title?: string;
  initialFile?: File | null;
  onConfirm: (croppedFile: File) => void;
  onClose: () => void;
}

export function CardScannerModal({ title = 'Scan or Crop Card', initialFile = null, onConfirm, onClose }: CardScannerModalProps) {
  const [mode, setMode] = useState<'scan' | 'crop'>(initialFile ? 'crop' : 'scan');
  const [camError, setCamError] = useState<string | null>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!initialFile) return;
    const url = URL.createObjectURL(initialFile);
    setImgSrc(url);
    setMode('crop');
    return () => URL.revokeObjectURL(url);
  }, [initialFile]);

  useEffect(() => {
    if (mode !== 'scan') {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      return;
    }
    let active = true;
    setCamError(null);
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })
      .then((stream) => {
        if (!active) { stream.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => {
        if (active) setCamError('Camera unavailable — pick a photo below to crop it into frame.');
      });
    return () => {
      active = false;
      if (streamRef.current) { streamRef.current.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
    };
  }, [mode]);

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    let cw = vw * 0.78;
    let ch = cw / (5 / 7);
    if (ch > vh * 0.86) { ch = vh * 0.86; cw = ch * (5 / 7); }
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 1400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, (vw - cw) / 2, (vh - ch) / 2, cw, ch, 0, 0, 1000, 1400);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], `scanned-card-${Date.now()}.jpg`, { type: 'image/jpeg' });
      setImgSrc(URL.createObjectURL(file));
      setZoom(1);
      setRotation(0);
      setOffset({ x: 0, y: 0 });
      setMode('crop');
    }, 'image/jpeg', 0.9);
  };

  const handleFilePick = (file?: File) => {
    if (!file) return;
    setImgSrc(URL.createObjectURL(file));
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
    setMode('crop');
  };

  const autoFitCard = () => { const img = imgRef.current; if (!img || !img.naturalWidth) return; const w = 140; const h = Math.max(140, Math.round((img.naturalHeight / img.naturalWidth) * 140)); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); if (!cx) return; cx.drawImage(img, 0, 0, w, h); const d = cx.getImageData(0, 0, w, h).data; let br = 0, bg = 0, bb = 0, n = 0; for (let x = 0; x < w; x++) { for (const y of [1, h - 2]) { const i = (y * w + x) * 4; br += d[i]; bg += d[i+1]; bb += d[i+2]; n++; } } br /= n; bg /= n; bb /= n; let minX = w, maxX = 0, minY = h, maxY = 0, hits = 0; for (let y = 4; y < h - 4; y++) { for (let x = 4; x < w - 4; x++) { const i = (y * w + x) * 4; const diff = Math.abs(d[i] - br) + Math.abs(d[i+1] - bg) + Math.abs(d[i+2] - bb); if (diff > 75) { hits++; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; } } } const bw = maxX - minX, bh = maxY - minY; if (hits > 80 && bw > w * 0.22 && bh > h * 0.22 && bw < w * 0.96 && bh < h * 0.96) { const boxAspect = bw / bh; const cardAspect = 5 / 7; let z = boxAspect > cardAspect ? (w / bw) : (h / bh); z = Math.min(2.6, Math.max(1, Number((z * 0.96).toFixed(2)))); const cxNorm = (minX + maxX) / 2 / w - 0.5; const cyNorm = (minY + maxY) / 2 / h - 0.5; setRotation(0); setZoom(z); setOffset({ x: Math.round(-cxNorm * 260 * z), y: Math.round(-cyNorm * 364 * z) }); } }; const handleSaveCrop = () => {
    const img = imgRef.current;
    if (!img) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 1400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 1000, 1400);
    const scaleFactor = 1000 / 260;
    ctx.save();
    ctx.translate(500 + offset.x * scaleFactor, 700 + offset.y * scaleFactor);
    ctx.rotate((rotation * Math.PI) / 180);
    const baseScale = Math.max(260 / img.naturalWidth, 364 / img.naturalHeight) * zoom * scaleFactor;
    ctx.scale(baseScale, baseScale);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();
    canvas.toBlob((blob) => {
      if (!blob) return;
      onConfirm(new File([blob], `card-framed-${Date.now()}.jpg`, { type: 'image/jpeg' }));
      onClose();
    }, 'image/jpeg', 0.88);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">{title}</h3>
          <button type="button" onClick={onClose} className="text-zinc-400 hover:text-white p-1"><X className="w-5 h-5" /></button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
          <button type="button" onClick={() => setMode('scan')} className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition ${mode === 'scan' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-white'}`}>
            <Camera className="w-3.5 h-3.5" /> Live Scanner
          </button>
          <label className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${mode === 'crop' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-white'}`}>
            <Upload className="w-3.5 h-3.5" /> {imgSrc ? 'Crop Photo' : 'Pick & Crop'}
            <input type="file" accept="image/*" onChange={(e) => handleFilePick(e.target.files?.[0])} className="hidden" />
          </label>
        </div>

        {mode === 'scan' ? (
          <div className="space-y-3">
            <div className="relative w-full aspect-[3/4] bg-black rounded-2xl overflow-hidden border border-zinc-800 flex items-center justify-center">
              {camError ? (
                <p className="text-xs text-zinc-400 text-center px-6">{camError}</p>
              ) : (
                <>
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-[68%] aspect-[5/7] border-2 border-emerald-400 rounded-xl shadow-[0_0_0_9999px_rgba(0,0,0,0.55)] relative">
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-emerald-500 text-zinc-950 text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap">Align Card Inside Frame</span>
                    </div>
                  </div>
                </>
              )}
            </div>
            {!camError && (
              <button type="button" onClick={handleCapture} className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition">
                <Camera className="w-4 h-4" /> Snap & Fit to Frame
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {!imgSrc ? (
              <label className="flex flex-col items-center justify-center aspect-[5/7] max-h-[360px] mx-auto border-2 border-dashed border-zinc-700 hover:border-emerald-500 rounded-2xl cursor-pointer text-zinc-400 text-xs p-4 text-center">
                <Upload className="w-6 h-6 text-emerald-400 mb-2" />
                Tap to select a card photo to frame
                <input type="file" accept="image/*" onChange={(e) => handleFilePick(e.target.files?.[0])} className="hidden" />
              </label>
            ) : (
              <>
                <div
                  onPointerDown={(e) => { setDragging(true); dragStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y }; }}
                  onPointerMove={(e) => { if (dragging) setOffset({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y }); }}
                  onPointerUp={() => setDragging(false)}
                  onPointerCancel={() => setDragging(false)}
                  className="relative w-[260px] h-[364px] mx-auto bg-zinc-950 rounded-2xl overflow-hidden border-2 border-emerald-400 touch-none cursor-grab active:cursor-grabbing select-none"
                >
                  <img ref={imgRef} src={imgSrc} alt="Crop preview" onLoad={autoFitCard} draggable={false} style={{ transform: `translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${zoom})` }} className="w-full h-full object-cover pointer-events-none" />
                </div>
                <div className="flex items-center gap-2.5 px-1">
                  <ZoomIn className="w-4 h-4 text-zinc-400 shrink-0" />
                  <input type="range" min="1" max="3" step="0.05" value={zoom} onChange={(e) => setZoom(parseFloat(e.target.value))} className="w-full accent-emerald-500" />
                  <button type="button" onClick={autoFitCard} title="Auto-Fit Card" className="bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-2 rounded-lg text-emerald-400 hover:bg-emerald-500/25 text-xs font-semibold flex items-center gap-1 shrink-0"><Sparkles className="w-3.5 h-3.5" /> Auto-Fit</button><button type="button" onClick={() => setRotation((r) => (r + 90) % 360)} title="Rotate 90°" className="bg-zinc-950 border border-zinc-800 p-2 rounded-lg text-zinc-300 hover:text-white"><RotateCw className="w-4 h-4" /></button>
                </div>
                <button type="button" onClick={handleSaveCrop} className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition">
                  <Check className="w-4 h-4" /> Use Framed Card Photo
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
