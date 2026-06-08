"use client";
import { useState } from "react";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { Spinner } from "@/components/ui";

export function ProfileHeader() {
  const { user } = useAuth();
  const { profile, isLoading, updateBasicInfo } = useProfile();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", role: "", location: "", linkedin: "" });

  const name = user?.name ?? "";
  const initials = name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase() || "??";

  if (isLoading) return (
    <div className="card" style={{ padding: 24, marginBottom: 16 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
        <div className="ai-shimmer" style={{ width: 68, height: 68, borderRadius: "50%", flexShrink: 0 }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="ai-shimmer" style={{ height: 24, width: 200 }} />
          <div className="ai-shimmer" style={{ height: 14, width: 140 }} />
          <div className="ai-shimmer" style={{ height: 14, width: 280 }} />
        </div>
      </div>
    </div>
  );

  const startEdit = () => {
    setForm({ name: user?.name ?? "", email: user?.email ?? "", role: profile?.role ?? "", location: profile?.location ?? "", linkedin: profile?.linkedin ?? "" });
    setEditing(true);
  };

  const save = async () => {
    await updateBasicInfo.mutateAsync({ name: form.name || undefined, email: form.email || undefined, role: form.role || undefined, location: form.location || undefined, linkedin: form.linkedin || undefined });
    setEditing(false);
  };

  const pills = [
    { icon: "✉", val: user?.email }, { icon: "📞", val: user?.phone },
    { icon: "📍", val: profile?.location }, { icon: "🔗", val: profile?.linkedin },
  ].filter(p => p.val);

  return (
    <div className="card fu" style={{ padding: 22, marginBottom: 16 }}>
      {editing ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[["Full Name", "name", "text", "Your name"], ["Email", "email", "email", "you@email.com"], ["Current Role", "role", "text", "Business Analyst"], ["Location", "location", "text", "New Delhi, India"]].map(([label, key, type, ph]) => (
              <div key={key}>
                <label style={{ display: "block", fontSize: 10, fontWeight: 800, color: "var(--muted)", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>
                <input type={type} value={(form as any)[key]} placeholder={ph} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
              </div>
            ))}
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={{ display: "block", fontSize: 10, fontWeight: 800, color: "var(--muted)", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em" }}>LinkedIn URL</label>
              <input value={form.linkedin} placeholder="linkedin.com/in/..." onChange={e => setForm(f => ({ ...f, linkedin: e.target.value }))} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-primary" onClick={save} disabled={updateBasicInfo.isPending} style={{ fontSize: 13, padding: "8px 18px" }}>
              {updateBasicInfo.isPending && <Spinner size={13} />} ✓ Save
            </button>
            <button className="btn-ghost" onClick={() => setEditing(false)} style={{ fontSize: 13, padding: "8px 18px" }}>✕ Cancel</button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", alignItems: "flex-start", gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg,var(--accent),#7B5FFF)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 800, color: "white", flexShrink: 0, boxShadow: "0 4px 20px var(--accent-glow)" }}>
            {initials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 4 }}>
              <h1 className="font-display" style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", letterSpacing: "-0.03em" }}>{name || "Add your name"}</h1>
              <button className="btn-ghost" onClick={startEdit} style={{ fontSize: 11, padding: "3px 10px" }}>✏ Edit</button>
            </div>
            {profile?.role && <div style={{ fontSize: 13, fontWeight: 700, color: "var(--accent)", marginBottom: 8 }}>{profile.role}</div>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {pills.map(({ icon, val }) => (
                <span key={val} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--muted)", background: "var(--surface-hi)", padding: "3px 10px", borderRadius: 20, border: "1px solid var(--border)" }}>
                  {icon} {val}
                </span>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end", flexShrink: 0 }}>
            <span className="tag" style={{ background: "var(--teal-soft)", color: "var(--teal)" }}>● Open to Work</span>
            <span className="tag" style={{ background: "var(--gold-soft)", color: "var(--gold)" }}>★ {profile?.score ?? 0}% Complete</span>
          </div>
        </div>
      )}
      <div style={{ marginTop: 14, background: "var(--surface-hi)", borderRadius: 999, height: 5, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${profile?.score ?? 0}%`, background: "linear-gradient(90deg,var(--accent),#7B5FFF)", borderRadius: 999, boxShadow: "0 0 10px var(--accent-glow)", transition: "width 1s ease" }} />
      </div>
    </div>
  );
}
