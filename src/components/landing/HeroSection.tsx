"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getAvailableTypes } from "@/lib/messageTypes";

const words = ["Anonymously.", "Honestly.", "Freely.", "Unfiltered."];
const messages = ["Your smile is everything 😍", "I've always wanted to tell you... 🤫", "No cap, you're the realest 💯"];
const particles = [[8, 15], [92, 22], [18, 75], [85, 68], [45, 10], [72, 85], [30, 92], [60, 5]];

export default function HeroSection() {
  const { user, userProfile } = useAuth();
  const hasLink = Boolean(user && userProfile?.onboardingComplete);
  const [paused, setPaused] = useState(false);
  const glow = useRef<HTMLDivElement>(null);

  return (
    <section id="hero" className="ink-hero" aria-labelledby="ink-hero-title" data-paused={paused}
      onPointerMove={(event) => {
        if (paused || event.pointerType !== "mouse" || !glow.current || !glow.current.getClientRects().length) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        glow.current.style.transform = `translate(${event.clientX - bounds.left}px, ${event.clientY - bounds.top}px)`;
      }}>
      <div className="ink-hero-atmosphere" aria-hidden="true">
        <div ref={glow} className="ink-hero-glow" />
        {particles.map(([x, y], index) => (
          <i key={x} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `-${index * .7}s` }} />
        ))}
        <span className="ink-hero-ghost">👻</span><span className="ink-hero-bolt">⚡</span>
        <span className="ink-hero-lock">🔒</span><span className="ink-hero-chat">💬</span>
      </div>

      <div className="ink-hero-copy">
        <p className="ink-hero-location">Live in Nigeria 🇳🇬</p>
        <h1 id="ink-hero-title" className="font-display">
          Say it.<span className="sr-only"> Anonymously.</span>{" "}
          <span className="ink-hero-words" aria-hidden="true">
            {words.map((word, index) => (
              <span key={word} style={{ animationDelay: `${index * 3.2}s` }}>{word}</span>
            ))}
          </span>
        </h1>
        <p className="ink-hero-description">
          Nigeria&apos;s boldest anonymous messaging platform. Get real opinions, honest confessions,
          and unfiltered thoughts from your people — no fear, no judgment.
        </p>
        <div className="ink-hero-actions">
          <Link href={hasLink ? "/dashboard" : "/login"} className="ink-primary">
            {hasLink ? "Open your dashboard" : "Create your link"} <span aria-hidden="true">→</span>
          </Link>
          <Link href="#how-it-works" className="ink-secondary">See how it works</Link>
        </div>
        <ul className="ink-hero-details">
          <li>Anonymous by default</li><li>{getAvailableTypes().length} message formats</li>
        </ul>
        <ul className="ink-hero-samples" aria-label="Example messages">
          {messages.map((message) => <li key={message}>{message}</li>)}
        </ul>
      </div>

      <button type="button" className="ink-hero-motion" onClick={() => setPaused(!paused)}
        aria-label={paused ? "Play hero animation" : "Pause hero animation"}
        title={paused ? "Play animation" : "Pause animation"}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
          {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 3h3v10H4zm5 0h3v10H9z" />}
        </svg>
      </button>
    </section>
  );
}
