"use client";
import { useState } from "react";
import { Topbar } from "@/components/layout/Topbar";

const ROLES = ["Business Analyst", "Product Manager", "Data Analyst", "Scrum Master"];
const LEVELS = ["junior", "mid", "expert"] as const;

const QA: Record<string, Record<string, Array<{ q: string; a: string }>>> = {
  "Business Analyst": {
    junior: [
      { q: "What is a BRD and how does it differ from an FRD?", a: "A BRD captures what the business needs — goals and high-level requirements. An FRD details how the system should behave — specific features and rules. BRD is written for stakeholders; FRD for the dev team." },
      { q: "What is gap analysis?", a: "Gap analysis compares the current state (as-is) with the desired future state (to-be) to identify gaps in processes, technology, or skills. It is the foundation of scoping a project." },
      { q: "Difference between a use case and a user story?", a: "A use case describes a detailed interaction between a user and a system with multiple steps and conditions. A user story is short: 'As a [user], I want [feature] so that [benefit].'" },
    ],
    mid: [
      { q: "How do you prioritise requirements when stakeholders disagree?", a: "Use MoSCoW (Must/Should/Could/Won't), RICE scoring (Reach × Impact × Confidence / Effort), or Kano model. Facilitate workshops to align on business value vs effort." },
      { q: "What is UAT and how do you run it effectively?", a: "User Acceptance Testing verifies the system meets requirements. Define acceptance criteria upfront, create test scripts, recruit end-users, track defects, sign off formally before go-live." },
    ],
    expert: [
      { q: "How do you handle scope creep on a large enterprise project?", a: "Establish a formal change control process. Any new requirement must go through impact analysis (cost, timeline, risk). Use a change request log and communicate trade-offs clearly to sponsors." },
    ],
  },
  "Product Manager": {
    junior: [
      { q: "What is a product roadmap?", a: "A product roadmap is a strategic document outlining the product vision, direction, priorities, and progress over time. It communicates the why and what — not implementation details — and aligns stakeholders." },
    ],
    mid: [
      { q: "How do you prioritise a product backlog?", a: "RICE: Reach × Impact × Confidence / Effort. Or ICE, Kano Model, Opportunity Scoring. Always tie to OKRs — if a feature does not move a KR, question why it is on the roadmap." },
    ],
    expert: [
      { q: "Engineering says 6 months, leadership wants 6 weeks. What do you do?", a: "Scope decomposition — identify the MVP slice that delivers 80% of the value. Present a phased roadmap: v1 (6 weeks, core flow), v2 (3 months, enhancements). Quantify the business cost of delay vs risk of rushing." },
    ],
  },
  "Data Analyst": {
    junior: [
      { q: "Difference between structured and unstructured data?", a: "Structured data is organised in rows and columns (SQL databases, spreadsheets). Unstructured data has no fixed format (emails, images, logs)." },
    ],
    mid: [
      { q: "Explain INNER JOIN vs LEFT JOIN vs FULL OUTER JOIN.", a: "INNER JOIN: returns only matching rows in both tables. LEFT JOIN: all rows from left plus matching from right (NULLs where no match). FULL OUTER JOIN: all rows from both tables, NULLs where no match on either side." },
    ],
    expert: [
      { q: "How do you detect and handle data quality issues in production?", a: "Profiling: check nulls, duplicates, outliers. Use dbt tests for automated validation. Alert on anomalies (row count drops, null spikes). Track data lineage. Quarantine bad records and alert upstream owners." },
    ],
  },
  "Scrum Master": {
    junior: [
      { q: "What are the three pillars of Scrum?", a: "Transparency: all aspects of the process must be visible. Inspection: Scrum artefacts and progress are frequently inspected. Adaptation: if deviation is detected, the process must be adjusted." },
    ],
    mid: [
      { q: "Difference between Sprint Review and Sprint Retrospective?", a: "Sprint Review: team demonstrates the increment to stakeholders and gets feedback — focused on the product. Sprint Retrospective: team reflects on their process and identifies improvements — focused on how they work." },
    ],
    expert: [
      { q: "How do you handle a team that consistently misses sprint goals?", a: "Inspect if sprint goals are well-defined. Facilitate a root cause retro using 5 Whys. Check if estimates are informed by historical velocity. Look for impediments: dependencies, unclear requirements, tech debt." },
    ],
  },
};

