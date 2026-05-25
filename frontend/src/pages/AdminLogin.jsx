import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("postify_token");
    if (!token) {
      setChecking(false);
      return;
    }
    api
      .me()
      .then(() => navigate("/admin/dashboard", { replace: true }))
      .catch(() => {
        localStorage.removeItem("postify_token");
        setChecking(false);
      });
  }, [navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token } = await api.login(email, password);
      localStorage.setItem("postify_token", token);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <main className="content content-narrow">
        <p className="muted">Checking session…</p>
      </main>
    );
  }

  return (
    <main className="content content-narrow">
      <section className="auth-box">
        <Link to="/" className="auth-back">
          ← Back to stories
        </Link>
        <h1>Sign in</h1>
        <p className="auth-sub">
          Use your editor account to manage posts and drafts.
        </p>
        <form onSubmit={handleSubmit}>
          {error && <p className="error">{error}</p>}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Signing in…" : "Go to dashboard"}
          </button>
        </form>
        <p className="auth-hint">
          First time? Run <code>npm run seed</code> in the backend folder, then
          sign in with the email and password from your <code>.env</code> file
          (defaults: admin@postify.com / admin123).
        </p>
      </section>
    </main>
  );
}
