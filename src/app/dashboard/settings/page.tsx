"use client";
import { useState } from "react";
import { Topbar } from "@/components/layout/Topbar";
import { Toggle } from "@/components/ui";

export default function SettingsPage() {
  const [dark, setDark] = useState(true);
  const [aiSugg, setAiSugg] = useState(true);
  const [skillMatch, setSkillMatch] = useState(true);
  const [ats, setAts] = useState(false);
  const [visibility, setVisibility] = useState(true);
  const [notifs, setNotifs] = useState(false);

  const Section = ({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) => (
    <div className="card fu" style={{ padding: 22, marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--accent-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>{icon}</div>
        <span className="font-display" style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>{title}</span>
      </div>
      {children}
    </div>
  );

  return (
    <>
      <Topbar />
      <div style={{ flex: 1, overflow: "auto", padding: "24px 28px", maxWidth: 640 }}>
        <div style={{ marginBottom: 20 }}>
          <h2 className="font-display" style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", letterSpacing: "-0.03em" }}>Settings</h2>
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>Personalise your HAAI experience</p>
        </div>

        <Section icon="🎨" title="Appearance">
          <Toggle on={dark} onToggle={() => setDark(d => !d)} label="Dark Mode" description="Switch to light mode for a cleaner look" />
        </Section>

        <Section icon="✨" title="AI Features">
          <Toggle on={aiSugg} onToggle={() => setAiSugg(v => !v)} label="AI Auto-Suggestions" description="Show AI tips while editing your profile" />
          <Toggle on={skillMatch} onToggle={() => setSkillMatch(v => !v)} label="Smart Skill Matching" description="Auto-suggest skills based on your job title" />
          <Toggle on={ats} onToggle={() => setAts(v => !v)} label="ATS Score (Beta)" description="Real-time ATS compatibility score as you edit" />
        </Section>

        <Section icon="🔒" title="Privacy & Account">
          <Toggle on={visibility} onToggle={() => setVisibility(v => !v)} label="Profile Visibility" description="Allow recruiters to find your public profile" />
          <Toggle on={notifs} onToggle={() => setNotifs(v => !v)} label="Email Notifications" description="Get notified when your profile is viewed" />
          <div style={{ marginTop: 12, padding: "14px 16px", background: "var(--rose-soft)", border: "1px solid rgba(247,95,123,0.2)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--rose)" }}>Delete Account</div>
              <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>Permanently remove all your data</div>
            </div>
            <button style={{ padding: "6px 14px", background: "transparent", border: "1px solid rgba(247,95,123,0.35)", borderRadius: 8, color: "var(--rose)", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "var(--font-body)" }}>Delete</button>
          </div>
        </Section>
      </div>
    </>
  );
}
