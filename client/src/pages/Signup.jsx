import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, setToken, setUser } from "../services/api";

export default function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/auth/register", { name, email, password });
      // Auto-login: register now returns a token
      setToken(data.token);
      setUser(data.user);
      // Phase 3B: New users go to onboarding first
      navigate("/onboarding", { replace: true });
    } catch (err) {
      let msg = "Signup failed.";
      if (err?.response?.data?.message) {
        msg = err.response.data.message;
      } else if (err?.response?.data?.errors?.[0]?.msg) {
        msg = err.response.data.errors[0].msg;
      } else if (err?.response?.status) {
        msg = `Error ${err.response.status}: ${err.response.statusText || "Server error"}`;
      } else if (err?.message) {
        msg = err.message;
      }
      setError(msg);
      console.error("Signup error:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-ft-bg text-ft-text">
      <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
        <div className="w-full rounded-ft-lg border border-ft-line bg-ft-surface p-6 shadow-ft">
          <div className="font-display text-lg font-bold text-ft-text">Create your account</div>
          <div className="mt-1 text-sm text-ft-muted">Start tracking habits and progress.</div>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <div>
              <label className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ft-muted">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                type="text"
                required
                className="mt-2 w-full rounded-ft-sm border border-ft-line bg-ft-surface-2 px-3 py-2.5 text-sm text-ft-text outline-none focus:border-ft-ember focus:ring-1 focus:ring-ft-ember/30 transition-colors"
                placeholder="Alex"
              />
            </div>
            <div>
              <label className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ft-muted">Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
                className="mt-2 w-full rounded-ft-sm border border-ft-line bg-ft-surface-2 px-3 py-2.5 text-sm text-ft-text outline-none focus:border-ft-ember focus:ring-1 focus:ring-ft-ember/30 transition-colors"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ft-muted">Password</label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                className="mt-2 w-full rounded-ft-sm border border-ft-line bg-ft-surface-2 px-3 py-2.5 text-sm text-ft-text outline-none focus:border-ft-ember focus:ring-1 focus:ring-ft-ember/30 transition-colors"
                placeholder="At least 6 characters"
              />
            </div>

            {error ? (
              <div className="rounded-xl border border-ft-red/30 bg-ft-red/10 px-3 py-2 text-sm text-ft-red">
                {error}
              </div>
            ) : null}

            <button
              disabled={loading}
              className="w-full rounded-ft px-4 py-2.5 text-sm font-bold text-white hover:-translate-y-0.5 transition-all shadow-ft-glow-ember disabled:opacity-60"
              style={{ background: 'var(--gradient)' }}
              type="submit"
            >
              {loading ? "Creating..." : "Create account"}
            </button>
          </form>

          <div className="mt-4 text-sm text-ft-muted">
            Already have an account?{" "}
            <Link className="font-semibold text-ft-ember hover:text-ft-gold transition-colors" to="/login">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
