"use client";

import { useEffect, useRef } from "react";

export function PulseBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let t = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Fine grid
      ctx.strokeStyle = "rgba(22, 27, 41, 0.6)";
      ctx.lineWidth = 1;
      const grid = 48;
      for (let x = 0; x < w; x += grid) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += grid) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Concentric pulse rings from center-bottom
      const cx = w * 0.5;
      const cy = h * 0.72;
      const rings = reducedMotion ? 2 : 4;

      for (let i = 0; i < rings; i++) {
        const phase = reducedMotion ? 0 : (t * 0.0008 + i * 0.25) % 1;
        const radius = 80 + phase * Math.min(w, h) * 0.45;
        const alpha = (1 - phase) * 0.12;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Horizontal signal line
      const signalY = cy - 40;
      ctx.beginPath();
      for (let x = 0; x < w; x += 4) {
        const wave = Math.sin(x * 0.02 + t * 0.003) * 8;
        if (x === 0) ctx.moveTo(x, signalY + wave);
        else ctx.lineTo(x, signalY + wave);
      }
      ctx.strokeStyle = "rgba(96, 165, 250, 0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      if (!reducedMotion) {
        t += 16;
        raf = requestAnimationFrame(draw);
      }
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 -z-10"
      aria-hidden
    />
  );
}
