"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Send } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { hasSupabaseConfig, supabase } from "./lib/supabase/client";

interface Message {
  id: number;
  role: "ai" | "user";
  content: string;
  createdAt: number;
}

const now = Date.now();

const INITIAL_MESSAGES: Message[] = [
  { id: 1, role: "ai", content: "Hello, what's your name?", createdAt: now - 120000 },
  { id: 2, role: "user", content: "My name is George", createdAt: now - 60000 },
];

const formatTime = (value: number) =>
  new Date(value).toLocaleTimeString("zh-TW", {
    hour: "2-digit",
    minute: "2-digit",
  });

export default function Home() {
  const allowGuest = false;
  const envSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const envSupabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [verifyChecked, setVerifyChecked] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(3);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  useEffect(() => {
    if (allowGuest || !hasSupabaseConfig || !supabase) {
      setAuthReady(true);
      return;
    }

    const sb = supabase;

    let mounted = true;

    sb.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session ?? null);
        setAuthReady(true);
      }
    });

    const { data } = sb.auth.onAuthStateChange(async (_event, currentSession) => {
      setSession(currentSession);
      if (currentSession) {
        const { data: profile } = await sb
          .from("profiles")
          .select("verify")
          .eq("id", currentSession.user.id)
          .single();
        setIsVerified(Boolean(profile?.verify));
        setVerifyChecked(true);
      } else {
        setIsVerified(false);
        setVerifyChecked(false);
      }
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const sb = supabase;
    if (!sb || !session) return;

    const loadVerify = async () => {
      const { data: profile } = await sb
        .from("profiles")
        .select("verify")
        .eq("id", session.user.id)
        .single();

      setIsVerified(Boolean(profile?.verify));
      setVerifyChecked(true);
    };

    loadVerify();
  }, [session]);

  const sendMessage = async () => {
    const canChat = allowGuest || (Boolean(session) && isVerified);
    if (!canChat) return;
    const text = input.trim();
    if (!text) return;

    const userMsg: Message = {
      id: nextId.current++,
      role: "user",
      content: text,
      createdAt: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulate AI response
    await new Promise((r) => setTimeout(r, 1400 + Math.random() * 600));

    const aiReplies = [
      "今天先不用努力也沒關係。",
      "外面的雨聲會陪你一下。",
      "你的感受，我都聽見了。",
      "有時候，只是說出來，就已經很勇敢了。",
      "你不需要解釋太多，我在這裡。",
    ];
    const reply = aiReplies[Math.floor(Math.random() * aiReplies.length)];

    setIsTyping(false);
    setMessages((prev) => [
      ...prev,
      { id: nextId.current++, role: "ai", content: reply, createdAt: Date.now() },
    ]);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
    } finally {
      setSession(null);
      setIsVerified(false);
      setVerifyChecked(false);
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="app-shell">
      {/* ── Soft background layer (swap for <Image> later) ── */}
      <div className="bg-placeholder-layer" />

      {/* ── Background image slot ──
          To add a background image, replace the div above with:
          <Image src="/your-bg.jpg" alt="" fill className="object-cover opacity-60" priority />
          and keep this comment as a reminder.
      */}

      {/* ────────────────────── NAVBAR ────────────────────── */}
      <nav className="nav-bar">
        {/* Logo */}
        <Link className="nav-logo" href="/">
          MoodScape
        </Link>

        {/* Centre status dot */}
        <div className="nav-center">
          {isTyping ? (
            <Image src="/preview.gif" alt="AI replying" width={20} height={20} />
          ) : null}
        </div>

        {/* Auth buttons */}
        <div className="nav-actions">
          {session ? (
            <button
              className="nav-btn nav-link nav-button nav-logout"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? (
                <span className="loading-dots">
                  <span className="dot" />
                  <span className="dot" />
                  <span className="dot" />
                </span>
              ) : (
                "Logout"
              )}
            </button>
          ) : (
            <>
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
            </>
          )}
        </div>
      </nav>

      {/* ────────────────────── CHAT AREA ────────────────────── */}
      <div ref={chatRef} className="chat-area">
        {/* Centre the conversation thread */}
        <div className="chat-thread">
          {messages.map((msg) => (
            <div key={msg.id} className="msg-group msg-appear">
              {/* Bubble */}
              <div className={`msg-bubble-row ${msg.role === "ai" ? "is-ai" : "is-user"}`}>
                <div className={`msg-bubble ${msg.role === "ai" ? "bubble-ai" : "bubble-user"}`}>
                  <div className="msg-text">{msg.content}</div>
                </div>
              </div>
              <div className={`msg-time-row ${msg.role === "ai" ? "is-ai" : "is-user"}`}>
                <div className="msg-time" suppressHydrationWarning>
                  {isClient ? formatTime(msg.createdAt) : ""}
                </div>
              </div>

            </div>
          ))}

          {/* AI typing indicator */}
          {isTyping && (
            <div className="msg-appear msg-typing-row">
              <div className="msg-typing bubble-ai">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ────────────────────── INPUT BAR ────────────────────── */}
      <div className="input-bar">
        {!allowGuest && !session && authReady ? (
          <div className="input-hint">Login to activate AI chat.</div>
        ) : null}
        {!allowGuest && session && verifyChecked && !isVerified ? (
          <div className="input-hint">帳號尚未驗證，請等待管理者啟用。</div>
        ) : null}
        <div className="input-glass input-wrapper">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={
              allowGuest || (session && isVerified) ? "Type anything ....." : "Login to chat ..."
            }
            disabled={!allowGuest && (!session || !isVerified)}
            className={`input-field ${allowGuest || (session && isVerified) ? "" : "is-disabled"}`}
          />

          <button
            onClick={sendMessage}
            disabled={!allowGuest && (!session || !isVerified)}
            className={`send-btn ${allowGuest || (session && isVerified) ? "" : "is-disabled"}`}
          >
            <Send size={14} strokeWidth={1.8} />
          </button>
        </div>
      </div>
    </div>
  );
}
