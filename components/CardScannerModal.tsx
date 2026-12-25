'use client';
import { useState, useRef, useEffect } from 'react';
import { Camera, Upload, RotateCw, Check, X, Sparkles } from 'lucide-react';

interface CardScannerModalProps {
  title?: string;
  initialFile?: File | null;
  onConfirm: (croppedFile: File) => void;
  onClose: () => void;
}

type Pt = { x: number; y: number };

function detectCardCorners(img: HTMLImageElement): [Pt, Pt, Pt, Pt] {
  const maxDim = 220;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(60, Math.round(img.naturalWidth * scale));
  const h = Math.max(60, Math.round(img.naturalHeight * scale));
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const cx = cv.getContext('2d');
  if (!cx) return [{ x: 0.12, y: 0.1 }, { x: 0.88, y: 0.1 }, { x: 0.88, y: 0.9 }, { x: 0.12, y: 0.9 }];
  cx.drawImage(img, 0, 0, w, h);
  const rgba = cx.getImageData(0, 0, w, h).data;
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    gray[i] = 0.299 * rgba[o] + 0.587 * rgba[o + 1] + 0.114 * rgba[o + 2];
  }
  const mag = new Float32Array(w * h);
  let sum = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const gx = -gray[(y - 1) * w + (x - 1)] + gray[(y - 1) * w + (x + 1)]
                 - 2 * gray[y * w + (x - 1)] + 2 * gray[y * w + (x + 1)]
                 - gray[(y + 1) * w + (x - 1)] + gray[(y + 1) * w + (x + 1)];
      const gy = -gray[(y - 1) * w + (x - 1)] - 2 * gray[(y - 1) * w + x] - gray[(y - 1) * w + (x + 1)]
                 + gray[(y + 1) * w + (x - 1)] + 2 * gray[(y + 1) * w + x] + gray[(y + 1) * w + (x + 1)];
      const m = Math.hypot(gx, gy);
      mag[y * w + x] = m;
      sum += m;
    }
  }
  const thresh = Math.max(55, (sum / (w * h)) * 2.1);
  let tl: Pt = { x: w * 0.12, y: h * 0.1 }, tr: Pt = { x: w * 0.88, y: h * 0.1 };
  let br: Pt = { x: w * 0.88, y: h * 0.9 }, bl: Pt = { x: w * 0.12, y: h * 0.9 };
  let bestTL = Infinity, bestTR = -Infinity, bestBR = -Infinity, bestBL = Infinity;
  let strongCount = 0;
  const padX = Math.round(w * 0.03), padY = Math.round(h * 0.03);
  for (let y = padY; y < h - padY; y++) {
    for (let x = padX; x < w - padX; x++) {
      if (mag[y * w + x] < thresh) continue;
      strongCount++;
      const s1 = x + y;
      const s2 = x - y;
      if (s1 < bestTL) { bestTL = s1; tl = { x, y }; }
      if (s2 > bestTR) { bestTR = s2; tr = { x, y }; }
      if (s1 > bestBR) { bestBR = s1; br = { x, y }; }
      if (s2 < bestBL) { bestBL = s2; bl = { x, y }; }
    }
  }
  const spanW = ((tr.x - tl.x) + (br.x - bl.x)) / 2;
  const spanH = ((bl.y - tl.y) + (br.y - tr.y)) / 2;
  if (strongCount < 60 || spanW < w * 0.25 || spanH < h * 0.25) {
    return [{ x: 0.12, y: 0.1 }, { x: 0.88, y: 0.1 }, { x: 0.88, y: 0.9 }, { x: 0.12, y: 0.9 }];
  }
  return [
    { x: Math.max(0.01, Math.min(0.99, tl.x / w)), y: Math.max(0.01, Math.min(0.99, tl.y / h)) },
    { x: Math.max(0.01, Math.min(0.99, tr.x / w)), y: Math.max(0.01, Math.min(0.99, tr.y / h)) },
    { x: Math.max(0.01, Math.min(0.99, br.x / w)), y: Math.max(0.01, Math.min(0.99, br.y / h)) },
    { x: Math.max(0.01, Math.min(0.99, bl.x / w)), y: Math.max(0.01, Math.min(0.99, bl.y / h)) },
  ];
}

function solveHomography(src: [Pt, Pt, Pt, Pt], dst: [Pt, Pt, Pt, Pt]): number[] {
  const A: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i];
    const { x: u, y: v } = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }
  const n = 8;
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) maxRow = k;
    [A[i], A[maxRow]] = [A[maxRow], A[i]];
    [b[i], b[maxRow]] = [b[maxRow], b[i]];
    for (let k = i + 1; k < n; k++) {
      const f = A[k][i] / (A[i][i] || 1e-12);
      for (let j = i; j < n; j++) A[k][j] -= f * A[i][j];
      b[k] -= f * b[i];
    }
  }
  const h = new Array(8).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = b[i];
    for (let j = i + 1; j < n; j++) sum -= A[i][j] * h[j];
    h[i] = sum / (A[i][i] || 1e-12);
  }
  return [...h, 1];
}

