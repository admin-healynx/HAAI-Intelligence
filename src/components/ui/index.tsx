"use client";
import { forwardRef } from "react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary"|"ghost"|"danger"; loading?: boolean }>(
  ({ variant = "primary", loading, children, disabled, style, ...props }, ref) => (
    <button ref={ref} className={variant === "primary" ? "btn-primary" : variant === "danger" ? "btn-danger" : "btn-ghost"} disabled={disabled || loading} style={style} {...props}>
      {loading && <Spinner size={13} />}
      {children}
    </button>
  )
);
Button.displayName = "Button";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }>(
  ({ label, error, ...props }, ref) => (
    <div style={{ width: "100%" }}>
      {label && <label style={{ display: "block", fontSize: 10, fontWeight: 800, color: "var(--muted)", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>}
      <input ref={ref} style={{ borderColor: error ? "var(--rose)" : undefined }} {...props} />
      {error && <p style={{ marginTop: 4, fontSize: 11, color: "var(--rose)" }}>{error}</p>}
    </div>
  )
);
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }>(
  ({ label, ...props }, ref) => (
    <div style={{ width: "100%" }}>
      {label && <label style={{ display: "block", fontSize: 10, fontWeight: 800, color: "var(--muted)", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>}
      <textarea ref={ref} {...props} />
    </div>
  )
);
Textarea.displayName = "Textarea";

export function Card({ children, className = "", hover = false, style }: { children: React.ReactNode; className?: string; hover?: boolean; style?: React.CSSProperties }) {
  return <div className={`card${hover ? " card-hover" : ""}${className ? " " + className : ""}`} style={style}>{children}</div>;
}

export function Badge({ children, color = "blue" }: { children: React.ReactNode; color?: "blue"|"teal"|"gold"|"rose"|"gray" }) {
  const map = { blue: ["var(--accent-soft)","var(--accent)"], teal: ["var(--teal-soft)","var(--teal)"], gold: ["var(--gold-soft)","var(--gold)"], rose: ["var(--rose-soft)","var(--rose)"], gray: ["rgba(107,116,144,0.15)","var(--muted)"] };
  const [bg, col] = map[color];
  return <span className="tag" style={{ background: bg, color: col }}>{children}</span>;
}

export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ animation: "spin .8s linear infinite", flexShrink: 0 }}>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity=".2" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function SectionHeader({ icon, title, badge, action }: { icon: React.ReactNode; title: string; badge?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
      <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--accent-soft)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{icon}</div>
      <span className="font-display" style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>{title}</span>
      {badge}
      {action && <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>{action}</div>}
    </div>
  );
}

export function Skeleton({ style }: { style?: React.CSSProperties }) {
  return <div className="ai-shimmer" style={style} />;
}

export function EmptyState({ icon, title, description, action }: { icon: React.ReactNode; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "36px 20px", gap: 10, textAlign: "center" }}>
      <div style={{ fontSize: 32, color: "var(--dim)" }}>{icon}</div>
      <p style={{ fontSize: 13, fontWeight: 700, color: "var(--muted)" }}>{title}</p>
      {description && <p style={{ fontSize: 12, color: "var(--dim)", maxWidth: 260, lineHeight: 1.6 }}>{description}</p>}
      {action}
    </div>
  );
}

export function Toggle({ on, onToggle, label, description }: { on: boolean; onToggle: () => void; label: string; description?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: "var(--surface-hi)", borderRadius: 12, marginBottom: 8 }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>{label}</div>
        {description && <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 3 }}>{description}</div>}
      </div>
      <div onClick={onToggle} className={`toggle-track${on ? " on" : ""}`}><div className="toggle-thumb" /></div>
    </div>
  );
}
