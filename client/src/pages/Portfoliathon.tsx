import { Link } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, MapPin, ShieldCheck, Users } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import CyberButton from "@/components/CyberButton";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const Portfoliathon = () => {
  return (
    <>
      <SEO
        title="Portfoliathon Intra 1.0 — Event Archive | SCPSC Cyber Hub"
        description="Archived overview of Portfoliathon Intra 1.0, organized by SCPSC Cyber Hub in December 2025."
        image="https://scpscch.tech/portfoliathon-og.jpg"
      />
      <div className="min-h-screen flex flex-col bg-background pt-16">
        <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-6 lg:px-8 py-14 md:py-20">
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Events</span>
          </Link>

          <div className="mb-10 max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Archived Event · Completed
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-foreground">
              Portfoliathon Intra 1.0
            </h1>
            <p className="mt-4 text-base text-muted-foreground leading-relaxed">
              This event has successfully concluded. Special credits to{" "}
              <span className="text-foreground font-medium">Saad Bin Tofayel</span> (President),{" "}
              <span className="text-foreground font-medium">Tanvir Alam Rifat</span> (Program
              Secretary), <span className="text-foreground font-medium">Ahnaf Hassan Orko</span>{" "}
              (Publicity Secretary),{" "}
              <span className="text-foreground font-medium">Shadiq Al Murtoza</span> (Treasurer),
              and all executives and representatives for their work in conducting this event.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
            <div className="lg:col-span-7">
              <GlassCard className="p-2 overflow-hidden">
                <img
                  src="/portfoliathon-og.jpg"
                  alt="Portfoliathon Intra 1.0"
                  className="w-full h-auto rounded-xl object-cover"
                />
              </GlassCard>
            </div>

            <div className="lg:col-span-5">
              <GlassCard className="p-6 space-y-5">
                <h2 className="text-lg font-semibold text-foreground">Event Details</h2>
                <div className="divide-y divide-border">
                  <div className="flex items-center justify-between py-3 text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-4 h-4 text-primary" aria-hidden="true" />
                      Date
                    </span>
                    <span className="font-medium text-foreground">Dec 21–24, 2025</span>
                  </div>
                  <div className="flex items-center justify-between py-3 text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4 text-primary" aria-hidden="true" />
                      Duration
                    </span>
                    <span className="font-medium text-foreground">72 Hours</span>
                  </div>
                  <div className="flex items-center justify-between py-3 text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4 text-primary" aria-hidden="true" />
                      Platform
                    </span>
                    <span className="font-medium text-foreground">Devpost / SCPSC</span>
                  </div>
                  <div className="flex items-center justify-between py-3 text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Users className="w-4 h-4 text-primary" aria-hidden="true" />
                      Participants
                    </span>
                    <span className="font-medium text-foreground tabular-nums">25+</span>
                  </div>
                </div>

                <Link to="/verify" className="block pt-1">
                  <CyberButton variant="primary" size="md" className="w-full">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    Verify Event Certificates
                  </CyberButton>
                </Link>
              </GlassCard>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Portfoliathon;
