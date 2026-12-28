import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, AlertCircle, History, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { adminApi } from "@/lib/adminApi";

const PAGE_SIZE = 15;

const ACTION_LABEL: Record<string, { label: string; className: string }> = {
  ADMIN_SETUP: { label: "Initial Setup", className: "text-primary" },
  ADMIN_LOGIN: { label: "Sign In", className: "text-emerald-700 dark:text-emerald-400" },
  ADMIN_LOGIN_FAILED: { label: "Failed Sign In", className: "text-destructive" },
  ADMIN_LOGOUT: { label: "Sign Out", className: "text-muted-foreground" },
  PASSWORD_CHANGED: { label: "Password Updated", className: "text-amber-700 dark:text-amber-400" },
  EVENT_CREATED: { label: "Event Created", className: "text-primary" },
  EVENT_UPDATED: { label: "Event Updated", className: "text-foreground" },
  EVENT_DELETED: { label: "Event Deleted", className: "text-destructive" },
  PROJECT_CREATED: { label: "Project Created", className: "text-primary" },
  PROJECT_UPDATED: { label: "Project Updated", className: "text-foreground" },
  PROJECT_DELETED: { label: "Project Deleted", className: "text-destructive" },
  APPLICATION_STATUS_UPDATED: { label: "Application Reviewed", className: "text-primary" },
  APPLICATION_DELETED: { label: "Application Deleted", className: "text-destructive" },
};

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminActivity() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [entityType, setEntityType] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["admin", "activity", page, entityType, debouncedSearch],
    queryFn: () =>
      adminApi.getActivity({
        page,
        pageSize: PAGE_SIZE,
        entityType,
        search: debouncedSearch,
      }),
    placeholderData: (prev) => prev,
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search audit events..."
              className="pl-9 bg-card dark:bg-card/80 border-input"
              aria-label="Search activity log"
            />
          </div>

          <Select
            value={entityType}
            onValueChange={(v) => {
              setEntityType(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[160px] bg-card dark:bg-card/80 border-input" aria-label="Filter by area">
              <SelectValue placeholder="All Areas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Areas</SelectItem>
              <SelectItem value="auth">Authentication</SelectItem>
              <SelectItem value="event">Events</SelectItem>
              <SelectItem value="project">Projects</SelectItem>
              <SelectItem value="application">Applications</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="shrink-0 whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <section className="glass-surface rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-10 text-center">
            <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-3" />
            <p className="text-sm font-medium text-foreground">Failed to load activity log</p>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              {error instanceof Error ? error.message : "Please try again."}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <History className="w-8 h-8 text-muted-foreground/60 mx-auto mb-3" />
            <p className="text-sm font-medium text-foreground">No matching activity records</p>
            <p className="text-xs text-muted-foreground mt-1">
              Sign-ins, content updates, and application reviews are recorded automatically without
              storing passwords or sensitive details.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left min-w-[680px]">
                <thead>
                  <tr className="border-b border-border text-xs font-medium text-muted-foreground bg-muted/80 dark:bg-muted/30">
                    <th className="py-3 px-5">Action</th>
                    <th className="py-3 px-4">Details</th>
                    <th className="py-3 px-4">Source Hint</th>
                    <th className="py-3 px-5 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((entry) => {
                    const meta = ACTION_LABEL[entry.action] ?? {
                      label: entry.action.replace(/_/g, " "),
                      className: "text-foreground",
                    };
                    return (
                      <tr key={entry.id} className="hover:bg-accent/55 dark:hover:bg-muted/25 transition-colors">
                        <td className="py-3 px-5 whitespace-nowrap">
                          <span className={`text-xs font-medium ${meta.className}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-foreground max-w-[340px]">
                          <div className="truncate">{entry.description}</div>
                        </td>
                        <td className="py-3 px-4 text-xs font-mono text-muted-foreground whitespace-nowrap">
                          {entry.ip_hint || "—"}
                        </td>
                        <td className="py-3 px-5 text-right text-xs font-mono tabular-nums text-muted-foreground whitespace-nowrap">
                          {formatTimestamp(entry.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-4 px-5 py-3 border-t border-border text-xs text-muted-foreground">
                <span className="tabular-nums">
                  Page {page} of {totalPages} · {total} events
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-2.5"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Prev
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-2.5"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
