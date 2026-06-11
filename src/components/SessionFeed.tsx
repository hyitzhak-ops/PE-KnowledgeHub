import { useMemo, useRef } from "react";
import { CalendarRange, Inbox } from "lucide-react";
import type { Session, UpdateSession } from "@/types/session";
import { SessionCard } from "@/components/SessionCard";
import { formatSessionDate, relativeDate } from "@/lib/utils";

interface SessionFeedProps {
  sessions: Session[];
  loading: boolean;
  error: string | null;
  isAdmin: boolean;
  onUpdate: (id: string, input: UpdateSession) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

interface DateGroup {
  date: string;
  rows: Session[];
}

function groupByDate(rows: Session[]): DateGroup[] {
  const map = new Map<string, Session[]>();
  for (const r of rows) {
    const list = map.get(r.session_date) ?? [];
    list.push(r);
    map.set(r.session_date, list);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, items]) => ({ date, rows: items }));
}

export function SessionFeed({
  sessions,
  loading,
  error,
  isAdmin,
  onUpdate,
  onDelete,
}: SessionFeedProps) {
  const seenIdsRef = useRef<Set<string>>(new Set());
  const groups = useMemo(() => groupByDate(sessions), [sessions]);

  const isNewMap = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const s of sessions) {
      map.set(s.id, !seenIdsRef.current.has(s.id));
    }
    return map;
  }, [sessions]);

  for (const s of sessions) seenIdsRef.current.add(s.id);

  return (
    <section className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-20 pt-10">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-400">
            <CalendarRange className="h-3.5 w-3.5 text-brand-300" />
            The Hub feed
          </div>
          <h2 className="mt-1 font-display text-xl font-semibold text-slate-100 sm:text-2xl">
            Upcoming &amp; past sessions
          </h2>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      {loading && sessions.length === 0 ? (
        <SkeletonList />
      ) : sessions.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="flex flex-col gap-8">
          {groups.map((group) => (
            <div key={group.date} className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                <span className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                  {formatSessionDate(group.date)}
                  {relativeDate(group.date) ? (
                    <span className="ml-2 text-slate-500">
                      · {relativeDate(group.date)}
                    </span>
                  ) : null}
                </span>
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              </div>
              <div className="flex flex-col gap-3">
                {group.rows.map((s) => (
                  <SessionCard
                    key={s.id}
                    session={s}
                    isAdmin={isAdmin}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                    isNew={isNewMap.get(s.id) === true}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function SkeletonList() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="h-24 overflow-hidden rounded-2xl glass relative"
        >
          <div
            className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/5 to-transparent"
            style={{ backgroundSize: "200% 100%" }}
          />
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl glass p-12 text-center">
      <div className="rounded-2xl bg-gradient-to-br from-brand-500/20 to-fuchsia-500/20 p-3">
        <Inbox className="h-6 w-6 text-brand-200" />
      </div>
      <h3 className="font-display text-lg font-semibold text-slate-100">
        Nothing here yet
      </h3>
      <p className="max-w-sm text-sm text-slate-400">
        Be the first to add a session. Demos, KTs, consultations or a wild
        brainstorm — they all belong here.
      </p>
    </div>
  );
}
