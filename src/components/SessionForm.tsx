import { useState, type FormEvent } from "react";
import {
  Calendar,
  CircleUser,
  Layers,
  PlusCircle,
  Sparkles,
  Type,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldWrapper, Input, Select } from "@/components/ui/Field";
import { SESSION_TYPES, type NewSession, type SessionType } from "@/types/session";
import { todayIso } from "@/lib/utils";

interface SessionFormProps {
  onSubmit: (input: NewSession) => Promise<void>;
}

interface FormState {
  presenter_name: string;
  session_date: string;
  session_type: SessionType;
  topic: string;
}

const initialState: FormState = {
  presenter_name: "",
  session_date: todayIso(),
  session_type: "Demo",
  topic: "",
};

interface FormErrors {
  presenter_name?: string;
  session_date?: string;
  topic?: string;
}

function validate(state: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!state.presenter_name.trim()) errors.presenter_name = "Required";
  if (!state.session_date) errors.session_date = "Pick a date";
  if (!state.topic.trim()) errors.topic = "Give it a topic";
  return errors;
}

export function SessionForm({ onSubmit }: SessionFormProps) {
  const [state, setState] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate(state);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit({
        presenter_name: state.presenter_name.trim(),
        session_date: state.session_date,
        session_type: state.session_type,
        topic: state.topic.trim(),
      });
      setState({ ...initialState, session_date: todayIso() });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Could not save the session"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="relative z-10 mx-auto w-full max-w-6xl px-6">
      <form
        onSubmit={handleSubmit}
        className="ring-gradient relative overflow-hidden rounded-3xl glass-strong p-6 shadow-glow sm:p-8"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-brand-500/10 via-transparent to-fuchsia-500/10"
        />
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-brand-300" />
              Add a session
            </div>
            <h2 className="mt-1 font-display text-xl font-semibold text-slate-100 sm:text-2xl">
              Share what you&apos;re presenting next.
            </h2>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FieldWrapper
            label="Presenter"
            htmlFor="presenter_name"
            icon={<CircleUser className="h-3.5 w-3.5" />}
            error={errors.presenter_name}
          >
            <Input
              id="presenter_name"
              placeholder="e.g. Maya Chen"
              value={state.presenter_name}
              onChange={(e) =>
                setState((s) => ({ ...s, presenter_name: e.target.value }))
              }
              invalid={Boolean(errors.presenter_name)}
              autoComplete="off"
            />
          </FieldWrapper>

          <FieldWrapper
            label="Date"
            htmlFor="session_date"
            icon={<Calendar className="h-3.5 w-3.5" />}
            error={errors.session_date}
          >
            <Input
              id="session_date"
              type="date"
              value={state.session_date}
              onChange={(e) =>
                setState((s) => ({ ...s, session_date: e.target.value }))
              }
              invalid={Boolean(errors.session_date)}
            />
          </FieldWrapper>

          <FieldWrapper
            label="Session type"
            htmlFor="session_type"
            icon={<Layers className="h-3.5 w-3.5" />}
          >
            <Select
              id="session_type"
              value={state.session_type}
              onChange={(e) =>
                setState((s) => ({
                  ...s,
                  session_type: e.target.value as SessionType,
                }))
              }
            >
              {SESSION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </FieldWrapper>

          <FieldWrapper
            label="Topic"
            htmlFor="topic"
            icon={<Type className="h-3.5 w-3.5" />}
            error={errors.topic}
          >
            <Input
              id="topic"
              placeholder="What will you cover?"
              value={state.topic}
              onChange={(e) =>
                setState((s) => ({ ...s, topic: e.target.value }))
              }
              invalid={Boolean(errors.topic)}
              autoComplete="off"
            />
          </FieldWrapper>
        </div>

        <div className="mt-6 flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Anyone with the link can post. Be kind, be specific, link the
            recording later.
          </p>
          <Button
            type="submit"
            size="lg"
            loading={submitting}
            leftIcon={<PlusCircle className="h-4 w-4" />}
            className="w-full sm:w-auto"
          >
            {submitting ? "Adding…" : "Add Session"}
          </Button>
        </div>

        {submitError ? (
          <p className="mt-3 text-sm text-rose-300/90">{submitError}</p>
        ) : null}
      </form>
    </section>
  );
}
