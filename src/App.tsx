import { useCallback } from "react";
import { Header } from "@/components/Header";
import { SessionForm } from "@/components/SessionForm";
import { SessionFeed } from "@/components/SessionFeed";
import { useSessions } from "@/hooks/useSessions";
import type { NewSession } from "@/types/session";

export default function App() {
  const {
    sessions,
    loading,
    error,
    isMock,
    addSession,
    updateSession,
    deleteSession,
  } = useSessions();

  const handleAdd = useCallback(
    async (input: NewSession) => {
      await addSession(input);
    },
    [addSession]
  );

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Header
        sessionsCount={sessions.length}
        isLive={!loading}
        isMock={isMock}
      />
      <main className="relative z-10 flex flex-col gap-10">
        <SessionForm onSubmit={handleAdd} />
        <SessionFeed
          sessions={sessions}
          loading={loading}
          error={error}
          onUpdate={updateSession}
          onDelete={deleteSession}
        />
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-10">
        <div className="border-t border-white/5 pt-6 text-center text-xs text-slate-500">
          PE KnowledgeHub · share early, share often.
        </div>
      </footer>
    </div>
  );
}
