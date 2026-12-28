import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Bell, Calendar, History } from "lucide-react";
import INITIAL_EVENTS, { type ClubEvent } from "@/data/events";

interface NotificationEntry {
  id: string;
  title: string;
  meta: string;
  description: string;
  to: string;
  category: string;
  isUpcoming: boolean;
}

const VERIFIED_PREVIOUS_UPDATES: NotificationEntry[] = [
  {
    id: "verify-registry",
    title: "Certificate Registry Online",
    meta: "Registry · Verified",
    description:
      "Portfoliathon Intra 1.0 digital certificates are available for online lookup and verification.",
    to: "/verify",
    category: "Notice",
    isUpcoming: false,
  },
  {
    id: "club-founding",
    title: "SCPSC Cyber Hub Established",
    meta: "History · August 2024",
    description:
      "Founded by active student technologists with guidance from the school ICT department.",
    to: "/about",
    category: "Milestone",
    isUpcoming: false,
  },
];

function mapEventToNotification(event: ClubEvent, isUpcoming: boolean): NotificationEntry {
  const isPortfoliathon = event.title.toLowerCase().includes("portfoliathon");
  const metaParts = [event.type];
  if (event.date) metaParts.push(event.date);

  return {
    id: `event-${event.id}`,
    title: event.title,
    meta: metaParts.join(" · "),
    description:
      event.description ||
      (event.location ? `Hosted at ${event.location}.` : "Official SCPSC Cyber Hub event."),
    to: isPortfoliathon ? "/portfoliathon" : "/events",
    category: isUpcoming ? "Alert" : "Previous",
    isUpcoming,
  };
}

const HeroNotificationsTile = () => {
  const [events, setEvents] = useState<ClubEvent[]>(INITIAL_EVENTS);

  useEffect(() => {
    let active = true;
    const loadNotifications = async () => {
      try {
        const res = await fetch("/api/events");
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data) && data.length > 0) {
          setEvents(data);
        }
      } catch {
        // Keep verified fallback records if the API is temporarily unavailable
      }
    };
    loadNotifications();
    return () => {
      active = false;
    };
  }, []);

  const upcomingEvents = events.filter((e) => e.status === "upcoming");
  const archiveEvents = events.filter((e) => e.status !== "upcoming");

  const hasNewAlerts = upcomingEvents.length > 0;

  // Build up to 3 crisp notifications — show new upcoming alerts first, always backfilled with previous items so the tile is never empty
  const items: NotificationEntry[] = hasNewAlerts
    ? [
        ...upcomingEvents.slice(0, 3).map((e) => mapEventToNotification(e, true)),
        ...archiveEvents
          .slice(0, Math.max(0, 3 - upcomingEvents.length))
          .map((e) => mapEventToNotification(e, false)),
      ]
    : [
        ...archiveEvents.slice(0, 3).map((e) => mapEventToNotification(e, false)),
        ...VERIFIED_PREVIOUS_UPDATES,
      ].slice(0, 3);

  return (
    <aside
      aria-label="Workshop and Event Notifications"
      className="glass-surface rounded-2xl overflow-hidden flex flex-col w-full"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-border/80 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-foreground tracking-tight leading-none">
              Notifications
            </h2>
            <p className="text-[11px] text-muted-foreground mt-1 leading-none">
              Workshops &amp; event alerts
            </p>
          </div>
        </div>

        <span
          className={
            hasNewAlerts
              ? "text-[11px] font-semibold uppercase tracking-[0.14em] text-primary shrink-0"
              : "text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground shrink-0"
          }
        >
          {hasNewAlerts ? `${upcomingEvents.length} New` : "Previous"}
        </span>
      </div>

      {/* Subtle status line when falling back to previous updates */}
      {!hasNewAlerts && (
        <div className="px-5 py-2.5 bg-secondary/75 dark:bg-muted/40 border-b border-border/80 text-xs text-muted-foreground">
          No new alerts right now — showing previous club updates.
        </div>
      )}

      {/* Notification List */}
      <ul className="divide-y divide-border/70">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              to={item.to}
              className="group flex items-start gap-3.5 px-5 py-4 hover:bg-accent/50 transition-colors"
            >
              <span
                className={
                  item.isUpcoming
                    ? "mt-0.5 h-7 w-7 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0"
                    : "mt-0.5 h-7 w-7 rounded-md bg-secondary dark:bg-muted text-muted-foreground flex items-center justify-center shrink-0"
                }
                aria-hidden="true"
              >
                {item.isUpcoming ? (
                  <Calendar className="w-3.5 h-3.5" />
                ) : (
                  <History className="w-3.5 h-3.5" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-medium text-muted-foreground truncate">
                    {item.meta}
                  </p>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 text-muted-foreground/70 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-0.5 text-sm font-semibold text-foreground group-hover:text-primary transition-colors leading-snug">
                  {item.title}
                </p>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed line-clamp-2">
                  {item.description}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {/* Footer Link */}
      <Link
        to="/events"
        className="group px-5 py-3.5 border-t border-border/80 bg-secondary/55 dark:bg-muted/20 hover:bg-accent/70 transition-colors flex items-center justify-between text-xs font-medium text-foreground"
      >
        <span className="group-hover:text-primary transition-colors">
          View all events &amp; archive
        </span>
        <ArrowRight
          className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all"
          aria-hidden="true"
        />
      </Link>
    </aside>
  );
};

export default HeroNotificationsTile;
