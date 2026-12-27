'use client';
import { useState, useRef, useEffect } from 'react';
import { Camera, Upload, RotateCw, Check, X, ZoomIn } from 'lucide-react';

interface CardScannerModalProps {
  isSlab?: boolean;
  title?: string;
  initialFile?: File | null;
  onConfirm: (croppedFile: File) => void;
  onClose: () => void;
}

export function CardScannerModal({ title = 'Scan or Frame Card', initialFile = null, onConfirm, onClose, isSlab = false }: CardScannerModalProps) {
  const [frameType, setFrameType] = useState<'raw' | 'slab'>(isSlab ? 'slab' : 'raw');
  const [mode, setMode] = useState<'scan' | 'review' | 'crop'>(initialFile ? 'crop' : 'scan');
  const [camError, setCamError] = useState<string | null>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null); const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const gestureStart = useRef({ x: 0, y: 0, dist: 0, zoom: 1 });
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!initialFile) return;
    const url = URL.createObjectURL(initialFile);
    setImgSrc(url);
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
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
      .catch(() => { if (active) setCamError('Camera unavailable — tap Upload Photo below to frame your card.'); });
    return () => {
      active = false;
      if (streamRef.current) { streamRef.current.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
    };
  }, [mode]);

  useEffect(() => {
    if (mode !== 'scan') return;
    let active = true;
    const restartCamera = async () => {
      const tracks = streamRef.current?.getVideoTracks() || [];
      const isLive = tracks.length > 0 && tracks.some((t) => t.readyState === 'live' && !t.muted);
      if (isLive && videoRef.current && streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
        videoRef.current.play().catch(() => {});
        return;
      }
      tracks.forEach((t) => t.stop());
      try {
        const fresh = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (!active) { fresh.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = fresh;
        if (videoRef.current) {
          videoRef.current.srcObject = fresh;
          videoRef.current.play().catch(() => {});
        }
      } catch {}
    };
    restartCamera();
    return () => { active = false; };
  }, [mode]);

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    let cw = vw * 0.72;
    const ratio = frameType === 'slab' ? (3 / 5) : (5 / 7);
    let ch = cw / ratio;
    if (ch > vh * 0.84) { ch = vh * 0.84; cw = ch * ratio; }
    const canvas = document.createElement('canvas');
    canvas.width = frameType === 'slab' ? 900 : 1000;
    canvas.height = frameType === 'slab' ? 1500 : 1400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, (vw - cw) / 2, (vh - ch) / 2, cw, ch, 0, 0, 1000, 1400);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const f = new File([blob], `scanned-card-${Date.now()}.jpg`, { type: 'image/jpeg' }); setCapturedFile(f); setImgSrc(URL.createObjectURL(f)); setZoom(1); setRotation(0); setOffset({ x: 0, y: 0 }); setMode('review');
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

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(pointers.current.values());
    if (pts.length === 1) {
      gestureStart.current = { x: pts[0].x - offset.x, y: pts[0].y - offset.y, dist: 0, zoom };
    } else if (pts.length === 2) {
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      gestureStart.current = { x: midX - offset.x, y: midY - offset.y, dist, zoom };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(pointers.current.values());
    if (pts.length === 1) {
      setOffset({ x: pts[0].x - gestureStart.current.x, y: pts[0].y - gestureStart.current.y });
    } else if (pts.length >= 2 && gestureStart.current.dist > 0) {
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const nextZoom = Math.min(3.5, Math.max(1, gestureStart.current.zoom * (dist / gestureStart.current.dist)));
      setZoom(nextZoom);
      setOffset({ x: midX - gestureStart.current.x, y: midY - gestureStart.current.y });
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    const pts = Array.from(pointers.current.values());
    if (pts.length === 1) {
      gestureStart.current = { x: pts[0].x - offset.x, y: pts[0].y - offset.y, dist: 0, zoom };
    }
  };

  const handleSaveCrop = () => {
    const img = imgRef.current;
    if (!img || !img.naturalWidth) return;
    const outW = frameType === 'slab' ? 900 : 1000;
    const outH = frameType === 'slab' ? 1500 : 1400;
    const frameW = frameType === 'slab' ? 252 : 280;
    const frameH = frameType === 'slab' ? 420 : 392;
    const scaleFactor = outW / frameW;
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, outW, outH);
    ctx.save();
    ctx.translate(outW / 2 + offset.x * scaleFactor, outH / 2 + offset.y * scaleFactor);
    ctx.rotate((rotation * Math.PI) / 180);
    const baseScale = Math.max(frameW / img.naturalWidth, frameH / img.naturalHeight) * zoom * scaleFactor;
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
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">{title}</h3>
          <button type="button" onClick={onClose} className="text-zinc-400 hover:text-white p-1"><X className="w-5 h-5" /></button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-800"><button type="button" onClick={() => setFrameType('raw')} className={`py-1.5 rounded-lg text-[11px] font-semibold transition ${frameType === 'raw' ? 'bg-zinc-800 text-emerald-400 border border-emerald-500/40' : 'text-zinc-400 hover:text-white'}`}>Raw Card (5:7)</button><button type="button" onClick={() => setFrameType('slab')} className={`py-1.5 rounded-lg text-[11px] font-semibold transition ${frameType === 'slab' ? 'bg-zinc-800 text-sky-400 border border-sky-500/40' : 'text-zinc-400 hover:text-white'}`}>Graded Slab (3:5)</button></div>
        <div className="grid grid-cols-2 gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
          <button type="button" onClick={() => setMode('scan')} className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition ${mode === 'scan' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-white'}`}><Camera className="w-3.5 h-3.5" /> Live Camera</button>
          <label className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${mode === 'crop' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-white'}`}><Upload className="w-3.5 h-3.5" /> {imgSrc ? 'Frame Photo' : 'Upload Photo'}<input type="file" accept="image/*" onChange={(e) => handleFilePick(e.target.files?.[0])} className="hidden" /></label>
        </div>

        {mode === 'scan' ? (
          <div className="space-y-3">
            <div className="relative w-full aspect-[3/4] bg-black rounded-2xl overflow-hidden border border-zinc-800 flex items-center justify-center">
              {capturedFile && imgSrc ? (
                <div className="w-[72%] aspect-[5/7] rounded-2xl overflow-hidden border-2 border-emerald-400 shadow-lg">
                  <img src={imgSrc} alt="Snapped card" className="w-full h-full object-cover" />
                </div>
              ) : camError ? <p className="text-xs text-zinc-400 text-center px-6">{camError}</p> : (
                <>
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-[72%] aspect-[5/7] border-2 border-emerald-400 rounded-2xl shadow-[0_0_0_9999px_rgba(0,0,0,0.6)] relative">
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-emerald-500 text-zinc-950 text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap">Fill Frame With Card</span>
                    </div>
                  </div>
                </>
              )}
            </div>
            {capturedFile ? (
              <div className="space-y-2">
                <button type="button" onClick={() => { onConfirm(capturedFile); onClose(); }} className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition"><Check className="w-4 h-4" /> Use Photo</button>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setMode('crop')} className="bg-zinc-800 hover:bg-zinc-700 text-emerald-400 font-semibold py-2.5 rounded-xl text-xs transition">Crop / Adjust</button>
                  <button type="button" onClick={() => { setCapturedFile(null); setImgSrc(null); }} className="bg-zinc-950 border border-zinc-800 hover:text-white text-zinc-300 font-semibold py-2.5 rounded-xl text-xs transition">Retake</button>
                </div>
              </div>
            ) : !camError && (
              <button type="button" onClick={handleCapture} className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition"><Camera className="w-4 h-4" /> Snap Card</button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {!imgSrc ? (
              <label className="flex flex-col items-center justify-center w-[280px] h-[392px] mx-auto border-2 border-dashed border-zinc-700 hover:border-emerald-500 rounded-2xl cursor-pointer text-zinc-400 text-xs p-4 text-center"><Upload className="w-6 h-6 text-emerald-400 mb-2" />Tap to choose a card photo<input type="file" accept="image/*" onChange={(e) => handleFilePick(e.target.files?.[0])} className="hidden" /></label>
            ) : mode === 'review' && imgSrc ? (
          <div className="space-y-3">
            <p className="text-[11px] text-zinc-400 text-center">Happy with this shot, or want to adjust the crop?</p>
            <div className="relative w-[260px] h-[364px] mx-auto bg-zinc-950 rounded-2xl overflow-hidden border-2 border-emerald-400">
              <img src={imgSrc} alt="Captured card preview" className="w-full h-full object-cover" />
            </div>
            <button type="button" onClick={() => { if (capturedFile) { onConfirm(capturedFile); onClose(); } }} className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition"><Check className="w-4 h-4" /> Use This Photo</button>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setMode('crop')} className="bg-zinc-800 hover:bg-zinc-700 text-emerald-400 font-semibold py-2.5 rounded-xl text-xs transition">Adjust Crop</button>
              <button type="button" onClick={() => setMode('scan')} className="bg-zinc-950 border border-zinc-800 hover:text-white text-zinc-300 font-semibold py-2.5 rounded-xl text-xs transition">Retake Photo</button>
            </div>
          </div>
        ) : (
              <>
                <p className="text-[11px] text-zinc-400 text-center">Pinch to zoom & drag card to fill the <span className="text-emerald-400 font-semibold">5:7 frame</span></p>
                <div onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} className="relative w-[280px] h-[392px] mx-auto bg-zinc-950 rounded-2xl overflow-hidden border-2 border-emerald-400 touch-none cursor-grab active:cursor-grabbing select-none">
                  <img ref={imgRef} src={imgSrc} alt="Card frame preview" draggable={false} style={{ transform: `translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${zoom})` }} className="w-full h-full object-cover pointer-events-none" />
                  <div className="absolute inset-0 pointer-events-none border border-white/15 rounded-xl" />
                </div>
                <div className="flex items-center gap-2.5 px-1">
                  <ZoomIn className="w-4 h-4 text-zinc-400 shrink-0" />
                  <input type="range" min="1" max="3.5" step="0.05" value={zoom} onChange={(e) => setZoom(parseFloat(e.target.value))} className="w-full accent-emerald-500" />
                  <button type="button" onClick={() => setRotation((r) => (r + 90) % 360)} title="Rotate 90°" className="bg-zinc-950 border border-zinc-800 p-2 rounded-lg text-zinc-300 hover:text-white"><RotateCw className="w-4 h-4" /></button>
                </div>
                <button type="button" onClick={handleSaveCrop} className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition"><Check className="w-4 h-4" /> Use Framed Card</button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
