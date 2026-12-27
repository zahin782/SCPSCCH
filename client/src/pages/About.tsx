import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import SectionTitle from "@/components/SectionTitle";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";

const About = () => {
  return (
    <>
      <SEO
        title="About SCPSC Cyber Hub — Our Journey & Main Goal"
        description="Learn about SCPSC Cyber Hub's founding in August 2024, our journey with workshops and competitions, and our goal to introduce students to technology."
        keywords="about SCPSC Cyber Hub, school technology club history, SCPSC ICT"
      />
      <div className="min-h-screen flex flex-col bg-background pt-16">
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-6 lg:px-8 py-16 md:py-24">
          <SectionTitle
            title="About SCPSC Cyber Hub"
            subtitle="A student-led technology organization supported by our school's ICT department."
          />

          {/* Our Journey — First */}
          <section className="pb-20 border-b border-border">
            <Reveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start mb-16">
                <div className="lg:col-span-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-2">
                    History &amp; Heritage
                  </p>
                  <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground">
                    Our Journey
                  </h2>
                </div>
                <div className="lg:col-span-7 space-y-5 text-base sm:text-[17px] text-muted-foreground leading-[1.75] max-w-prose">
                  <p>
                    SCPSC Cyber Hub was founded in August 2024 with the initiative of students who
                    were already involved in various coding and technology communities, with the
                    guidance and support of our school&apos;s ICT teachers.
                  </p>
                  <p>
                    Following its establishment, the club received an encouraging response from
                    students. Throughout its journey, Cyber Hub has organized numerous workshops,
                    participated in technology festivals, partnered with various events and achieved
                    recognition through several competitions and awards.
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Editorial Visual Timeline with Verified Assets */}
            <div className="space-y-10">
              {/* Milestone 1: August 2024 */}
              <Reveal>
                <article className="group rounded-2xl border border-border bg-card shadow-glass overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-5 bg-secondary/50 dark:bg-muted/60 ambient-grain p-6 sm:p-8 flex items-center justify-center gap-4 border-b lg:border-b-0 lg:border-r border-border">
                    <div className="relative z-10 w-28 sm:w-32 aspect-square rounded-xl overflow-hidden border border-border bg-white shrink-0">
                      <img
                        src="/executives-2024-25/president.png"
                        alt="Ahmed Abdur Rafi, Founding President 2024-25"
                        className="w-full h-full object-cover object-top reveal-media group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="relative z-10 w-24 sm:w-28 aspect-square rounded-full bg-white border border-border p-2.5 flex items-center justify-center shrink-0">
                      <img
                        src="/attached_assets/scpsc-logo_1765371182144.png"
                        alt="SCPSC Crest"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                  <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-center">
                    <p className="font-mono text-xs text-primary mb-2 tabular-nums">
                      01 · August 2024
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-foreground tracking-tight">
                      Founding of SCPSC Cyber Hub
                    </h3>
                    <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
                      Initiated by students already active in coding and technology communities,
                      with the guidance and support of SCPSC&apos;s ICT teachers and our founding
                      2024–25 executive committee.
                    </p>
                  </div>
                </article>
              </Reveal>

              {/* Milestone 2: Ongoing Workshops & Community */}
              <Reveal delay={60}>
                <article className="rounded-2xl border border-border bg-card shadow-glass overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-center order-2 lg:order-1">
                    <p className="font-mono text-xs text-primary mb-2 tabular-nums">
                      02 · 2024 – 2025
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-foreground tracking-tight">
                      Workshops, Festivals &amp; Recognition
                    </h3>
                    <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
                      With strong student participation, the club organized workshops, took part in
                      technology festivals, partnered with events, and earned recognition through
                      competitions and awards under dedicated student leadership.
                    </p>
                    <Link
                      to="/executive"
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4 w-fit"
                    >
                      <span>View executive committees</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="lg:col-span-5 bg-secondary/50 dark:bg-muted/60 ambient-grain p-6 sm:p-8 flex items-center justify-center order-1 lg:order-2 border-b lg:border-b-0 lg:border-l border-border">
                    <div className="relative z-10 grid grid-cols-3 gap-2.5 w-full max-w-sm">
                      {[
                        { src: "/executives/president.png", alt: "Saad Bin Tofayel" },
                        { src: "/executives/general-secretary.png", alt: "Maisa Tabassum" },
                        { src: "/executives/vice-president.png", alt: "Safwan Baari" },
                      ].map((member) => (
                        <div
                          key={member.alt}
                          className="aspect-square rounded-xl overflow-hidden border border-border bg-card"
                        >
                          <img
                            src={member.src}
                            alt={member.alt}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              </Reveal>

              {/* Milestone 3: December 2025 */}
              <Reveal delay={120}>
                <article className="rounded-2xl border border-border bg-card shadow-glass overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-5 bg-secondary/50 dark:bg-muted/60 ambient-grain p-6 sm:p-8 flex items-center justify-center gap-3 border-b lg:border-b-0 lg:border-r border-border">
                    <div className="relative z-10 w-3/5 aspect-[16/10] rounded-xl overflow-hidden border border-border bg-card">
                      <img
                        src="/portfoliathon-og.jpg"
                        alt="Portfoliathon Intra 1.0"
                        className="w-full h-full object-cover reveal-media"
                      />
                    </div>
                    <div className="relative z-10 w-2/5 aspect-[1.414/1] rounded-lg overflow-hidden border border-border bg-card">
                      <img
                        src="/certificates/3s233jksdu3nas31a1qw.png"
                        alt="Portfoliathon Intra 1.0 verified certificate"
                        className="w-full h-full object-cover object-top reveal-media"
                      />
                    </div>
                  </div>
                  <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-center">
                    <p className="font-mono text-xs text-primary mb-2 tabular-nums">
                      03 · December 2025
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-foreground tracking-tight">
                      Portfoliathon Intra 1.0
                    </h3>
                    <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
                      Hosted our intra-school portfolio building hackathon, issuing verified digital
                      certificates to winners and participants through our official online registry.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-5 text-sm font-medium">
                      <Link
                        to="/portfoliathon"
                        className="inline-flex items-center gap-1.5 text-primary hover:underline underline-offset-4"
                      >
                        <span>Event archive</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                      <Link
                        to="/verify"
                        className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <span>Certificate directory</span>
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            </div>
          </section>

          {/* Our Main Goal — Second (Editorial Statement) */}
          <section className="pt-20">
            <Reveal>
              <div className="max-w-4xl mx-auto py-12 border-y border-border">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-3">
                  Purpose
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mb-5">
                  Our Main Goal
                </h2>
                <p className="text-lg sm:text-xl text-foreground/90 leading-[1.7] max-w-3xl">
                  SCPSC Cyber Hub aims to introduce students to the world of technology and help
                  them explore the opportunities of the digital and cyber world. We encourage
                  students to learn, experiment, develop practical skills and discover their
                  interests in different areas of technology.
                </p>
              </div>
            </Reveal>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default About;
