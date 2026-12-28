import { useState, useEffect, type FormEvent } from "react";
import { Shield, Lock, AlertCircle, CheckCircle2, Eye, EyeOff, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import CyberButton from "@/components/CyberButton";
import { adminApi, AdminApiError } from "@/lib/adminApi";
import type { AdminSessionResponse } from "@/components/admin/types";

interface AdminAuthScreenProps {
  setupRequired: boolean;
  unavailable: boolean;
  expiredNotice: boolean;
  onAuthenticated: (data: AdminSessionResponse) => void;
  onRetrySession: () => void;
}

const PASSWORD_RULES = [
  { id: "len", label: "At least 12 characters", test: (v: string) => v.length >= 12 },
  { id: "upper", label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { id: "lower", label: "One lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { id: "num", label: "One number", test: (v: string) => /[0-9]/.test(v) },
];

export default function AdminAuthScreen({
  setupRequired,
  unavailable,
  expiredNotice,
  onAuthenticated,
  onRetrySession,
}: AdminAuthScreenProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCountdown, setRetryCountdown] = useState(0);

  useEffect(() => {
    if (retryCountdown <= 0) return;
    const timer = window.setInterval(() => {
      setRetryCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [retryCountdown]);

  const allRulesPass = PASSWORD_RULES.every((rule) => rule.test(password));
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || retryCountdown > 0) return;

    setErrorMessage(null);

    if (setupRequired) {
      if (!allRulesPass) {
        setErrorMessage("Please meet all password requirements before continuing.");
        return;
      }
      if (!passwordsMatch) {
        setErrorMessage("Passwords do not match.");
        return;
      }
    } else if (!password) {
      setErrorMessage("Please enter the administrator password.");
      return;
    }

    setSubmitting(true);
    try {
      const response = setupRequired
        ? await adminApi.setupPassword(password, confirmPassword)
        : await adminApi.login(password);
      setPassword("");
      setConfirmPassword("");
      onAuthenticated(response);
    } catch (err) {
      if (err instanceof AdminApiError) {
        setErrorMessage(err.message);
        if (err.status === 429 && err.retryAfterSeconds) {
          setRetryCountdown(err.retryAfterSeconds);
        }
      } else {
        setErrorMessage("Unable to reach the authentication service. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (unavailable) {
    return (
      <div className="min-h-[calc(100vh-4rem)] pt-16 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md glass-surface rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center justify-center text-destructive shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground">Authentication Unavailable</h1>
              <p className="text-xs text-muted-foreground">SCPSC Cyber Hub Administration</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed mb-6">
            The admin panel cannot accept sign-ins right now because required server authentication
            settings or database storage are not configured in this environment.
          </p>
          <CyberButton variant="outline" className="w-full" onClick={onRetrySession}>
            Check Again
          </CyberButton>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] pt-16 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md glass-surface rounded-2xl p-7 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
            {setupRequired ? <Shield className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
          </div>
          <div>
            <h1 className="text-xl font-semibold text-foreground leading-tight">
              {setupRequired ? "Set Admin Password" : "Admin Sign In"}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              SCPSC Cyber Hub Console
            </p>
          </div>
        </div>

        {expiredNotice && !setupRequired && (
          <Alert className="mb-5 border-amber-500/30 bg-amber-500/10 text-foreground">
            <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <AlertTitle className="text-sm font-medium">Session Expired</AlertTitle>
            <AlertDescription className="text-xs text-muted-foreground">
              Your previous session ended. Sign in again to continue managing hub records.
            </AlertDescription>
          </Alert>
        )}

        {setupRequired && (
          <p className="text-sm text-muted-foreground leading-relaxed mb-5">
            No administrator password has been configured yet for this workspace. Create a strong
            password to claim access and start your session.
          </p>
        )}

        {errorMessage && (
          <Alert variant="destructive" className="mb-5">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs leading-relaxed">
              {errorMessage}
              {retryCountdown > 0 && (
                <span className="block mt-1 font-mono tabular-nums">
                  Try again in {formatCountdown(retryCountdown)}
                </span>
              )}
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-password" className="text-sm font-medium text-foreground">
              {setupRequired ? "New Administrator Password" : "Administrator Password"}
            </Label>
            <div className="relative">
              <Input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={setupRequired ? "new-password" : "current-password"}
                placeholder={setupRequired ? "Minimum 12 characters" : "Enter password"}
                disabled={submitting || retryCountdown > 0}
                className="pr-10 bg-background dark:bg-background/60 border-input"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {setupRequired && (
            <>
              <div className="space-y-2">
                <Label htmlFor="admin-password-confirm" className="text-sm font-medium text-foreground">
                  Confirm Password
                </Label>
                <Input
                  id="admin-password-confirm"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  disabled={submitting}
                  className="bg-background dark:bg-background/60 border-input"
                  required
                />
              </div>

              <div className="pt-1 space-y-1.5" aria-live="polite">
                {PASSWORD_RULES.map((rule) => {
                  const passed = rule.test(password);
                  return (
                    <div
                      key={rule.id}
                      className={`flex items-center gap-2 text-xs ${
                        passed
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-muted-foreground"
                      }`}
                    >
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${passed ? "opacity-100" : "opacity-35"}`} />
                      <span>{rule.label}</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <CyberButton
            type="submit"
            variant="primary"
            className="w-full mt-2"
            disabled={submitting || retryCountdown > 0 || (setupRequired && (!allRulesPass || !passwordsMatch))}
          >
            <span>
              {submitting
                ? setupRequired
                  ? "Creating Access..."
                  : "Signing In..."
                : retryCountdown > 0
                  ? `Locked (${formatCountdown(retryCountdown)})`
                  : setupRequired
                    ? "Create Password & Enter"
                    : "Sign In"}
            </span>
            {!submitting && retryCountdown === 0 && <ArrowRight className="w-4 h-4" />}
          </CyberButton>
        </form>

        <div className="mt-6 pt-5 border-t border-border text-xs text-muted-foreground leading-relaxed">
          Protected with HTTP-only expiring sessions, origin checks, and automatic lockout after
          repeated failed attempts.
        </div>
      </div>
    </div>
  );
}
