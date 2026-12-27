import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface ParticleLogoCanvasProps {
  src?: string;
  alt?: string;
  className?: string;
  /** Target total particle count (clamped tightly to keep ultra-crisp 60fps density) */
  targetParticles?: number;
  /** Logo placement inside the canvas */
  align?: "center" | "left";
  /** Extra transparent bleed padding around logo (px) so bursts don't clip tightly */
  padX?: number;
  padY?: number;
  canvasClassName?: string;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
  life: number;
}

interface ParticleBuffers {
  count: number;
  ox: Float32Array;
  oy: Float32Array;
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  size: Float32Array;
  phase: Float32Array;
  driftAmp: Float32Array;
  bucket: Uint8Array; // 0 = dim, 1 = mid, 2 = bright
}

const DARK_BUCKET_STYLES = [
  "rgba(235, 240, 248, 0.70)",
  "rgba(245, 248, 252, 0.88)",
  "rgba(255, 255, 255, 0.99)",
];

const DARK_ACTIVE_STYLE = "rgba(255, 255, 255, 1)";

const LIGHT_BUCKET_STYLES = [
  "rgba(22, 26, 34, 0.70)",
  "rgba(12, 15, 20, 0.88)",
  "rgba(5, 5, 8, 0.99)",
];

const LIGHT_ACTIVE_STYLE = "rgba(5, 5, 8, 1)";

function findOpaqueBounds(imgData: ImageData, w: number, h: number) {
  const d = imgData.data;
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  let found = false;

  for (let y = 0; y < h; y++) {
    const rowOffset = y * w * 4;
    for (let x = 0; x < w; x++) {
      const idx = rowOffset + x * 4;
      const a = d[idx + 3];
      const lum = (d[idx] + d[idx + 1] + d[idx + 2]) / 3;
      if (a > 24 && lum > 40) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        found = true;
      }
    }
  }

  if (!found) {
    return { x: 0, y: 0, width: w, height: h };
  }

  return {
    x: Math.max(0, minX - 2),
    y: Math.max(0, minY - 2),
    width: Math.min(w, maxX - minX + 4),
    height: Math.min(h, maxY - minY + 4),
  };
}

