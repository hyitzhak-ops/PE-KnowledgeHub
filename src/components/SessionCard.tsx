import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  Link2,
  PlayCircle,
  Pencil,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import type { Session } from "@/types/session";
import {
  cn,
  formatSessionDate,
  initials,
  isValidUrl,
  relativeDate,
  sessionTypeStyle,
} from "@/lib/utils";

interface SessionCardProps {
  session: Session;
  onUpdateRecording: (id: string, url: string | null) => Promise<void>;
  isNew?: boolean;
}

export function SessionCard({
  session,
  onUpdateRecording,
  isNew,
}: SessionCardProps) {
  const [editing, setEditing] = useState(false);
  const [draftUrl, setDraftUrl] = useState(session.recording_url ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const style = sessionTypeStyle(session.session_type);
  const relative = relativeDate(session.session_date);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  useEffect(() => {
    setDraftUrl(session.recording_url ?? "");
  }, [session.recording_url]);

  async function save() {
    const trimmed = draftUrl.trim();
    if (trimmed && !isValidUrl(trimmed)) {
      setError("Please enter a valid http(s) URL");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onUpdateRecording(session.id, trimmed === "" ? null : trimmed);
      setEditing(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save link");
    } finally {
      setSaving(false);
    }
  }

  function cancel() {
    setDraftUrl(session.recording_url ?? "");
    setError(null);
    setEditing(false);
  }

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-2xl glass p-5 transition-all duration-300",
        "hover:-translate-y-0.5 hover:border-white/20 hover:shadow-glow",
        isNew && "animate-fade-in-up"
      )}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute -inset-px -z-10 rounded-2xl bg-gradient-to-br opacity-0 transition-opacity duration-300 group-hover:opacity-100",
          style.glow
        )}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/80 to-fuchsia-500/80 text-sm font-semibold text-white shadow-glow">
            {initials(session.presenter_name)}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-semibold text-slate-100 sm:text-lg">
                {session.topic}
              </h3>
              <Badge className={style.badge} dotClassName={style.dot}>
                {session.session_type}
              </Badge>
            </div>
            <p className="mt-0.5 text-sm text-slate-400">
              <span className="text-slate-300">{session.presenter_name}</span>
              <span className="mx-1.5 text-slate-600">·</span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-slate-500" />
                {formatSessionDate(session.session_date)}
              </span>
              {relative ? (
                <span className="ml-2 rounded-md bg-white/5 px-1.5 py-0.5 text-[11px] uppercase tracking-wider text-slate-400">
                  {relative}
                </span>
              ) : null}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {!editing ? (
            session.recording_url ? (
              <>
                <a
                  href={session.recording_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-sm font-semibold text-emerald-200",
                    "transition-all duration-200 hover:-translate-y-px hover:bg-emerald-500/20 hover:shadow-[0_10px_30px_-10px_rgba(16,185,129,0.5)]"
                  )}
                >
                  <PlayCircle className="h-4 w-4" />
                  Watch recording
                </a>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Edit recording link"
                  onClick={() => setEditing(true)}
                  leftIcon={<Pencil className="h-3.5 w-3.5" />}
                >
                  Edit
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Link2 className="h-4 w-4" />}
                onClick={() => setEditing(true)}
              >
                Add recording link
              </Button>
            )
          ) : (
            <div className="flex w-full max-w-md items-center gap-2 sm:w-[28rem]">
              <Input
                ref={inputRef}
                placeholder="https://…"
                value={draftUrl}
                onChange={(e) => setDraftUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void save();
                  } else if (e.key === "Escape") {
                    cancel();
                  }
                }}
                invalid={Boolean(error)}
                className="h-10 flex-1"
              />
              <Button
                variant="primary"
                size="sm"
                loading={saving}
                onClick={save}
                aria-label="Save recording link"
                leftIcon={<Check className="h-3.5 w-3.5" />}
              >
                Save
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={cancel}
                aria-label="Cancel editing"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {editing && error ? (
        <p className="mt-2 text-xs text-rose-300/90">{error}</p>
      ) : null}
    </article>
  );
}
