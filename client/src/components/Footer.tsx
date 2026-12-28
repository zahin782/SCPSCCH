import React from "react";
import { Link } from "react-router-dom";
import { Download, Mail, MapPin } from "lucide-react";
import AmbientDust from "@/components/AmbientDust";

const Footer: React.FC = () => {
  return (
    <footer className="relative overflow-hidden border-t border-border bg-card/95 dark:bg-card/50 ambient-grain">
      <AmbientDust variant="footer" />
      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Identity */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-white border border-border p-1 flex items-center justify-center shrink-0">
                <img
                  src="/attached_assets/scpsc-logo_1765371182144.png"
                  alt="SCPSC Crest"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="h-11 w-11 rounded-xl bg-[#121D30] dark:bg-white/10 border border-black/10 dark:border-white/15 p-2 flex items-center justify-center shrink-0">
                <img
                  src="/logo.png"
                  alt="SCPSC Cyber Hub"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-base font-semibold tracking-tight text-foreground leading-tight">
                  SCPSC Cyber Hub
                </p>
                <p className="text-xs text-muted-foreground leading-tight mt-0.5">
                  Official School Technology Organization
                </p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              Helping students explore technology, build practical skills, and collaborate
              through workshops, projects, and community initiatives.
            </p>

            <div className="space-y-1.5 pt-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 shrink-0 text-primary" aria-hidden="true" />
                <span>SCPSC Campus, Bangladesh</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0 text-primary" aria-hidden="true" />
                <a
                  href="mailto:contact.scpscch@gmail.com"
                  className="hover:text-foreground transition-colors"
                >
                  contact.scpscch@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Organization Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Organization
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="text-muted-foreground hover:text-foreground transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/executive" className="text-muted-foreground hover:text-foreground transition-colors">
                  Executive Committee
                </Link>
              </li>
              <li>
                <Link to="/events" className="text-muted-foreground hover:text-foreground transition-colors">
                  Events &amp; Archive
                </Link>
              </li>
              <li>
                <Link to="/projects" className="text-muted-foreground hover:text-foreground transition-colors">
                  Projects &amp; Ideas
                </Link>
              </li>
            </ul>
          </div>

          {/* Member Services */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Member Services
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/join" className="text-muted-foreground hover:text-foreground transition-colors">
                  Apply for Membership
                </Link>
              </li>
              <li>
                <Link to="/verify" className="text-muted-foreground hover:text-foreground transition-colors">
                  Certificate Verification
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/SCPSC-Cyber-Hub"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  GitHub Organization
                </a>
              </li>
            </ul>

            <div className="pt-2">
              <a
                href="/Cyber_Hub.apk"
                download="Cyber_Hub.apk"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-border bg-background dark:bg-background/70 hover:bg-accent text-xs font-medium text-foreground transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                <span>Download Android App (v1.0.0)</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} SCPSC Cyber Hub. All rights reserved.</p>
          <p>
            Built by{" "}
            <a
              href="https://tahsin.cloud"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground hover:text-primary underline underline-offset-4 decoration-border hover:decoration-primary transition-colors"
            >
              Saad Bin Tofayel (Tahsin)
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
