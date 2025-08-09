import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

type StoredUser = {
  id: string;
  name: string;
  email: string;
  password?: string;
  isAdmin?: boolean;
};

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const location = useLocation() as any;
  const from = location.state?.from?.pathname || "/";

  // If already logged in, bounce away
  useEffect(() => {
    const raw = localStorage.getItem("auth_user");
    if (raw) navigate(from, { replace: true });
  }, [from, navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      // Simple localStorage-based auth to avoid any async store dependency loops
      const usersRaw = localStorage.getItem("users");
      const users: StoredUser[] = usersRaw ? JSON.parse(usersRaw) : [];

      const user = users.find(u => u.email?.toLowerCase() === email.toLowerCase() && u.password === password);
      if (!user) {
        setError("Invalid email or password. Please register first if you don't have an account.");
        setSubmitting(false);
        return;
      }
      // Persist session for ProtectedRoute
      localStorage.setItem("auth_user", JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
        isAdmin: !!user.isAdmin
      }));

      navigate(from, { replace: true });
    } catch (err) {
      setError("Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <div className="card p" style={{ padding: "1.25rem" }}>
        <h2>Login</h2>
        <p className="text-muted">Welcome back! Please sign in to continue.</p>
        <form onSubmit={onSubmit}>
          <label className="label" htmlFor="email">Email</label>
          <input
            id="email"
            className="input"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <div className="space" />
          <label className="label" htmlFor="password">Password</label>
          <input
            id="password"
            className="input"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          {error && (
            <>
              <div className="space" />
              <div style={{ color: "var(--danger)", fontWeight: 600 }}>{error}</div>
            </>
          )}
          <div className="space" />
          <button className="btn primary block" type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <div className="space" />
        <p className="text-muted">
          Don’t have an account? <a href="#/register">Create one</a>
        </p>
      </div>
    </div>
  );
}