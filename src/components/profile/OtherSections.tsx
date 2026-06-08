"use client";
import { useState } from "react";
import { useProfile } from "@/hooks/useProfile";
import { Spinner } from "@/components/ui";

/* ── Education ───────────────────────────────────────────────────────────── */
export function EducationSection() {
  const { profile, isLoading, updateEducation } = useProfile();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Array<{ degree: string; institute: string; period: string; score: string }>>([]);

  if (isLoading) return <div className="card" style={{ padding: 20 }}><div className="ai-shimmer" style={{ height: 80 }} /></div>;
  const education = profile?.education ?? [];
  const startEdit = () => { setDraft(education.map(e => ({ degree: e.degree, institute: e.institute, period: e.period, score: e.score ?? "" }))); setEditing(true); };
  const save = async () => { await updateEducation.mutateAsync(draft); setEditing(false); };
  const upd = (i: number, f: string, v: string) => setDraft(d => d.map((e, idx) => idx === i ? { ...e, [f]: v } : e));

  return (
    <div className="card fu3" style={{ padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--rose-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>📚</div>
        <span className="font-display" style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>Education</span>
        <span className="tag" style={{ background: "var(--surface-hi)", color: "var(--muted)" }}>{education.length}</span>
        <button className="btn-ghost" onClick={editing ? () => setEditing(false) : startEdit} style={{ marginLeft: "auto", fontSize: 11, padding: "3px 10px" }}>
          {editing ? "✕ Cancel" : "✏ Edit"}
        </button>
      </div>
      {editing ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {draft.map((e, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 6, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                <input placeholder="Degree" value={e.degree} onChange={ev => upd(i, "degree", ev.target.value)} />
                <input placeholder="Score / CGPA" value={e.score} onChange={ev => upd(i, "score", ev.target.value)} />
              </div>
              <input placeholder="Institute name" value={e.institute} onChange={ev => upd(i, "institute", ev.target.value)} />
              <div style={{ display: "flex", gap: 6 }}>
                <input placeholder="Period (2019–2021)" value={e.period} onChange={ev => upd(i, "period", ev.target.value)} style={{ flex: 1 }} />
                <button onClick={() => setDraft(d => d.filter((_, idx) => idx !== i))} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--rose)", fontSize: 18, padding: "0 8px" }}>×</button>
              </div>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-ghost" onClick={() => setDraft(d => [...d, { degree: "", institute: "", period: "", score: "" }])} style={{ fontSize: 12, padding: "6px 14px" }}>+ Add</button>
            <button className="btn-primary" onClick={save} disabled={updateEducation.isPending} style={{ fontSize: 12, padding: "6px 14px" }}>
              {updateEducation.isPending && <Spinner size={12} />} ✓ Save
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {education.length === 0 ? <p style={{ fontSize: 13, color: "var(--dim)", fontStyle: "italic" }}>No education added yet.</p>
            : education.map(e => (
              <div key={e.id} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--rose)", marginTop: 5, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>{e.degree}</div>
                  <div style={{ fontSize: 12, color: "var(--rose)", fontWeight: 600, marginTop: 2 }}>{e.institute}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>{e.period}{e.score ? ` · ${e.score}` : ""}</div>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

/* ── Projects ─────────────────────────────────────────────────────────────── */
export function ProjectsSection() {
  const { profile, isLoading, updateProjects } = useProfile();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Array<{ name: string; desc: string; impact: string }>>([]);

  if (isLoading) return <div className="card" style={{ padding: 20 }}><div className="ai-shimmer" style={{ height: 80 }} /></div>;
  const projects = profile?.projects ?? [];
  const startEdit = () => { setDraft(projects.map(p => ({ name: p.name, desc: p.desc ?? "", impact: p.impact ?? "" }))); setEditing(true); };
  const save = async () => { await updateProjects.mutateAsync(draft); setEditing(false); };
  const upd = (i: number, f: string, v: string) => setDraft(d => d.map((p, idx) => idx === i ? { ...p, [f]: v } : p));

  return (
    <div className="card fu3" style={{ padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--gold-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🗂</div>
        <span className="font-display" style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>Projects</span>
        <span className="tag" style={{ background: "var(--gold-soft)", color: "var(--gold)" }}>{projects.length}</span>
        <button className="btn-ghost" onClick={editing ? () => setEditing(false) : startEdit} style={{ marginLeft: "auto", fontSize: 11, padding: "3px 10px" }}>
          {editing ? "✕ Cancel" : "✏ Edit"}
        </button>
      </div>
      {editing ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {draft.map((p, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 6, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>
              <input placeholder="Project name" value={p.name} onChange={e => upd(i, "name", e.target.value)} />
              <textarea placeholder="Description" value={p.desc} onChange={e => upd(i, "desc", e.target.value)} rows={2} />
              <div style={{ display: "flex", gap: 6 }}>
                <input placeholder="Impact / result" value={p.impact} onChange={e => upd(i, "impact", e.target.value)} style={{ flex: 1 }} />
                <button onClick={() => setDraft(d => d.filter((_, idx) => idx !== i))} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--rose)", fontSize: 18, padding: "0 8px" }}>×</button>
              </div>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-ghost" onClick={() => setDraft(d => [...d, { name: "", desc: "", impact: "" }])} style={{ fontSize: 12, padding: "6px 14px" }}>+ Add</button>
            <button className="btn-primary" onClick={save} disabled={updateProjects.isPending} style={{ fontSize: 12, padding: "6px 14px" }}>
              {updateProjects.isPending && <Spinner size={12} />} ✓ Save
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {projects.length === 0 ? <p style={{ fontSize: 13, color: "var(--dim)", fontStyle: "italic" }}>No projects yet.</p>
            : projects.map(p => (
              <div key={p.id} style={{ paddingLeft: 10, borderLeft: "2px solid var(--gold)" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>{p.name}</div>
                {p.desc && <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2, lineHeight: 1.5 }}>{p.desc}</div>}
                {p.impact && <div style={{ display: "flex", alignItems: "flex-start", gap: 5, marginTop: 5, padding: "4px 8px", background: "var(--gold-soft)", borderRadius: 6 }}>
                  <span style={{ color: "var(--gold)", fontSize: 12, fontWeight: 800 }}>▸</span>
                  <span style={{ fontSize: 11, color: "var(--gold)", fontWeight: 700 }}>{p.impact}</span>
                </div>}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

/* ── Certifications ───────────────────────────────────────────────────────── */
export function CertificationsSection() {
  const { profile, isLoading, updateCertifications } = useProfile();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<string[]>([]);

  if (isLoading) return <div className="card" style={{ padding: 20 }}><div className="ai-shimmer" style={{ height: 60 }} /></div>;
  const certs = profile?.certifications ?? [];
  const startEdit = () => { setDraft(certs.map(c => c.name)); setEditing(true); };
  const save = async () => { await updateCertifications.mutateAsync(draft); setEditing(false); };

  return (
    <div className="card fu4" style={{ padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--gold-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🏆</div>
        <span className="font-display" style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>Certifications</span>
        <span className="tag" style={{ background: "var(--gold-soft)", color: "var(--gold)" }}>{certs.length}</span>
        <button className="btn-ghost" onClick={editing ? () => setEditing(false) : startEdit} style={{ marginLeft: "auto", fontSize: 11, padding: "3px 10px" }}>
          {editing ? "✕ Cancel" : "✏ Edit"}
        </button>
      </div>
      {editing ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {draft.map((c, i) => (
            <div key={i} style={{ display: "flex", gap: 8 }}>
              <input value={c} onChange={e => setDraft(d => d.map((v, idx) => idx === i ? e.target.value : v))} placeholder="Certification name" style={{ flex: 1 }} />
              <button onClick={() => setDraft(d => d.filter((_, idx) => idx !== i))} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--rose)", fontSize: 18, padding: "0 8px" }}>×</button>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <button className="btn-ghost" onClick={() => setDraft(d => [...d, ""])} style={{ fontSize: 12, padding: "6px 14px" }}>+ Add</button>
            <button className="btn-primary" onClick={save} disabled={updateCertifications.isPending} style={{ fontSize: 12, padding: "6px 14px" }}>
              {updateCertifications.isPending && <Spinner size={12} />} ✓ Save
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          {certs.length === 0 ? <p style={{ fontSize: 13, color: "var(--dim)", fontStyle: "italic" }}>No certifications yet.</p>
            : certs.map(c => (
              <div key={c.id} style={{ display: "flex", alignItems: "flex-start", gap: 8, background: "var(--gold-soft)", border: "1px solid rgba(240,180,41,0.2)", borderRadius: 10, padding: "7px 12px" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--gold)", marginTop: 4, flexShrink: 0 }} />
                <span style={{ fontSize: 12, color: "var(--text)", lineHeight: 1.5 }}>{c.name}</span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
