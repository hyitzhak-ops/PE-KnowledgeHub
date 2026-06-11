import { useEffect, useState } from "react";
import {
  Calendar,
  CircleUser,
  Layers,
  Link2,
  PlayCircle,
  Trash2,
  Type,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FieldWrapper, Input, Select } from "@/components/ui/Field";
import {
  sessionToFields,
  validateSessionFields,
  type SessionFieldErrors,
  type SessionFields,
} from "@/lib/sessionValidation";
import {
  cn,
  formatSessionDate,
  initials,
  relativeDate,
  sessionTypeStyle,
} from "@/lib/utils";
import {
  SESSION_TYPES,
  type Session,
  type SessionType,
  type UpdateSession,
} from "@/types/session";

interface SessionCardProps {
  session: Session;
  isAdmin: boolean;
  onUpdate: (id: string, input: UpdateSession) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  isNew?: boolean;
}

type CardMode = "view" | "edit" | "confirmDelete";

export function SessionCard({
  session,
  isAdmin,
  onUpdate,
  onDelete,
  isNew,
}: SessionCardProps) {
  const [mode, setMode] = useState<CardMode>("view");
  const [draft, setDraft] = useState<SessionFields>(() =>
    sessionToFields(session)
  );
  const [errors, setErrors] = useState<SessionFieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const style = sessionTypeStyle(session.session_type);
  const relative = relativeDate(session.session_date);

  useEffect(() => {
    if (!isAdmin && mode !== "view") setMode("view");
  }, [isAdmin, mode]);

  useEffect(() => {
    if (mode === "view") {
      setDraft(sessionToFields(session));
      setErrors({});
      setActionError(null);
    }
  }, [session, mode]);

  function startEdit() {
    setDraft(sessionToFields(session));
    setErrors({});
    setActionError(null);
    setMode("edit");
  }

  function cancelEdit() {
    setDraft(sessionToFields(session));
    setErrors({});
    setActionError(null);
    setMode("view");
  }

  async function saveEdit() {
    const found = validateSessionFields(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setActionError(null);
    try {
      const trimmedUrl = draft.recording_url?.trim() ?? "";
      await onUpdate(session.id, {
        presenter_name: draft.presenter_name.trim(),
        session_date: draft.session_date,
        session_type: draft.session_type,
        topic: draft.topic.trim(),
        recording_url: trimmedUrl === "" ? null : trimmedUrl,
      });
      setMode("view");
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not save changes");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    setActionError(null);
    try {
      await onDelete(session.id);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not delete session");
      setDeleting(false);
    }
  }

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-2xl glass p-5 transition-all duration-300",
        "hover:-translate-y-0.5 hover:border-white/20 hover:shadow-glow",
        mode === "edit" && "ring-1 ring-brand-400/30",
        isNew && mode === "view" && "animate-fade-in-up"
      )}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute -inset-px -z-10 rounded-2xl bg-gradient-to-br opacity-0 transition-opacity duration-300 group-hover:opacity-100",
          style.glow
        )}
      />

      {mode === "edit" ? (
        <EditForm
          draft={draft}
          errors={errors}
          saving={saving}
          actionError={actionError}
          onChange={setDraft}
          onSave={saveEdit}
          onCancel={cancelEdit}
        />
      ) : mode === "confirmDelete" ? (
        <DeleteConfirm
          topic={session.topic}
          deleting={deleting}
          actionError={actionError}
          onConfirm={confirmDelete}
          onCancel={() => {
            setActionError(null);
            setMode("view");
          }}
        />
      ) : (
        <ViewContent
          session={session}
          style={style}
          relative={relative}
          isAdmin={isAdmin}
          onEdit={startEdit}
          onDelete={() => {
            setActionError(null);
            setMode("confirmDelete");
          }}
        />
      )}
    </article>
  );
}

