"use client";

import { useState } from "react";
import { getAvailableTypes } from "@/lib/messageTypes";

const samples = [
  "You always save me a seat.",
  "9/10. One point off for stealing my fries.",
  "Warm. Curious. Loyal.",
  "I kept the first note you wrote me.",
  "You and the person who knows your coffee order.",
  "I’d add a whole extra hour to your lunch break.",
  "Your five-minute story has three seasons.",
  "They’re a 10 but they send eight-minute voice notes.",
  "Your second playlist is the better one.",
  "Yes. The coffee invite was a hint.",
];

export default function FeaturesSection() {
  const types = getAvailableTypes();
  const [index, setIndex] = useState(0);
  const type = types[index];
  return (
    <section className="prompt-section" id="features">
      <div className="wrap prompt-layout">
        <div>
          <p className="kicker">
            <i /> The prompts
          </p>
          <h2>
            What do you
            <br />
            want to <em>hear?</em>
          </h2>
          <p className="section-intro">
            Choose a prompt to see the kind of note it invites.
          </p>
          <div className="prompt-options" aria-label="Choose a sample prompt">
            {types.map((item, i) => (
              <button
                key={item.key}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              >
                {item.badgeLabel}
              </button>
            ))}
          </div>
          <button
            className="text-link shuffle"
            onClick={() =>
              setIndex(
                (index + 1 + Math.floor(Math.random() * (types.length - 1))) %
                  types.length,
              )
            }
          >
            ✳ Surprise me
          </button>
        </div>
        <article className="example-note" aria-live="polite" key={type.key}>
          <small className="mono">Sample · {type.badgeLabel}</small>
          <p className="note-question">{type.prompt}</p>
          <blockquote>“{samples[index]}”</blockquote>
          <span className="note-sign">— Anonymous</span>
        </article>
      </div>
    </section>
  );
}
