import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api, setToken, setUser } from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/auth/login", { email, password });
      setToken(data.token);
      setUser(data.user);
      navigate(from, { replace: true });
    } catch (err) {
      let msg = "Login failed.";
      if (err?.response?.data?.message) {
        msg = err.response.data.message;
      } else if (err?.response?.status) {
        msg = `Error ${err.response.status}: ${err.response.statusText || "Server error"}`;
      } else if (err?.message) {
        msg = err.message;
      }
      setError(msg);
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
        <div className="w-full rounded-2xl border border-slate-800 bg-slate-900/40 p-6 shadow-soft">
          <div className="text-lg font-semibold">Welcome back</div>
          <div className="mt-1 text-sm text-slate-400">Sign in to your FitTrack AI dashboard.</div>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
                className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-500/50"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Password</label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                required
                autoComplete="current-password"
                className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-500/50"
                placeholder="••••••••"
              />
            </div>

            {error ? (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                {error}
              </div>
            ) : null}

            <button
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:opacity-95 disabled:opacity-60"
              type="submit"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-4 text-sm text-slate-400">
            New here?{" "}
            <Link className="font-semibold text-emerald-300 hover:text-emerald-200" to="/signup">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
