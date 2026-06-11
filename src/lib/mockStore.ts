import type { NewSession, Session, UpdateSession } from "@/types/session";

type Listener = (sessions: Session[]) => void;

function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

const seed: Session[] = [
  {
    id: uuid(),
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    presenter_name: "Maya Chen",
    session_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2)
      .toISOString()
      .slice(0, 10),
    session_type: "Demo",
    topic: "New Agent Mode internals & live tracing",
    recording_url: null,
  },
  {
    id: uuid(),
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
    presenter_name: "Jonah Pereira",
    session_date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1)
      .toISOString()
      .slice(0, 10),
    session_type: "Knowledge Transfer",
    topic: "Background Composer architecture deep dive",
    recording_url: "https://example.com/recordings/bg-composer",
  },
  {
    id: uuid(),
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    presenter_name: "Priya Natarajan",
    session_date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5)
      .toISOString()
      .slice(0, 10),
    session_type: "Brainstorming",
    topic: "Reducing time-to-first-token in long contexts",
    recording_url: null,
  },
];

let state: Session[] = [...seed];
const listeners = new Set<Listener>();

function emit() {
  for (const l of listeners) l([...state]);
}

export const mockStore = {
  list(): Session[] {
    return [...state];
  },
  insert(input: NewSession): Session {
    const row: Session = {
      id: uuid(),
      created_at: new Date().toISOString(),
      recording_url: input.recording_url ?? null,
      presenter_name: input.presenter_name,
      session_date: input.session_date,
      session_type: input.session_type,
      topic: input.topic,
    };
    state = [row, ...state];
    emit();
    return row;
  },
  update(id: string, input: UpdateSession): Session | null {
    let updated: Session | null = null;
    state = state.map((s) => {
      if (s.id !== id) return s;
      updated = {
        ...s,
        presenter_name: input.presenter_name,
        session_date: input.session_date,
        session_type: input.session_type,
        topic: input.topic,
        recording_url: input.recording_url ?? null,
      };
      return updated;
    });
    if (updated) emit();
    return updated;
  },
  delete(id: string): boolean {
    const before = state.length;
    state = state.filter((s) => s.id !== id);
    if (state.length !== before) emit();
    return state.length !== before;
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
