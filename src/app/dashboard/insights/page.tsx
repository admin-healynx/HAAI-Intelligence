"use client";
import { useState } from "react";
import { Topbar } from "@/components/layout/Topbar";
import { trpc } from "@/lib/trpc";

const salaryData = [
  { role: "Junior BA", min: 4, max: 8 },
  { role: "Business Analyst", min: 7, max: 14 },
  { role: "Senior BA", min: 12, max: 22 },
  { role: "Product Manager", min: 15, max: 35 },
];
const skillGaps = [
  { skill: "System Design", demand: 92, match: false },
  { skill: "SQL Advanced", demand: 88, match: true },
  { skill: "Product Analytics", demand: 85, match: true },
  { skill: "AWS / Cloud", demand: 78, match: false },
];

export default function InsightsPage() {
  const [atsResult, setAtsResult] = useState<any>(null);
  const atsMutation = trpc.profile.getAtsScore.useMutation({ onSuccess: setAtsResult });

  return (
    <>
      <Topbar />
      <div style={{ flex: 1, overflow: "auto", padding: "24px 28px" }}>
        <div style={{ marginBottom: 20 }}>
          <h2 className="font-display" style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", letterSpacing: "-0.03em" }}>Career Insights</h2>
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>Real-time market intelligence for your role</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {/* Salary benchmarks */}
          <div className="card fu" style={{ padding: 22, gridColumn: "1 / -1" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
              <span style={{ fontSize: 16 }}>📈</span>
              <span className="font-display" style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>Salary Benchmarks — Delhi NCR</span>
              <span className="tag" style={{ background: "var(--gold-soft)", color: "var(--gold)" }}>Live Data</span>
            </div>
            {salaryData.map(d => (
              <div key={d.role} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                <div style={{ width: 148, fontSize: 12, color: "var(--muted)", flexShrink: 0 }}>{d.role}</div>
                <div style={{ flex: 1, position: "relative", height: 22, background: "var(--surface-hi)", borderRadius: 6, overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, bottom: 0, left: `${(d.min/40)*100}%`, right: `${100-(d.max/40)*100}%`, background: "linear-gradient(90deg,rgba(79,110,247,0.6),var(--accent))", borderRadius: 6 }} />
                </div>
                <div style={{ width: 110, fontSize: 11, color: "var(--muted)", textAlign: "right", fontFamily: "var(--font-mono)" }}>₹{d.min}–{d.max}L/yr</div>
              </div>
            ))}
          </div>

          {/* Skill gap */}
          <div className="card fu1" style={{ padding: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
              <span style={{ fontSize: 16 }}>⚡</span>
              <span className="font-display" style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>Skill Gap Analysis</span>
            </div>
            {skillGaps.map(s => (
              <div key={s.skill} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--text)" }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: s.match ? "var(--teal)" : "transparent", border: s.match ? "none" : "1.5px solid var(--rose)" }} />
                    {s.skill}
                  </div>
                  <span style={{ fontSize: 11, color: "var(--muted)", fontFamily: "var(--font-mono)" }}>{s.demand}%</span>
                </div>
                <div style={{ background: "var(--surface-hi)", borderRadius: 999, height: 4, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${s.demand}%`, background: s.match ? "var(--teal)" : "var(--rose)", borderRadius: 999 }} />
                </div>
              </div>
            ))}
          </div>

          {/* ATS Score */}
          <div className="card fu1" style={{ padding: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
              <span style={{ fontSize: 16 }}>🏆</span>
              <span className="font-display" style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>ATS Score</span>
            </div>
            {atsResult ? (
              <>
                <div style={{ textAlign: "center", padding: "12px 0" }}>
                  <div style={{ width: 90, height: 90, borderRadius: "50%", border: "3px solid var(--teal)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", boxShadow: "0 0 30px rgba(0,212,170,0.2)", animation: "glow 3s ease-in-out infinite" }}>
                    <span className="font-display" style={{ fontSize: 28, fontWeight: 800, color: "var(--teal)" }}>{atsResult.score}</span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>Strong Match</div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>for Senior BA / PM roles</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
                  {[["ATS Pass Rate", `${atsResult.atsPass}%`, "var(--teal)"], ["Keyword Match", `${atsResult.keywordMatch}%`, "var(--gold)"], ["Clarity Score", `${atsResult.clarityScore}%`, "var(--accent)"]].map(([l, v, c]) => (
                    <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                      <span style={{ color: "var(--muted)" }}>{l}</span>
                      <span style={{ color: c, fontWeight: 700 }}>{v}</span>
                    </div>
                  ))}
                </div>
                {atsResult.suggestions?.length > 0 && (
                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Suggestions</div>
                    {atsResult.suggestions.map((s: string, i: number) => (
                      <div key={i} style={{ fontSize: 11, color: "var(--muted)", display: "flex", gap: 6, marginBottom: 5 }}>
                        <span style={{ color: "var(--accent)" }}>›</span>{s}
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "30px 0" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🎯</div>
                <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 16 }}>Get your real AI-powered ATS score</p>
                <button onClick={() => atsMutation.mutate()} disabled={atsMutation.isPending}
                  style={{ padding: "9px 20px", background: "var(--teal-soft)", border: "1px solid rgba(0,212,170,0.3)", borderRadius: 10, color: "var(--teal)", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "var(--font-body)", display: "inline-flex", alignItems: "center", gap: 6 }}>
                  {atsMutation.isPending ? "Analysing..." : "🔍 Run ATS Analysis"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
