import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <LoginForm />
    </div>
  );
}
