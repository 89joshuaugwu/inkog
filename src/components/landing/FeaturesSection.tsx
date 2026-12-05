"use client";

import Link from "next/link";
import { useState } from "react";
import { getAvailableTypes } from "@/lib/messageTypes";

const types = getAvailableTypes();
const examples: Record<string, string> = {
  general: "Say anything...",
  rate: "7/10 because...",
  describe: "Funny, kind, confident",
  confess: "I've always wanted to tell you...",
  ship: "I'd ship you with...",
  surgery: "I'd add... / I'd remove... / I'd fix...",
  savage: "No filter — go ahead...",
  db: "They're a 10 but...",
  gbas: "Unpopular opinion: you...",
  crush: "Okay fine... yes/no because...",
};
const features = [
  { title: "Anonymous by default", description: "Send without showing your name, or choose to include it. You're in control.", path: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11ZM9 12l2 2 4-4" },
  { title: "Real-time delivery", description: "See incoming messages in your dashboard as they arrive.", path: "m13 2-9 12h7l-1 8 10-12h-7l1-8Z" },
  { title: "Share your link", description: "Copy your unique link or share a card on your socials and let the messages flow.", path: "m10 13 4-4M8 16l-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0M16 8l2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" },
  { title: "Privacy first", description: "Read the privacy policy to understand what information is collected and how it is used.", path: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2" },
  { title: "Works everywhere", description: "No app download needed. Open Inkognito on your phone, tablet or desktop.", path: "M7 2h10v20H7zM10 18h4" },
  { title: "Made for Naija", description: "The vibes, the energy, the audacity — it's all here. No dulling.", path: "M4 21V3m0 2c6-5 10 5 16 0v12c-6 5-10-5-16 0" },
];

export default function FeaturesSection() {
  const [selected, setSelected] = useState(types[0]);
  return (
    <section id="features" className="ink-section ink-format-section">
      <div className="ink-shell">
        <div className="ink-format-intro">
          <h2 className="ink-heading">What&apos;s your vibe?</h2>
          <p>Ten ways to start a conversation. Pick a format to see the prompt your friends can answer.</p>
        </div>
        <div className="ink-format-layout">
          <div className="ink-type-picker" role="group" aria-label="Explore message formats">
            {types.map((type) => (
              <button type="button" key={type.key} className="ink-type" aria-pressed={selected.key === type.key} onClick={() => setSelected(type)}>
                <span aria-hidden="true" className="ink-type-emoji">{type.emoji}</span>
                <span>{type.title}</span>
              </button>
            ))}
          </div>
          <div className="ink-format-preview" style={{ borderColor: selected.badgeBorder }}>
            <div aria-live="polite">
              <div className="flex items-center gap-3 mb-5">
                <span aria-hidden="true" className="text-3xl">{selected.emoji}</span>
                <span className="font-bold text-sm" style={{color: "#c4b5fd"}}>{selected.title} · Preview</span>
              </div>
              <p className="ink-preview-prompt">{selected.prompt}</p>
              <div className="ink-preview-example mt-5">{examples[selected.key] || selected.placeholder}</div>
            </div>
            <div>
              <Link href="/login" className="ink-primary w-full">Create your own link <span aria-hidden="true">→</span></Link>
              <p className="text-xs mt-3 text-center">Sign in to receive messages. This is a preview.</p>
            </div>
          </div>
        </div>
        <div className="ink-feature-list">
          {features.map((feature) => (
            <div className="ink-feature" key={feature.title}>
              <span className="ink-feature-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={feature.path}/></svg></span>
              <div>
                <h3>{feature.title}</h3>
                <p>{feature.description} {feature.title === "Privacy first" && <Link href="/privacy" className="underline underline-offset-4 text-violet-light">Privacy policy</Link>}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
