import { useState, useMemo, type FormEvent } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Pencil, Trash2, AlertCircle, Calendar, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import type { AdminEvent } from "@/components/admin/types";

type EventFilter = "all" | "upcoming" | "archive" | "featured";

const EMPTY_EVENT: Omit<AdminEvent, "id"> = {
  title: "",
  date: "",
  time: "",
  location: "",
  attendees: "",
  description: "",
  type: "Workshop",
  status: "upcoming",
  featured: false,
  image: "",
};

const FILTER_OPTIONS: { value: EventFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "upcoming", label: "Upcoming" },
  { value: "featured", label: "Featured" },
  { value: "archive", label: "Archived" },
];

export default function AdminEvents() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<EventFilter>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminEvent | null>(null);
  const [formState, setFormState] = useState<Omit<AdminEvent, "id">>(EMPTY_EVENT);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminEvent | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: events = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["events"],
    queryFn: adminApi.listEvents,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["events"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "activity"] });
  };

  const saveMutation = useMutation({
    mutationFn: async (payload: { id?: number; data: Omit<AdminEvent, "id"> }) => {
      if (payload.id) {
        return adminApi.updateEvent(payload.id, payload.data);
      }
      return adminApi.createEvent(payload.data);
    },
    onSuccess: (_data, variables) => {
      invalidateAll();
      setDialogOpen(false);
      setEditing(null);
      setFormError(null);
      toast({ title: variables.id ? "Event updated" : "Event created" });
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : "Failed to save event");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteEvent(id),
    onSuccess: () => {
      invalidateAll();
      setDeleteTarget(null);
      toast({ title: "Event deleted" });
    },
    onError: (err) => {
      toast({
        title: "Failed to delete event",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (filter === "upcoming" && ev.status !== "upcoming") return false;
      if (filter === "archive" && ev.status !== "archive") return false;
      if (filter === "featured" && !ev.featured) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.type.toLowerCase().includes(q) ||
        (ev.location?.toLowerCase().includes(q) ?? false) ||
        ev.date.toLowerCase().includes(q)
      );
    });
  }, [events, filter, search]);

  const openCreate = () => {
    setEditing(null);
    setFormState({ ...EMPTY_EVENT });
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (ev: AdminEvent) => {
    setEditing(ev);
    setFormState({
      title: ev.title,
      date: ev.date,
      time: ev.time ?? "",
      location: ev.location ?? "",
      attendees: ev.attendees ?? "",
      description: ev.description ?? "",
      type: ev.type,
      status: ev.status,
      featured: ev.featured,
      image: ev.image ?? "",
    });
    setFormError(null);
    setDialogOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (formState.title.trim().length < 2) {
      setFormError("Please enter an event title (at least 2 characters).");
      return;
    }
    if (formState.date.trim().length < 2) {
      setFormError("Please enter an event date.");
      return;
    }
    saveMutation.mutate({
      id: editing?.id,
      data: {
        ...formState,
        title: formState.title.trim(),
        date: formState.date.trim(),
        time: formState.time?.trim() || null,
        location: formState.location?.trim() || null,
        attendees: formState.attendees?.trim() || null,
        description: formState.description?.trim() || null,
        image: formState.image?.trim() || null,
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..."
              className="pl-9 bg-card dark:bg-card/80 border-input"
              aria-label="Search events"
            />
          </div>
          <div
            className="flex items-center gap-1 p-1 rounded-lg bg-secondary dark:bg-muted/60 border border-border overflow-x-auto max-w-full"
            role="tablist"
            aria-label="Filter events"
          >
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={filter === opt.value}
                onClick={() => setFilter(opt.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === opt.value
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <Button onClick={openCreate} className="shrink-0 whitespace-nowrap">
          <Plus className="w-4 h-4 mr-1.5" />
          Add Event
        </Button>
      </div>

      <section className="glass-surface rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-10 text-center">
            <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-3" />
            <p className="text-sm font-medium text-foreground">Failed to load events</p>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              {error instanceof Error ? error.message : "Please try again."}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="w-8 h-8 text-muted-foreground/60 mx-auto mb-3" />
            <p className="text-sm font-medium text-foreground">
              {events.length === 0 ? "No events yet" : "No events match your filters"}
            </p>
            <p className="text-xs text-muted-foreground mt-1 mb-5">
              {events.length === 0
                ? "Create your first workshop, competition, or seminar to publish it on the site."
                : "Try clearing the search query or switching filters."}
            </p>
            {events.length === 0 ? (
              <Button size="sm" onClick={openCreate}>
                <Plus className="w-4 h-4 mr-1.5" />
                Add First Event
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[640px]">
              <thead>
                <tr className="border-b border-border text-xs font-medium text-muted-foreground bg-muted/80 dark:bg-muted/30">
                  <th className="py-3 px-5">Event</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-accent/55 dark:hover:bg-muted/25 transition-colors">
                    <td className="py-3.5 px-5 max-w-[280px]">
                      <div className="flex items-center gap-1.5 font-medium text-foreground truncate">
                        {ev.featured && (
                          <Star
                            className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 fill-current"
                            aria-label="Featured event"
                          />
                        )}
                        <span className="truncate">{ev.title}</span>
                      </div>
                      <div className="text-xs text-muted-foreground truncate mt-0.5">
                        {ev.location || "Location TBA"}
                        {ev.attendees ? ` · ${ev.attendees}` : ""}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-muted-foreground whitespace-nowrap">
                      {ev.type}
                    </td>
                    <td className="py-3.5 px-4 text-muted-foreground font-mono text-xs tabular-nums whitespace-nowrap">
                      {ev.date}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-medium ${
                          ev.status === "upcoming"
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-muted-foreground"
                        }`}
                      >
                        {ev.status === "upcoming" ? "Upcoming" : "Archived"}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => openEdit(ev)}
                          aria-label={`Edit ${ev.title}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTarget(ev)}
                          aria-label={`Delete ${ev.title}`}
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
        )}
      </section>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Event" : "Create Event"}</DialogTitle>
            <DialogDescription>
              Manage schedule details, visibility status, and optional cover image URL.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-1">
            {formError && (
              <div className="p-3 rounded-lg border border-destructive/30 bg-destructive/10 text-destructive text-xs">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="ev-title">Title</Label>
                <Input
                  id="ev-title"
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  placeholder="e.g., Web Security Workshop"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ev-date">Date</Label>
                <Input
                  id="ev-date"
                  value={formState.date}
                  onChange={(e) => setFormState({ ...formState, date: e.target.value })}
                  placeholder="e.g., Mar 18, 2026"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ev-time">Time</Label>
                <Input
                  id="ev-time"
                  value={formState.time ?? ""}
                  onChange={(e) => setFormState({ ...formState, time: e.target.value })}
                  placeholder="e.g., 10:00 AM - 1:00 PM"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ev-location">Location</Label>
                <Input
                  id="ev-location"
                  value={formState.location ?? ""}
                  onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                  placeholder="e.g., Auditorium Hall"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ev-attendees">Expected Attendees</Label>
                <Input
                  id="ev-attendees"
                  value={formState.attendees ?? ""}
                  onChange={(e) => setFormState({ ...formState, attendees: e.target.value })}
                  placeholder="e.g., 120+"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select
                  value={formState.type}
                  onValueChange={(v) => setFormState({ ...formState, type: v as AdminEvent["type"] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Workshop">Workshop</SelectItem>
                    <SelectItem value="Competition">Competition</SelectItem>
                    <SelectItem value="Seminar">Seminar</SelectItem>
                    <SelectItem value="Meetup">Meetup</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select
                  value={formState.status}
                  onValueChange={(v) => setFormState({ ...formState, status: v as AdminEvent["status"] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="archive">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="ev-image">Image URL or Relative Path (optional)</Label>
                <Input
                  id="ev-image"
                  value={formState.image ?? ""}
                  onChange={(e) => setFormState({ ...formState, image: e.target.value })}
                  placeholder="https://... or /images/event.jpg"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="ev-description">Description</Label>
                <Textarea
                  id="ev-description"
                  value={formState.description ?? ""}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  rows={3}
                  placeholder="Summarize the session agenda and audience."
                />
              </div>

              <div className="sm:col-span-2 flex items-center justify-between pt-1 border-t border-border">
                <div>
                  <Label htmlFor="ev-featured" className="cursor-pointer">
                    Featured Event
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Highlight this event in featured sections across the site.
                  </p>
                </div>
                <Switch
                  id="ev-featured"
                  checked={formState.featured}
                  onCheckedChange={(checked) => setFormState({ ...formState, featured: checked })}
                />
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "Saving..." : editing ? "Save Changes" : "Create Event"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete event?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove &ldquo;{deleteTarget?.title}&rdquo; from the database and
              public events page.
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
