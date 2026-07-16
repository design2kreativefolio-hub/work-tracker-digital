"use client";

import { InputHTMLAttributes, LabelHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Card({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <div id={id} className={`rounded-2xl border border-border bg-surface p-6 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-4 text-lg font-semibold text-primary-600">{children}</h2>;
}

export function FormLabel({ children, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      {...props}
      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-gray-500"
    >
      {children}
    </label>
  );
}

const fieldClasses =
  "w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-primary-600 shadow-sm transition focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100 disabled:opacity-50";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${fieldClasses} ${props.className ?? ""}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${fieldClasses} min-h-[42px] resize-y ${props.className ?? ""}`} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${fieldClasses} ${props.className ?? ""}`} />;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <FormLabel>{label}</FormLabel>
      {children}
    </div>
  );
}

export function FormSubtitle({ children }: { children: ReactNode }) {
  return (
    <div className="mb-3 mt-5 border-t border-border pt-4 text-[11px] font-bold uppercase tracking-wider text-accent-500 first:mt-0 first:border-t-0 first:pt-0">
      {children}
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger" | "ghost";
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const base = "inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
  const variants: Record<string, string> = {
    primary: "bg-primary-600 text-white hover:bg-primary-700 shadow-sm",
    secondary: "border border-primary-600 text-primary-600 hover:bg-primary-50",
    danger: "border border-rose-200 text-rose-600 hover:bg-rose-50",
    ghost: "text-primary-600 hover:bg-primary-50",
  };
  return (
    <button {...props} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}

export function Badge({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${className}`}>
      {children}
    </span>
  );
}

export type StatTone = "primary" | "accent" | "emerald" | "rose" | "gray";

const STAT_TONE_CLASSES: Record<StatTone, string> = {
  primary: "bg-primary-50 text-primary-600",
  accent: "bg-accent-50 text-accent-600",
  emerald: "bg-emerald-50 text-emerald-600",
  rose: "bg-rose-50 text-rose-600",
  gray: "bg-gray-100 text-gray-500",
};

export function StatCard({
  value,
  label,
  tone = "primary",
  icon: Icon,
  sublabel,
}: {
  value: ReactNode;
  label: string;
  tone?: StatTone;
  icon?: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  sublabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
      {Icon && (
        <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${STAT_TONE_CLASSES[tone]}`}>
          <Icon size={20} strokeWidth={2} />
        </div>
      )}
      <div className="text-2xl font-bold text-primary-600">{value}</div>
      <div className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-gray-500">{label}</div>
      {sublabel && <div className="mt-1 text-[11px] text-gray-400">{sublabel}</div>}
    </div>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return <div className="py-8 text-center text-sm italic text-gray-400">{children}</div>;
}

export function TableScroll({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className={`scrollbar-thin mt-4 max-h-[440px] overflow-auto rounded-xl border border-border ${wide ? "" : ""}`}>
      {children}
    </div>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}
