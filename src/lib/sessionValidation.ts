import type { SessionType } from "@/types/session";
import { isValidUrl } from "@/lib/utils";

export interface SessionFields {
  presenter_name: string;
  session_date: string;
  session_type: SessionType;
  topic: string;
  recording_url?: string;
}

export interface SessionFieldErrors {
  presenter_name?: string;
  session_date?: string;
  topic?: string;
  recording_url?: string;
}

export function validateSessionFields(
  fields: SessionFields
): SessionFieldErrors {
  const errors: SessionFieldErrors = {};
  if (!fields.presenter_name.trim()) errors.presenter_name = "Required";
  if (!fields.session_date) errors.session_date = "Pick a date";
  if (!fields.topic.trim()) errors.topic = "Give it a topic";
  const url = fields.recording_url?.trim() ?? "";
  if (url && !isValidUrl(url)) errors.recording_url = "Enter a valid http(s) URL";
  return errors;
}

export function sessionToFields(session: {
  presenter_name: string;
  session_date: string;
  session_type: SessionType;
  topic: string;
  recording_url: string | null;
}): SessionFields {
  return {
    presenter_name: session.presenter_name,
    session_date: session.session_date,
    session_type: session.session_type,
    topic: session.topic,
    recording_url: session.recording_url ?? "",
  };
}
