"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const rawText = await response.text();
      let result: { error?: string } = {};

      if (rawText) {
        try {
          result = JSON.parse(rawText) as { error?: string };
        } catch {
          result = {};
        }
      }
      setLoading(false);

      if (!response.ok) {
        setError(result.error ?? rawText ?? "Signup failed.");
        return;
      }
    } catch {
      setLoading(false);
      setError("無法連線到伺服器，請稍後再試。");
      return;
    }

    setInfo("Check your email to confirm your account.");
    router.push("/login");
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
          <div className="auth-title">Sign in</div>

          <label className="auth-field">
            <span className="auth-label">Name</span>
            <input
              className="auth-input"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder=""
              required
            />
          </label>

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
              "Sign in"
            )}
          </button>

          {error ? (
            <div className="auth-muted auth-error">
              {error}
            </div>
          ) : null}

          {info ? <div className="auth-muted">{info}</div> : null}

          <div className="auth-muted">
            Already have an account? <Link className="auth-link" href="/login">Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