const levelColors: Record<string, string> = {
  junior: "var(--teal)", mid: "var(--gold)", expert: "var(--rose)"
};

export default function InterviewPage() {
  const [role, setRole] = useState("Business Analyst");
  const [level, setLevel] = useState<typeof LEVELS[number]>("junior");
  const [open, setOpen] = useState<number | null>(null);

  const questions = QA[role]?.[level] ?? [];

  return (
    <>
      <Topbar />
      <div style={{ flex: 1, overflow: "auto", padding: "24px 28px" }}>
        <div style={{ marginBottom: 20 }}>
          <h2 className="font-display" style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", letterSpacing: "-0.03em" }}>Interview Prep</h2>
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>AI-curated Q&A, skill gaps, and learning paths per role</p>
        </div>

        {/* Role pills */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
          {ROLES.map(r => (
            <button key={r} onClick={() => { setRole(r); setOpen(null); }} style={{
              padding: "7px 16px", borderRadius: 20, fontSize: 12,
              fontWeight: role === r ? 700 : 500, cursor: "pointer",
              fontFamily: "var(--font-body)", display: "flex", alignItems: "center", gap: 7, transition: "all .15s",
              background: role === r ? "var(--accent-soft)" : "transparent",
              border: `1px solid ${role === r ? "var(--accent)" : "var(--border)"}`,
              color: role === r ? "var(--accent)" : "var(--muted)",
            }}>
              {r}
              {r === role && <span style={{ fontSize: 9, background: "var(--accent)", color: "white", padding: "1px 5px", borderRadius: 4, fontWeight: 800 }}>Active</span>}
            </button>
          ))}
        </div>

        {/* Level pills */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {LEVELS.map(l => (
            <button key={l} onClick={() => { setLevel(l); setOpen(null); }} style={{
              padding: "6px 16px", borderRadius: 8, fontSize: 12, fontWeight: 700,
              cursor: "pointer", fontFamily: "var(--font-body)", transition: "all .15s",
              textTransform: "capitalize",
              background: level === l ? `${levelColors[l]}15` : "transparent",
              border: `1px solid ${level === l ? levelColors[l] : "var(--border)"}`,
              color: level === l ? levelColors[l] : "var(--muted)",
            }}>
              {l === "mid" ? "Mid-level" : l.charAt(0).toUpperCase() + l.slice(1)}
            </button>
          ))}
        </div>

        {/* Q&A accordion */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {questions.length === 0 ? (
            <div className="card" style={{ padding: 40, textAlign: "center" }}>
              <p style={{ color: "var(--muted)", fontSize: 13 }}>No questions for this combination yet.</p>
            </div>
          ) : questions.map((item, i) => (
            <div key={i} className="card" style={{ overflow: "hidden", borderColor: open === i ? "rgba(79,110,247,0.3)" : undefined }}>
              <button onClick={() => setOpen(open === i ? null : i)} style={{
                width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "16px 18px", cursor: "pointer", background: "none", border: "none",
                gap: 12, textAlign: "left", fontFamily: "var(--font-body)",
              }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>{item.q}</span>
                <span style={{ fontSize: 20, color: open === i ? "var(--accent)" : "var(--muted)", flexShrink: 0, fontWeight: 300 }}>{open === i ? "−" : "+"}</span>
              </button>
              {open === i && (
                <div style={{ padding: "0 18px 18px", borderTop: "1px solid var(--border)" }}>
                  <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.75, marginTop: 14 }}>{item.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
