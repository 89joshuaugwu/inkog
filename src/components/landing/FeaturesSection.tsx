import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { FormatPicker, Sticker, Shuffle, randomFormat, accent } from "@/components/Formats";
import { formatLink } from "@/lib/formatLink";
import type { MessageTypeConfig } from "@/lib/messageTypes";

const examples: Record<string, string[]> = {
  general: ["You make everyone feel like they belong.", "I still laugh about that bus ride 😂", "Your playlists deserve their own radio station."],
  rate: ["9/10. One point off for stealing my fries.", "10/10. You show up when it counts.", "8/10. You’d get a 10 if you replied on time."],
  describe: ["Funny. Loyal. Unpredictable.", "Soft life ambassador", "Brilliant, stubborn, unforgettable."],
  confess: ["I kept the note you slipped into my bag.", "I was the one who finished the jollof 😭", "I practised saying hi to you in the mirror."],
  ship: ["You and the person who always likes your stories.", "You and my best friend. Same wild laugh!", "You and a holiday. You’ve earned it."],
  surgery: ["Add a little patience. Remove the 6 a.m. calls.", "Keep the jokes. Fix the sleep schedule.", "I’d give you a proper off switch for work."],
  savage: ["Your ‘I’m outside’ means you just woke up.", "Your screen time deserves a salary.", "You can find trouble in an empty room."],
  db: ["They’re a 10 but they clap when the plane lands.", "They’re a 10 but they reply with just ‘k’.", "They’re a 10 but they hate plantain."],
  gbas: ["You’re secretly the softest person in the group.", "You should’ve won that dance battle.", "Your voice notes need chapter titles."],
  crush: ["I lowkey like you. There, I said it.", "I still remember what you wore that Friday.", "I was hoping you’d ask me to stay."],
};

export default function FeaturesSection({ selected, onSelect }: {
  selected: MessageTypeConfig;
  onSelect: (format: MessageTypeConfig) => void;
}) {
  const { user, userProfile } = useAuth();
  const [reply, setReply] = useState(0);
  const replies = examples[selected.key];
  const target = user && userProfile?.onboardingComplete ? "/dashboard" : "/login";
  return (
    <section id="features" className="ink-section ink-shell playground">
      <div className="prompt-options">
        <h2 className="ink-heading">Pick your <em>vibe.</em></h2>
        <p className="section-note">Try a prompt to see what your friends could say.</p>
        <FormatPicker selected={selected} onSelect={onSelect} />
        <Shuffle onClick={() => onSelect(randomFormat(selected))} />
      </div>
      <div className="sample-stage" style={accent(selected)}>
        <div className="sample-card" key={selected.key} aria-live="polite">
          <div className="sample-question">
            <Sticker name={selected.key} />
            <span>{selected.title}</span>
            <h3>{selected.prompt}</h3>
          </div>
          <div className="sample-answer">
            <small>Example reply</small>
            <p key={reply}>{replies[reply]}</p>
            <button type="button" onClick={() => setReply((i) => (i + 1) % replies.length)}>
              Another reply <span aria-hidden="true">↻</span>
            </button>
          </div>
        </div>
        <Link className="ink-primary" href={formatLink(target, selected.key)}>Use this prompt <span aria-hidden="true" className="arrow-up" /></Link>
      </div>
    </section>
  );
}
