// ============================================================================
// EXAMPLE: Minimal Non-Breaking Integration for SCPSC Cyber Hub
// ----------------------------------------------------------------------------
// Do NOT delete your existing interactive particle wordmark <canvas>,
// Light/Dark toggle, or other sections. Only add the 4 marked hooks below.
// ============================================================================

import { AuroraHeroLayer } from "@/components/AuroraHeroLayer";
// Also import `@/styles/cyber-glow.css` once at the bottom of your globals.css / index.css

export function HeroSectionExample({ children }: { children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-border/80 ambient-grain">
      {/* HOOK 1: Add <AuroraHeroLayer /> inside your existing z-0 background div */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <AuroraHeroLayer />
        {/* Keep your existing ambient dot canvas if desired, or add `dark:hidden` */}
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6 py-16">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column */}
          <div className="lg:col-span-7">
            <p className="text-xs tracking-[0.22em] text-muted-foreground">
              WELCOME TO
            </p>

            {/* HOOK 2: Add `cyber-wordmark-glow` to the wrapper around your 600x210 particle canvas */}
            <div className="cyber-wordmark-glow relative my-4 w-full select-none">
              {/* <YourExistingInteractiveParticleWordmarkCanvas /> */}
              {children}
            </div>

            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
              Let&apos;s Build the Future.
            </h1>
            <p className="mt-4 max-w-lg text-base text-muted-foreground">
              Join SCPSC&apos;s premier tech community, where innovation meets
              creativity.
            </p>

            {/* HOOK 3: Add `cyber-cta-primary` & `cyber-cta-secondary` to your CTA buttons */}
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/join">
                <button className="cyber-cta-primary rounded-xl px-6 py-3 text-sm">
                  Join Cyber Hub →
                </button>
              </a>
              <a href="/about">
                <button className="cyber-cta-secondary rounded-xl border px-6 py-3 text-sm">
                  Learn More
                </button>
              </a>
            </div>
          </div>

          {/* Right Column: Notifications */}
          {/* Your existing `.glass-surface` class is automatically upgraded in dark mode via cyber-glow.css */}
          <aside className="glass-surface flex w-full flex-col overflow-hidden rounded-2xl lg:col-span-5">
            {/* Existing Notifications header & rows stay untouched */}
            <div className="p-5">
              {/* ... */}
            </div>

            {/* HOOK 4: Add `cyber-glass-footer` + cyan text on the bottom archive link */}
            <a
              href="/events"
              className="cyber-glass-footer flex items-center justify-between px-5 py-3.5 text-sm font-medium transition-colors dark:text-sky-400 dark:hover:text-sky-300"
            >
              <span>View all events &amp; archive</span>
              <span>→</span>
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}

// Header CTA note:
// Also add `cyber-cta-primary` to the top-right `<a href="/join">Join</a>` button in `<header>`.
