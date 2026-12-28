# SCPSC Cyber Hub — Dark-Mode Glow Upgrade Kit

This package upgrades the dark-mode Hero, Navbar, and Notifications panel of **`scpscch-iota.vercel.app`** to the **Arctic Cyan (`#38BDF8`) & Royal Indigo (`#6366F1`) Aurora + Smoked Glass** look **without breaking anything already built**.

## What Stays 100% Intact
- **Light / Dark mode toggle (`html.dark`)**: Every style and the aurora canvas are strictly scoped to `.dark` (`hidden dark:block` and `.dark ...`). Light Mode (`#F5F7F9`) will not change at all.
- **Interactive `600×210px` particle wordmark `<canvas>`**: Kept completely interactive (`pointer-events-none` on the background layer).
- **All 6 homepage sections**: Technology Domains (5 Tracks), Programs/Portfoliathon/Verify/Executive, Membership CTA Banner, Footer + Android App APK download, and mobile menu remain untouched.
- **Zero extra npm packages**: Pure React + Canvas 2D + CSS.

---

## Package Contents
| File | Purpose |
| --- | --- |
| `src/components/AuroraHeroLayer.tsx` | Drop-in React + TypeScript animated aurora ribbon + illuminated 3D curved mesh |
| `src/components/AuroraHeroLayer.jsx` | Same component in plain JSX (if the project does not use TypeScript) |
| `src/styles/cyber-glow.css` | Dark-mode-scoped CSS upgrading `.glass-surface`, CTAs, wordmark glow, and navbar |
| `examples/HeroIntegrationExample.tsx` | Annotated JSX showing the exact 4 hooks to add |
| `preview/live-preview.html` | **Open in any browser** to see the live animated result + Light/Dark toggle immediately |
| `PROMPT_FOR_AI_BUILDER.txt` | Ready-to-paste prompt if editing inside Lovable / v0 / Bolt |

---

## Step-by-Step Integration (4 Quick Steps)

### Step 1 — Copy the component & stylesheet into your repo
1. Copy `src/components/AuroraHeroLayer.tsx` (or `.jsx`) into your components folder (e.g., `src/components/`).
2. Copy `src/styles/cyber-glow.css` into your styles folder (e.g., `src/styles/`) and import it **at the bottom** of your main CSS file (`src/index.css` or `src/app/globals.css`):
   ```css
   @import "./styles/cyber-glow.css";
   ```

### Step 2 — Mount `<AuroraHeroLayer />` inside the Hero background
In your Hero `<section>`, locate the existing background container (`<div className="absolute inset-0 z-0 overflow-hidden">`) and render `<AuroraHeroLayer />` inside it:
```tsx
<div className="absolute inset-0 z-0 overflow-hidden">
  <AuroraHeroLayer />
  {/* Keep your existing ambient dot canvas if desired, or add `dark:hidden` */}
</div>
```

### Step 3 — Add 4 utility classes in your Hero & Header JSX
1. **Hero `"Join Cyber Hub"` button** + **Navbar `"Join"` button**: add class `cyber-cta-primary`
2. **Hero `"Learn More"` button**: add class `cyber-cta-secondary`
3. **Wrapper around the `600×210px` particle wordmark `<canvas>`**: add class `cyber-wordmark-glow`
4. **Notifications footer link (`"View all events & archive"`)**: add classes `cyber-glass-footer dark:text-sky-400 dark:hover:text-sky-300`

*(Your `<aside className="glass-surface ...">` Notifications card is upgraded automatically by `.dark .glass-surface` in `cyber-glow.css`!)*

### Step 4 — Verify these 3 quick gotchas
1. **No opaque dark wrappers blocking glass blur**: Make sure no wrapper between the Hero `<section>` and `<aside className="glass-surface">` has a solid `dark:bg-[#09101a]` or `bg-background` class—otherwise `backdrop-filter: blur(22px)` will blur solid navy instead of the glowing aurora behind it.
2. **Translucent Notifications rows**: Ensure the inner notification rows keep a translucent background (e.g., `bg-transparent` / `hover:bg-white/5`) rather than an opaque `bg-card`.
3. **Optional — Sharper interactive particle wordmark**: Inside your `600×210px` logo canvas script, tightening the particle radius to `1.2px–1.5px` and using `#F0F9FF` fill in dark mode makes the logo crisper against the glow without losing any mouse interaction.
