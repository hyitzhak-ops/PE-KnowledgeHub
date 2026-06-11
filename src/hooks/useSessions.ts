import { useCallback, useEffect, useState } from "react";
import {
  isSupabaseConfigured,
  SESSIONS_TABLE,
  supabase,
} from "@/lib/supabase";
import { mockStore } from "@/lib/mockStore";
import type { NewSession, Session } from "@/types/session";

interface UseSessionsResult {
  sessions: Session[];
  loading: boolean;
  error: string | null;
  isMock: boolean;
  addSession: (input: NewSession) => Promise<Session>;
  updateRecording: (id: string, url: string | null) => Promise<void>;
}

function sortSessions(rows: Session[]): Session[] {
  return [...rows].sort((a, b) => {
    const byDate = b.session_date.localeCompare(a.session_date);
    if (byDate !== 0) return byDate;
    return b.created_at.localeCompare(a.created_at);
  });
}

export function useSessions(): UseSessionsResult {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMock = !isSupabaseConfigured || supabase === null;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        if (isMock) {
          if (!cancelled) setSessions(sortSessions(mockStore.list()));
        } else {
          const { data, error: qErr } = await supabase!
            .from(SESSIONS_TABLE)
            .select("*")
            .order("session_date", { ascending: false })
            .order("created_at", { ascending: false });
          if (qErr) throw qErr;
          if (!cancelled) setSessions(sortSessions((data ?? []) as Session[]));
        }
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Failed to load sessions");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    if (isMock) {
      const unsub = mockStore.subscribe((rows) =>
        setSessions(sortSessions(rows))
      );
      return () => {
        cancelled = true;
        unsub();
      };
    }

    const channel = supabase!
      .channel("public:sessions")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: SESSIONS_TABLE },
        (payload) => {
          setSessions((current) => {
            const next = [...current];
            if (payload.eventType === "INSERT") {
              const row = payload.new as Session;
              if (!next.find((s) => s.id === row.id)) next.unshift(row);
            } else if (payload.eventType === "UPDATE") {
              const row = payload.new as Session;
              const idx = next.findIndex((s) => s.id === row.id);
              if (idx >= 0) next[idx] = row;
              else next.unshift(row);
            } else if (payload.eventType === "DELETE") {
              const row = payload.old as Session;
              return next.filter((s) => s.id !== row.id);
            }
            return sortSessions(next);
          });
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase!.removeChannel(channel);
    };
  }, [isMock]);

  const addSession = useCallback(
    async (input: NewSession): Promise<Session> => {
      if (isMock) {
        return mockStore.insert(input);
      }
      const { data, error: insertErr } = await supabase!
        .from(SESSIONS_TABLE)
        .insert({
          presenter_name: input.presenter_name,
          session_date: input.session_date,
          session_type: input.session_type,
          topic: input.topic,
          recording_url: input.recording_url ?? null,
        })
        .select()
        .single();
      if (insertErr) throw insertErr;
      const row = data as Session;
      setSessions((current) => {
        if (current.some((s) => s.id === row.id)) return current;
        return sortSessions([row, ...current]);
      });
      return row;
    },
    [isMock]
  );

  const updateRecording = useCallback(
    async (id: string, url: string | null): Promise<void> => {
      if (isMock) {
        mockStore.updateRecording(id, url);
        return;
      }
      const { error: updateErr } = await supabase!
        .from(SESSIONS_TABLE)
        .update({ recording_url: url })
        .eq("id", id);
      if (updateErr) throw updateErr;
      setSessions((current) =>
        current.map((s) => (s.id === id ? { ...s, recording_url: url } : s))
      );
    },
    [isMock]
  );

  return { sessions, loading, error, isMock, addSession, updateRecording };
}
