import { useQuery } from "@tanstack/react-query";
import {
  Calendar,
  FolderOpen,
  Users,
  Clock,
  ArrowRight,
  AlertCircle,
  History,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/lib/adminApi";
import type { AdminSection, ApplicationStatus } from "@/components/admin/types";

interface AdminOverviewProps {
  onNavigate: (section: AdminSection) => void;
}

const STATUS_LABEL: Record<ApplicationStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

const STATUS_TEXT_CLASS: Record<ApplicationStatus, string> = {
  pending: "text-amber-700 dark:text-amber-400",
  approved: "text-emerald-700 dark:text-emerald-400",
  rejected: "text-destructive",
};

function formatRelativeOrDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function AdminOverview({ onNavigate }: AdminOverviewProps) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: adminApi.getOverview,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="glass-surface rounded-xl p-5 space-y-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-3 w-36" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="glass-surface rounded-xl p-6 space-y-4">
            <Skeleton className="h-5 w-44" />
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
          <div className="glass-surface rounded-xl p-6 space-y-4">
            <Skeleton className="h-5 w-40" />
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="glass-surface rounded-xl p-8 text-center">
        <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-3" />
        <h2 className="text-base font-semibold text-foreground">Unable to load overview</h2>
        <p className="text-sm text-muted-foreground mt-1 mb-5">
          {error instanceof Error ? error.message : "An unexpected error occurred."}
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const { stats, recentApplications, upcomingEvents, recentActivity } = data;

  const statCards = [
    {
      label: "Total Events",
      value: stats.totalEvents,
      meta: `${stats.upcomingEventsCount} upcoming · ${stats.featuredEventsCount} featured`,
      icon: Calendar,
      target: "events" as AdminSection,
    },
    {
      label: "Total Projects",
      value: stats.totalProjects,
      meta: `${stats.featuredProjectsCount} featured in showcase`,
      icon: FolderOpen,
      target: "projects" as AdminSection,
    },
    {
      label: "Applications",
      value: stats.totalApplications,
      meta: `${stats.approvedApplications} approved · ${stats.rejectedApplications} rejected`,
      icon: Users,
      target: "applications" as AdminSection,
    },
    {
      label: "Pending Review",
      value: stats.pendingApplications,
      meta:
        stats.pendingApplications > 0
          ? "Awaiting administrator decision"
          : "All applications reviewed",
      icon: Clock,
      target: "applications" as AdminSection,
      highlight: stats.pendingApplications > 0,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="glass-surface-interactive rounded-xl p-5 text-left flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="text-sm font-medium text-muted-foreground">{card.label}</span>
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    card.highlight ? "text-amber-600 dark:text-amber-400" : "text-primary"
                  }`}
                />
              </div>
              <div>
                <div className="text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                  {card.value}
                </div>
                <p className="text-xs text-muted-foreground mt-1.5 leading-snug">{card.meta}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-stretch">
        <section className="glass-surface rounded-xl flex flex-col">
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border">
            <h2 className="text-base font-semibold text-foreground">Recent Applications</h2>
            <button
              type="button"
              onClick={() => onNavigate("applications")}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {recentApplications.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-muted-foreground">
              No member applications have been submitted yet.
            </div>
          ) : (
            <div className="divide-y divide-border flex-1">
              {recentApplications.map((app) => (
                <div
                  key={app.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-accent/55 dark:hover:bg-muted/30 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-foreground truncate">{app.name}</div>
                    <div className="text-xs text-muted-foreground truncate mt-0.5">
                      {app.track || "General"} · {formatRelativeOrDate(app.created_at)}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-medium shrink-0 ${STATUS_TEXT_CLASS[app.status]}`}
                  >
                    {STATUS_LABEL[app.status]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="glass-surface rounded-xl flex flex-col">
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border">
            <h2 className="text-base font-semibold text-foreground">Upcoming Events</h2>
            <button
              type="button"
              onClick={() => onNavigate("events")}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0"
            >
              Manage Events <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {upcomingEvents.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-muted-foreground">
              No upcoming events scheduled right now.
            </div>
          ) : (
            <div className="divide-y divide-border flex-1">
              {upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-accent/55 dark:hover:bg-muted/30 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-foreground truncate">{ev.title}</div>
                    <div className="text-xs text-muted-foreground truncate mt-0.5">
                      {ev.type}
                      {ev.location ? ` · ${ev.location}` : ""}
                      {ev.featured ? " · Featured" : ""}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground font-mono tabular-nums shrink-0">
                    {ev.date}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="glass-surface rounded-xl">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Recent Activity</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("activity")}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0"
          >
            Full Log <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        {recentActivity.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-muted-foreground">
            Activity events will appear here as actions are performed in the console.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recentActivity.map((item) => (
              <div
                key={item.id}
                className="px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 text-sm"
              >
                <div className="min-w-0">
                  <span className="text-foreground">{item.description}</span>
                  <span className="text-xs text-muted-foreground ml-2">
                    {item.entity_type}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground font-mono tabular-nums shrink-0">
                  {formatRelativeOrDate(item.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
