import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
  { name: "Events", path: "/events" },
  { name: "Executive", path: "/executive" },
  { name: "Projects", path: "/projects" },
  { name: "Verify", path: "/verify" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-nav">
      <nav className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
          onClick={() => setIsOpen(false)}
        >
          <span className="h-9 w-9 rounded-lg bg-[#121D30] dark:bg-white/10 border border-black/10 dark:border-white/15 flex items-center justify-center shrink-0">
            <img
              src="/logo.png"
              alt="SCPSC Cyber Hub"
              className="h-6 w-6 object-contain"
              loading="eager"
            />
          </span>
          <span className="text-sm sm:text-base font-semibold tracking-tight text-foreground whitespace-nowrap">
            SCPSC Cyber Hub
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                data-active={active}
                className={`nav-link-editorial px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Desktop Right Actions */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="h-9 w-9 rounded-lg border border-border bg-card dark:bg-card/60 hover:bg-accent text-foreground flex items-center justify-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <Link
            to="/join"
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isActive("/join")
                ? "bg-primary/90 text-primary-foreground"
                : "bg-primary text-primary-foreground hover:opacity-92 shadow-subtle"
            }`}
          >
            Join
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="h-9 w-9 rounded-lg border border-border bg-card dark:bg-card/60 hover:bg-accent text-foreground flex items-center justify-center transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            className="h-9 w-9 rounded-lg border border-border bg-card dark:bg-card/60 hover:bg-accent text-foreground flex items-center justify-center transition-colors"
          >
            {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {isOpen && (
        <div className="md:hidden border-t border-border bg-card/95 dark:bg-background/95 backdrop-blur-lg shadow-glass">
          <div className="max-w-6xl mx-auto px-5 py-3 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                  isActive(link.path)
                    ? "text-foreground bg-foreground/[0.06] dark:bg-white/[0.08]"
                    : "text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]"
                }`}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-2 mt-1 border-t border-border">
              <Link
                to="/join"
                onClick={() => setIsOpen(false)}
                className="block w-full text-center px-4 py-2.5 text-sm font-medium rounded-lg bg-primary text-primary-foreground"
              >
                Join Cyber Hub
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
