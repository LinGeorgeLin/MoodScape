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
  hasMedia?: boolean;
}

const INITIAL_MESSAGES: Message[] = [
  { id: 1, role: "ai", content: "Hello, what's your name?" },
  { id: 2, role: "user", content: "My name is George" },
];

export default function Home() {
  const allowGuest = true;
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(3);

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

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session ?? null);
        setAuthReady(true);
      }
    });

    const { data } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const sendMessage = async () => {
    const canChat = allowGuest || Boolean(session);
    if (!canChat) return;
    const text = input.trim();
    if (!text) return;

    const userMsg: Message = { id: nextId.current++, role: "user", content: text };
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
    setMessages((prev) => [...prev, { id: nextId.current++, role: "ai", content: reply }]);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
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

      {/* ────────────────────── CHAT AREA ────────────────────── */}
      <div ref={chatRef} className="chat-area">
        {/* Centre the conversation thread */}
        <div className="chat-thread">
          {messages.map((msg) => (
            <div key={msg.id} className="msg-group msg-appear">
              {/* Bubble */}
              <div className={`msg-bubble-row ${msg.role === "ai" ? "is-ai" : "is-user"}`}>
                <div className={`msg-bubble ${msg.role === "ai" ? "bubble-ai" : "bubble-user"}`}>
                  {msg.content}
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
        <div className="input-glass input-wrapper">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={allowGuest || session ? "Type anything ....." : "Login to chat ..."}
            disabled={!allowGuest && !session}
            className={`input-field ${allowGuest || session ? "" : "is-disabled"}`}
          />

          <button
            onClick={sendMessage}
            disabled={!allowGuest && !session}
            className={`send-btn ${allowGuest || session ? "" : "is-disabled"}`}
          >
            <Send size={14} strokeWidth={1.8} />
          </button>
        </div>
      </div>
    </div>
  );
}
