import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, MapPin, Users } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import Reveal from "@/components/Reveal";
import SectionTitle from "@/components/SectionTitle";
import CyberButton from "@/components/CyberButton";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import INITIAL_EVENTS, { type ClubEvent } from "@/data/events";

const Events = () => {
  const [events, setEvents] = useState<ClubEvent[]>(INITIAL_EVENTS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadEvents = async () => {
      try {
        const res = await fetch("/api/events");
        if (res.ok) {
          const data = await res.json();
          if (active && Array.isArray(data)) {
            setEvents(data);
          }
        }
      } catch {
        // Keep fallback verified events if API is unavailable
      } finally {
        if (active) setIsLoading(false);
      }
    };
    loadEvents();
    return () => {
      active = false;
    };
  }, []);

  const upcomingEvents = events.filter((e) => e.status === "upcoming");
  const pastEvents = events.filter((e) => e.status === "archive");

  return (
    <>
      <SEO
        title="Events & Archive — SCPSC Cyber Hub"
        description="View official events and archived programs hosted by SCPSC Cyber Hub, including Portfoliathon Intra 1.0."
        keywords="SCPSC Cyber Hub events, Portfoliathon Intra 1.0, school tech events"
      />
      <div className="min-h-screen flex flex-col bg-background pt-16">
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-6 lg:px-8 py-16 md:py-24">
          <SectionTitle
            title="Events & Archive"
            subtitle="Official competitions, sessions, and past programs organized by SCPSC Cyber Hub."
          />

          {/* Upcoming Events */}
          <section className="mb-16">
            <h2 className="font-display text-xl font-semibold tracking-tight text-foreground mb-6">
              Upcoming Events
            </h2>

            {isLoading ? (
              <GlassCard className="p-8 text-center text-sm text-muted-foreground">
                Loading events...
              </GlassCard>
            ) : upcomingEvents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {upcomingEvents.map((event) => (
                  <Reveal key={event.id} className="flex">
                    <GlassCard hover3D className="flex flex-col h-full w-full">
                      <div className="flex items-center justify-between gap-3 mb-3 text-xs text-muted-foreground">
                        <span className="font-medium text-primary">{event.type}</span>
                        {event.attendees && (
                          <span className="tabular-nums">{event.attendees} capacity</span>
                        )}
                      </div>

                      <h3 className="font-display text-lg font-semibold text-foreground tracking-tight mb-2">
                        {event.title}
                      </h3>

                      {event.description && (
                        <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-grow">
                          {event.description}
                        </p>
                      )}

                      <div className="space-y-1.5 text-sm text-muted-foreground pt-4 border-t border-border">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                          <span>{event.date}</span>
                        </div>
                        {event.location && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                            <span>{event.location}</span>
                          </div>
                        )}
                      </div>
                    </GlassCard>
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-card dark:bg-card/60 shadow-glass p-7 sm:p-9">
                <p className="font-display text-lg font-semibold text-foreground">
                  No upcoming events are currently scheduled.
                </p>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-2xl">
                  Official announcements and registration details will be published here once our
                  next session or competition is confirmed.
                </p>
              </div>
            )}
          </section>

          {/* Past Events / Archive — Editorial Showcase */}
          {pastEvents.length > 0 && (
            <section className="mb-16">
              <h2 className="font-display text-xl font-semibold tracking-tight text-foreground mb-6">
                Archive — Past Events
              </h2>

              <div className="space-y-6">
                {pastEvents.map((event) => (
                  <Reveal key={event.id}>
                    <article className="group rounded-2xl border border-border bg-card shadow-glass overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch transition-all duration-200 hover:shadow-glass-hover">
                      <Link
                        to="/portfoliathon"
                        className="lg:col-span-6 block aspect-[16/10] lg:aspect-auto overflow-hidden border-b lg:border-b-0 lg:border-r border-border bg-muted"
                      >
                        <img
                          src={event.image || "/portfoliathon-og.jpg"}
                          alt={event.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </Link>
                      <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-between">
                        <div>
                          <p className="text-xs text-muted-foreground mb-2">
                            {event.type} · Completed · {event.date}
                          </p>
                          <Link to="/portfoliathon">
                            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-foreground group-hover:text-primary transition-colors tracking-tight">
                              {event.title}
                            </h3>
                          </Link>
                          {event.description && (
                            <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                              {event.description}
                            </p>
                          )}

                          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                              {event.date}
                            </span>
                            {event.location && (
                              <span className="flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                                {event.location}
                              </span>
                            )}
                            {event.attendees && (
                              <span className="flex items-center gap-1.5 tabular-nums">
                                <Users className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                                {event.attendees} participants
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-8 pt-5 border-t border-border">
                          <Link
                            to="/portfoliathon"
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
                          >
                            <span>View event archive</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {/* Verification Callout with Genuine Certificate Specimen */}
          <section>
            <Reveal>
              <div className="rounded-2xl border border-border bg-card shadow-glass p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                  <div className="w-36 aspect-[1.414/1] rounded-lg overflow-hidden border border-border bg-muted shrink-0">
                    <img
                      src="/certificates/3s233jksdu3nas31a1qw.png"
                      alt="Sample SCPSC Cyber Hub Certificate"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-semibold text-foreground">
                      Certificate Verification
                    </h2>
                    <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed max-w-md">
                      Already participated in a Cyber Hub event? Search our directory to verify
                      and download your official certificate.
                    </p>
                  </div>
                </div>
                <Link to="/verify" className="shrink-0">
                  <CyberButton variant="primary" size="md">
                    Verify Certificate
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </CyberButton>
                </Link>
              </div>
            </Reveal>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Events;
