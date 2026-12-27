import { Link, useLocation } from "react-router-dom";
import { Home } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import CyberButton from "@/components/CyberButton";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";

const NotFound = () => {
  const location = useLocation();

  return (
    <>
      <SEO
        title="Page Not Found — SCPSC Cyber Hub"
        description="The requested page could not be found."
      />
      <div className="min-h-screen flex flex-col bg-background pt-16">
        <main className="flex-1 flex items-center justify-center px-5 py-20">
          <GlassCard className="max-w-lg w-full text-center p-10">
            <p className="text-sm font-semibold text-primary tabular-nums mb-2">404</p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mb-3">
              Page not found
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed mb-8">
              The address{" "}
              <code className="font-mono text-xs bg-secondary text-foreground px-1.5 py-0.5 rounded">
                {location.pathname}
              </code>{" "}
              does not exist on this site.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/">
                <CyberButton variant="primary" size="md">
                  <Home className="w-4 h-4" aria-hidden="true" />
                  Back to Home
                </CyberButton>
              </Link>
              <Link to="/events">
                <CyberButton variant="outline" size="md">
                  View Events
                </CyberButton>
              </Link>
            </div>
          </GlassCard>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default NotFound;
