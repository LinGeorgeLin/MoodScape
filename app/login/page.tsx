"use client";

import { useState } from "react";
import type { FormEventHandler } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const canUseSupabase = Boolean(supabase);

  const handleSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (!supabase) {
      setError("Supabase is not configured yet.");
      return;
    }
    setError(null);
    setLoading(true);

    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    const userId = signInData.user?.id;

    if (userId) {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("verify")
        .eq("id", userId)
        .single();

      if (profileError) {
        setError(profileError.message);
        return;
      }

      if (!profile?.verify) {
        await supabase.auth.signOut();
        setError("帳號尚未驗證，請等待管理者啟用。");
        return;
      }
    }

    router.push("/");
  };

  return (
    <div className="app-shell">
      <div className="bg-placeholder-layer" />

      <nav className="nav-bar">
        <Link className="nav-logo" href="/">
          MoodScape
        </Link>
        <div className="nav-actions">
          <Link
            href="/login"
            className="nav-btn nav-link"
          >
            Login
          </Link>
          <Link
            href="/signup"
            className="nav-btn nav-link"
          >
            Sign in
          </Link>
        </div>
      </nav>

      <div className="auth-shell">
        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="auth-title">Login</div>

          <label className="auth-field">
            <span className="auth-label">Email Address</span>
            <input
              className="auth-input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder=""
              required
            />
          </label>

          <label className="auth-field">
            <span className="auth-label">Password</span>
            <input
              className="auth-input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder=""
              required
            />
          </label>

          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? (
              <span className="loading-dots">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </span>
            ) : (
              "Login"
            )}
          </button>

          {!canUseSupabase ? (
            <div className="auth-muted auth-error">Supabase 尚未設定。</div>
          ) : null}

          {error ? (
            <div className="auth-muted auth-error">
              {error}
            </div>
          ) : null}

          <div className="auth-muted">
            No account yet? <Link className="auth-link" href="/signup">Sign up</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
