"use client";

/**
 * Panorama360 — dependency-free canvas panorama viewer.
 * Drag to look around (with inertia), scroll to zoom, auto-rotate when
 * idle, fullscreen toggle. Images wrap seamlessly for a true 360 feel.
 */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Maximize, Minimize, RotateCw, MoveHorizontal, ZoomIn, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Panorama360Props {
  src: string;
  alt: string;
  hint?: string;
  autoRotateLabel?: string;
  fullscreenLabel?: string;
  className?: string;
  initialSpeed?: number; // px/frame
}

export function Panorama360({
  src,
  alt,
  hint = "Drag to look around · scroll to zoom",
  autoRotateLabel = "Auto-rotate",
  fullscreenLabel = "Fullscreen",
  className,
  initialSpeed = 0.35,
}: Panorama360Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // viewer state (refs — mutated by rAF loop)
  const offset = useRef({ x: 0, y: 0 });
  const velocity = useRef(0);
  const dragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0, t: 0 });
  const zoom = useRef(1);
  const lastInteraction = useRef(0);

  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hintVisible, setHintVisible] = useState(true);
  const autoRotateRef = useRef(autoRotate);
  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  /* ---------------- image loading ---------------- */
  useEffect(() => {
    let cancelled = false;
    const id = requestAnimationFrame(() => {
      setLoaded(false);
      setFailed(false);
      setHintVisible(true);
    });
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      imgRef.current = img;
      setLoaded(true);
    };
    img.onerror = () => !cancelled && setFailed(true);
    img.src = src;
    return () => {
      cancelled = true;
      cancelAnimationFrame(id);
    };
  }, [src]);

  /* ---------------- pointer interactions ---------------- */
  const onPointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    dragging.current = true;
    velocity.current = 0;
    lastPointer.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
    lastInteraction.current = performance.now();
    setHintVisible(false);
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastPointer.current.x;
    const dy = e.clientY - lastPointer.current.y;
    const now = performance.now();
    const dt = Math.max(1, now - lastPointer.current.t);

    offset.current.x -= dx;
    velocity.current = (-dx / dt) * 16; // px per frame estimate
    offset.current.y += dy;

    lastPointer.current = { x: e.clientX, y: e.clientY, t: now };
    lastInteraction.current = now;
  }, []);

  const endDrag = useCallback(() => {
    dragging.current = false;
    lastInteraction.current = performance.now();
  }, []);

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    zoom.current = Math.min(3.2, Math.max(1, zoom.current * (e.deltaY > 0 ? 0.92 : 1.08)));
    lastInteraction.current = performance.now();
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      /* some browsers restrict — ignore */
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  /* ---------------- render loop ---------------- */
  useEffect(() => {
    if (!loaded) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const render = () => {
      const img = imgRef.current;
      if (img && w > 0 && h > 0) {
        // base zoom so the image fully covers the canvas
        const scaledW0 = h * (img.width / img.height);
        const base = Math.max(1, w / scaledW0);
        const drawH = h * base * zoom.current;
        const drawW = drawH * (img.width / img.height);

        // inertia + auto rotate
        if (!dragging.current) {
          const idle = performance.now() - lastInteraction.current > 2600;
          if (Math.abs(velocity.current) > 0.05) {
            offset.current.x += velocity.current;
            velocity.current *= 0.94;
          } else if (idle && autoRotateRef.current) {
            offset.current.x -= initialSpeed;
          }
        }

        // pitch clamp
        const maxPitch = Math.max(0, (drawH - h) / 2);
        if (offset.current.y > maxPitch) offset.current.y = maxPitch;
        if (offset.current.y < -maxPitch) offset.current.y = -maxPitch;

        // seamless horizontal wrap
        const x0 = -(((offset.current.x % drawW) + drawW) % drawW);
        const y = (h - drawH) / 2 + offset.current.y;

        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, x0, y, drawW, drawH);
        if (x0 + drawW < w) ctx.drawImage(img, x0 + drawW, y, drawW, drawH);
        if (x0 > 0) ctx.drawImage(img, x0 - drawW, y, drawW, drawH);
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [loaded, initialSpeed]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl bg-muted ${className ?? ""}`}
      style={{ background: "linear-gradient(160deg, #14261a 0%, #0d1a12 55%, #1a2c1e 100%)" }}
    >
      <canvas
        ref={canvasRef}
        className="pano-canvas block h-full w-full"
        style={{ aspectRatio: isFullscreen ? undefined : "16/9", height: isFullscreen ? "100%" : undefined }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onWheel={onWheel}
        role="img"
        aria-label={alt}
      />

      {/* Loading / error states */}
      {!loaded && !failed && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
          <div className="flex items-center gap-2 text-white/85 text-sm">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading panorama…
          </div>
        </div>
      )}
      {failed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40 text-center">
          <ZoomIn className="h-8 w-8 text-white/70" />
          <p className="text-white/80 text-sm px-6">{alt}</p>
        </div>
      )}

      {/* Hint pill */}
      {loaded && hintVisible && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="flex items-center gap-2 rounded-full bg-black/45 px-4 py-2 text-xs md:text-sm text-white backdrop-blur-md animate-pulse-ring">
            <MoveHorizontal className="h-4 w-4" />
            {hint}
          </div>
        </div>
      )}

      {/* 360 badge */}
      <div className="absolute left-4 top-4 rounded-full bg-black/45 px-3 py-1 text-[11px] font-bold tracking-[0.2em] text-white backdrop-blur-md">
        360°
      </div>

      {/* Controls */}
      <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
        <Button
          size="icon"
          variant={autoRotate ? "default" : "secondary"}
          className="h-9 w-9 rounded-full bg-black/45 text-white hover:bg-black/60 border-white/20"
          aria-pressed={autoRotate}
          title={autoRotateLabel}
          onClick={() => {
            setAutoRotate((v) => !v);
            lastInteraction.current = 0;
          }}
        >
          <RotateCw className={`h-4 w-4 ${autoRotate ? "animate-[spin_3s_linear_infinite]" : ""}`} />
        </Button>
        <Button
          size="icon"
          className="h-9 w-9 rounded-full bg-black/45 text-white hover:bg-black/60 border-white/20"
          variant="secondary"
          title={fullscreenLabel}
          onClick={toggleFullscreen}
        >
          {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}
