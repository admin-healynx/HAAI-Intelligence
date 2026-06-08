"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HAAILogo } from "@/components/ui/HAAILogo";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";

const NAV = [
  { href: "/dashboard",           label: "Profile",       icon: "user",     exact: true },
  { href: "/dashboard/templates", label: "Templates",     icon: "palette",  badge: "135" },
  { href: "/dashboard/interview", label: "Interview Prep",icon: "mic" },
  { href: "/dashboard/insights",  label: "Insights",      icon: "trending" },
  { href: "/dashboard/pro",       label: "Go Pro",        icon: "crown",    pro: true },
  { href: "/dashboard/settings",  label: "Settings",      icon: "settings" },
];

const icons: Record<string, string> = {
  user:     "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z",
  palette:  "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 011.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z",
  mic:      "M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3zM19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8",
  trending: "M23 6L13.5 15.5 8.5 10.5 1 18M17 6h6v6",
  crown:    "M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zM5 20h14",
  settings: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z",
  logout:   "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9",
};

function Icon({ name, size = 15, color = "currentColor" }: { name: string; size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { profile } = useProfile();

  const initials = user?.name
    ? user.name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase()
    : "??";

  return (
    <aside style={{
      width: 220, background: "var(--surface)", borderRight: "1px solid var(--border)",
      display: "flex", flexDirection: "column", padding: "24px 0", flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: "0 20px 28px" }}>
        <HAAILogo size={26} />
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "0 10px", display: "flex", flexDirection: "column", gap: 2 }}>
        {NAV.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href) && item.href !== "/dashboard";
          return (
            <Link key={item.href} href={item.href}
              className={`nav-item${isActive ? " active" : ""}`}>
              <Icon name={item.icon} size={15} color={isActive ? "var(--accent)" : "var(--muted)"} />
              {item.label}
              {item.badge && (
                <span style={{ marginLeft: "auto", fontSize: 10, background: "var(--accent-soft)", color: "var(--accent)", padding: "1px 6px", borderRadius: 4, fontWeight: 700 }}>
                  {item.badge}
                </span>
              )}
              {item.pro && (
                <span style={{ marginLeft: "auto", fontSize: 9, background: "linear-gradient(135deg,#F0B429,#F75F7B)", color: "white", padding: "2px 6px", borderRadius: 4, fontWeight: 800 }}>
                  PRO
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div style={{ padding: "16px 16px 0", borderTop: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 34, height: 34, borderRadius: "50%",
            background: "linear-gradient(135deg,var(--accent),#7B5FFF)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 12, fontWeight: 800, color: "white", flexShrink: 0,
          }}>{initials}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user?.name ?? user?.phone ?? "User"}
            </div>
            <div style={{ fontSize: 11, color: "var(--muted)" }}>
              {profile?.score ?? 0}% complete
            </div>
          </div>
        </div>
        <button onClick={logout} className="btn-ghost"
          style={{ width: "100%", justifyContent: "center", fontSize: 12, color: "var(--rose)", borderColor: "rgba(247,95,123,0.25)", padding: "7px 12px" }}>
          <Icon name="logout" size={13} color="var(--rose)" /> Log Out
        </button>
      </div>
    </aside>
  );
}
