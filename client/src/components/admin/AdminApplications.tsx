import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  AlertCircle,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/adminApi";
import type { AdminApplication, ApplicationStatus } from "@/components/admin/types";

type StatusFilter = "all" | ApplicationStatus;

const PAGE_SIZE = 10;

const STATUS_META: Record<
  ApplicationStatus,
  { label: string; textClass: string }
> = {
  pending: { label: "Pending", textClass: "text-amber-700 dark:text-amber-400" },
  approved: { label: "Approved", textClass: "text-emerald-700 dark:text-emerald-400" },
  rejected: { label: "Rejected", textClass: "text-destructive" },
};

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminApplications() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [selectedApp, setSelectedApp] = useState<AdminApplication | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminApplication | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["admin", "applications", page, statusFilter, debouncedSearch],
    queryFn: () =>
      adminApi.listApplications({
        page,
        pageSize: PAGE_SIZE,
        status: statusFilter,
        search: debouncedSearch,
      }),
    placeholderData: (prev) => prev,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "applications"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "activity"] });
  };

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: ApplicationStatus }) =>
      adminApi.updateApplicationStatus(id, status),
    onSuccess: (updated) => {
      invalidateAll();
      if (selectedApp?.id === updated.id) {
        setSelectedApp(updated);
      }
      toast({ title: `Application marked as ${STATUS_META[updated.status].label.toLowerCase()}` });
    },
    onError: (err) => {
      toast({
        title: "Failed to update application",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteApplication(id),
    onSuccess: (_res, deletedId) => {
      invalidateAll();
      if (selectedApp?.id === deletedId) {
        setSelectedApp(null);
      }
      setDeleteTarget(null);
      toast({ title: "Application deleted" });
    },
    onError: (err) => {
      toast({
        title: "Failed to delete application",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const counts = data?.counts ?? { all: 0, pending: 0, approved: 0, rejected: 0 };
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const filterTabs: { value: StatusFilter; label: string; count: number }[] = [
    { value: "all", label: "All", count: counts.all },
    { value: "pending", label: "Pending", count: counts.pending },
    { value: "approved", label: "Approved", count: counts.approved },
    { value: "rejected", label: "Rejected", count: counts.rejected },
  ];

  const handleStatusChange = (status: StatusFilter) => {
    setStatusFilter(status);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative w-full lg:max-w-xs">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name, email, or track..."
            className="pl-9 bg-card dark:bg-card/80 border-input"
            aria-label="Search applications"
          />
        </div>

        <div
          className="flex items-center gap-1 p-1 rounded-lg bg-secondary dark:bg-muted/60 border border-border overflow-x-auto max-w-full"
          role="tablist"
          aria-label="Filter applications by status"
        >
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.value}
              onClick={() => handleStatusChange(tab.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                statusFilter === tab.value
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      <section className="glass-surface rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-10 text-center">
            <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-3" />
            <p className="text-sm font-medium text-foreground">Failed to load applications</p>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              {error instanceof Error ? error.message : "Please try again."}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-8 h-8 text-muted-foreground/60 mx-auto mb-3" />
            <p className="text-sm font-medium text-foreground">
              {counts.all === 0 ? "No applications yet" : "No applications match your filters"}
            </p>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              {counts.all === 0
                ? "New membership requests submitted on the Join page will appear here."
                : "Try changing the status tab or clearing your search."}
            </p>
            {counts.all > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setStatusFilter("all");
                  setPage(1);
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className={`overflow-x-auto ${isFetching ? "opacity-75 transition-opacity" : ""}`}>
              <table className="w-full text-sm text-left min-w-[700px]">
                <thead>
                  <tr className="border-b border-border text-xs font-medium text-muted-foreground bg-muted/80 dark:bg-muted/30">
                    <th className="py-3 px-5">Applicant</th>
                    <th className="py-3 px-4">Track</th>
                    <th className="py-3 px-4">Submitted</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((app) => (
                    <tr key={app.id} className="hover:bg-accent/55 dark:hover:bg-muted/25 transition-colors">
                      <td className="py-3.5 px-5 max-w-[260px]">
                        <div className="font-medium text-foreground truncate">{app.name}</div>
                        <div className="text-xs text-muted-foreground truncate mt-0.5">
                          {app.email}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-muted-foreground whitespace-nowrap">
                        {app.track || "General"}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-muted-foreground font-mono tabular-nums whitespace-nowrap">
                        {formatDate(app.created_at)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`text-xs font-medium ${STATUS_META[app.status].textClass}`}>
                          {STATUS_META[app.status].label}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            onClick={() => setSelectedApp(app)}
                            aria-label={`View ${app.name}`}
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {app.status !== "approved" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10"
                              onClick={() =>
                                updateStatusMutation.mutate({ id: app.id, status: "approved" })
                              }
                              disabled={updateStatusMutation.isPending}
                              aria-label={`Approve ${app.name}`}
                              title="Approve"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </Button>
                          )}
                          {app.status !== "rejected" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:bg-destructive/10"
                              onClick={() =>
                                updateStatusMutation.mutate({ id: app.id, status: "rejected" })
                              }
                              disabled={updateStatusMutation.isPending}
                              aria-label={`Reject ${app.name}`}
                              title="Reject"
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          )}
                          {app.status !== "pending" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10"
                              onClick={() =>
                                updateStatusMutation.mutate({ id: app.id, status: "pending" })
                              }
                              disabled={updateStatusMutation.isPending}
                              aria-label={`Move ${app.name} to pending`}
                              title="Move to Pending"
                            >
                              <Clock className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => setDeleteTarget(app)}
                            aria-label={`Delete ${app.name}`}
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-4 px-5 py-3 border-t border-border text-xs text-muted-foreground">
                <span className="tabular-nums">
                  Page {page} of {totalPages} · {total} results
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

      <Dialog open={Boolean(selectedApp)} onOpenChange={(open) => !open && setSelectedApp(null)}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          {selectedApp && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between gap-3 pr-6">
                  <span className="truncate">{selectedApp.name}</span>
                  <span className={`text-xs font-medium shrink-0 ${STATUS_META[selectedApp.status].textClass}`}>
                    {STATUS_META[selectedApp.status].label}
                  </span>
                </DialogTitle>
                <DialogDescription className="text-left break-all">
                  {selectedApp.email}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2 text-sm">
                <div className="grid grid-cols-2 gap-4 pb-4 border-b border-border">
                  <div>
                    <div className="text-xs text-muted-foreground">Preferred Track</div>
                    <div className="font-medium text-foreground mt-0.5">
                      {selectedApp.track || "Not specified"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Experience Level</div>
                    <div className="font-medium text-foreground mt-0.5">
                      {selectedApp.experience || "Not specified"}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-xs text-muted-foreground">Submitted</div>
                    <div className="font-mono text-xs text-foreground mt-0.5 tabular-nums">
                      {new Date(selectedApp.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-xs text-muted-foreground mb-1.5">Motivation</div>
                  <p className="text-foreground leading-relaxed whitespace-pre-wrap break-words">
                    {selectedApp.motivation || "No statement provided."}
                  </p>
                </div>
              </div>

              <DialogFooter className="flex-col sm:flex-row gap-2 pt-2 border-t border-border">
                <Button
                  type="button"
                  variant="ghost"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10 sm:mr-auto"
                  onClick={() => setDeleteTarget(selectedApp)}
                >
                  <Trash2 className="w-4 h-4 mr-1.5" />
                  Delete
                </Button>
                {selectedApp.status !== "pending" && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={updateStatusMutation.isPending}
                    onClick={() =>
                      updateStatusMutation.mutate({ id: selectedApp.id, status: "pending" })
                    }
                  >
                    Pending
                  </Button>
                )}
                {selectedApp.status !== "rejected" && (
                  <Button
                    type="button"
                    variant="outline"
                    className="text-destructive hover:text-destructive border-destructive/30"
                    disabled={updateStatusMutation.isPending}
                    onClick={() =>
                      updateStatusMutation.mutate({ id: selectedApp.id, status: "rejected" })
                    }
                  >
                    Reject
                  </Button>
                )}
                {selectedApp.status !== "approved" && (
                  <Button
                    type="button"
                    disabled={updateStatusMutation.isPending}
                    onClick={() =>
                      updateStatusMutation.mutate({ id: selectedApp.id, status: "approved" })
                    }
                  >
                    Approve
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete application?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the membership application from{" "}
              <span className="font-medium text-foreground">{deleteTarget?.name}</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
