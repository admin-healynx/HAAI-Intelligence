"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

interface TopbarProps {
  onPreview?: () => void;
  templateName?: string;
  templateAccent?: string;
}

export function Topbar({ onPreview, templateName, templateAccent = "var(--accent)" }: TopbarProps) {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <header style={{
      height: 54, borderBottom: "1px solid var(--border)",
      display: "flex", alignItems: "center", padding: "0 24px", gap: 12,
      background: "var(--surface)", flexShrink: 0,
    }}>
      <span style={{ fontSize: 13, color: "var(--muted)" }}>
        Welcome back, <span style={{ color: "var(--text)", fontWeight: 700 }}>{firstName} 👋</span>
      </span>

      {templateName && (
        <div style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "3px 10px",
          background: `${templateAccent}18`,
          borderRadius: 20,
        }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: templateAccent }} />
          <span style={{ fontSize: 11, color: templateAccent, fontWeight: 700 }}>{templateName}</span>
        </div>
      )}

      <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
        <Link href="/dashboard/templates">
          <button className="btn-ghost" style={{ fontSize: 12, padding: "6px 14px" }}>
            🎨 Templates
          </button>
        </Link>

        <button className="btn-ghost" style={{ fontSize: 12, padding: "6px 14px" }}>
          🔗 Share
        </button>

        {onPreview && (
          <button onClick={onPreview} style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "6px 14px", fontSize: 12, fontWeight: 700,
            background: "transparent",
            border: `1px solid ${templateAccent}55`,
            borderRadius: 10, cursor: "pointer",
            color: templateAccent,
            fontFamily: "var(--font-nunito)",
            transition: "all 0.2s",
          }}
            onMouseEnter={e => (e.currentTarget.style.background = `${templateAccent}12`)}
            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
          >
            <div className="glow-dot" style={{ width: 7, height: 7 }} />
            Live Preview
          </button>
        )}

        <button className="btn-primary" style={{ fontSize: 12, padding: "6px 16px" }}>
          ⬇ Download
        </button>
      </div>
    </header>
  );
}