function buildParticlesFromImage(
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  targetParticles: number,
  align: "center" | "left",
  padX: number,
  padY: number
): ParticleBuffers | null {
  if (canvasW <= 0 || canvasH <= 0) return null;

  // Step 1: Extract tight bounding box of the visible logo silhouette
  const srcCanvas = document.createElement("canvas");
  const srcW = img.naturalWidth || 400;
  const srcH = img.naturalHeight || 400;
  srcCanvas.width = srcW;
  srcCanvas.height = srcH;
  const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
  if (!srcCtx) return null;

  srcCtx.drawImage(img, 0, 0, srcW, srcH);
  const rawData = srcCtx.getImageData(0, 0, srcW, srcH);
  const bounds = findOpaqueBounds(rawData, srcW, srcH);
  const aspect = bounds.width / Math.max(1, bounds.height);

  // Step 2: Fit the trimmed logo cleanly within the canvas bounds with scatter padding
  const maxDrawW = Math.max(120, canvasW - padX * 2);
  const maxDrawH = Math.max(60, canvasH - padY * 2);
  let drawW = maxDrawW;
  let drawH = drawW / aspect;
  if (drawH > maxDrawH) {
    drawH = maxDrawH;
    drawW = drawH * aspect;
  }

  const offsetX = align === "left" ? padX : (canvasW - drawW) * 0.5;
  const offsetY = (canvasH - drawH) * 0.5;

  // Step 3: Render trimmed logo to an offscreen sampling canvas at crisp high density
  const sampleScale = 2.0;
  const offW = Math.max(64, Math.round(drawW * sampleScale));
  const offH = Math.max(32, Math.round(drawH * sampleScale));
  const offCanvas = document.createElement("canvas");
  offCanvas.width = offW;
  offCanvas.height = offH;
  const offCtx = offCanvas.getContext("2d", { willReadFrequently: true });
  if (!offCtx) return null;

  offCtx.imageSmoothingEnabled = true;
  offCtx.imageSmoothingQuality = "high";
  offCtx.clearRect(0, 0, offW, offH);
  offCtx.drawImage(
    img,
    bounds.x,
    bounds.y,
    bounds.width,
    bounds.height,
    0,
    0,
    offW,
    offH
  );

  const imgData = offCtx.getImageData(0, 0, offW, offH).data;

  // Choose tight sampling step (2px-3px) by estimating filled pixels first
  const collectAtStep = (step: number) => {
    const pts: number[] = [];
    for (let y = 0; y < offH; y += step) {
      const sy = Math.min(offH - 1, Math.round(y));
      const rowOffset = sy * offW * 4;
      for (let x = 0; x < offW; x += step) {
        const sx = Math.min(offW - 1, Math.round(x));
        const idx = rowOffset + sx * 4;
        const a = imgData[idx + 3];
        if (a < 42) continue;
        const lum = (imgData[idx] * 0.299 + imgData[idx + 1] * 0.587 + imgData[idx + 2] * 0.114) / 255;
        const strength = (a / 255) * lum;
        if (strength < 0.22) continue;
        pts.push(sx, sy, strength);
      }
    }
    return pts;
  };

  // Start at tight step for smooth, non-grainy fill; adapt to stay near targetParticles
  let step = 1.4;
  let rawPoints = collectAtStep(step);
  let pointCount = rawPoints.length / 3;

  const maxAllowed = Math.max(targetParticles, 26000);
  const minDesired = Math.min(targetParticles * 0.8, 18000);

  if (pointCount > maxAllowed * 1.1) {
    step = Math.min(2.6, Math.max(1.45, step * Math.sqrt(pointCount / targetParticles)));
    rawPoints = collectAtStep(step);
    pointCount = rawPoints.length / 3;
  } else if (pointCount < minDesired && pointCount > 0) {
    step = Math.max(0.95, step * Math.sqrt(pointCount / targetParticles));
    rawPoints = collectAtStep(step);
    pointCount = rawPoints.length / 3;
  }

  // Uniform deterministic thinning only if above maxAllowed
  const keepRatio = pointCount > maxAllowed ? maxAllowed / pointCount : 1;
  const strideIndices: number[] = [];
  for (let i = 0; i < pointCount; i++) {
    if (keepRatio === 1 || ((i * 2654435761) >>> 0) / 4294967296 <= keepRatio) {
      strideIndices.push(i);
    }
  }

  const count = strideIndices.length;
  const ox = new Float32Array(count);
  const oy = new Float32Array(count);
  const x = new Float32Array(count);
  const y = new Float32Array(count);
  const vx = new Float32Array(count);
  const vy = new Float32Array(count);
  const size = new Float32Array(count);
  const phase = new Float32Array(count);
  const driftAmp = new Float32Array(count);
  const bucket = new Uint8Array(count);

  const invScaleX = drawW / offW;
  const invScaleY = drawH / offH;

  for (let i = 0; i < count; i++) {
    const srcIdx = strideIndices[i] * 3;
    const sx = rawPoints[srcIdx];
    const sy = rawPoints[srcIdx + 1];
    const strength = rawPoints[srcIdx + 2];

    // Tighter jitter for smoother edges and dense micro-particles to eliminate grain
    const jx = (Math.random() - 0.5) * 0.28;
    const jy = (Math.random() - 0.5) * 0.28;

    const px = offsetX + sx * invScaleX + jx;
    const py = offsetY + sy * invScaleY + jy;

    ox[i] = px;
    oy[i] = py;
    // Start slightly dispersed softly inward on first mount for a refined settle
    x[i] = px + (Math.random() - 0.5) * 18;
    y[i] = py + (Math.random() - 0.5) * 18;
    vx[i] = 0;
    vy[i] = 0;

    // Fine overlapping micro-particles between 1.15px and 1.65px using crisp fillRect
    size[i] = strength > 0.78 ? 1.35 + Math.random() * 0.3 : 1.15 + Math.random() * 0.25;
    phase[i] = Math.random() * Math.PI * 2;
    driftAmp[i] = 0.18 + Math.random() * 0.36;

    if (strength > 0.86) {
      bucket[i] = 2;
    } else if (strength > 0.58) {
      bucket[i] = 1;
    } else {
      bucket[i] = 0;
    }
  }

  return { count, ox, oy, x, y, vx, vy, size, phase, driftAmp, bucket };
}

