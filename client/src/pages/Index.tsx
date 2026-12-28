import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import AmbientDust from "@/components/AmbientDust";
import CyberButton from "@/components/CyberButton";
import DomainArtwork, { type DomainKey } from "@/components/DomainArtwork";
import Reveal from "@/components/Reveal";
import ParticleLogoCanvas from "@/components/ParticleLogoCanvas";
import HeroNotificationsTile from "@/components/HeroNotificationsTile";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

interface DomainItem {
  index: string;
  key: DomainKey;
  title: string;
  description: string;
  surfaceClass: string;
  spanClass: string;
}

const domains: DomainItem[] = [
  {
    index: "01",
    key: "cp",
    title: "Competitive Programming",
    description:
      "Sharpen algorithmic thinking, data structures, and problem-solving speed for programming contests.",
    surfaceClass:
      "bg-[#F4F7FC] dark:bg-[#111D30] border-[#C1CFE2] dark:border-[#21334D] shadow-glass",
    spanClass: "lg:col-span-2",
  },
  {
    index: "02",
    key: "webdev",
    title: "Web Development",
    description:
      "Design and engineer fast, accessible websites and practical full-stack applications.",
    surfaceClass:
      "bg-[#F6F6FB] dark:bg-[#131C2D] border-[#C7CADF] dark:border-[#243049] shadow-glass",
    spanClass: "lg:col-span-2",
  },
  {
    index: "03",
    key: "aiml",
    title: "AI / Machine Learning",
    description:
      "Explore modern machine learning workflows, computer vision, and intelligent software systems.",
    surfaceClass:
      "bg-[#F2F8F8] dark:bg-[#0F1E28] border-[#BCD2D2] dark:border-[#1E3440] shadow-glass",
    spanClass: "lg:col-span-2",
  },
  {
    index: "04",
    key: "video",
    title: "Video Editing",
    description:
      "Shape clear visual stories through pacing, sound design, and structured post-production editing.",
    surfaceClass:
      "bg-[#FAF7F2] dark:bg-[#1A1C24] border-[#D6CEB8] dark:border-[#2D303C] shadow-glass",
    spanClass: "lg:col-span-3",
  },
  {
    index: "05",
    key: "graphics",
    title: "Graphics Designing",
    description:
      "Craft thoughtful visual identities, event posters, typography systems, and digital artwork.",
    surfaceClass:
      "bg-[#F8F5FA] dark:bg-[#181B2C] border-[#CEC7DB] dark:border-[#2B2F47] shadow-glass",
    spanClass: "lg:col-span-3",
  },
];

const leadershipPreview = [
  { name: "Saad Bin Tofayel", role: "President", image: "/executives/president.png" },
  { name: "Maisa Tabassum", role: "General Secretary", image: "/executives/general-secretary.png" },
  { name: "Safwan Baari", role: "Vice President", image: "/executives/vice-president.png" },
  { name: "Tanvir Alam Rifat", role: "Program Secretary", image: "/executives/program-secretary.png" },
];

