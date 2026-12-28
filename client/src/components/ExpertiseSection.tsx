import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import { EXPERTISE_ITEMS, EXPERTISE_LIST, type ExpertiseMediaAsset } from "@/data/expertise";
import { cn } from "@/lib/utils";

interface ExpertisePhotoProps {
  media: ExpertiseMediaAsset;
  className?: string;
}

const ExpertisePhoto = ({ media, className }: ExpertisePhotoProps) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={cn(
          "w-full h-full bg-gradient-to-br from-[#101C30] via-[#172844] to-[#0C1424]",
          className
        )}
        role="img"
        aria-label={media.alt}
      />
    );
  }

  return (
    <img
      src={media.src}
      alt={media.alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{ objectPosition: media.objectPosition }}
      className={cn(
        "w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-[1.035]",
        className
      )}
    />
  );
};

const ExpertiseSection = () => {
  const { cp, webdev, aiml, video, graphics, esports } = EXPERTISE_ITEMS;
  const uniqueCredits = Array.from(
    new Set(EXPERTISE_LIST.map((item) => item.media.source.photographer))
  );

  return (
    <section
      aria-labelledby="expertise-heading"
      className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-20 md:py-28"
    >
      {/* Editorial Section Header */}
      <Reveal>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-10 mb-12 border-b border-border">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-3">
              Our Expertise
            </p>
            <h2
              id="expertise-heading"
              className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-semibold tracking-tight text-foreground leading-[1.08]"
            >
              Six Disciplines Shaping Our Community
            </h2>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
            Structured teams and practical craft spanning algorithms, software engineering, digital
            media, and competitive tournament play.
          </p>
        </div>
      </Reveal>

      {/* Editorial Asymmetric Composition */}
      <div className="space-y-6">
        {/* Band 1: Full-Width Architectural Split Feature — Competitive Programming */}
        <Reveal>
          <article className="group rounded-xl overflow-hidden border border-border bg-card shadow-glass grid grid-cols-1 lg:grid-cols-12 items-stretch transition-shadow duration-300 hover:shadow-glass-hover hover:border-primary/35">
            <div className="relative lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[400px] overflow-hidden bg-[#0C1424] border-b lg:border-b-0 lg:border-r border-border">
              <ExpertisePhoto media={cp.media} className="lg:absolute lg:inset-0" />
            </div>
            <div className="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
              <div>
                <p className="text-xs font-medium tracking-[0.04em] text-primary mb-3">
                  {cp.subtitle}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground leading-[1.15]">
                  {cp.title}
                </h3>
                <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-[1.7] max-w-md">
                  {cp.description}
                </p>
              </div>
              <div className="pt-5 border-t border-border">
                <Link
                  to={cp.href}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                >
                  <span>{cp.ctaLabel}</span>
                  <ArrowUpRight
                    className="w-4 h-4 text-muted-foreground transition-transform duration-200 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </article>
        </Reveal>

        {/* Band 2: Asymmetric Tall Poster (5 cols) + Stacked Landscape Duo (7 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Web Development — Full-Bleed Portrait Photographic Feature */}
          <Reveal className="lg:col-span-5 flex">
            <article className="group relative w-full min-h-[440px] sm:min-h-[500px] lg:min-h-[560px] rounded-xl overflow-hidden border border-border shadow-glass flex flex-col justify-end transition-shadow duration-300 hover:shadow-glass-hover hover:border-primary/40">
              <div className="absolute inset-0 bg-[#0D1728]">
                <ExpertisePhoto media={webdev.media} />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#070E1A]/95 via-[#070E1A]/52 to-transparent"
                  aria-hidden="true"
                />
              </div>

              <div className="relative z-10 p-7 sm:p-8 lg:p-9 text-white">
                <p className="text-xs font-medium tracking-[0.04em] text-sky-200/95 mb-2.5">
                  {webdev.subtitle}
                </p>
                <h3 className="font-display text-2xl sm:text-[1.85rem] font-semibold tracking-tight leading-[1.14]">
                  {webdev.title}
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] text-slate-200 leading-relaxed max-w-sm">
                  {webdev.description}
                </p>
                <div className="mt-6 pt-4 border-t border-white/20">
                  <Link
                    to={webdev.href}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-sky-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded-sm"
                  >
                    <span>{webdev.ctaLabel}</span>
                    <ArrowUpRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </article>
          </Reveal>

          {/* Right Stack: AI/ML Split Plate + Video Editing Panoramic Overlay */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* AI / Machine Learning — Reversed Horizontal Editorial Plate */}
            <Reveal delay={60} className="flex-1 flex">
              <article className="group w-full rounded-xl overflow-hidden border border-border bg-card shadow-glass grid grid-cols-1 sm:grid-cols-12 items-stretch transition-shadow duration-300 hover:shadow-glass-hover hover:border-primary/35">
                <div className="sm:col-span-6 p-7 sm:p-8 flex flex-col justify-between gap-6 order-2 sm:order-1">
                  <div>
                    <p className="text-xs font-medium tracking-[0.04em] text-primary mb-2.5">
                      {aiml.subtitle}
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-foreground leading-[1.18]">
                      {aiml.title}
                    </h3>
                    <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                      {aiml.description}
                    </p>
                  </div>
                  <div>
                    <Link
                      to={aiml.href}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                    >
                      <span>{aiml.ctaLabel}</span>
                      <ArrowUpRight
                        className="w-4 h-4 text-muted-foreground transition-transform duration-200 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
                <div className="relative sm:col-span-6 aspect-[16/10] sm:aspect-auto min-h-[210px] overflow-hidden bg-[#0C1424] border-b sm:border-b-0 sm:border-l border-border order-1 sm:order-2">
                  <ExpertisePhoto media={aiml.media} className="sm:absolute sm:inset-0" />
                </div>
              </article>
            </Reveal>

            {/* Video Editing — Panoramic Dark Scrim Plate */}
            <Reveal delay={110} className="flex-1 flex">
              <article className="group relative w-full min-h-[245px] sm:min-h-[260px] rounded-xl overflow-hidden border border-border shadow-glass flex items-end transition-shadow duration-300 hover:shadow-glass-hover hover:border-primary/40">
                <div className="absolute inset-0 bg-[#0A111E]">
                  <ExpertisePhoto media={video.media} />
                  <div
                    className="absolute inset-0 bg-gradient-to-r from-[#070E1A]/94 via-[#070E1A]/74 to-[#070E1A]/22"
                    aria-hidden="true"
                  />
                </div>
                <div className="relative z-10 p-7 sm:p-8 max-w-md text-white">
                  <p className="text-xs font-medium tracking-[0.04em] text-sky-200/95 mb-2">
                    {video.subtitle}
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight leading-[1.18]">
                    {video.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-200 leading-relaxed">
                    {video.description}
                  </p>
                  <Link
                    to={video.href}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-sky-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded-sm"
                  >
                    <span>{video.ctaLabel}</span>
                    <ArrowUpRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            </Reveal>
          </div>
        </div>

        {/* Band 3: Reversed Asymmetric Pair — Esports Centerpiece (7 cols) + Graphics Gallery Plate (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Esports — Large Tournament Arena Centerpiece */}
          <Reveal className="lg:col-span-7 flex">
            <article className="group relative w-full min-h-[380px] sm:min-h-[430px] lg:min-h-[470px] rounded-xl overflow-hidden border border-border shadow-glass flex flex-col justify-end transition-shadow duration-300 hover:shadow-glass-hover hover:border-primary/40">
              <div className="absolute inset-0 bg-[#080F1D]">
                <ExpertisePhoto media={esports.media} />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#060C17]/95 via-[#060C17]/58 to-[#060C17]/10"
                  aria-hidden="true"
                />
              </div>
              <div className="relative z-10 p-7 sm:p-9 lg:p-10 text-white max-w-xl">
                <p className="text-xs font-medium tracking-[0.04em] text-sky-200/95 mb-2.5">
                  {esports.subtitle}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight leading-[1.12]">
                  {esports.title}
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] text-slate-200 leading-relaxed">
                  {esports.description}
                </p>
                <div className="mt-6 pt-4 border-t border-white/20">
                  <Link
                    to={esports.href}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-sky-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded-sm"
                  >
                    <span>{esports.ctaLabel}</span>
                    <ArrowUpRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </article>
          </Reveal>

          {/* Graphics Designing — Editorial Gallery Plate (Image Top, Crisp Surface Caption Below) */}
          <Reveal delay={70} className="lg:col-span-5 flex">
            <article className="group w-full rounded-xl overflow-hidden border border-border bg-card shadow-glass flex flex-col transition-shadow duration-300 hover:shadow-glass-hover hover:border-primary/35">
              <div className="relative aspect-[4/3] lg:aspect-auto lg:flex-1 min-h-[240px] lg:min-h-[260px] overflow-hidden bg-[#12161E] border-b border-border">
                <ExpertisePhoto media={graphics.media} className="lg:absolute lg:inset-0" />
              </div>
              <div className="p-7 sm:p-8 flex flex-col justify-between gap-5">
                <div>
                  <p className="text-xs font-medium tracking-[0.04em] text-primary mb-2">
                    {graphics.subtitle}
                  </p>
                  <h3 className="font-display text-2xl font-semibold tracking-tight text-foreground leading-[1.18]">
                    {graphics.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed">
                    {graphics.description}
                  </p>
                </div>
                <div>
                  <Link
                    to={graphics.href}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                  >
                    <span>{graphics.ctaLabel}</span>
                    <ArrowUpRight
                      className="w-4 h-4 text-muted-foreground transition-transform duration-200 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </article>
          </Reveal>
        </div>
      </div>

      {/* Quiet Photography Attribution Note */}
      <p className="mt-8 text-[11px] text-muted-foreground text-right leading-relaxed">
        Temporary editorial photography via{" "}
        <a
          href="https://unsplash.com"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 decoration-border hover:text-foreground transition-colors"
        >
          Unsplash
        </a>{" "}
        ({uniqueCredits.filter((c) => c !== "Unsplash Contributor").join(" · ")}).
      </p>
    </section>
  );
};

export default ExpertiseSection;
