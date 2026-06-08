"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { HAAILogo } from "@/components/ui/HAAILogo";
import { Spinner } from "@/components/ui";
import { trpc } from "@/lib/trpc";
import { useAuthStore } from "@/store/authStore";

export function LoginForm() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);

  const sendOtp = trpc.auth.sendOtp.useMutation({
    onSuccess: (data: any) => { setStep("otp"); setError(""); if (data.devOtp) setDevOtp(data.devOtp); },
    onError: (err: any) => setError(err.message),
  });

  const verifyOtp = trpc.auth.verifyOtp.useMutation({
    onSuccess: (data: any) => {
      if (data.success && data.user) {
        setUser({ id: data.user.id, phone: data.user.phone ?? phone, name: data.user.name ?? null });
        router.push("/dashboard");
      }
    },
    onError: (err: any) => setError(err.message),
  });

  const handleSend = () => {
    if (phone.length !== 10) { setError("Enter a valid 10-digit number"); return; }
    setError(""); sendOtp.mutate({ phone });
  };

  const handleVerify = () => {
    if (otp.length !== 6) { setError("Enter the 6-digit OTP"); return; }
    setError(""); verifyOtp.mutate({ phone, otp });
  };

  const loading = sendOtp.isPending || verifyOtp.isPending;

  return (
    <div style={{ width: "100%", maxWidth: 400 }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 32 }}>
        <HAAILogo size={32} />
      </div>

      <div className="card" style={{ padding: 32 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: "var(--accent-soft)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 22 }}>
            {step === "phone" ? "📱" : "🔑"}
          </div>
          <h2 className="font-display" style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", letterSpacing: "-0.03em" }}>
            {step === "phone" ? "Welcome back" : "Verify OTP"}
          </h2>
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>
            {step === "phone" ? "Enter your mobile number to continue" : `OTP sent to +91 ${phone}`}
          </p>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 11, fontWeight: 800, color: "var(--muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            {step === "phone" ? "Mobile Number" : "One-Time Password"}
          </label>
          <div style={{ display: "flex", alignItems: "center", background: "var(--surface-hi)", border: `1px solid ${error ? "var(--rose)" : "var(--border)"}`, borderRadius: 10, padding: "0 14px" }}>
            {step === "phone" && <span style={{ fontSize: 13, color: "var(--muted)", flexShrink: 0, paddingRight: 8 }}>+91</span>}
            <input
              value={step === "phone" ? phone : otp}
              onChange={(e) => {
                setError("");
                if (step === "phone") setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                else setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
              }}
              onKeyDown={(e) => e.key === "Enter" && (step === "phone" ? handleSend() : handleVerify())}
              placeholder={step === "phone" ? "9876543210" : "123456"}
              style={{ background: "transparent", border: "none", padding: "12px 0", flex: 1, outline: "none", color: "var(--text)", fontSize: 15 }}
              autoFocus
            />
          </div>
          {error && <p style={{ marginTop: 5, fontSize: 12, color: "var(--rose)" }}>{error}</p>}
        </div>

        {devOtp && (
          <div style={{ marginBottom: 14, padding: "10px 14px", background: "var(--gold-soft)", border: "1px solid rgba(240,180,41,0.25)", borderRadius: 10, fontSize: 12, color: "var(--gold)", textAlign: "center" }}>
            <strong>DEV MODE</strong> — OTP is:{" "}
            <button onClick={() => setOtp(devOtp)} style={{ background: "none", border: "none", color: "var(--gold)", fontWeight: 800, fontFamily: "monospace", fontSize: 14, cursor: "pointer", textDecoration: "underline" }}>
              {devOtp}
            </button>
          </div>
        )}

        <button className="btn-primary" onClick={step === "phone" ? handleSend : handleVerify} disabled={loading}
          style={{ width: "100%", justifyContent: "center", padding: "13px 24px", fontSize: 14 }}>
          {loading && <Spinner size={14} />}
          {loading ? "Processing..." : step === "phone" ? "Send OTP →" : "Verify & Login →"}
        </button>

        {step === "otp" && (
          <button onClick={() => { setStep("phone"); setOtp(""); setError(""); setDevOtp(null); }}
            style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontSize: 12, width: "100%", marginTop: 14, fontFamily: "var(--font-body)" }}>
            ← Change number
          </button>
        )}
      </div>

      <p style={{ textAlign: "center", fontSize: 12, color: "var(--dim)", marginTop: 16 }}>
        New here? We'll create your account automatically.
      </p>
    </div>
  );
}