const Index = () => {
  return (
    <>
      <SEO
        title="SCPSC Cyber Hub — Official Technology Organization"
        description="Join SCPSC's premier tech community, where innovation meets creativity. Explore competitive programming, web development, AI/ML, video editing, and graphics designing."
        keywords="SCPSC Cyber Hub, competitive programming, web development, AI/ML, video editing, graphics design, school technology club"
      />
      <div className="min-h-screen flex flex-col bg-background pt-16">
        <main className="flex-1">
          {/* Asymmetric Left-Aligned Editorial Hero */}
          <section className="relative overflow-hidden border-b border-border/80 ambient-grain">
            <AmbientDust variant="hero" />
            <div className="relative z-10 max-w-6xl mx-auto pr-5 sm:pr-6 lg:pr-8 pl-[30px] pb-14 sm:pb-16 md:pb-20 lg:pb-24 pt-[42px]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start lg:items-center">
                <div className="lg:col-span-7 max-w-2xl flex flex-col items-start text-left min-w-0">
                  {/* 1. Small introductory label */}
                  <div className="flex flex-col items-start gap-2.5 mb-2">
                    <span className="section-accent-rule" aria-hidden="true" />
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                      WELCOME TO
                    </p>
                  </div>

                  {/* 2. Interactive SCPSC Cyber Hub particle logo (offset -20px cancels padX=20 so logo aligns to exact 0px left axis while retaining burst bleed) */}
                  <div className="-ml-5 w-[calc(100%+20px)] max-w-[600px] h-[140px] sm:h-[185px] md:h-[210px]">
                    <ParticleLogoCanvas
                      src="/cyber-hub-logo.png"
                      alt="SCPSC Cyber Hub"
                      align="left"
                      padX={20}
                      padY={18}
                      canvasClassName="ml-[14px] md:ml-[97px]"
                    />
                  </div>

                  {/* 3. Main headline */}
                  <h1 className="mt-2 sm:mt-3 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-[1.1] max-w-xl">
                    Let&apos;s Build the Future.
                  </h1>

                  {/* 4. Supporting description */}
                  <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-lg">
                    Join SCPSC&apos;s premier tech community, where innovation meets creativity.
                  </p>

                  {/* 5. CTA buttons */}
                  <div className="mt-8 flex flex-col sm:flex-row gap-3 items-stretch sm:items-start w-full sm:w-auto">
                    <Link to="/join">
                      <CyberButton variant="primary" size="lg" className="w-full sm:w-auto">
                        Join Cyber Hub
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </CyberButton>
                    </Link>
                    <Link to="/about">
                      <CyberButton variant="outline" size="lg" className="w-full sm:w-auto">
                        Learn More
                      </CyberButton>
                    </Link>
                  </div>
                </div>

                {/* Right Side: Workshop & Event Notifications Tile */}
                <div className="lg:col-span-5 relative z-20 w-full min-w-0">
                  <HeroNotificationsTile />
                </div>
              </div>

              {/* 6. Organizational Information Strip */}
              <div className="mt-12 md:mt-16 pt-[10px] border-t border-border/80 flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-x-6 gap-y-2 text-xs tracking-wide text-muted-foreground text-left">
                <span>Established August 2024</span>
                <span className="hidden sm:inline text-border" aria-hidden="true">|</span>
                <span>Savar Cantonment Public School &amp; College</span>
                <span className="hidden sm:inline text-border" aria-hidden="true">|</span>
                <span>Student led club</span>
              </div>
            </div>
          </section>

          {/* Technology Domains — Editorial 6-Column Balanced Grid */}
          <section className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-20 md:py-24">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-2">
                    Technology Domains
                  </p>
                  <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-foreground">
                    Five Tracks for Builders &amp; Creators
                  </h2>
                </div>
                <p className="text-sm md:text-base text-muted-foreground max-w-md leading-relaxed">
                  Structured pathways introducing students to engineering, problem solving, and
                  digital design.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
              {domains.map((domain, index) => (
                <Reveal
                  key={domain.key}
                  delay={index * 50}
                  className={`${domain.spanClass} flex`}
                >
                  <article
                    className={`group w-full rounded-2xl border p-6 sm:p-7 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-glass-hover hover:border-primary/35 ${domain.surfaceClass}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-5">
                        <span className="font-mono text-xs text-muted-foreground group-hover:text-primary transition-colors tabular-nums">
                          {domain.index}
                        </span>
                        <span
                          className="h-px w-6 bg-border group-hover:w-10 group-hover:bg-primary/50 transition-all duration-200"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="h-28 sm:h-32 w-full rounded-xl bg-card/90 dark:bg-background/35 border border-border/80 dark:border-white/[0.06] px-4 py-3 mb-6 flex items-center justify-center overflow-hidden transition-all duration-300 group-hover:scale-[1.015] group-hover:border-primary/25">
                        <DomainArtwork domain={domain.key} />
                      </div>

                      <h3 className="font-display text-xl font-semibold text-foreground group-hover:text-primary transition-colors tracking-tight mb-2">
                        {domain.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {domain.description}
                      </p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </section>

          {/* Visual Storytelling — Inside Cyber Hub (Genuine Club Assets) */}
          <section className="relative overflow-hidden surface-band border-y border-border/80 ambient-grain">
            <AmbientDust variant="section" />
            <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-20 md:py-24">
              <Reveal>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                  <div className="max-w-2xl">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-2">
                      Inside Cyber Hub
                    </p>
                    <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-foreground">
                      Programs, Credentials &amp; Leadership
                    </h2>
                  </div>
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4 shrink-0"
                  >
                    <span>Read our story</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Featured Archive Story */}
                <Reveal className="lg:col-span-7 flex">
                  <Link
                    to="/portfoliathon"
                    className="group w-full rounded-2xl border border-border bg-card shadow-glass overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-glass-hover"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden border-b border-border bg-muted">
                      <img
                        src="/portfoliathon-og.jpg"
                        alt="Portfoliathon Intra 1.0 event banner"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-6 sm:p-7 flex flex-col flex-grow justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground mb-2">
                          Competition Archive · December 2025 · Devpost &amp; SCPSC
                        </p>
                        <h3 className="font-display text-2xl font-semibold text-foreground tracking-tight group-hover:text-primary transition-colors">
                          Portfoliathon Intra 1.0
                        </h3>
                        <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed max-w-xl">
                          A 72-hour intra-school portfolio building hackathon organized by our
                          executive team, recognizing student developers and designers with
                          verified digital certificates.
                        </p>
                      </div>
                      <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                        <span>View event archive</span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </Link>
                </Reveal>

                {/* Right Column: Verified Certificate + Leadership */}
                <div className="lg:col-span-5 flex flex-col gap-6">
                  <Reveal delay={70} className="flex-1 flex">
                    <Link
                      to="/verify"
                      className="group w-full rounded-2xl border border-border bg-card shadow-glass p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-glass-hover"
                    >
                      <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-border bg-muted mb-4">
                        <img
                          src="/certificates/3s233jksdu3nas31a1qw.png"
                          alt="Sample verified SCPSC Cyber Hub certificate"
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">
                            Official Credential Directory
                          </p>
                          <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                            Verify Certificates
                          </h3>
                        </div>
                        <ArrowUpRight
                          className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mb-1"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  </Reveal>

                  <Reveal delay={120}>
                    <Link
                      to="/executive"
                      className="group block rounded-2xl border border-border bg-card shadow-glass p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-glass-hover"
                    >
                      <div className="grid grid-cols-4 gap-2 mb-4">
                        {leadershipPreview.map((leader) => (
                          <div
                            key={leader.name}
                            className="aspect-square rounded-lg overflow-hidden border border-border bg-muted"
                          >
                            <img
                              src={leader.image}
                              alt={`${leader.name}, ${leader.role}`}
                              className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                        ))}
                      </div>
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">
                            Executive Committee · 2025–26 &amp; 2024–25
                          </p>
                          <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                            Meet the Leadership
                          </h3>
                        </div>
                        <ArrowUpRight
                          className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mb-1"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  </Reveal>
                </div>
              </div>
            </div>
          </section>

          {/* Editorial Call-to-Action Band */}
          <section className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-20 md:py-24">
            <Reveal>
              <div className="relative overflow-hidden surface-ink rounded-2xl border border-white/10 px-7 py-12 sm:px-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8 ambient-grain">
                <AmbientDust variant="section" tone="dark" />
                <div className="relative z-10 max-w-2xl">
                  <div className="w-8 h-[1.5px] bg-[#67A4EC] rounded-full mb-5" aria-hidden="true" />
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                    Be Part of the Future of Technology.
                  </h2>
                  <p className="mt-4 text-base text-slate-300 leading-relaxed">
                    Explore new technologies, develop practical skills, collaborate with fellow
                    students and contribute to the growing technology community at SCPSC Cyber Hub.
                  </p>
                </div>

                <div className="relative z-10 shrink-0">
                  <Link
                    to="/join"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white text-[#0E1726] font-medium text-sm hover:bg-slate-100 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shadow-subtle"
                  >
                    <span>Apply for Membership</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Index;
