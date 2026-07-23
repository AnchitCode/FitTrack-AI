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
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
        <div className="w-full rounded-2xl border border-slate-800 bg-slate-900/40 p-6 shadow-soft">
          <div className="text-lg font-semibold">Create your account</div>
          <div className="mt-1 text-sm text-slate-400">Start tracking habits and progress.</div>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                type="text"
                required
                className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-500/50"
                placeholder="Alex"
              />
            </div>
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
                minLength={6}
                autoComplete="new-password"
                className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-500/50"
                placeholder="At least 6 characters"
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
              {loading ? "Creating..." : "Create account"}
            </button>
          </form>

          <div className="mt-4 text-sm text-slate-400">
            Already have an account?{" "}
            <Link className="font-semibold text-emerald-300 hover:text-emerald-200" to="/login">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