interface ViewContentProps {
  session: Session;
  style: ReturnType<typeof sessionTypeStyle>;
  relative: string;
  isAdmin: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

function ViewContent({
  session,
  style,
  relative,
  isAdmin,
  onEdit,
  onDelete,
}: ViewContentProps) {
  return (
    <div className="flex flex-col gap-4">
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
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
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

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {session.recording_url ? (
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
          ) : null}
          {isAdmin ? (
            <>
              <Button variant="outline" size="sm" onClick={onEdit}>
                Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onDelete}
                className="text-rose-300 hover:bg-rose-500/10 hover:text-rose-200"
                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              >
                Delete
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

interface EditFormProps {
  draft: SessionFields;
  errors: SessionFieldErrors;
  saving: boolean;
  actionError: string | null;
  onChange: (next: SessionFields) => void;
  onSave: () => void;
  onCancel: () => void;
}

function EditForm({
  draft,
  errors,
  saving,
  actionError,
  onChange,
  onSave,
  onCancel,
}: EditFormProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-base font-semibold text-slate-100">
          Edit session
        </h3>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
          <Button size="sm" loading={saving} onClick={onSave}>
            Save changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <FieldWrapper
          label="Presenter"
          htmlFor={`edit-presenter-${draft.topic}`}
          icon={<CircleUser className="h-3.5 w-3.5" />}
          error={errors.presenter_name}
        >
          <Input
            id={`edit-presenter-${draft.topic}`}
            value={draft.presenter_name}
            onChange={(e) =>
              onChange({ ...draft, presenter_name: e.target.value })
            }
            invalid={Boolean(errors.presenter_name)}
          />
        </FieldWrapper>

        <FieldWrapper
          label="Date"
          htmlFor={`edit-date-${draft.topic}`}
          icon={<Calendar className="h-3.5 w-3.5" />}
          error={errors.session_date}
        >
          <Input
            id={`edit-date-${draft.topic}`}
            type="date"
            value={draft.session_date}
            onChange={(e) =>
              onChange({ ...draft, session_date: e.target.value })
            }
            invalid={Boolean(errors.session_date)}
          />
        </FieldWrapper>

        <FieldWrapper
          label="Session type"
          htmlFor={`edit-type-${draft.topic}`}
          icon={<Layers className="h-3.5 w-3.5" />}
        >
          <Select
            id={`edit-type-${draft.topic}`}
            value={draft.session_type}
            onChange={(e) =>
              onChange({
                ...draft,
                session_type: e.target.value as SessionType,
              })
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
          htmlFor={`edit-topic-${draft.topic}`}
          icon={<Type className="h-3.5 w-3.5" />}
          error={errors.topic}
          className="sm:col-span-2 lg:col-span-3"
        >
          <Input
            id={`edit-topic-${draft.topic}`}
            value={draft.topic}
            onChange={(e) => onChange({ ...draft, topic: e.target.value })}
            invalid={Boolean(errors.topic)}
          />
        </FieldWrapper>

        <FieldWrapper
          label="Recording link"
          htmlFor={`edit-recording-${draft.topic}`}
          icon={<Link2 className="h-3.5 w-3.5" />}
          error={errors.recording_url}
          hint="Optional — leave blank to remove"
          className="sm:col-span-2 lg:col-span-3"
        >
          <Input
            id={`edit-recording-${draft.topic}`}
            placeholder="https://…"
            value={draft.recording_url ?? ""}
            onChange={(e) =>
              onChange({ ...draft, recording_url: e.target.value })
            }
            invalid={Boolean(errors.recording_url)}
          />
        </FieldWrapper>
      </div>

      {actionError ? (
        <p className="text-xs text-rose-300/90">{actionError}</p>
      ) : null}
    </div>
  );
}

interface DeleteConfirmProps {
  topic: string;
  deleting: boolean;
  actionError: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

function DeleteConfirm({
  topic,
  deleting,
  actionError,
  onConfirm,
  onCancel,
}: DeleteConfirmProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-rose-200">Delete this session?</p>
        <p className="mt-1 text-sm text-slate-400">
          &ldquo;{topic}&rdquo; will be removed permanently.
        </p>
        {actionError ? (
          <p className="mt-2 text-xs text-rose-300/90">{actionError}</p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onCancel} disabled={deleting}>
          Cancel
        </Button>
        <Button
          size="sm"
          loading={deleting}
          onClick={onConfirm}
          className="bg-rose-600 from-rose-600 via-rose-600 to-rose-700 hover:from-rose-500 hover:via-rose-500 hover:to-rose-600"
        >
          Delete
        </Button>
      </div>
    </div>
  );
}
