"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui";

type Status = "idle"|"dragging"|"uploading"|"parsing"|"success"|"error";

export function CVUploader() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");

  const process = async (file: File) => {
    setFileName(file.name);
    setStatus("uploading");
    const formData = new FormData();
    formData.append("cv", file);
    try {
      setStatus("parsing");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok || !data.success) { setStatus("error"); setError(data.error ?? "Upload failed"); return; }
      setStatus("success");
      setTimeout(() => router.push("/dashboard"), 1400);
    } catch {
      setStatus("error"); setError("Network error. Please try again.");
    }
  };

  const isLoading = status === "uploading" || status === "parsing";
  const borderColor = status === "dragging" ? "var(--accent)" : status === "success" ? "var(--teal)" : status === "error" ? "var(--rose)" : "rgba(255,255,255,0.1)";
  const bgColor = status === "dragging" ? "rgba(79,110,247,0.06)" : status === "success" ? "rgba(0,212,170,0.06)" : status === "error" ? "rgba(247,95,123,0.06)" : "transparent";

  return (
    <div style={{ width: "100%" }}>
      <div
        onDragOver={e => { e.preventDefault(); if (!isLoading) setStatus("dragging"); }}
        onDragLeave={() => { if (!isLoading) setStatus("idle"); }}
        onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) process(f); }}
        onClick={() => !isLoading && fileRef.current?.click()}
        style={{
          border: `2px dashed ${borderColor}`, background: bgColor,
          borderRadius: 18, padding: "48px 24px", textAlign: "center",
          cursor: isLoading ? "default" : "pointer", transition: "all .3s",
        }}>
        <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt" style={{ display: "none" }}
          onChange={e => { const f = e.target.files?.[0]; if (f) process(f); }} />

        {/* Icon */}
        <div style={{ marginBottom: 20 }}>
          {status === "success" ? (
            <div style={{ fontSize: 52 }}>✅</div>
          ) : status === "error" ? (
            <div style={{ fontSize: 52 }}>❌</div>
          ) : isLoading ? (
            <div style={{ position: "relative", width: 56, height: 56, margin: "0 auto" }}>
              <div style={{ width: 56, height: 56, borderRadius: "50%", background: "var(--accent-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>✨</div>
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px solid var(--accent)", borderTopColor: "transparent", animation: "spin .9s linear infinite" }} />
            </div>
          ) : (
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--surface-hi)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto", fontSize: 26 }}>
              {status === "dragging" ? "📄" : "📤"}
            </div>
          )}
        </div>

        {/* Text */}
        {status === "success" ? (
          <>
            <div style={{ fontSize: 16, fontWeight: 700, color: "var(--teal)", marginBottom: 4 }}>CV parsed successfully!</div>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>Redirecting to your dashboard...</div>
          </>
        ) : status === "error" ? (
          <>
            <div style={{ fontSize: 15, fontWeight: 700, color: "var(--rose)", marginBottom: 4 }}>Upload failed</div>
            <div style={{ fontSize: 12, color: "rgba(247,95,123,0.7)", marginBottom: 14 }}>{error}</div>
            <button className="btn-ghost" onClick={e => { e.stopPropagation(); setStatus("idle"); }}
              style={{ fontSize: 12, padding: "6px 16px" }}>Try again</button>
          </>
        ) : isLoading ? (
          <>
            <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text)", marginBottom: 6 }}>
              {status === "uploading" ? `Uploading ${fileName}...` : "Claude AI is reading your CV..."}
            </div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              {status === "parsing" ? "Extracting experience, skills, and achievements" : "Hang on a moment"}
            </div>
            <div style={{ marginTop: 20, background: "var(--surface-hi)", borderRadius: 999, height: 4, overflow: "hidden" }}>
              <div style={{ height: "100%", width: status === "parsing" ? "75%" : "35%", background: "linear-gradient(90deg,var(--accent),#7B5FFF)", borderRadius: 999, transition: "width .6s ease" }} />
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text)", marginBottom: 6 }}>
              {status === "dragging" ? "Drop it here!" : "Drop your CV here"}
            </div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>PDF, DOCX, DOC, or TXT · up to 5MB</div>
            <div style={{ fontSize: 11, color: "var(--dim)" }}>or click to browse</div>
          </>
        )}
      </div>

      <div style={{ marginTop: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 11, color: "var(--dim)" }}>
        <span style={{ color: "var(--accent)" }}>✨</span>
        Powered by Claude AI — extracts all sections automatically
      </div>
    </div>
  );
}
