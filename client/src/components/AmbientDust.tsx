import { useEffect, useRef } from "react";
import { tsParticles, type Container, type ISourceOptions } from "@tsparticles/engine";
import { loadSlim } from "@tsparticles/slim";
import { cn } from "@/lib/utils";

export type AmbientDustVariant = "hero" | "section" | "footer";
export type AmbientDustTone = "auto" | "dark";

interface AmbientDustProps {
  variant?: AmbientDustVariant;
  tone?: AmbientDustTone;
  className?: string;
}

let slimInitPromise: Promise<void> | null = null;

function ensureSlimLoaded(): Promise<void> {
  if (!slimInitPromise) {
    slimInitPromise = loadSlim(tsParticles);
  }
  return slimInitPromise;
}

function buildOptions(
  variant: AmbientDustVariant,
  isDarkSurface: boolean,
  isMobile: boolean
): ISourceOptions {
  const baseCounts: Record<AmbientDustVariant, { desktop: number; mobile: number }> = {
    hero: { desktop: 46, mobile: 20 },
    section: { desktop: 30, mobile: 14 },
    footer: { desktop: 18, mobile: 10 },
  };

  const count = isMobile ? baseCounts[variant].mobile : baseCounts[variant].desktop;

  const colors = isDarkSurface
    ? ["#7EB0EE", "#B8C7DB", "#94A3B8", "#DDE6F2"]
    : ["#1E3A5F", "#334E68", "#486581", "#2B4C7E"];

  const opacityRange = isDarkSurface
    ? variant === "footer"
      ? { min: 0.08, max: 0.28 }
      : { min: 0.12, max: 0.42 }
    : variant === "footer"
      ? { min: 0.28, max: 0.56 }
      : { min: 0.36, max: 0.72 };

  const sizeRange = isDarkSurface
    ? { min: 0.8, max: 2.3 }
    : { min: 1.15, max: 2.85 };

  return {
    autoPlay: true,
    fullScreen: { enable: false },
    background: {
      color: { value: "transparent" },
    },
    fpsLimit: 60,
    detectRetina: true,
    interactivity: {
      events: {
        onClick: { enable: false, mode: [] },
        onHover: { enable: false, mode: [] },
        resize: { enable: true, delay: 0.3 },
      },
    },
    particles: {
      number: {
        value: count,
        density: {
          enable: true,
          width: 1200,
          height: 600,
        },
      },
      color: {
        value: colors,
      },
      shape: {
        type: "circle",
      },
      opacity: {
        value: opacityRange,
        animation: {
          enable: true,
          speed: 0.35,
          sync: false,
        },
      },
      size: {
        // Subtle dust specks sized slightly larger in light mode for crisp visibility
        value: sizeRange,
      },
      links: {
        enable: false,
      },
      collisions: {
        enable: false,
      },
      move: {
        enable: true,
        speed: { min: 0.08, max: 0.26 },
        direction: "none",
        random: true,
        straight: false,
        outModes: {
          default: "out",
        },
      },
    },
    pauseOnBlur: true,
    pauseOnOutsideViewport: true,
  };
}

const AmbientDust = ({
  variant = "hero",
  tone = "auto",
  className,
}: AmbientDustProps) => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hostEl = hostRef.current;
    if (!hostEl || typeof window === "undefined") return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let container: Container | undefined;
    let isDisposed = false;
    let isInViewport = true;
    let resizeTimer: number | undefined;
    let currentIsMobile = window.innerWidth < 768;
    let mountSeq = 0;

    const getIsDarkSurface = () =>
      tone === "dark" || document.documentElement.classList.contains("dark");

    let lastIsDark = getIsDarkSurface();

    const syncPlayback = () => {
      if (!container) return;
      if (isInViewport && !document.hidden && !reducedMotionQuery.matches) {
        container.play();
      } else {
        container.pause();
      }
    };

    const mountParticles = async () => {
      const seq = ++mountSeq;
      try {
        await ensureSlimLoaded();
        if (isDisposed || seq !== mountSeq || !hostRef.current) return;

        if (container) {
          container.destroy(true);
          container = undefined;
        }

        // Remove any stale canvas and assign a fresh element/id per mount so tsParticles v4 never drops the canvas on theme switch
        hostRef.current.replaceChildren();
        const canvasEl = document.createElement("canvas");
        canvasEl.className = "block w-full h-full pointer-events-none";
        hostRef.current.appendChild(canvasEl);

        const instanceId = `ambient-dust-${variant}-${seq}-${Math.random().toString(36).slice(2, 8)}`;
        const options = buildOptions(variant, getIsDarkSurface(), currentIsMobile);
        const created = await tsParticles.load({
          id: instanceId,
          element: canvasEl,
          options,
        });

        if (isDisposed || seq !== mountSeq) {
          created?.destroy(true);
          return;
        }

        container = created;
        syncPlayback();
      } catch {
        // Silently degrade if canvas or WebGL/2D context is unavailable
      }
    };

    if (!reducedMotionQuery.matches) {
      mountParticles();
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

    intersectionObserver?.observe(hostEl);

    // Update palette on light/dark theme toggle without React re-renders
    const themeObserver =
      tone === "auto"
        ? new MutationObserver(() => {
            if (isDisposed) return;
            const nextIsDark = getIsDarkSurface();
            if (nextIsDark !== lastIsDark) {
              lastIsDark = nextIsDark;
              mountParticles();
            }
          })
        : null;

    themeObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // Respect live prefers-reduced-motion changes
    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        mountSeq++;
        container?.destroy(true);
        container = undefined;
        hostRef.current?.replaceChildren();
      } else {
        mountParticles();
      }
    };
    reducedMotionQuery.addEventListener("change", handleMotionChange);

    // Pause when tab is hidden
    document.addEventListener("visibilitychange", syncPlayback);

    // Adjust particle count when crossing mobile breakpoint
    const handleResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const nextMobile = window.innerWidth < 768;
        if (nextMobile !== currentIsMobile && !isDisposed) {
          currentIsMobile = nextMobile;
          mountParticles();
        }
      }, 250);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      isDisposed = true;
      if (resizeTimer) window.clearTimeout(resizeTimer);
      intersectionObserver?.disconnect();
      themeObserver?.disconnect();
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
      document.removeEventListener("visibilitychange", syncPlayback);
      window.removeEventListener("resize", handleResize);
      if (container) {
        container.destroy(true);
        container = undefined;
      }
      hostEl.replaceChildren();
    };
  }, [variant, tone]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={cn(
        "absolute inset-0 z-0 pointer-events-none select-none overflow-hidden",
        className
      )}
    />
  );
};

export default AmbientDust;
