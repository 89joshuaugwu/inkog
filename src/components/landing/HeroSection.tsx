"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const words = ["Anonymously.", "Honestly.", "Freely.", "Unfiltered."];

export default function HeroSection() {
  const [word, setWord] = useState(0);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    const update = () => {
      if (timer) clearInterval(timer);
      if (preference.matches) setWord(0);
      else timer = setInterval(() => setWord((current) => (current + 1) % words.length), 3400);
    };
    update();
    preference.addEventListener("change", update);
    return () => {
      if (timer) clearInterval(timer);
      preference.removeEventListener("change", update);
    };
  }, []);

  return (
    <section id="hero" className="ink-hero">
      <div className="ink-shell ink-hero-inner">
        <div className="ink-hero-copy">
          <h1 className="font-display">
            Say it.
            <span className="sr-only"> Anonymously.</span>
            <span className="ink-hero-word" aria-hidden="true"><span key={word}>{words[word]}</span></span>
          </h1>
          <p className="ink-hero-description">
            Nigeria&apos;s boldest anonymous messaging platform. Get real opinions,
            honest confessions, and unfiltered thoughts from your people — no fear, no judgment.
          </p>
          <div className="ink-hero-actions">
            <Link href="/login" className="ink-primary">
              Create your link
              <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
            </Link>
            <Link href="#how-it-works" className="ink-secondary">See how it works</Link>
          </div>
          <div className="ink-hero-trust">
            <span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></svg> Anonymous by default</span>
            <span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/></svg> Real-time messages</span>
            <span>🇳🇬 Made for Naija</span>
          </div>
        </div>
        <div className="ink-stage">
          <div className="ink-stage-art">
            <Image src="/logo.png" alt="Inkognito's original purple and cyan hooded mascot" fill priority sizes="(max-width: 767px) 85vw, (max-width: 940px) 380px, 440px" />
          </div>
          <div className="ink-bubble ink-bubble-a" aria-hidden="true"><span className="ink-bubble-emoji">😍</span><div><small>Crush</small>Your smile is everything.</div></div>
          <div className="ink-bubble ink-bubble-b" aria-hidden="true"><span className="ink-bubble-emoji">🤫</span><div><small>Confess</small>I&apos;ve always wanted to tell you...</div></div>
          <div className="ink-bubble ink-bubble-c" aria-hidden="true"><span className="ink-bubble-emoji">💯</span><div><small>Anonymous message</small>No cap, you&apos;re the realest.</div></div>
          <span className="ink-stage-caption">Illustrative messages</span>
        </div>
      </div>
    </section>
  );
}
