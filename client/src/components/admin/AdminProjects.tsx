import { useState, useMemo, type FormEvent, type KeyboardEvent } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Pencil, Trash2, AlertCircle, FolderOpen, Star, X, ExternalLink } from "lucide-react";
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
import type { AdminProject } from "@/components/admin/types";

const CATEGORIES: AdminProject["category"][] = [
  "Web Dev",
  "AI/ML",
  "CP",
  "Graphics",
  "Video",
  "Mobile",
];

const EMPTY_PROJECT: Omit<AdminProject, "id"> = {
  title: "",
  description: "",
  tech: [],
  stars: 0,
  forks: 0,
  featured: false,
  category: "Web Dev",
  github_url: "",
  demo_url: "",
};

function isValidOptionalUrl(value: string, requireGithub: boolean): boolean {
  if (!value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    if (requireGithub) {
      const host = parsed.hostname.toLowerCase();
      return host === "github.com" || host === "www.github.com" || host.endsWith(".github.io");
    }
    return true;
  } catch {
    return false;
  }
}

export default function AdminProjects() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProject | null>(null);
  const [formState, setFormState] = useState<Omit<AdminProject, "id">>(EMPTY_PROJECT);
  const [techInput, setTechInput] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminProject | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: projects = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["projects"],
    queryFn: adminApi.listProjects,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["projects"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "activity"] });
  };

  const saveMutation = useMutation({
    mutationFn: async (payload: { id?: number; data: Omit<AdminProject, "id"> }) => {
      if (payload.id) {
        return adminApi.updateProject(payload.id, payload.data);
      }
      return adminApi.createProject(payload.data);
    },
    onSuccess: (_data, variables) => {
      invalidateAll();
      setDialogOpen(false);
      setEditing(null);
      setTechInput("");
      setFormError(null);
      toast({ title: variables.id ? "Project updated" : "Project created" });
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : "Failed to save project");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteProject(id),
    onSuccess: () => {
      invalidateAll();
      setDeleteTarget(null);
      toast({ title: "Project deleted" });
    },
    onError: (err) => {
      toast({
        title: "Failed to delete project",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((proj) => {
      if (categoryFilter !== "all" && proj.category !== categoryFilter) return false;
      if (featuredOnly && !proj.featured) return false;
      if (!q) return true;
      return (
        proj.title.toLowerCase().includes(q) ||
        proj.category.toLowerCase().includes(q) ||
        proj.tech.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, categoryFilter, featuredOnly, search]);

  const openCreate = () => {
    setEditing(null);
    setFormState({ ...EMPTY_PROJECT, tech: [] });
    setTechInput("");
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (proj: AdminProject) => {
    setEditing(proj);
    setFormState({
      title: proj.title,
      description: proj.description ?? "",
      tech: Array.isArray(proj.tech) ? [...proj.tech] : [],
      stars: proj.stars ?? 0,
      forks: proj.forks ?? 0,
      featured: proj.featured,
      category: proj.category,
      github_url: proj.github_url ?? "",
      demo_url: proj.demo_url ?? "",
    });
    setTechInput("");
    setFormError(null);
    setDialogOpen(true);
  };

  const addTechTag = (raw: string) => {
    const items = raw
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length <= 40);
    if (items.length === 0) return;
    setFormState((prev) => ({
      ...prev,
      tech: Array.from(new Set([...prev.tech, ...items])).slice(0, 15),
    }));
    setTechInput("");
  };

  const handleTechKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTechTag(techInput);
    }
  };

  const removeTechTag = (tag: string) => {
    setFormState((prev) => ({
      ...prev,
      tech: prev.tech.filter((t) => t !== tag),
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (formState.title.trim().length < 2) {
      setFormError("Please enter a project title (at least 2 characters).");
      return;
    }

    const githubUrl = (formState.github_url ?? "").trim();
    const demoUrl = (formState.demo_url ?? "").trim();

    if (!isValidOptionalUrl(githubUrl, true)) {
      setFormError("GitHub URL must be a valid https://github.com/... link.");
      return;
    }
    if (!isValidOptionalUrl(demoUrl, false)) {
      setFormError("Demo URL must start with http:// or https://.");
      return;
    }

    const mergedTech = techInput.trim()
      ? Array.from(new Set([...formState.tech, ...techInput.split(",").map((s) => s.trim()).filter(Boolean)])).slice(0, 15)
      : formState.tech;

    saveMutation.mutate({
      id: editing?.id,
      data: {
        ...formState,
        title: formState.title.trim(),
        description: formState.description?.trim() || null,
        tech: mergedTech,
        stars: Math.max(0, Number(formState.stars) || 0),
        forks: Math.max(0, Number(formState.forks) || 0),
        github_url: githubUrl || null,
        demo_url: demoUrl || null,
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects or tech..."
              className="pl-9 bg-card dark:bg-card/80 border-input"
              aria-label="Search projects"
            />
          </div>

          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[150px] bg-card dark:bg-card/80 border-input" aria-label="Filter by category">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <button
            type="button"
            onClick={() => setFeaturedOnly((prev) => !prev)}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              featuredOnly
                ? "bg-primary/10 border-primary/40 text-primary"
                : "bg-card dark:bg-card/80 border-border text-muted-foreground hover:text-foreground hover:bg-accent/60"
            }`}
          >
            Featured Only
          </button>
        </div>

        <Button onClick={openCreate} className="shrink-0 whitespace-nowrap">
          <Plus className="w-4 h-4 mr-1.5" />
          Add Project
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
            <p className="text-sm font-medium text-foreground">Failed to load projects</p>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              {error instanceof Error ? error.message : "Please try again."}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="p-12 text-center">
            <FolderOpen className="w-8 h-8 text-muted-foreground/60 mx-auto mb-3" />
            <p className="text-sm font-medium text-foreground">
              {projects.length === 0 ? "No projects yet" : "No projects match your filters"}
            </p>
            <p className="text-xs text-muted-foreground mt-1 mb-5">
              {projects.length === 0
                ? "Add a project to showcase student builds on the public Projects page."
                : "Try adjusting the search query or category filter."}
            </p>
            {projects.length === 0 ? (
              <Button size="sm" onClick={openCreate}>
                <Plus className="w-4 h-4 mr-1.5" />
                Add First Project
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("all");
                  setFeaturedOnly(false);
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[660px]">
              <thead>
                <tr className="border-b border-border text-xs font-medium text-muted-foreground bg-muted/80 dark:bg-muted/30">
                  <th className="py-3 px-5">Project</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Links</th>
                  <th className="py-3 px-4 text-right">Stars / Forks</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredProjects.map((proj) => (
                  <tr key={proj.id} className="hover:bg-accent/55 dark:hover:bg-muted/25 transition-colors">
                    <td className="py-3.5 px-5 max-w-[300px]">
                      <div className="flex items-center gap-1.5 font-medium text-foreground truncate">
                        {proj.featured && (
                          <Star
                            className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 fill-current"
                            aria-label="Featured project"
                          />
                        )}
                        <span className="truncate">{proj.title}</span>
                      </div>
                      <div className="text-xs text-muted-foreground truncate mt-0.5">
                        {proj.tech.length > 0 ? proj.tech.join(" · ") : "No technologies listed"}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-muted-foreground whitespace-nowrap">
                      {proj.category}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3 text-xs">
                        {proj.github_url ? (
                          <a
                            href={proj.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            GitHub <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-muted-foreground/60">—</span>
                        )}
                        {proj.demo_url && (
                          <a
                            href={proj.demo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            Demo <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right text-xs font-mono tabular-nums text-muted-foreground whitespace-nowrap">
                      {proj.stars} / {proj.forks}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => openEdit(proj)}
                          aria-label={`Edit ${proj.title}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTarget(proj)}
                          aria-label={`Delete ${proj.title}`}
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
            <DialogTitle>{editing ? "Edit Project" : "Create Project"}</DialogTitle>
            <DialogDescription>
              Add repository links, category, and technology tags with URL validation.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-1">
            {formError && (
              <div className="p-3 rounded-lg border border-destructive/30 bg-destructive/10 text-destructive text-xs">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="proj-title">Title</Label>
                <Input
                  id="proj-title"
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  placeholder="e.g., Campus Packet Monitor"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={formState.category}
                  onValueChange={(v) =>
                    setFormState({ ...formState, category: v as AdminProject["category"] })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="proj-tech">Technologies</Label>
                <div className="flex gap-2">
                  <Input
                    id="proj-tech"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    onKeyDown={handleTechKeyDown}
                    placeholder="Type a tag and press Enter (e.g., React, TypeScript)"
                  />
                  <Button type="button" variant="outline" onClick={() => addTechTag(techInput)}>
                    Add
                  </Button>
                </div>
                {formState.tech.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {formState.tech.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => removeTechTag(tag)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-muted border border-border text-xs text-foreground hover:border-destructive/50 transition-colors"
                        title={`Remove ${tag}`}
                      >
                        <span>{tag}</span>
                        <X className="w-3 h-3 text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proj-github">GitHub URL</Label>
                <Input
                  id="proj-github"
                  value={formState.github_url ?? ""}
                  onChange={(e) => setFormState({ ...formState, github_url: e.target.value })}
                  placeholder="https://github.com/org/repo"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proj-demo">Demo URL</Label>
                <Input
                  id="proj-demo"
                  value={formState.demo_url ?? ""}
                  onChange={(e) => setFormState({ ...formState, demo_url: e.target.value })}
                  placeholder="https://example.com"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proj-stars">Stars</Label>
                <Input
                  id="proj-stars"
                  type="number"
                  min={0}
                  value={formState.stars}
                  onChange={(e) =>
                    setFormState({ ...formState, stars: Math.max(0, Number.parseInt(e.target.value, 10) || 0) })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proj-forks">Forks</Label>
                <Input
                  id="proj-forks"
                  type="number"
                  min={0}
                  value={formState.forks}
                  onChange={(e) =>
                    setFormState({ ...formState, forks: Math.max(0, Number.parseInt(e.target.value, 10) || 0) })
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="proj-desc">Description</Label>
                <Textarea
                  id="proj-desc"
                  value={formState.description ?? ""}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  rows={3}
                  placeholder="Describe what the project solves and how it was built."
                />
              </div>

              <div className="sm:col-span-2 flex items-center justify-between pt-1 border-t border-border">
                <div>
                  <Label htmlFor="proj-featured" className="cursor-pointer">
                    Featured Project
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Promote this build at the top of the public Projects showcase.
                  </p>
                </div>
                <Switch
                  id="proj-featured"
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
                {saveMutation.isPending ? "Saving..." : editing ? "Save Changes" : "Create Project"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove &ldquo;{deleteTarget?.title}&rdquo; from the database and
              public projects showcase.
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
