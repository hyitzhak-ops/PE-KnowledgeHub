import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { LogOut, ShieldCheck, X } from "lucide-react";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";

export function AdminControls() {
  const { isAdmin, loading, login, logout } = useAdminAuth();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const result = await login(password);
    setSubmitting(false);
    if (result.ok) {
      setPassword("");
      setOpen(false);
      return;
    }
    setError(result.error ?? "Login failed.");
  }

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (loading) {
    return (
      <div className="inline-flex items-center gap-2 rounded-xl glass px-3 py-2">
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/20 border-t-white/70" />
        <span className="text-xs text-slate-400">Checking access…</span>
      </div>
    );
  }

  if (isAdmin) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2">
          <ShieldCheck className="h-4 w-4 text-emerald-300" />
          <span className="text-xs font-medium text-emerald-200">Admin mode</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void logout()}
          leftIcon={<LogOut className="h-3.5 w-3.5" />}
        >
          Log out
        </Button>
      </div>
    );
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
      >
        Admin login
      </Button>

      {open
        ? createPortal(
            <div
              className="fixed inset-0 z-[200] flex items-center justify-center bg-ink-950/70 p-4 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-login-title"
              onClick={() => setOpen(false)}
            >
              <div
                className="ring-gradient relative z-[201] w-full max-w-md rounded-2xl glass-strong p-6 shadow-glow"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                      Admin access
                    </p>
                    <h2
                      id="admin-login-title"
                      className="mt-1 font-display text-xl font-semibold text-slate-100"
                    >
                      Enter admin password
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Editing and deleting sessions is restricted to admins.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
                    aria-label="Close"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <Input
                    type="password"
                    placeholder="Admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoFocus
                    autoComplete="current-password"
                  />
                  {error ? (
                    <p className="text-sm text-rose-300/90">{error}</p>
                  ) : null}
                  <Button
                    type="submit"
                    className="w-full"
                    loading={submitting}
                    disabled={!password.trim()}
                  >
                    Unlock editing
                  </Button>
                </form>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
