import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="brand">
          <span className="brand-mark">GRS</span>
          <span className="brand-name">Geo Ranking System</span>
        </div>
        <h1 className="login-title">Sign in to your dashboard</h1>
        <p className="login-sub">Authority Solutions · local-SEO platform</p>
        <LoginForm />
      </section>
    </main>
  );
}
