import { Activity, Sparkles } from "lucide-react";
import { AdminControls } from "@/components/AdminLogin";

interface HeaderProps {
  sessionsCount: number;
  isLive: boolean;
  isMock: boolean;
}

export function Header({ sessionsCount, isLive, isMock }: HeaderProps) {
  return (
    <header className="relative z-10">
      <div className="mx-auto max-w-6xl px-6 pt-10 pb-6 sm:pt-14">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
              <span className="tracking-wide">
                Internal knowledge & demos for the PE team
              </span>
            </div>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              <span className="gradient-text">PE KnowledgeHub</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-400 sm:text-base">
              Capture every demo, knowledge transfer, consultation and
              brainstorm — share recordings the moment they exist.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <AdminControls />

            <div className="inline-flex items-center gap-2 rounded-xl glass px-3 py-2">
              <span className="relative inline-flex h-2 w-2">
                <span
                  className={
                    isLive
                      ? "absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-emerald-400/70"
                      : "hidden"
                  }
                />
                <span
                  className={
                    "relative inline-flex h-2 w-2 rounded-full " +
                    (isLive ? "bg-emerald-400" : "bg-slate-500")
                  }
                />
              </span>
              <span className="text-xs font-medium text-slate-300">
                {isLive ? "Real-time on" : "Real-time off"}
              </span>
              {isMock ? (
                <span className="ml-1 rounded-md border border-amber-400/30 bg-amber-400/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-amber-300">
                  Mock
                </span>
              ) : null}
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl glass px-3 py-2">
              <Activity className="h-4 w-4 text-brand-300" />
              <span className="text-xs font-medium text-slate-300">
                {sessionsCount}{" "}
                <span className="text-slate-500">
                  {sessionsCount === 1 ? "session" : "sessions"}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
