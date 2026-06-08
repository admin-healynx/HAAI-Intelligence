"use client";
import { useState } from "react";
import { useProfile } from "@/hooks/useProfile";
import { Spinner } from "@/components/ui";

export function SummarySection() {
  const { profile, isLoading, updateBasicInfo, enhanceSummary } = useProfile();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  if (isLoading) return (
    <div className="card" style={{ padding: 20, marginBottom: 0 }}>
      <div className="ai-shimmer" style={{ height: 100 }} />
    </div>
  );

  const summary = profile?.summary ?? "";

  const startEdit = () => { setDraft(summary); setEditing(true); };
  const save = async () => { await updateBasicInfo.mutateAsync({ summary: draft }); setEditing(false); };

  return (
    <div className="card fu" style={{ padding: 20 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--accent-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>✨</div>
        <span className="font-display" style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>Summary</span>
        <span className="tag" style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>AI Enhanced</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {!editing && <>
            <button className="btn-ghost" onClick={startEdit} style={{ fontSize: 11, padding: "3px 10px" }}>✏ Edit</button>
            <button className="btn-ghost" onClick={() => enhanceSummary.mutate({ summary, role: profile?.role ?? "Professional", yearsExp: 3 })} disabled={enhanceSummary.isPending}
              style={{ fontSize: 11, padding: "3px 10px", color: "var(--accent)", borderColor: "var(--accent-glow)" }}>
              {enhanceSummary.isPending ? <><Spinner size={11} /> Enhancing...</> : "✨ AI Enhance"}
            </button>
          </>}
        </div>
      </div>

      {enhanceSummary.isPending && <div className="ai-shimmer" style={{ height: 60, marginBottom: 12 }} />}

      {editing ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={5} placeholder="Write your professional summary..." />
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-primary" onClick={save} disabled={updateBasicInfo.isPending} style={{ fontSize: 12, padding: "7px 16px" }}>
              {updateBasicInfo.isPending && <Spinner size={12} />} ✓ Save
            </button>
            <button className="btn-ghost" onClick={() => setEditing(false)} style={{ fontSize: 12, padding: "7px 16px" }}>✕ Cancel</button>
          </div>
        </div>
      ) : (
        <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.75 }}>
          {summary || <span style={{ color: "var(--dim)", fontStyle: "italic" }}>No summary yet. Click Edit or AI Enhance to generate one.</span>}
        </p>
      )}
    </div>
  );
}
