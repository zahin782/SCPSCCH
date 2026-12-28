"use client";
import React, { useEffect, useRef } from "react";

/**
 * AuroraHeroLayer
 * ---------------
 * Drop-in dark-mode-only animated aurora ribbon + illuminated 3D curved mesh
 * for the SCPSC Cyber Hub Hero section.
 *
 * Safety guarantees:
 * - Uses `hidden dark:block` so Light Mode (html without `.dark`) is 100% untouched.
 * - Uses `pointer-events-none` so clicks/hovers on the 600x210 interactive
 *   particle wordmark canvas and buttons still work normally.
 * - Zero external dependencies (pure Canvas 2D + CSS).
 * - Automatically respects `prefers-reduced-motion: reduce`.
 */
export function AuroraHeroLayer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animId = 0;
    let width = 0;
    let height = 0;

    // Subtle twinkling star dust
    const stars = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.25 + 0.35,
      a: Math.random() * 0.5 + 0.15,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const renderFrame = (time: number) => {
      const t = reducedMotion ? 0 : time * 0.00042;
      ctx.clearRect(0, 0, width, height);

      // 1. Subtle twinkling micro-stars
      for (const s of stars) {
        const twinkle = 0.65 + 0.35 * Math.sin(t * 2.1 + s.phase);
        ctx.fillStyle = `rgba(186, 230, 253, ${s.a * twinkle})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Curved 3D perspective mesh illuminated by the diagonal aurora path
      const cols = 32;
      const rows = 16;
      const grid: { x: number; y: number; glow: number }[][] = [];

      for (let r = 0; r <= rows; r++) {
        const row: { x: number; y: number; glow: number }[] = [];
        const v = r / rows; // 0 = far horizon, 1 = bottom foreground
        const depth = Math.pow(v, 1.55);

        for (let c = 0; c <= cols; c++) {
          const u = c / cols;
          const spread = 1 + depth * 0.65;
          const x = width * 0.5 + (u - 0.5) * width * spread * 1.15;
          const wave =
            Math.sin(u * 5.0 + t) * 26 * (1 - v * 0.35) +
            Math.cos(v * 3.8 - t * 0.8) * 16;
          const y = height * 0.42 + depth * height * 0.68 + wave;

          const pathY =
            height * (0.66 - u * 0.22) + Math.sin(u * Math.PI * 1.8 + t) * 40;
          const glow = Math.max(0, 1 - Math.abs(y - pathY) / (height * 0.28));
          row.push({ x, y, glow });
        }
        grid.push(row);
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 1;

      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const p = grid[r][c];
          const u = c / cols;
          const fade = Math.sin((r / rows) * Math.PI) * Math.sin(u * Math.PI);
          const alpha = (0.04 + p.glow * 0.22) * fade;

          // Arctic Cyan (left) -> Royal Indigo (right)
          const red = Math.round(56 + u * 43);
          const green = Math.round(189 - u * 87);
          const blue = Math.round(248 - u * 7);
          ctx.strokeStyle = `rgba(${red}, ${green}, ${blue}, ${alpha})`;

          if (c < cols) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(grid[r][c + 1].x, grid[r][c + 1].y);
            ctx.stroke();
          }
          if (r < rows) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(grid[r + 1][c].x, grid[r + 1][c].y);
            ctx.stroke();
          }
        }
      }

      // 3. Multi-pass additive S-curve cyan -> indigo plasma ribbon
      const passes = [
        { width: 68, alpha: 0.14 },
        { width: 26, alpha: 0.22 },
        { width: 6, alpha: 0.4 },
      ];

      for (const pass of passes) {
        const grad = ctx.createLinearGradient(
          0,
          height * 0.72,
          width,
          height * 0.35
        );
        grad.addColorStop(0.0, "rgba(34, 211, 238, 0)");
        grad.addColorStop(0.24, `rgba(56, 189, 248, ${pass.alpha})`);
        grad.addColorStop(0.56, `rgba(59, 130, 246, ${pass.alpha * 0.9})`);
        grad.addColorStop(0.82, `rgba(99, 102, 241, ${pass.alpha * 0.85})`);
        grad.addColorStop(1.0, "rgba(79, 70, 229, 0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = pass.width;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-40, height * 0.62 + Math.sin(t) * 18);
        ctx.bezierCurveTo(
          width * 0.28,
          height * 0.84 + Math.cos(t) * 22,
          width * 0.52,
          height * 0.34 - Math.sin(t) * 18,
          width + 40,
          height * 0.48 + Math.cos(t * 0.7) * 16
        );
        ctx.stroke();
      }
      ctx.restore();

      if (!reducedMotion) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    animId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden dark:block"
    >
      {/* Left Arctic Cyan atmospheric bloom */}
      <div
        className="absolute -left-[8%] top-[24%] h-[500px] w-[660px] rounded-full opacity-45 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(56,189,248,0.75) 0%, rgba(14,165,233,0.22) 45%, transparent 72%)",
          mixBlendMode: "screen",
        }}
      />

      {/* Right Royal Indigo bloom behind the Notifications card */}
      <div
        className="absolute right-[4%] top-[10%] h-[540px] w-[600px] rounded-full opacity-55 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(99,102,241,0.72) 0%, rgba(79,70,229,0.25) 48%, transparent 74%)",
          mixBlendMode: "screen",
        }}
      />

      {/* Undulating perspective mesh + energy ribbon */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Soft radial vignette to anchor typography & footer bar */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(5,7,20,0.82) 100%)",
        }}
      />
    </div>
  );
}

export default AuroraHeroLayer;
