export const SESSION_TYPES = [
  "Demo",
  "Knowledge Transfer",
  "Consultation",
  "Brainstorming",
] as const;

export type SessionType = (typeof SESSION_TYPES)[number];

export interface Session {
  id: string;
  created_at: string;
  presenter_name: string;
  session_date: string;
  session_type: SessionType;
  topic: string;
  recording_url: string | null;
}

export type NewSession = Omit<Session, "id" | "created_at" | "recording_url"> & {
  recording_url?: string | null;
};

export type UpdateSession = NewSession;
