import { useState, useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Calendar,
  FolderOpen,
  Users,
  History,
  Settings,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { adminApi, setCsrfToken, setUnauthorizedHandler } from "@/lib/adminApi";
import AdminAuthScreen from "@/components/admin/AdminAuthScreen";
import AdminOverview from "@/components/admin/AdminOverview";
import AdminEvents from "@/components/admin/AdminEvents";
import AdminProjects from "@/components/admin/AdminProjects";
import AdminApplications from "@/components/admin/AdminApplications";
import AdminActivity from "@/components/admin/AdminActivity";
import AdminSettings from "@/components/admin/AdminSettings";
import type {
  AdminSection,
  AdminSessionInfo,
  AdminSessionResponse,
} from "@/components/admin/types";

interface NavItem {
  id: AdminSection;
  label: string;
  title: string;
  subtitle: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "overview",
    label: "Overview",
    title: "Dashboard Overview",
    subtitle: "Live counts, pending reviews, and recent hub activity.",
    icon: LayoutDashboard,
  },
  {
    id: "events",
    label: "Events",
    title: "Events Management",
    subtitle: "Schedule workshops, seminars, competitions, and archived highlights.",
    icon: Calendar,
  },
  {
    id: "projects",
    label: "Projects",
    title: "Projects Showcase",
    subtitle: "Curate student builds, tech stacks, and verified repository links.",
    icon: FolderOpen,
  },
  {
    id: "applications",
    label: "Applications",
    title: "Member Applications",
    subtitle: "Review protected submissions and update membership statuses.",
    icon: Users,
  },
  {
    id: "activity",
    label: "Activity Log",
    title: "Activity Log",
    subtitle: "Audit trail for authentication events and administrative actions.",
    icon: History,
  },
  {
    id: "settings",
    label: "Settings",
    title: "Security & Settings",
    subtitle: "Manage credentials and review your active administrator session.",
    icon: Settings,
  },
];

