import Link from "next/link";
import { useRef, type PointerEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { getMessageType, type MessageTypeConfig } from "@/lib/messageTypes";
import { formats, Sticker } from "@/components/Formats";

const words = ["Anonymously.", "Honestly.", "Freely.", "Unfiltered."];
const stories = [
  { key: "crush", reply: "I lowkey like you", reaction: "heart" },
  { key: "confess", reply: "Can I tell you a secret?", reaction: "confess" },
];

export default function HeroSection({ onSelect }: { onSelect: (format: MessageTypeConfig) => void }) {
  const { user, userProfile } = useAuth();
  const hasLink = Boolean(user && userProfile?.onboardingComplete);
  const scene = useRef<HTMLDivElement>(null);

  function followPointer(event: PointerEvent<HTMLElement>) {
    if (!scene.current || event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    scene.current.style.setProperty("--dx", `${((event.clientX - bounds.left) / bounds.width - .5) * 24}px`);
    scene.current.style.setProperty("--dy", `${((event.clientY - bounds.top) / bounds.height - .5) * 22}px`);
  }

  return (
    <section id="hero" className="ink-hero" aria-labelledby="ink-hero-title" onPointerMove={followPointer}>
      <div className="hero-sky" aria-hidden="true"><i /><i /><i /></div>
      <div className="hero-scene" ref={scene}>
        <div className="hero-copy">
          <h1 id="ink-hero-title">
            <span className="hero-first">Say it.<i aria-hidden="true" /></span>
            <span className="sr-only"> Anonymously.</span>
            <span className="hero-words" aria-hidden="true">
              {words.map((word, i) => <span key={word} style={{ animationDelay: `${i * 3.6 - .44}s` }}>{word}</span>)}
            </span>
          </h1>
          <p>Share a link. Get anonymous confessions, hot takes and honest answers from your people.</p>
          <div className="hero-actions">
            <Link href={hasLink ? "/dashboard" : "/login"} className="ink-primary">
              {hasLink ? "Dashboard" : "Create your link"} <span aria-hidden="true" className="arrow-up" />
            </Link>
            <Link href="#features" className="hero-explore">Try a prompt <span aria-hidden="true">↓</span></Link>
          </div>
        </div>
        <div className="story-pair" aria-label="Example messages">
          {stories.map(({ key, reply, reaction }) => (
            <a key={key} href="#features" className={`hero-story story-${key}`} onClick={() => onSelect(getMessageType(key))}
              aria-label={`${reply} — try ${getMessageType(key).title}`}>
              <span className="story-motion">
                <span className="story-photo" />
                <Sticker name={reaction} />
                <span className="story-bubble">{reply}</span>
              </span>
            </a>
          ))}
        </div>
        <span aria-hidden="true" className="hero-floater ghost"><Sticker name="general" /></span>
        <span aria-hidden="true" className="hero-floater bolt"><Sticker name="bolt" /></span>
        <div className="hero-stars" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
      </div>
      <div className="format-ribbon">
        <div className="ribbon-track">
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1}>
              {formats.map((format) => (
                <a key={format.key} href="#features" tabIndex={copy ? -1 : 0} onClick={() => onSelect(format)}>
                  <Sticker name={format.key} />{format.title}
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