const ParticleLogoCanvas = ({
  src = "/cyber-hub-logo.png",
  alt = "SCPSC Cyber Hub",
  className,
  targetParticles = 22000,
  align = "center",
  padX = 28,
  padY = 24,
  canvasClassName,
}: ParticleLogoCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let isDarkMode = document.documentElement.classList.contains("dark");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;
    let isDisposed = false;
    let isInViewport = true;
    let buffers: ParticleBuffers | null = null;
    let loadedImg: HTMLImageElement | null = null;
    let shockwaves: Shockwave[] = [];
    let resizeObserver: ResizeObserver | null = null;
    let resizeTimer: number | undefined;

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
      radius: 38,
      strength: 4.2,
    };

    const drawStaticFrame = () => {
      if (!buffers) return;
      ctx.clearRect(0, 0, width, height);
      const { count, ox, oy, size, bucket } = buffers;
      const bucketStyles = isDarkMode ? DARK_BUCKET_STYLES : LIGHT_BUCKET_STYLES;
      for (let b = 0; b < 3; b++) {
        ctx.fillStyle = bucketStyles[b];
        for (let i = 0; i < count; i++) {
          if (bucket[i] !== b) continue;
          const s = size[i];
          ctx.fillRect(ox[i] - s * 0.5, oy[i] - s * 0.5, s, s);
        }
      }
    };

    const rebuildCanvas = () => {
      const rect = container.getBoundingClientRect();
      const nextW = Math.round(rect.width);
      const nextH = Math.round(rect.height);
      if (nextW < 40 || nextH < 40) return;

      width = nextW;
      height = nextH;
      // Cap devicePixelRatio at 2 for locked 60fps performance
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (loadedImg) {
        buffers = buildParticlesFromImage(
          loadedImg,
          width,
          height,
          targetParticles,
          align,
          padX,
          padY
        );
        if (buffers) {
          setReady(true);
          if (reducedMotionQuery.matches) {
            drawStaticFrame();
          }
        }
      }
    };

    const startLoop = () => {
      if (rafId !== null || isDisposed || reducedMotionQuery.matches) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const syncPlayback = () => {
      if (isInViewport && !document.hidden && !reducedMotionQuery.matches && buffers) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const tick = (now: number) => {
      if (isDisposed || !isInViewport || document.hidden) {
        rafId = null;
        return;
      }

      const rawDt = (now - lastTime) / 16.6667;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.25), 2.0);
      elapsed += dt * 0.018;

      if (buffers) {
        const { count, ox, oy, x, y, vx, vy, size, phase, driftAmp, bucket } = buffers;
        const pActive = pointer.active;
        const px = pointer.x;
        const py = pointer.y;
        const pRad = pointer.radius;
        const pRadSq = pRad * pRad;
        const pStrength = pointer.strength * dt;

        // Damped spring-back constants
        const springK = 0.068 * dt;
        const damping = Math.pow(0.83, dt);

        // Update active click/tap shockwaves
        if (shockwaves.length > 0) {
          for (let s = shockwaves.length - 1; s >= 0; s--) {
            const wave = shockwaves[s];
            wave.radius += 11.5 * dt;
            wave.life -= 0.028 * dt;
            if (wave.life <= 0 || wave.radius > wave.maxRadius) {
              shockwaves.splice(s, 1);
            }
          }
        }

        const hasWaves = shockwaves.length > 0;

        // Clear with pure transparent fill so #050508 card plate stays razor crisp
        ctx.clearRect(0, 0, width, height);

        // Physics update pass
        for (let i = 0; i < count; i++) {
          let ix = x[i];
          let iy = y[i];
          let ivx = vx[i];
          let ivy = vy[i];

          // Subtle ambient micro-drift when idle
          const ph = phase[i];
          const amp = driftAmp[i];
          const tx = ox[i] + Math.sin(elapsed + ph) * amp;
          const ty = oy[i] + Math.cos(elapsed * 0.85 + ph * 1.37) * amp;

          // Spring pull back toward exact logo coordinate
          ivx += (tx - ix) * springK;
          ivy += (ty - iy) * springK;

          // Smooth radial cursor/touch repulsion
          if (pActive) {
            const dx = ix - px;
            const dy = iy - py;
            const dSq = dx * dx + dy * dy;
            if (dSq < pRadSq && dSq > 0.01) {
              const dist = Math.sqrt(dSq);
              const norm = 1 - dist / pRad;
              const falloff = norm * norm;
              const invDist = 1 / dist;
              const force = falloff * pStrength;
              // Radial outward push + subtle silky tangential swirl
              ivx += (dx * invDist - dy * invDist * 0.14) * force + pointer.vx * falloff * 0.12;
              ivy += (dy * invDist + dx * invDist * 0.14) * force + pointer.vy * falloff * 0.12;
            }
          }

          // Click/tap shockwave burst impulse
          if (hasWaves) {
            for (let s = 0; s < shockwaves.length; s++) {
              const wave = shockwaves[s];
              const dx = ix - wave.x;
              const dy = iy - wave.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              const ringDist = Math.abs(dist - wave.radius);
              if (ringDist < 34 && dist > 0.01) {
                const waveFactor = (1 - ringDist / 34) * wave.life;
                const push = wave.strength * waveFactor * dt;
                const invDist = 1 / dist;
                ivx += dx * invDist * push;
                ivy += dy * invDist * push;
              }
            }
          }

          ivx *= damping;
          ivy *= damping;
          ix += ivx * dt;
          iy += ivy * dt;

          x[i] = ix;
          y[i] = iy;
          vx[i] = ivx;
          vy[i] = ivy;
        }

        // Decay pointer inertia velocity
        pointer.vx *= 0.8;
        pointer.vy *= 0.8;

        // Batched fast fillRect rendering — only 3 static fillStyle switches, zero shadowBlur/arc
        const bucketStyles = isDarkMode ? DARK_BUCKET_STYLES : LIGHT_BUCKET_STYLES;
        for (let b = 0; b < 3; b++) {
          ctx.fillStyle = bucketStyles[b];
          for (let i = 0; i < count; i++) {
            if (bucket[i] !== b) continue;
            const s = size[i];
            ctx.fillRect(x[i] - s * 0.5, y[i] - s * 0.5, s, s);
          }
        }

        // Crisp highlight pass strictly for fast-moving displaced particles
        ctx.fillStyle = isDarkMode ? DARK_ACTIVE_STYLE : LIGHT_ACTIVE_STYLE;
        for (let i = 0; i < count; i++) {
          const speedSq = vx[i] * vx[i] + vy[i] * vy[i];
          if (speedSq > 2.2) {
            const s = size[i] + 0.15;
            ctx.fillRect(x[i] - s * 0.5, y[i] - s * 0.5, s, s);
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const getLocalPoint = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    };

    const triggerShockwave = (lx: number, ly: number) => {
      if (!buffers || reducedMotionQuery.matches) return;
      // Direct immediate burst impulse for snappy tactile feel
      const { count, x, y, vx, vy } = buffers;
      const blastRadius = 75;
      const blastRadiusSq = blastRadius * blastRadius;
      for (let i = 0; i < count; i++) {
        const dx = x[i] - lx;
        const dy = y[i] - ly;
        const dSq = dx * dx + dy * dy;
        if (dSq < blastRadiusSq && dSq > 0.01) {
          const dist = Math.sqrt(dSq);
          const falloff = 1 - dist / blastRadius;
          const force = (8 + Math.random() * 5.5) * falloff * falloff;
          const invDist = 1 / dist;
          vx[i] += dx * invDist * force;
          vy[i] += dy * invDist * force;
        }
      }

      shockwaves.push({
        x: lx,
        y: ly,
        radius: 10,
        maxRadius: Math.max(width, height) * 0.85,
        strength: 7.5,
        life: 1,
      });

      if (shockwaves.length > 4) {
        shockwaves.shift();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const pt = getLocalPoint(e.clientX, e.clientY);
      if (pointer.active) {
        pointer.vx = (pt.x - pointer.x) * 0.65;
        pointer.vy = (pt.y - pointer.y) * 0.65;
      } else {
        pointer.vx = 0;
        pointer.vy = 0;
      }
      pointer.x = pt.x;
      pointer.y = pt.y;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const pt = getLocalPoint(e.clientX, e.clientY);
      pointer.x = pt.x;
      pointer.y = pt.y;
      pointer.active = e.pointerType === "mouse";
      triggerShockwave(pt.x, pt.y);
    };

    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerleave", handlePointerLeave);
    canvas.addEventListener("pointercancel", handlePointerLeave);
    canvas.addEventListener("pointerdown", handlePointerDown);

    // Load original white logo image and sample pixels
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      if (isDisposed) return;
      loadedImg = img;
      rebuildCanvas();
      syncPlayback();
    };
    img.src = src;

    // Observe resize with slight debounce to avoid churning offscreen canvas during drags
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          if (!isDisposed) rebuildCanvas();
        }, 120);
      });
      resizeObserver.observe(container);
    }

    // Pause when scrolled outside viewport
    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              isInViewport = entry ? entry.isIntersecting : true;
              syncPlayback();
            },
            { threshold: 0.02 }
          )
        : null;
    intersectionObserver?.observe(container);

    // Observe light/dark theme toggle and switch particle color immediately without rebuild
    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains("dark");
      if (nextDark !== isDarkMode) {
        isDarkMode = nextDark;
        if (reducedMotionQuery.matches) {
          drawStaticFrame();
        }
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const handleMotionChange = () => {
      if (reducedMotionQuery.matches) {
        stopLoop();
        drawStaticFrame();
      } else {
        syncPlayback();
      }
    };
    reducedMotionQuery.addEventListener("change", handleMotionChange);
    document.addEventListener("visibilitychange", syncPlayback);

    return () => {
      isDisposed = true;
      stopLoop();
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      themeObserver.disconnect();
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
      document.removeEventListener("visibilitychange", syncPlayback);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("pointercancel", handlePointerLeave);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      shockwaves = [];
    };
  }, [src, targetParticles, align, padX, padY]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={alt}
      className={cn("relative w-full h-full select-none", className)}
    >
      {/* Crisp static fallback only before first particle frame paints */}
      {!ready && (
        <div
          className={cn(
            "absolute inset-0 flex items-center pointer-events-none",
            align === "left" ? "justify-start" : "justify-center"
          )}
          style={{ paddingLeft: padX, paddingRight: padX, paddingTop: padY, paddingBottom: padY }}
        >
          <img
            src={src}
            alt=""
            aria-hidden="true"
            className={cn(
              "w-full h-full object-contain opacity-95 invert dark:invert-0",
              align === "left" ? "object-left" : "object-center"
            )}
          />
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={cn(
          "block w-full h-full cursor-pointer touch-pan-y transition-opacity duration-300",
          ready ? "opacity-100" : "opacity-0",
          canvasClassName
        )}
      />
    </div>
  );
};

export default ParticleLogoCanvas;
