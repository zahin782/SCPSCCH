import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import CyberButton from "@/components/CyberButton";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { useToast } from "@/hooks/use-toast";

const tracks = [
  { id: "cp", name: "Competitive Programming" },
  { id: "webdev", name: "Web Development" },
  { id: "aiml", name: "AI/ML" },
  { id: "video", name: "Video Editing" },
  { id: "graphics", name: "Graphics Designing" },
  { id: "general", name: "General / Exploring" },
];

const Join = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    track: "",
    experience: "",
    motivation: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!response.ok) {
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errData = await response.json();
          throw new Error(errData.message || "Failed to submit");
        }
      }
      setIsSubmitted(true);
      toast({
        title: "Application submitted",
        description:
          "Thank you for applying to SCPSC Cyber Hub. We will review your application soon.",
      });
      setFormData({ name: "", email: "", track: "", experience: "", motivation: "" });
    } catch (error) {
      console.warn("Application submission error:", error);
      toast({
        title: "Submission error",
        description: "We could not submit your application right now. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEO
        title="Join SCPSC Cyber Hub — Membership Application"
        description="Apply for membership at SCPSC Cyber Hub. Learn under the mentorship of club executives, participate in activities, and build practical skills."
        keywords="join SCPSC Cyber Hub, membership application, student technology club"
      />
      <div className="min-h-screen flex flex-col bg-background pt-16">
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Column: Focused Intro & Institutional Identity */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-2">
                  Membership Application
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-foreground leading-[1.12]">
                  Join SCPSC Cyber Hub Today!
                </h1>
                <p className="mt-5 text-base text-muted-foreground leading-[1.75]">
                  Dedicated members will have the opportunity to learn under the mentorship of the
                  club&apos;s executives, participate in club activities and develop their skills.
                  Active and committed members may also get the opportunity to become future
                  executives of the club.
                </p>
              </div>

              <div className="pt-6 border-t border-border flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-white border border-border p-1 shrink-0">
                  <img
                    src="/attached_assets/scpsc-logo_1765371182144.png"
                    alt="SCPSC Crest"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="h-12 w-12 rounded-xl bg-[#0E1726] border border-border p-2.5 shrink-0">
                  <img
                    src="/logo.png"
                    alt="SCPSC Cyber Hub"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground leading-tight">
                    SCPSC Cyber Hub
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Savar Cantonment Public School &amp; College
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Application Form */}
            <div className="lg:col-span-7">
              <GlassCard className="p-6 sm:p-8 lg:p-9">
                {isSubmitted ? (
                  <div className="text-center py-8 space-y-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6 text-primary" aria-hidden="true" />
                    </div>
                    <h2 className="font-display text-xl font-semibold text-foreground">
                      Application Received
                    </h2>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                      Your membership application has been submitted to SCPSC Cyber Hub. We will
                      follow up with you via email.
                    </p>
                    <div className="pt-2">
                      <CyberButton
                        variant="outline"
                        size="sm"
                        onClick={() => setIsSubmitted(false)}
                      >
                        Submit Another Application
                      </CyberButton>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label
                        htmlFor="join-name"
                        className="block text-sm font-medium text-foreground mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="join-name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-background border border-input text-foreground text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
                        placeholder="Enter your full name"
                        required
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="join-email"
                        className="block text-sm font-medium text-foreground mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="join-email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-background border border-input text-foreground text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
                        placeholder="your.email@example.com"
                        required
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="join-track"
                        className="block text-sm font-medium text-foreground mb-1.5"
                      >
                        Preferred Track
                      </label>
                      <select
                        id="join-track"
                        value={formData.track}
                        onChange={(e) => setFormData({ ...formData, track: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-background border border-input text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-shadow cursor-pointer"
                        required
                      >
                        <option value="">Select a track</option>
                        {tracks.map((track) => (
                          <option key={track.id} value={track.id}>
                            {track.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="block text-sm font-medium text-foreground mb-2">
                        Experience Level
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {["Beginner", "Intermediate", "Advanced"].map((level) => {
                          const active = formData.experience === level;
                          return (
                            <button
                              key={level}
                              type="button"
                              onClick={() => setFormData({ ...formData, experience: level })}
                              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                                active
                                  ? "bg-primary text-primary-foreground border-primary"
                                  : "bg-background text-muted-foreground border-input hover:text-foreground hover:border-foreground/30"
                              }`}
                            >
                              {level}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="join-motivation"
                        className="block text-sm font-medium text-foreground mb-1.5"
                      >
                        Why do you want to join?
                      </label>
                      <textarea
                        id="join-motivation"
                        value={formData.motivation}
                        onChange={(e) => setFormData({ ...formData, motivation: e.target.value })}
                        rows={4}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-background border border-input text-foreground text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring transition-shadow resize-none"
                        placeholder="Share your interests and what you hope to learn at Cyber Hub..."
                        required
                      />
                    </div>

                    <CyberButton
                      variant="primary"
                      size="lg"
                      type="submit"
                      className="w-full"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Submitting..." : "Submit Application"}
                      {!isSubmitting && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
                    </CyberButton>
                  </form>
                )}
              </GlassCard>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Join;
