import { useState, useEffect, type FormEvent } from "react";
import { Shield, KeyRound, LogOut, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { adminApi, AdminApiError } from "@/lib/adminApi";
import type { AdminSessionInfo } from "@/components/admin/types";

interface AdminSettingsProps {
  session: AdminSessionInfo;
  passwordManagedByEnv: boolean;
  persistentStorage: boolean;
  onSessionRotated: (session: AdminSessionInfo) => void;
  onLogout: () => void;
}

const PASSWORD_RULES = [
  { id: "len", label: "At least 12 characters", test: (v: string) => v.length >= 12 },
  { id: "upper", label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { id: "lower", label: "One lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { id: "num", label: "One number", test: (v: string) => /[0-9]/.test(v) },
];

function formatRemaining(expiresAt: string): string {
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (!Number.isFinite(diffMs) || diffMs <= 0) return "Expired";
  const totalSeconds = Math.floor(diffMs / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}m ${secs.toString().padStart(2, "0")}s`;
}

export default function AdminSettings({
  session,
  passwordManagedByEnv,
  persistentStorage,
  onSessionRotated,
  onLogout,
}: AdminSettingsProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(() => formatRemaining(session.expiresAt));

  const { toast } = useToast();

  useEffect(() => {
    setRemaining(formatRemaining(session.expiresAt));
    const timer = window.setInterval(() => {
      setRemaining(formatRemaining(session.expiresAt));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [session.expiresAt]);

  const allRulesPass = PASSWORD_RULES.every((r) => r.test(newPassword));
  const matches = newPassword.length > 0 && newPassword === confirmPassword;

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!allRulesPass) {
      setErrorMessage("Your new password must meet all listed strength rules.");
      return;
    }
    if (!matches) {
      setErrorMessage("New passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminApi.changePassword(currentPassword, newPassword, confirmPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      if (res.session) {
        onSessionRotated(res.session);
      }
      setSuccessMessage("Password updated. All previous sessions have been invalidated.");
      toast({ title: "Password updated" });
    } catch (err) {
      setErrorMessage(
        err instanceof AdminApiError ? err.message : "Failed to update password. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
      <section className="glass-surface rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-border">
          <KeyRound className="w-4 h-4 text-primary" />
          <div>
            <h2 className="text-base font-semibold text-foreground">Administrator Password</h2>
            <p className="text-xs text-muted-foreground">
              Rotate credentials to keep access protected.
            </p>
          </div>
        </div>

        {passwordManagedByEnv ? (
          <Alert className="border-primary/30 bg-primary/5">
            <Info className="h-4 w-4 text-primary" />
            <AlertTitle className="text-sm font-medium">Managed by Server Environment</AlertTitle>
            <AlertDescription className="text-xs text-muted-foreground leading-relaxed mt-1">
              The password is currently supplied by the server&apos;s{" "}
              <code className="font-mono text-foreground">ADMIN_PASSWORD_HASH</code> variable. To
              rotate it, generate a new bcrypt hash and update that variable in your hosting
              environment settings.
            </AlertDescription>
          </Alert>
        ) : (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            {errorMessage && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">{errorMessage}</AlertDescription>
              </Alert>
            )}
            {successMessage && (
              <Alert className="border-emerald-500/30 bg-emerald-500/10 text-foreground">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <AlertDescription className="text-xs">{successMessage}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="settings-current-pwd">Current Password</Label>
              <Input
                id="settings-current-pwd"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="settings-new-pwd">New Password</Label>
              <Input
                id="settings-new-pwd"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 12 characters"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="settings-confirm-pwd">Confirm New Password</Label>
              <Input
                id="settings-confirm-pwd"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5 pt-1">
              {PASSWORD_RULES.map((rule) => {
                const ok = rule.test(newPassword);
                return (
                  <div
                    key={rule.id}
                    className={`flex items-center gap-2 text-xs ${
                      ok ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"
                    }`}
                  >
                    <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${ok ? "opacity-100" : "opacity-35"}`} />
                    <span>{rule.label}</span>
                  </div>
                );
              })}
            </div>

            <Button
              type="submit"
              disabled={submitting || !currentPassword || !allRulesPass || !matches}
            >
              {submitting ? "Updating..." : "Update Password"}
            </Button>
          </form>
        )}
      </section>

      <section className="glass-surface rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-border">
          <Shield className="w-4 h-4 text-primary" />
          <div>
            <h2 className="text-base font-semibold text-foreground">Current Session</h2>
            <p className="text-xs text-muted-foreground">
              Stored in an HTTP-only cookie with server-side validation.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Session Identifier</dt>
            <dd className="font-mono text-xs text-foreground mt-1">{session.idPrefix}…</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Time Remaining</dt>
            <dd className="font-mono text-xs text-foreground mt-1 tabular-nums">{remaining}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Created</dt>
            <dd className="font-mono text-xs text-foreground mt-1 tabular-nums">
              {new Date(session.createdAt).toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Last Active</dt>
            <dd className="font-mono text-xs text-foreground mt-1 tabular-nums">
              {new Date(session.lastSeenAt).toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Expires</dt>
            <dd className="font-mono text-xs text-foreground mt-1 tabular-nums">
              {new Date(session.expiresAt).toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Session Lifetime</dt>
            <dd className="text-xs text-foreground mt-1 tabular-nums">{session.ttlMinutes} minutes</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-muted-foreground">Storage Mode</dt>
            <dd className="text-xs text-foreground mt-1">
              {persistentStorage
                ? "PostgreSQL persistent storage"
                : "Development local store (configure DATABASE_URL for production)"}
            </dd>
          </div>
        </dl>

        <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Signing out revokes this session immediately on the server.
          </p>
          <Button variant="outline" size="sm" onClick={onLogout}>
            <LogOut className="w-4 h-4 mr-1.5" />
            Sign Out
          </Button>
        </div>
      </section>
    </div>
  );
}