function warpCardTo5x7(img: HTMLImageElement, corners: [Pt, Pt, Pt, Pt], rotationDeg: number): HTMLCanvasElement {
  const rotCanvas = document.createElement('canvas');
  const rad = (rotationDeg * Math.PI) / 180;
  const swap = rotationDeg % 180 !== 0;
  rotCanvas.width = swap ? img.naturalHeight : img.naturalWidth;
  rotCanvas.height = swap ? img.naturalWidth : img.naturalHeight;
  const rctx = rotCanvas.getContext('2d')!;
  rctx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
  rctx.rotate(rad);
  rctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

  const sw = rotCanvas.width;
  const sh = rotCanvas.height;
  const srcData = rctx.getImageData(0, 0, sw, sh).data;

  const outW = 750;
  const outH = 1050;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const octx = outCanvas.getContext('2d')!;
  const outImg = octx.createImageData(outW, outH);
  const dstData = outImg.data;

  const srcPts: [Pt, Pt, Pt, Pt] = [
    { x: corners[0].x * sw, y: corners[0].y * sh },
    { x: corners[1].x * sw, y: corners[1].y * sh },
    { x: corners[2].x * sw, y: corners[2].y * sh },
    { x: corners[3].x * sw, y: corners[3].y * sh },
  ];
  const dstPts: [Pt, Pt, Pt, Pt] = [
    { x: 0, y: 0 },
    { x: outW - 1, y: 0 },
    { x: outW - 1, y: outH - 1 },
    { x: 0, y: outH - 1 },
  ];
  const H = solveHomography(dstPts, srcPts);

  for (let y = 0; y < outH; y++) {
    for (let x = 0; x < outW; x++) {
      const denom = H[6] * x + H[7] * y + H[8];
      const sx = (H[0] * x + H[1] * y + H[2]) / denom;
      const sy = (H[3] * x + H[4] * y + H[5]) / denom;
      const x0 = Math.max(0, Math.min(sw - 1, Math.floor(sx)));
      const y0 = Math.max(0, Math.min(sh - 1, Math.floor(sy)));
      const x1 = Math.min(sw - 1, x0 + 1);
      const y1 = Math.min(sh - 1, y0 + 1);
      const fx = sx - x0;
      const fy = sy - y0;
      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;
      const i00 = (y0 * sw + x0) * 4;
      const i10 = (y0 * sw + x1) * 4;
      const i01 = (y1 * sw + x0) * 4;
      const i11 = (y1 * sw + x1) * 4;
      const di = (y * outW + x) * 4;
      dstData[di] = srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11;
      dstData[di + 1] = srcData[i00 + 1] * w00 + srcData[i10 + 1] * w10 + srcData[i01 + 1] * w01 + srcData[i11 + 1] * w11;
      dstData[di + 2] = srcData[i00 + 2] * w00 + srcData[i10 + 2] * w10 + srcData[i01 + 2] * w01 + srcData[i11 + 2] * w11;
      dstData[di + 3] = 255;
    }
  }
  octx.putImageData(outImg, 0, 0);
  return outCanvas;
}export function CardScannerModal({ title = 'Scan or Frame Card', initialFile = null, onConfirm, onClose }: CardScannerModalProps) {
  const [mode, setMode] = useState<'scan' | 'crop'>(initialFile ? 'crop' : 'scan');
  const [camError, setCamError] = useState<string | null>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [corners, setCorners] = useState<[Pt, Pt, Pt, Pt]>([
    { x: 0.12, y: 0.1 },
    { x: 0.88, y: 0.1 },
    { x: 0.88, y: 0.9 },
    { x: 0.12, y: 0.9 },
  ]);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!initialFile) return;
    const url = URL.createObjectURL(initialFile);
    setImgSrc(url);
    setRotation(0);
    setMode('crop');
    return () => URL.revokeObjectURL(url);
  }, [initialFile]);

  useEffect(() => {
    if (mode !== 'scan') {
      if (streamRef.current) { streamRef.current.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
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
      .catch(() => { if (active) setCamError('Camera unavailable — pick a photo below to auto-detect & frame it.'); });
    return () => {
      active = false;
      if (streamRef.current) { streamRef.current.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
    };
  }, [mode]);

  const runAutoDetect = () => {
    const img = imgRef.current;
    if (!img || !img.naturalWidth) return;
    setCorners(detectCardCorners(img));
  };

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], `scanned-card-${Date.now()}.jpg`, { type: 'image/jpeg' });
      setImgSrc(URL.createObjectURL(file));
      setRotation(0);
      setMode('crop');
    }, 'image/jpeg', 0.92);
  };

  const handleFilePick = (file?: File) => {
    if (!file) return;
    setImgSrc(URL.createObjectURL(file));
    setRotation(0);
    setMode('crop');
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (activeIdx === null || !boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const nx = Math.max(0.01, Math.min(0.99, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0.01, Math.min(0.99, (e.clientY - rect.top) / rect.height));
    setCorners((prev) => {
      const next = [...prev] as [Pt, Pt, Pt, Pt];
      next[activeIdx] = { x: nx, y: ny };
      return next;
    });
  };

  const handleSaveWarp = () => {
    const img = imgRef.current;
    if (!img || !img.naturalWidth) return;
    const warped = warpCardTo5x7(img, corners, rotation);
    warped.toBlob((blob) => {
      if (!blob) return;
      onConfirm(new File([blob], `card-framed-${Date.now()}.jpg`, { type: 'image/jpeg' }));
      onClose();
    }, 'image/jpeg', 0.88);
  };

  const polyPoints = corners.map((p) => `${p.x * 100},${p.y * 100}`).join(' ');
  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">{title}</h3>
          <button type="button" onClick={onClose} className="text-zinc-400 hover:text-white p-1"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid grid-cols-2 gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
          <button type="button" onClick={() => setMode('scan')} className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition ${mode === 'scan' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-white'}`}><Camera className="w-3.5 h-3.5" /> Live Camera</button>
          <label className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${mode === 'crop' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-white'}`}><Upload className="w-3.5 h-3.5" /> {imgSrc ? '4-Corner Crop' : 'Upload Photo'}<input type="file" accept="image/*" onChange={(e) => handleFilePick(e.target.files?.[0])} className="hidden" /></label>
        </div>
        {mode === 'scan' ? (
          <div className="space-y-3">
            <div className="relative w-full aspect-[3/4] bg-black rounded-2xl overflow-hidden border border-zinc-800 flex items-center justify-center">
              {camError ? <p className="text-xs text-zinc-400 text-center px-6">{camError}</p> : (
                <>
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-[68%] aspect-[5/7] border-2 border-emerald-400/80 rounded-xl shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] relative">
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-emerald-500 text-zinc-950 text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap">Place Card on Plain Surface</span>
                    </div>
                  </div>
                </>
              )}
            </div>
            {!camError && <button type="button" onClick={handleCapture} className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition"><Camera className="w-4 h-4" /> Capture & Detect Edges</button>}
          </div>
        ) : (
          <div className="space-y-2.5">
            {!imgSrc ? (
              <label className="flex flex-col items-center justify-center aspect-[5/7] max-h-[340px] mx-auto border-2 border-dashed border-zinc-700 hover:border-emerald-500 rounded-2xl cursor-pointer text-zinc-400 text-xs p-4 text-center"><Upload className="w-6 h-6 text-emerald-400 mb-2" />Tap to pick a card photo to auto-detect corners<input type="file" accept="image/*" onChange={(e) => handleFilePick(e.target.files?.[0])} className="hidden" /></label>
            ) : (
              <>
                <p className="text-[11px] text-zinc-400 text-center">Drag the <span className="text-emerald-400 font-semibold">4 green corner pins</span> onto the card corners to remove all background</p>
                <div ref={boxRef} onPointerMove={handlePointerMove} onPointerUp={() => setActiveIdx(null)} onPointerCancel={() => setActiveIdx(null)} className="relative w-full max-h-[350px] bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-800 touch-none select-none flex items-center justify-center">
                  <img ref={imgRef} src={imgSrc} alt="Card edge detection" onLoad={runAutoDetect} draggable={false} style={{ transform: `rotate(${rotation}deg)` }} className="w-full max-h-[350px] object-contain pointer-events-none" />
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none"><polygon points={polyPoints} fill="rgba(16, 185, 129, 0.14)" stroke="#34d399" strokeWidth="0.7" /></svg>
                  {corners.map((pt, idx) => (
                    <button key={idx} type="button" onPointerDown={(e) => { e.stopPropagation(); setActiveIdx(idx); }} style={{ left: `${pt.x * 100}%`, top: `${pt.y * 100}%` }} className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-emerald-500/30 flex items-center justify-center touch-none cursor-grab active:cursor-grabbing">
                      <span className="w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-zinc-950 shadow" />
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button type="button" onClick={runAutoDetect} className="flex-1 bg-emerald-500/15 border border-emerald-500/40 py-2 rounded-xl text-emerald-400 hover:bg-emerald-500/25 text-xs font-semibold flex items-center justify-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> Re-detect Corners</button>
                  <button type="button" onClick={() => setRotation((r) => (r + 90) % 360)} className="bg-zinc-950 border border-zinc-800 px-3 py-2 rounded-xl text-zinc-300 hover:text-white text-xs font-semibold flex items-center gap-1.5"><RotateCw className="w-3.5 h-3.5" /> Rotate</button>
                </div>
                <button type="button" onClick={handleSaveWarp} className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition"><Check className="w-4 h-4" /> Straighten & Fit Card to Frame</button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
