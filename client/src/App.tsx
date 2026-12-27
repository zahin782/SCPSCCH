import { Component, lazy, Suspense, type ComponentType, type ErrorInfo, type ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Loader2, RefreshCw } from "lucide-react";
import Navbar from "@/components/Navbar";
import ScrollToTop from "@/components/ScrollToTop";
import { Button } from "@/components/ui/button";

const RETRY_STORAGE_KEY = "scpsc_chunk_reload_attempted";

function isDynamicImportError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.message.includes("Failed to fetch dynamically imported module") ||
    error.message.includes("Importing a module script failed") ||
    error.message.includes("Loading chunk") ||
    error.name === "ChunkLoadError"
  );
}

function lazyWithRetry<T extends ComponentType<unknown>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      const mod = await importer();
      try {
        window.sessionStorage.removeItem(RETRY_STORAGE_KEY);
      } catch {
        // Ignore storage restrictions.
      }
      return mod;
    } catch (error) {
      if (isDynamicImportError(error)) {
        try {
          const alreadyReloaded = window.sessionStorage.getItem(RETRY_STORAGE_KEY) === "1";
          if (!alreadyReloaded) {
            window.sessionStorage.setItem(RETRY_STORAGE_KEY, "1");
            window.location.reload();
            return new Promise<{ default: T }>(() => {});
          }
        } catch {
          // Fall through to error boundary if sessionStorage is unavailable.
        }
      }
      throw error;
    }
  });
}

class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: isDynamicImportError(error)
        ? "A newer version of this page is available. Reload to load the latest files."
        : "Something went wrong while loading this page.",
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error handled cleanly via fallback UI without leaking internals.
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[70vh] pt-24 flex items-center justify-center px-4">
          <div className="w-full max-w-md glass-surface rounded-2xl p-8 text-center space-y-4">
            <h1 className="text-lg font-semibold text-foreground">Unable to load page</h1>
            <p className="text-sm text-muted-foreground">{this.state.message}</p>
            <Button
              onClick={() => {
                try {
                  window.sessionStorage.removeItem(RETRY_STORAGE_KEY);
                } catch {
                  // Ignore storage restrictions.
                }
                window.location.reload();
              }}
            >
              <RefreshCw className="w-4 h-4 mr-1.5" />
              Reload Page
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const Index = lazyWithRetry(() => import("./pages/Index"));
const About = lazyWithRetry(() => import("./pages/About"));
const Events = lazyWithRetry(() => import("./pages/Events"));
const Executive = lazyWithRetry(() => import("./pages/Executive"));
const Projects = lazyWithRetry(() => import("./pages/Projects"));
const Join = lazyWithRetry(() => import("./pages/Join"));
const Admin = lazyWithRetry(() => import("./pages/Admin"));
const Portfoliathon = lazyWithRetry(() => import("./pages/Portfoliathon"));
const Verification = lazyWithRetry(() => import("./pages/Verification"));
const CertificateSearch = lazyWithRetry(() => import("./pages/CertificateSearch"));
const NotFound = lazyWithRetry(() => import("./pages/NotFound"));

const PageLoader = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
    <Loader2 className="w-6 h-6 text-primary animate-spin mb-3" />
    <span className="text-sm text-muted-foreground">Loading...</span>
  </div>
);

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <div key={location.pathname} className="page-enter">
      <Routes location={location}>
        <Route path="/" element={<Index />} />
        <Route path="/about" element={<About />} />
        <Route path="/events" element={<Events />} />
        <Route path="/ideas" element={<Navigate to="/projects#future-ideas" replace />} />
        <Route path="/executive" element={<Executive />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/join" element={<Join />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/portfoliathon" element={<Portfoliathon />} />
        <Route path="/verify" element={<CertificateSearch />} />
        <Route path="/verify/:id" element={<Verification />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <Navbar />
        <RouteErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <AnimatedRoutes />
          </Suspense>
        </RouteErrorBoundary>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
