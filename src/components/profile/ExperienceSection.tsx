"use client";
import { useState } from "react";
import { useProfile } from "@/hooks/useProfile";
import { Spinner } from "@/components/ui";

export function ExperienceSection() {
  const { profile, isLoading, addExperience, updateExperience, deleteExperience, enhanceBullets } = useProfile();
  const [adding, setAdding] = useState(false);
  const [enhancingId, setEnhancingId] = useState<string | null>(null);
  const [newExp, setNewExp] = useState({ role: "", company: "", location: "", period: "", bullets: [""] });

  if (isLoading) return (
    <div className="card" style={{ padding: 20, marginBottom: 0 }}>
      <div className="ai-shimmer" style={{ height: 100 }} />
    </div>
  );

  const experiences = profile?.experiences ?? [];

  const handleAdd = async () => {
    if (!newExp.role || !newExp.company) return;
    await addExperience.mutateAsync({ ...newExp, bullets: newExp.bullets.filter(Boolean) });
    setAdding(false);
    setNewExp({ role: "", company: "", location: "", period: "", bullets: [""] });
  };

  const handleEnhance = async (exp: typeof experiences[0]) => {
    setEnhancingId(exp.id);
    try { await enhanceBullets.mutateAsync({ experienceId: exp.id, bullets: exp.bullets, role: exp.role, company: exp.company }); }
    finally { setEnhancingId(null); }
  };

  return (
    <div className="card fu2" style={{ padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--accent-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>💼</div>
        <span className="font-display" style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>Experience</span>
        <span className="tag" style={{ background: "var(--surface-hi)", color: "var(--muted)" }}>{experiences.length} roles</span>
        <button className="btn-ghost" onClick={() => setAdding(true)} style={{ marginLeft: "auto", fontSize: 11, padding: "3px 10px" }}>+ Add Role</button>
      </div>

      {experiences.length === 0 && !adding ? (
        <div style={{ padding: "30px 20px", textAlign: "center" }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>💼</div>
          <p style={{ fontSize: 13, fontWeight: 700, color: "var(--muted)" }}>No experience added</p>
          <p style={{ fontSize: 12, color: "var(--dim)", marginTop: 4 }}>Upload your CV or add manually</p>
          <button className="btn-primary" onClick={() => setAdding(true)} style={{ marginTop: 12, fontSize: 12, padding: "7px 16px" }}>+ Add Experience</button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {experiences.map((exp, i) => (
            <div key={exp.id} style={{ paddingBottom: i < experiences.length - 1 ? 16 : 0, borderBottom: i < experiences.length - 1 ? "1px solid var(--border)" : "none", marginBottom: i < experiences.length - 1 ? 16 : 0 }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap", marginBottom: 2 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>{exp.role}</span>
                    <span style={{ fontSize: 11, color: "var(--muted)" }}>{exp.period}</span>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--accent)", marginBottom: 6 }}>{exp.company}{exp.location ? ` · ${exp.location}` : ""}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                  <button onClick={() => handleEnhance(exp)} disabled={enhancingId === exp.id}
                    style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", fontSize: 11, fontWeight: 700, background: "var(--accent-soft)", border: "1px solid var(--accent-glow)", borderRadius: 8, cursor: "pointer", color: "var(--accent)", fontFamily: "var(--font-body)", opacity: enhancingId === exp.id ? 0.6 : 1 }}>
                    {enhancingId === exp.id ? <><Spinner size={11} /> Enhancing...</> : "✨ AI Enhance"}
                  </button>
                  <button onClick={() => deleteExperience.mutate({ id: exp.id })}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", fontSize: 16, padding: "2px 6px", lineHeight: 1 }}>×</button>
                </div>
              </div>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
                {exp.bullets.map((b, j) => (
                  <li key={j} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 12, color: "var(--muted)", lineHeight: 1.65 }}>
                    <span style={{ color: "var(--accent)", fontSize: 14, fontWeight: 800, flexShrink: 0, marginTop: 1 }}>›</span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {adding && (
        <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 10 }}>
          <p style={{ fontSize: 11, fontWeight: 800, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.06em" }}>New Experience</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <input placeholder="Job Title *" value={newExp.role} onChange={e => setNewExp(f => ({ ...f, role: e.target.value }))} />
            <input placeholder="Company Name *" value={newExp.company} onChange={e => setNewExp(f => ({ ...f, company: e.target.value }))} />
            <input placeholder="Location" value={newExp.location} onChange={e => setNewExp(f => ({ ...f, location: e.target.value }))} />
            <input placeholder="Period (e.g. Jan 2022 – Present)" value={newExp.period} onChange={e => setNewExp(f => ({ ...f, period: e.target.value }))} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {newExp.bullets.map((b, j) => (
              <div key={j} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "var(--accent)", fontWeight: 800, fontSize: 16, flexShrink: 0 }}>›</span>
                <input value={b} onChange={e => { const bullets = [...newExp.bullets]; bullets[j] = e.target.value; setNewExp(f => ({ ...f, bullets })); }} placeholder={`Achievement ${j + 1}...`} />
              </div>
            ))}
            <button onClick={() => setNewExp(f => ({ ...f, bullets: [...f.bullets, ""] }))}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", fontSize: 12, textAlign: "left", fontFamily: "var(--font-body)", padding: "4px 0" }}>+ Add bullet</button>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-primary" onClick={handleAdd} disabled={addExperience.isPending} style={{ fontSize: 12, padding: "7px 16px" }}>
              {addExperience.isPending && <Spinner size={12} />} Save
            </button>
            <button className="btn-ghost" onClick={() => setAdding(false)} style={{ fontSize: 12, padding: "7px 16px" }}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
