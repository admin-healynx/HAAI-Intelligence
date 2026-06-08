"use client";
import { useState } from "react";
import { Topbar } from "@/components/layout/Topbar";

export default function ProPage() {
  const [billing, setBilling] = useState<"monthly"|"annual">("annual");

  const plans = [
    { name: "Free", price: 0, color: "var(--muted)", popular: false,
      features: ["5 template previews","Basic profile editor","3 AI enhancements/month","PDF download (watermarked)"],
      disabled: ["Unlimited templates","Real AI CV parsing","Unlimited AI enhance","ATS score","Priority support"] },
    { name: "Pro", price: billing === "annual" ? 199 : 249, color: "var(--accent)", popular: true,
      features: ["135 templates, all layouts","Real AI CV parsing on upload","Unlimited AI bullet enhancement","ATS score & keyword match","Pixel-perfect PDF + .docx export","Interview prep full access","Priority support"],
      disabled: [] },
  ];

  return (
    <>
      <Topbar />
      <div style={{ flex: 1, overflow: "auto", padding: "24px 28px" }}>
        <div style={{ textAlign: "center", marginBottom: 32, maxWidth: 500, margin: "0 auto 32px" }}>
          <h2 className="font-display" style={{ fontSize: 28, fontWeight: 800, color: "var(--text)", letterSpacing: "-0.04em", marginBottom: 8 }}>Unlock your full potential</h2>
          <p style={{ color: "var(--muted)", fontSize: 13 }}>Join 12,000+ professionals landing dream roles with HAAI Pro</p>
          <div style={{ display: "inline-flex", alignItems: "center", background: "var(--surface-hi)", borderRadius: 12, padding: 4, marginTop: 18 }}>
            {(["monthly","annual"] as const).map(b => (
              <button key={b} onClick={() => setBilling(b)} style={{
                padding: "8px 20px", borderRadius: 9, border: "none", cursor: "pointer",
                fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 700, transition: "all .2s",
                background: billing === b ? "linear-gradient(135deg,var(--accent),#7B5FFF)" : "transparent",
                color: billing === b ? "white" : "var(--muted)",
              }}>
                {b === "annual" ? "Annual — Save 20%" : "Monthly"}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, maxWidth: 720, margin: "0 auto" }}>
          {plans.map(plan => (
            <div key={plan.name} style={{
              background: plan.popular ? "linear-gradient(135deg,var(--surface) 0%,rgba(79,110,247,0.08) 100%)" : "var(--surface)",
              border: `1px solid ${plan.popular ? "rgba(79,110,247,0.4)" : "var(--border)"}`,
              borderRadius: 22, padding: 26, position: "relative", overflow: "hidden",
              boxShadow: plan.popular ? "0 0 50px var(--accent-glow)" : "none",
            }}>
              {plan.popular && (
                <div style={{ position: "absolute", top: 16, right: -30, background: "linear-gradient(135deg,var(--accent),#7B5FFF)", color: "white", fontSize: 10, fontWeight: 800, padding: "4px 38px", transform: "rotate(35deg)", letterSpacing: "0.05em" }}>POPULAR</div>
              )}
              <div className="font-display" style={{ fontSize: 20, fontWeight: 800, color: plan.color, marginBottom: 8 }}>{plan.name}</div>
              <div style={{ marginBottom: 20 }}>
                <span className="font-display" style={{ fontSize: 36, fontWeight: 800, color: "var(--text)" }}>
                  {plan.price === 0 ? "Free" : `₹${plan.price}`}
                </span>
                {plan.price > 0 && <span style={{ color: "var(--muted)", fontSize: 13 }}>/mo</span>}
              </div>
              <button className={plan.popular ? "btn-primary" : "btn-ghost"} style={{ width: "100%", justifyContent: "center", marginBottom: 20, padding: "11px 0" }}>
                {plan.popular ? "Upgrade to Pro" : "Current Plan"}
              </button>
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                {plan.features.map(f => (
                  <div key={f} style={{ display: "flex", alignItems: "flex-start", gap: 9, fontSize: 12 }}>
                    <span style={{ color: plan.popular ? "var(--teal)" : "var(--muted)", flexShrink: 0, marginTop: 1 }}>✓</span>
                    <span style={{ color: "var(--text)" }}>{f}</span>
                  </div>
                ))}
                {plan.disabled.map(f => (
                  <div key={f} style={{ display: "flex", alignItems: "flex-start", gap: 9, fontSize: 12, opacity: 0.3 }}>
                    <span style={{ color: "var(--muted)", flexShrink: 0, marginTop: 1 }}>✕</span>
                    <span style={{ color: "var(--muted)", textDecoration: "line-through" }}>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p style={{ textAlign: "center", fontSize: 12, color: "var(--dim)", marginTop: 20 }}>Cancel anytime · 7-day free trial · Secure payment via Razorpay</p>
      </div>
    </>
  );
}