const Admin = () => {
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [passwordManagedByEnv, setPasswordManagedByEnv] = useState(false);
  const [persistentStorage, setPersistentStorage] = useState(false);
  const [session, setSession] = useState<AdminSessionInfo | null>(null);
  const [expiredNotice, setExpiredNotice] = useState(false);
  const [activeSection, setActiveSection] = useState<AdminSection>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const applySessionResponse = useCallback((data: AdminSessionResponse) => {
    setSetupRequired(Boolean(data.setupRequired));
    setUnavailable(Boolean(data.unavailable));
    setPasswordManagedByEnv(Boolean(data.passwordManagedByEnv));
    setPersistentStorage(Boolean(data.persistentStorage));

    if (data.authenticated && data.session) {
      setCsrfToken(data.session.csrfToken);
      setSession(data.session);
      setAuthenticated(true);
      setExpiredNotice(false);
    } else {
      setCsrfToken(null);
      setSession(null);
      setAuthenticated(false);
    }
  }, []);

  const checkSession = useCallback(async () => {
    setCheckingSession(true);
    try {
      const data = await adminApi.getSession();
      applySessionResponse(data);
    } catch {
      setCsrfToken(null);
      setSession(null);
      setAuthenticated(false);
      setUnavailable(true);
    } finally {
      setCheckingSession(false);
    }
  }, [applySessionResponse]);

  useEffect(() => {
    // Clear any legacy localStorage token left behind by the previous admin version.
    try {
      window.localStorage.removeItem("adminToken");
    } catch {
      // Ignore storage access errors in restricted environments.
    }

    setUnauthorizedHandler(() => {
      setAuthenticated(false);
      setSession(null);
      setExpiredNotice(true);
      queryClient.removeQueries({ queryKey: ["admin"] });
      toast({
        title: "Session expired",
        description: "Please sign in again to continue.",
        variant: "destructive",
      });
    });

    checkSession();

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [checkSession, queryClient, toast]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await adminApi.logout();
    } catch {
      // Even if network fails, clear local authenticated view and recheck server session.
    } finally {
      setAuthenticated(false);
      setSession(null);
      setExpiredNotice(false);
      setActiveSection("overview");
      setMobileMenuOpen(false);
      queryClient.removeQueries({ queryKey: ["admin"] });
      setLoggingOut(false);
      toast({ title: "Signed out" });
    }
  };

  const handleNavigate = (section: AdminSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  if (checkingSession) {
    return (
      <div className="min-h-[calc(100vh-4rem)] pt-16 flex items-center justify-center px-4">
        <div className="w-full max-w-md glass-surface rounded-2xl p-8 space-y-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-10 w-full mt-4" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    );
  }

  if (!authenticated || !session) {
    return (
      <AdminAuthScreen
        setupRequired={setupRequired}
        unavailable={unavailable}
        expiredNotice={expiredNotice}
        onAuthenticated={(data) => {
          const wasSetup = setupRequired;
          applySessionResponse(data);
          toast({ title: wasSetup ? "Admin access created" : "Signed in" });
        }}
        onRetrySession={checkSession}
      />
    );
  }

  const currentNav = NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0];

  const renderSidebarNav = (collapsed: boolean) => (
    <nav className="flex flex-col gap-1 p-3 flex-1" aria-label="Admin sections">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavigate(item.id)}
            title={collapsed ? item.label : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              collapsed ? "justify-center px-2" : ""
            } ${
              active
                ? "bg-primary/12 text-primary border border-primary/25"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-transparent"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen pt-16 flex bg-background text-foreground">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-border bg-card/95 dark:bg-card/60 backdrop-blur-md transition-[width] duration-200 ${
          sidebarCollapsed ? "w-[68px]" : "w-[248px]"
        }`}
      >
        <div
          className={`flex items-center h-14 px-3 border-b border-border ${
            sidebarCollapsed ? "justify-center" : "justify-between"
          }`}
        >
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2 min-w-0 px-1">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <span className="text-sm font-semibold tracking-tight truncate">Admin Console</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground shrink-0"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </Button>
        </div>

        {renderSidebarNav(sidebarCollapsed)}

        <div className="p-3 border-t border-border">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            title={sidebarCollapsed ? "Sign Out" : undefined}
            className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors whitespace-nowrap ${
              sidebarCollapsed ? "justify-center px-2" : ""
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>{loggingOut ? "Signing Out..." : "Sign Out"}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Workspace Top Bar */}
        <header className="sticky top-16 z-20 h-14 border-b border-border bg-card/90 dark:bg-background/85 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden h-9 w-9 shrink-0"
                  aria-label="Open admin menu"
                >
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[260px] p-0 flex flex-col">
                <SheetHeader className="h-14 px-4 border-b border-border flex flex-row items-center gap-2 space-y-0">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <SheetTitle className="text-sm font-semibold">Admin Console</SheetTitle>
                </SheetHeader>
                {renderSidebarNav(false)}
                <div className="p-3 border-t border-border">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    onClick={handleLogout}
                    disabled={loggingOut}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    {loggingOut ? "Signing Out..." : "Sign Out"}
                  </Button>
                </div>
              </SheetContent>
            </Sheet>

            <h1 className="text-base sm:text-lg font-semibold text-foreground truncate">
              {currentNav.title}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-muted-foreground whitespace-nowrap">
              Administrator · <span className="font-mono">{session.idPrefix}</span>
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={loggingOut}
              className="whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5 sm:mr-1.5" />
              <span className="hidden sm:inline">{loggingOut ? "Signing Out..." : "Sign Out"}</span>
            </Button>
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <p className="text-sm text-muted-foreground mb-6">{currentNav.subtitle}</p>

          {activeSection === "overview" && <AdminOverview onNavigate={handleNavigate} />}
          {activeSection === "events" && <AdminEvents />}
          {activeSection === "projects" && <AdminProjects />}
          {activeSection === "applications" && <AdminApplications />}
          {activeSection === "activity" && <AdminActivity />}
          {activeSection === "settings" && (
            <AdminSettings
              session={session}
              passwordManagedByEnv={passwordManagedByEnv}
              persistentStorage={persistentStorage}
              onSessionRotated={(rotated) => setSession(rotated)}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default Admin;
