import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { SessionType } from "@/types/session";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatSessionDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function relativeDate(iso: string): string {
  const target = new Date(iso);
  if (Number.isNaN(target.getTime())) return "";
  const now = new Date();
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round(
    (startOfDay(target) - startOfDay(now)) / (1000 * 60 * 60 * 24)
  );
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays === -1) return "Yesterday";
  if (diffDays > 1 && diffDays < 7) return `In ${diffDays} days`;
  if (diffDays < -1 && diffDays > -7) return `${-diffDays} days ago`;
  return "";
}

export function todayIso(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function isValidUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

interface SessionTypeStyle {
  badge: string;
  dot: string;
  glow: string;
}

const SESSION_TYPE_STYLES: Record<SessionType, SessionTypeStyle> = {
  Demo: {
    badge:
      "bg-sky-500/15 text-sky-300 border-sky-400/30 shadow-[0_0_24px_-12px_rgba(56,189,248,0.8)]",
    dot: "bg-sky-400",
    glow: "from-sky-500/20 via-transparent to-transparent",
  },
  "Knowledge Transfer": {
    badge:
      "bg-emerald-500/15 text-emerald-300 border-emerald-400/30 shadow-[0_0_24px_-12px_rgba(52,211,153,0.8)]",
    dot: "bg-emerald-400",
    glow: "from-emerald-500/20 via-transparent to-transparent",
  },
  Consultation: {
    badge:
      "bg-amber-500/15 text-amber-300 border-amber-400/30 shadow-[0_0_24px_-12px_rgba(251,191,36,0.8)]",
    dot: "bg-amber-400",
    glow: "from-amber-500/20 via-transparent to-transparent",
  },
  Brainstorming: {
    badge:
      "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/30 shadow-[0_0_24px_-12px_rgba(232,121,249,0.8)]",
    dot: "bg-fuchsia-400",
    glow: "from-fuchsia-500/20 via-transparent to-transparent",
  },
};

export function sessionTypeStyle(type: SessionType): SessionTypeStyle {
  return SESSION_TYPE_STYLES[type];
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}
