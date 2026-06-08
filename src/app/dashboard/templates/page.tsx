"use client";
import { useState } from "react";
import { Topbar } from "@/components/layout/Topbar";

const TEMPLATES = [
  { id:1,  name:"Pristine",   cat:"Minimal",    accent:"#2D2D2D", bg:"#FFFFFF", dark:false },
  { id:2,  name:"Aurora",     cat:"Modern",     accent:"#6C63FF", bg:"#F8F7FF", dark:false },
  { id:3,  name:"Terminal",   cat:"Technical",  accent:"#00FF88", bg:"#0D1117", dark:true  },
  { id:4,  name:"Executive",  cat:"Corporate",  accent:"#1E3A5F", bg:"#FFFFFF", dark:false },
  { id:5,  name:"Cobalt",     cat:"Creative",   accent:"#0066FF", bg:"#F0F5FF", dark:false },
  { id:6,  name:"Titan",      cat:"Bold",       accent:"#FF3D00", bg:"#0A0A0A", dark:true  },
  { id:7,  name:"Champagne",  cat:"Elegant",    accent:"#B8960C", bg:"#FFFFF0", dark:false },
  { id:8,  name:"Hologram",   cat:"Futuristic", accent:"#00FFE7", bg:"#030014", dark:true  },
  { id:9,  name:"Scholar",    cat:"Academic",   accent:"#7B2D8B", bg:"#FFFFFF", dark:false },
  { id:10, name:"Vivid",      cat:"Creative",   accent:"#F43F5E", bg:"#FFF1F3", dark:false },
  { id:11, name:"Slate",      cat:"Minimal",    accent:"#4A5568", bg:"#F7FAFC", dark:false },
  { id:12, name:"Emerald",    cat:"Creative",   accent:"#059669", bg:"#F0FDF4", dark:false },
  { id:13, name:"Noir",       cat:"Elegant",    accent:"#1A1A1A", bg:"#FFFFF8", dark:false },
  { id:14, name:"Synthwave",  cat:"Futuristic", accent:"#F472B6", bg:"#0D0221", dark:true  },
  { id:15, name:"Oxford",     cat:"Academic",   accent:"#002147", bg:"#FAFAFA", dark:false },
];

const CATS = ["All","Minimal","Modern","Creative","Corporate","Technical","Bold","Elegant","Futuristic","Academic"];

export default function TemplatesPage() {
  const [activeCat, setActiveCat] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(2);

  const filtered = TEMPLATES.filter(t =>
    (activeCat === "All" || t.cat === activeCat) &&
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  const sel = TEMPLATES.find(t => t.id === selected);

  return (
    <>
      <Topbar templateName={sel?.name} templateAccent={sel?.accent} />
      <div style={{ flex: 1, overflow: "auto", padding: "24px 28px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 18 }}>
          <div>
            <h2 className="font-display" style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", letterSpacing: "-0.03em" }}>Template Catalogue</h2>
            <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>135 professional CV templates across 15 categories</p>
          </div>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search templates..." style={{ width: 220, fontSize: 13 }} />
        </div>

        {/* Category filters */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 20 }}>
          {CATS.map(cat => (
            <button key={cat} onClick={() => setActiveCat(cat)} style={{
              padding: "5px 13px", borderRadius: 20, fontSize: 12, fontWeight: activeCat === cat ? 700 : 500,
              cursor: "pointer", fontFamily: "var(--font-body)", transition: "all .15s",
              background: activeCat === cat ? "var(--accent-soft)" : "transparent",
              border: `1px solid ${activeCat === cat ? "var(--accent)" : "var(--border)"}`,
              color: activeCat === cat ? "var(--accent)" : "var(--muted)",
            }}>{cat}</button>
          ))}
        </div>

        {/* Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(145px, 1fr))", gap: 12 }}>
          {filtered.map(tpl => {
            const isSel = selected === tpl.id;
            return (
              <div key={tpl.id} className={`tpl-card${isSel ? " selected" : ""}`} onClick={() => setSelected(isSel ? 0 : tpl.id)}>
                {/* Thumbnail */}
                <div style={{ height: 140, background: tpl.bg, position: "relative", overflow: "hidden" }}>
                  <div style={{ padding: "10px 12px" }}>
                    <div style={{ height: 5, borderRadius: 3, width: "58%", marginBottom: 4, background: tpl.accent, opacity: 0.9 }} />
                    <div style={{ height: 3, borderRadius: 2, width: "38%", marginBottom: 10, background: tpl.dark ? "#555" : "#bbb" }} />
                    {[80, 65, 75, 55, 68].map((w, i) => (
                      <div key={i} style={{ height: 2.5, borderRadius: 2, width: `${w}%`, marginBottom: 5, background: tpl.dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)" }} />
                    ))}
                  </div>
                  {isSel && (
                    <div style={{ position: "absolute", inset: 0, background: "rgba(79,110,247,0.22)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>✓</div>
                    </div>
                  )}
                </div>
                {/* Label */}
                <div style={{ background: "var(--surface)", padding: "8px 10px", borderTop: "1px solid var(--border)" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text)" }}>{tpl.name}</div>
                  <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 2, display: "flex", alignItems: "center", gap: 5 }}>
                    <div style={{ width: 7, height: 7, borderRadius: "50%", background: tpl.accent }} />
                    {tpl.cat}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
