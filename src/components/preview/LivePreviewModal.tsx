"use client";

import { useRef, useState } from "react";
import { X, Download, Eye } from "lucide-react";
import { Button, Spinner } from "@/components/ui";
import { useProfile } from "@/hooks/useProfile";
import type { Template } from "@/types";

interface LivePreviewModalProps {
  template: Template;
  onClose: () => void;
}

export function LivePreviewModal({ template, onClose }: LivePreviewModalProps) {
  const { profile } = useProfile();
  const previewRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState<"pdf" | "doc" | null>(null);

  const ac = template.accent;
  const bg = template.bg;
  const isDark = template.layout === "dark" || template.layout === "dark-bold";
  const textCol = isDark ? "#E0E0E0" : "#111111";
  const subCol = isDark ? "#999999" : "#555555";

  // ─── Download PDF via html2canvas + jsPDF ────────────────────────────
  const downloadPDF = async () => {
    if (!previewRef.current) return;
    setDownloading("pdf");
    try {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");

      const el = previewRef.current;
      const canvas = await (window as any).html2canvas(el, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: bg,
        logging: false,
        onclone: (doc: Document) => {
          const clone = doc.querySelector("[data-cv-preview]") as HTMLElement;
          if (clone) {
            clone.style.overflow = "visible";
            clone.style.height = "auto";
          }
        },
      });

      const imgData = canvas.toDataURL("image/png");
      const { jsPDF } = (window as any).jspdf;
      const a4w = 210, a4h = 297;
      const pxPerMm = canvas.width / a4w;
      const totalH = canvas.height / pxPerMm;
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });

      if (totalH <= a4h) {
        pdf.addImage(imgData, "PNG", 0, 0, a4w, totalH, undefined, "FAST");
      } else {
        const pageHPx = a4h * pxPerMm;
        let yOffset = 0, page = 0;
        while (yOffset < canvas.height) {
          if (page > 0) pdf.addPage();
          const sliceH = Math.min(pageHPx, canvas.height - yOffset);
          const pageCanvas = document.createElement("canvas");
          pageCanvas.width = canvas.width;
          pageCanvas.height = pageHPx;
          const ctx = pageCanvas.getContext("2d")!;
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
          ctx.drawImage(canvas, 0, yOffset, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
          pdf.addImage(pageCanvas.toDataURL("image/png"), "PNG", 0, 0, a4w, a4h, undefined, "FAST");
          yOffset += pageHPx;
          page++;
        }
      }

      const name = profile ? `${(profile as any).user?.name ?? "CV"}` : "CV";
      pdf.save(`${name.replace(/\s+/g, "_")}_${template.name}.pdf`);
    } catch (e) {
      console.error("PDF export failed:", e);
      alert("PDF export failed. Please try again.");
    }
    setDownloading(null);
  };

  // ─── Download DOC (screenshot sliced into A4 pages) ───────────────────
  const downloadDoc = async () => {
    if (!previewRef.current) return;
    setDownloading("doc");
    try {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
      const el = previewRef.current;
      const canvas = await (window as any).html2canvas(el, {
        scale: 3, useCORS: true, allowTaint: true, backgroundColor: bg, logging: false,
      });

      const a4HeightPx = Math.round((297 / 210) * canvas.width);
      const totalPages = Math.ceil(canvas.height / a4HeightPx);
      const pageImages: string[] = [];

      for (let p = 0; p < totalPages; p++) {
        const yStart = p * a4HeightPx;
        const sliceH = Math.min(a4HeightPx, canvas.height - yStart);
        const pc = document.createElement("canvas");
        pc.width = canvas.width;
        pc.height = a4HeightPx;
        const ctx = pc.getContext("2d")!;
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, pc.width, pc.height);
        ctx.drawImage(canvas, 0, yStart, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
        pageImages.push(pc.toDataURL("image/png"));
      }

      let pageImgTags = "";
      pageImages.forEach((src, i) => {
        const breakAfter = i < pageImages.length - 1 ? "always" : "auto";
        pageImgTags += `<div class="p1" style="page-break-after:${breakAfter};"><img src="${src}" style="width:21cm;height:29.7cm;display:block;"/></div>`;
      });

      const msoHtml = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset="UTF-8"/><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]--><style>@page WordSection1{size:21cm 29.7cm;margin:0}div.p1{page:WordSection1}body{margin:0;padding:0;background:${bg}}</style></head><body>${pageImgTags}</body></html>`;

      const blob = new Blob([msoHtml], { type: "application/msword;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const name = profile ? `CV` : "CV";
      a.href = url;
      a.download = `${name}_${template.name}.doc`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Doc export failed:", e);
      alert("Export failed. Please try PDF instead.");
    }
    setDownloading(null);
  };

  const data = profile;
  const experiences = data?.experiences ?? [];
  const skills = data?.skills ?? [];
  const education = data?.education ?? [];
  const projects = data?.projects ?? [];
  const certifications = data?.certifications ?? [];
  const allSkills = skills.map((s) => s.name);

  // ─── Section heading ──────────────────────────────────────────────────
  const sH = (title: string) => (
    <div style={{ fontSize: 11, fontWeight: 700, color: ac, letterSpacing: "0.08em", textTransform: "uppercase" as const, borderBottom: `1.5px solid ${ac}33`, paddingBottom: 5, marginTop: 18, marginBottom: 10 }}>
      {title}
    </div>
  );

  // ─── CV body content (shared across layouts) ──────────────────────────
  const cvBody = (
    <>
      {sH("Professional Summary")}
      <p style={{ fontSize: 11, color: subCol, lineHeight: 1.75, margin: 0 }}>{data?.summary}</p>

      {sH("Work Experience")}
      {experiences.map((exp) => (
        <div key={exp.id} style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: textCol }}>{exp.role}</span>
            <span style={{ fontSize: 10, color: subCol }}>{exp.period}</span>
          </div>
          <div style={{ fontSize: 11, color: ac, fontWeight: 600, marginBottom: 4 }}>{exp.company}{exp.location ? ` · ${exp.location}` : ""}</div>
          <ul style={{ paddingLeft: 14, margin: 0 }}>
            {exp.bullets.map((b, j) => (
              <li key={j} style={{ fontSize: 10, color: subCol, lineHeight: 1.65, marginBottom: 2 }}>{b}</li>
            ))}
          </ul>
        </div>
      ))}

      {projects.length > 0 && (
        <>
          {sH("Key Projects")}
          {projects.map((p) => (
            <div key={p.id} style={{ marginBottom: 10, paddingLeft: 8, borderLeft: `2px solid ${ac}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: textCol }}>{p.name}</div>
              {p.desc && <div style={{ fontSize: 10, color: subCol, lineHeight: 1.5, marginTop: 2 }}>{p.desc}</div>}
              {p.impact && <div style={{ fontSize: 10, color: ac, fontWeight: 600, marginTop: 3 }}>▸ {p.impact}</div>}
            </div>
          ))}
        </>
      )}

      {sH("Education")}
      {education.map((e) => (
        <div key={e.id} style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: textCol }}>{e.degree}</div>
          <div style={{ fontSize: 10, color: subCol }}>{e.institute} · {e.period}{e.score ? ` · ${e.score}` : ""}</div>
        </div>
      ))}

      {certifications.length > 0 && (
        <>
          {sH("Certifications")}
          {certifications.map((c) => (
            <div key={c.id} style={{ fontSize: 10, color: subCol, marginBottom: 3 }}>• {c.name}</div>
          ))}
        </>
      )}

      {sH("Skills")}
      <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 4, marginTop: 6 }}>
        {allSkills.map((s) => (
          <span key={s} style={{ fontSize: 9, padding: "2px 7px", borderRadius: 4, background: `${ac}18`, color: ac, fontWeight: 600 }}>{s}</span>
        ))}
      </div>
    </>
  );

  // ─── Render layout ────────────────────────────────────────────────────
  const renderCV = () => {
    const userName = (data as any)?.user?.name ?? "Your Name";
    const userRole = data?.role ?? "Professional";
    const userEmail = (data as any)?.user?.email ?? "";
    const userPhone = (data as any)?.user?.phone ?? "";
    const userLocation = data?.location ?? "";
    const initials = userName.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();

    if (template.layout === "header") {
      return (
        <div style={{ background: bg, width: "100%", minHeight: 1056 }}>
          <div style={{ background: ac, padding: "22px 28px", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 58, height: 58, borderRadius: "50%", background: "rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800, color: "white", flexShrink: 0 }}>{initials}</div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "white" }}>{userName}</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.8)", marginTop: 2 }}>{userRole}</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", marginTop: 3 }}>{[userEmail, userPhone, userLocation].filter(Boolean).join(" · ")}</div>
            </div>
          </div>
          <div style={{ padding: "20px 28px" }}>{cvBody}</div>
        </div>
      );
    }

    if (template.layout === "sidebar" || template.layout === "split") {
      const sbBg = template.layout === "sidebar" ? ac : `${ac}18`;
      const sbTxt = template.layout === "sidebar" ? "#ffffff" : textCol;
      const sbSub = template.layout === "sidebar" ? "rgba(255,255,255,0.7)" : subCol;
      const skillsByCategory: Record<string, string[]> = skills.reduce((acc: Record<string, string[]>, s) => {
        if (!acc[s.category]) acc[s.category] = [];
        acc[s.category].push(s.name);
        return acc;
      }, {});

      return (
        <div style={{ display: "flex", width: "100%", minHeight: 1056, background: bg }}>
          <div style={{ width: "32%", background: sbBg, padding: "24px 16px", flexShrink: 0 }}>
            <div style={{ width: 50, height: 50, borderRadius: "50%", background: template.layout === "sidebar" ? "rgba(255,255,255,0.25)" : `${ac}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800, color: sbTxt, marginBottom: 12 }}>{initials}</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: sbTxt, lineHeight: 1.2, marginBottom: 2 }}>{userName}</div>
            <div style={{ fontSize: 10, color: sbSub, marginBottom: 16 }}>{userRole}</div>
            <div style={{ fontSize: 9, fontWeight: 700, color: sbSub, textTransform: "uppercase" as const, letterSpacing: "0.08em", marginBottom: 6 }}>Contact</div>
            {[userEmail, userPhone, userLocation].filter(Boolean).map((c) => (
              <div key={c} style={{ fontSize: 9, color: sbTxt, opacity: 0.85, marginBottom: 3 }}>{c}</div>
            ))}
            <div style={{ fontSize: 9, fontWeight: 700, color: sbSub, textTransform: "uppercase" as const, letterSpacing: "0.08em", marginTop: 14, marginBottom: 6 }}>Skills</div>
            {Object.entries(skillsByCategory).map(([cat, items]) => (
              <div key={cat} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 8, fontWeight: 700, color: sbSub, marginBottom: 3 }}>{cat}</div>
                {items.map((s) => <div key={s} style={{ fontSize: 9, color: sbTxt, opacity: 0.85, marginBottom: 2 }}>· {s}</div>)}
              </div>
            ))}
            <div style={{ fontSize: 9, fontWeight: 700, color: sbSub, textTransform: "uppercase" as const, letterSpacing: "0.08em", marginTop: 14, marginBottom: 6 }}>Education</div>
            {education.map((e) => (
              <div key={e.id} style={{ marginBottom: 7 }}>
                <div style={{ fontSize: 9, fontWeight: 700, color: sbTxt }}>{e.degree.split("—")[0].trim()}</div>
                <div style={{ fontSize: 8, color: sbSub }}>{e.institute.split(",")[0]}</div>
              </div>
            ))}
          </div>
          <div style={{ flex: 1, padding: "24px 20px", overflow: "hidden" }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: textCol, letterSpacing: "-0.02em" }}>{userName}</div>
            <div style={{ fontSize: 11, color: ac, fontWeight: 600, marginBottom: 4 }}>{userRole}</div>
            {cvBody}
          </div>
        </div>
      );
    }

    if (template.layout === "dark" || template.layout === "dark-bold") {
      return (
        <div style={{ background: bg, width: "100%", minHeight: 1056, padding: "24px 28px" }}>
          {template.layout === "dark" && <div style={{ fontSize: 9, color: ac, fontFamily: "monospace", marginBottom: 4, opacity: 0.7 }}>// curriculum.vitae</div>}
          <div style={{ fontSize: 22, fontWeight: 800, color: ac, letterSpacing: "-0.02em", borderBottom: template.layout === "dark-bold" ? `2px solid ${ac}44` : "none", paddingBottom: template.layout === "dark-bold" ? 10 : 0, marginBottom: 8 }}>{userName}</div>
          <div style={{ fontSize: 11, color: textCol, fontWeight: 600, marginBottom: 2 }}>{template.layout === "dark" && <span style={{ color: ac }}>$ </span>}{userRole}</div>
          <div style={{ fontSize: 9, color: subCol, marginBottom: 14 }}>{[userEmail, userPhone, userLocation].filter(Boolean).join(" · ")}</div>
          {cvBody}
        </div>
      );
    }

    if (template.layout === "classic") {
      return (
        <div style={{ background: bg, width: "100%", minHeight: 1056, padding: "24px 28px" }}>
          <div style={{ textAlign: "center", paddingBottom: 14, borderBottom: `2px solid ${ac}`, marginBottom: 8 }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: textCol }}>{userName}</div>
            <div style={{ fontSize: 11, color: ac, fontWeight: 600, marginTop: 3 }}>{userRole}</div>
            <div style={{ fontSize: 9, color: subCol, marginTop: 5 }}>{[userEmail, userPhone, userLocation].filter(Boolean).join(" · ")}</div>
          </div>
          {cvBody}
        </div>
      );
    }

    // Default: single
    return (
      <div style={{ background: bg, width: "100%", minHeight: 1056, padding: "24px 28px" }}>
        <div style={{ borderLeft: `3px solid ${ac}`, paddingLeft: 12, marginBottom: 14 }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: textCol }}>{userName}</div>
          <div style={{ fontSize: 11, color: ac, fontWeight: 600, marginTop: 3 }}>{userRole}</div>
          <div style={{ fontSize: 9, color: subCol, marginTop: 5 }}>{[userEmail, userPhone, userLocation].filter(Boolean).join(" · ")}</div>
        </div>
        {cvBody}
      </div>
    );
  };

  return (
    <div className="backdrop-blur-xl">
      {/* Header */}
      <div >
        <div  />
        <span className="font-display">Live Preview</span>
        <span  style={{ background: `${ac}18`, color: ac }}>
          {template.name} · {template.cat}
        </span>
        <span >
          ✏️ Real-time from your profile
        </span>

        <div >
          <Button

            variant="ghost"
            onClick={downloadDoc}
            loading={downloading === "doc"}
          >
            <Download size={13} />
            Download .doc
          </Button>
          <Button

            variant="ghost"
            onClick={downloadPDF}
            loading={downloading === "pdf"}
          >
            <Download size={13} />
            Download PDF
          </Button>
          <button
            onClick={onClose}
            
          >
            <X size={14} /> Close
          </button>
        </div>
      </div>

      {/* Preview area */}
      <div >
        <div
          ref={previewRef}
          data-cv-preview="true"
          style={{
            width: 794,
            background: bg,
            borderRadius: 4,
            boxShadow: "0 12px 80px rgba(0,0,0,0.7)",
            flexShrink: 0,
            overflow: "hidden",
            fontFamily: "'Nunito', sans-serif",
          }}
        >
          {renderCV()}
        </div>
      </div>

      {/* Footer hint */}
      <div >
        {["📄 .doc — pixel-perfect Word image of your CV", "📥 PDF — exact screenshot, multi-page A4", "🔄 Changes from your profile sync instantly"].map((t) => (
          <span key={t} >{t}</span>
        ))}
      </div>
    </div>
  );
}

// ─── Script loader utility ────────────────────────────────────────────────
function loadScript(src: string): Promise<void> {
  return new Promise((res, rej) => {
    if (document.querySelector(`script[src="${src}"]`)) { res(); return; }
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => res();
    s.onerror = () => rej(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}
