import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, ExternalLink, Search, ShieldCheck } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import Reveal from "@/components/Reveal";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";

const CERTIFICATE_DATA = [
  { name: "Zahin Islam", id: "3s233jksdu3nas31a1qw", achievement: "Portfoliathon Champion" },
  { name: "Daiyan Rahman", id: "k8j2n4m1p9o0l3k2j1h5", achievement: "1st Runner Up" },
  { name: "Mustafa Shahadat Bhuiyan", id: "a1b2c3d4e5f6g7h8i9j0", achievement: "2nd Runner Up" },
  { name: "Muhammad Assad Ullah", id: "z9y8x7w6v5u4t3s2r1q0", achievement: "Certificate of Achievement" },
  { name: "Abrar Tahir", id: "m1n2b3v4c5x6z7l8k9j0", achievement: "Certificate of Achievement" },
  { name: "Aaliyan Adnan", id: "p1o2i3u4y5t6r7e8w9q0", achievement: "Certificate of Achievement" },
  { name: "Ridika Faria", id: "q1w2e3r4t5y6u7i8o9p0", achievement: "Certificate of Achievement" },
  { name: "Muzamil Khan", id: "a0s9d8f7g6h5j4k3l2m1", achievement: "Certificate of Achievement" },
  { name: "Isfar Nur", id: "z1x2c3v4b5n6m7q8w9e0", achievement: "Certificate of Achievement" },
  { name: "Md. Maheeb Hossain", id: "r0t9y8u7i6o5p4a3s2d1", achievement: "Certificate of Achievement" },
  { name: "Badal Singh", id: "f1g2h3j4k5l6z7x8c9v0", achievement: "Certificate of Participation" },
  { name: "Sandeep Kumar Behera", id: "f1g2h3j4k5l6z7x8c9v3", achievement: "Certificate of Participation" },
];

const CertificateSearch = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredResults =
    searchQuery.length > 0
      ? CERTIFICATE_DATA.filter(
          (cert) =>
            cert.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            cert.achievement.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : [];

  return (
    <>
      <SEO
        title="Certificate Verification — SCPSC Cyber Hub"
        description="Search and verify official certificates issued by SCPSC Cyber Hub."
      />
      <div className="min-h-screen flex flex-col bg-background pt-16">
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-6 lg:px-8 py-16 md:py-24">
          {/* Two-Column Search & Specimen Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pb-16 border-b border-border">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-2">
                  Official Registry
                </p>
                <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-foreground leading-[1.1]">
                  Certificate Verification
                </h1>
                <p className="mt-3 text-base text-muted-foreground leading-relaxed max-w-xl">
                  Search and verify digital credentials issued by SCPSC Cyber Hub by recipient
                  name or award category.
                </p>
              </div>

              <div className="relative max-w-xl">
                <div className="relative">
                  <Search
                    className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    type="text"
                    placeholder="Enter student name or achievement..."
                    className="h-12 pl-12 pr-4 bg-card border-border focus-visible:ring-2 focus-visible:ring-ring text-base rounded-xl shadow-subtle"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search certificates by recipient name or achievement"
                  />
                </div>

                {searchQuery.length > 0 && (
                  <div className="mt-3">
                    <GlassCard className="p-2 shadow-glass-hover">
                      {filteredResults.length > 0 ? (
                        <div className="divide-y divide-border">
                          {filteredResults.map((cert) => (
                            <Link
                              key={cert.id}
                              to={`/verify/${cert.id}`}
                              className="flex items-center justify-between p-3.5 hover:bg-accent/70 rounded-xl transition-colors group"
                            >
                              <div className="flex items-center gap-3.5 min-w-0">
                                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                  <Award className="h-4 w-4 text-primary" aria-hidden="true" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                                    {cert.name}
                                  </p>
                                  <p className="text-xs text-muted-foreground truncate">
                                    {cert.achievement}
                                  </p>
                                </div>
                              </div>
                              <ArrowRight
                                className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0"
                                aria-hidden="true"
                              />
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <div className="p-6 text-center text-sm text-muted-foreground">
                          No certificates found matching &ldquo;{searchQuery}&rdquo;.
                        </div>
                      )}
                    </GlassCard>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Authentic Certificate Specimen Preview */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-secondary/50 dark:bg-card/80 p-3 shadow-glass">
                <div className="aspect-[1.414/1] rounded-xl overflow-hidden border border-border bg-white">
                  <img
                    src="/certificates/3s233jksdu3nas31a1qw.png"
                    alt="Specimen verified certificate issued by SCPSC Cyber Hub"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <p className="mt-2.5 px-1 text-xs text-muted-foreground text-center">
                  Sample verified certificate · Portfoliathon Intra 1.0
                </p>
              </div>
            </div>
          </div>

          <div className="pt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Reveal>
              <div className="space-y-2">
                <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-foreground">
                  Official Verification
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Every issued credential is assigned a unique ID recorded in our directory.
                </p>
              </div>
            </Reveal>

            <Reveal delay={60}>
              <div className="space-y-2">
                <Award className="h-5 w-5 text-primary" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-foreground">
                  Event Recognition
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Issued to winners and participants of official SCPSC Cyber Hub events.
                </p>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="space-y-2">
                <ExternalLink className="h-5 w-5 text-primary" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-foreground">
                  Direct Sharing
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Open any verified certificate to download it or copy its permanent verification
                  link.
                </p>
              </div>
            </Reveal>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default CertificateSearch;