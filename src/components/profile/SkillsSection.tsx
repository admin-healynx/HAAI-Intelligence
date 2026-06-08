"use client";
import { useState } from "react";
import { useProfile } from "@/hooks/useProfile";
import { Spinner } from "@/components/ui";

const CATS = ["Product & BA", "Analytics", "Tools", "Domain", "Technical", "Soft Skills"];

export function SkillsSection() {
  const { profile, isLoading, updateSkills } = useProfile();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, string[]>>({});
  const [newCat, setNewCat] = useState(""); const [newName, setNewName] = useState("");

  if (isLoading) return (
    <div className="card" style={{ padding: 20 }}>
      <div className="ai-shimmer" style={{ height: 120 }} />
    </div>
  );

  const byCategory: Record<string, string[]> = (profile?.skills ?? []).reduce((acc: Record<string, string[]>, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s.name);
    return acc;
  }, {});

  const startEdit = () => { setDraft(JSON.parse(JSON.stringify(byCategory))); setEditing(true); };

  const addSkill = () => {
    if (!newCat || !newName.trim()) return;
    setDraft(d => ({ ...d, [newCat]: [...(d[newCat] ?? []), newName.trim()] }));
    setNewName("");
  };

  const removeSkill = (cat: string, skill: string) =>
    setDraft(d => ({ ...d, [cat]: (d[cat] ?? []).filter(s => s !== skill) }));

  const save = async () => {
    const cleaned = Object.fromEntries(Object.entries(draft).filter(([, v]) => v.length > 0));
    await updateSkills.mutateAsync({ skills: cleaned });
    setEditing(false);
  };

  return (
    <div className="card fu1" style={{ padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--teal-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>⚡</div>
        <span className="font-display" style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>Skills</span>
        <span className="tag" style={{ background: "var(--teal-soft)", color: "var(--teal)" }}>{profile?.skills?.length ?? 0} skills</span>
        {!editing && <button className="btn-ghost" onClick={startEdit} style={{ marginLeft: "auto", fontSize: 11, padding: "3px 10px" }}>✏ Edit</button>}
      </div>

      {editing ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {CATS.map(cat => (
            <div key={cat}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>{cat}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {(draft[cat] ?? []).map(s => (
                  <span key={s} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, background: "var(--surface-hi)", border: "1px solid var(--border)", color: "var(--text)", padding: "3px 10px", borderRadius: 8 }}>
                    {s}
                    <button onClick={() => removeSkill(cat, s)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", fontSize: 14, lineHeight: 1 }}>×</button>
                  </span>
                ))}
                {!(draft[cat]?.length) && <span style={{ fontSize: 11, color: "var(--dim)", fontStyle: "italic" }}>None yet</span>}
              </div>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end", borderTop: "1px solid var(--border)", paddingTop: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", fontSize: 10, fontWeight: 800, color: "var(--muted)", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em" }}>Category</label>
              <select value={newCat} onChange={e => setNewCat(e.target.value)}>
                <option value="">Select...</option>
                {CATS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", fontSize: 10, fontWeight: 800, color: "var(--muted)", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em" }}>Skill Name</label>
              <input value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === "Enter" && addSkill()} placeholder="e.g. Power BI" />
            </div>
            <button className="btn-ghost" onClick={addSkill} style={{ fontSize: 13, padding: "10px 14px" }}>+ Add</button>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-primary" onClick={save} disabled={updateSkills.isPending} style={{ fontSize: 12, padding: "7px 16px" }}>
              {updateSkills.isPending && <Spinner size={12} />} ✓ Save Skills
            </button>
            <button className="btn-ghost" onClick={() => setEditing(false)} style={{ fontSize: 12, padding: "7px 16px" }}>Cancel</button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {Object.keys(byCategory).length === 0
            ? <p style={{ fontSize: 13, color: "var(--dim)", fontStyle: "italic" }}>No skills yet. Upload your CV or click Edit Skills.</p>
            : Object.entries(byCategory).map(([cat, skills]) => (
              <div key={cat}>
                <div style={{ fontSize: 10, fontWeight: 800, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 5 }}>{cat}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  {(skills as string[]).map(s => (
                    <span key={s} style={{ fontSize: 12, background: "var(--surface-hi)", border: "1px solid var(--border)", color: "var(--text)", padding: "3px 10px", borderRadius: 8 }}>{s}</span>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
