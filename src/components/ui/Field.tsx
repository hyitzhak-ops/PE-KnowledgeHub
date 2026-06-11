import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

interface FieldWrapperProps {
  label: string;
  hint?: string;
  error?: string;
  icon?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}

export function FieldWrapper({
  label,
  hint,
  error,
  icon,
  htmlFor,
  children,
  className,
}: FieldWrapperProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400 flex items-center gap-2"
      >
        {icon ? <span className="text-slate-500">{icon}</span> : null}
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-rose-300/90">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

const inputBase =
  "w-full h-11 rounded-xl bg-white/[0.04] border border-white/10 px-3.5 text-[15px] text-slate-100 placeholder:text-slate-500 " +
  "transition-all duration-200 outline-none " +
  "hover:border-white/20 " +
  "focus:border-brand-400/60 focus:bg-white/[0.06] focus:shadow-[0_0_0_4px_rgba(99,102,241,0.18)]";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid, ...rest },
  ref
) {
  return (
    <input
      ref={ref}
      className={cn(
        inputBase,
        invalid && "border-rose-400/60 focus:border-rose-400 focus:shadow-[0_0_0_4px_rgba(244,63,94,0.18)]",
        className
      )}
      {...rest}
    />
  );
});

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ className, invalid, children, ...rest }, ref) {
    return (
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            inputBase,
            "appearance-none pr-10 bg-no-repeat",
            "[&>option]:bg-ink-900 [&>option]:text-slate-100",
            invalid &&
              "border-rose-400/60 focus:border-rose-400 focus:shadow-[0_0_0_4px_rgba(244,63,94,0.18)]",
            className
          )}
          {...rest}
        >
          {children}
        </select>
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path
            d="M6 8l4 4 4-4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }
);
