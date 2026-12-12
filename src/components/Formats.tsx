import { type CSSProperties, useEffect, useRef } from "react";
import { getAvailableTypes, type MessageTypeConfig } from "@/lib/messageTypes";

export const formats = getAvailableTypes();

// Tiles in the local four-column Fluent Emoji sprite, in reading order.
const tiles = ["general", "rate", "describe", "confess", "ship", "surgery", "savage", "db", "gbas", "crush", "heart", "bolt"];

export function Sticker({ name }: { name: string }) {
  const tile = Math.max(0, tiles.indexOf(name));
  const position = `${(tile % 4) * 100 / 3}% ${Math.floor(tile / 4) * 50}%`;
  return <span aria-hidden="true" className="sticker" style={{ backgroundPosition: position }} />;
}

export function accent(format: MessageTypeConfig) {
  return { "--accent": format.badgeBorder.replace("0.4", "1") } as CSSProperties;
}

export function FormatPicker({ selected, onSelect }: {
  selected: MessageTypeConfig;
  onSelect: (format: MessageTypeConfig) => void;
}) {
  const picker = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = picker.current;
    const choice = list?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!list || !choice || list.scrollWidth <= list.clientWidth) return;
    const offset = choice.offsetLeft - (list.clientWidth - choice.offsetWidth) / 2;
    list.scrollTo({ left: offset, behavior: "auto" });
  }, [selected]);

  return (
    <div className="format-picker" role="group" aria-label="Choose a message format" ref={picker}>
      {formats.map((format) => (
        <button type="button" key={format.key} className="format-choice" style={accent(format)}
          aria-pressed={format.key === selected.key} onClick={() => onSelect(format)}>
          <Sticker name={format.key} />
          {format.key === "general" ? "Anonymous" : format.title}
        </button>
      ))}
    </div>
  );
}

export function Shuffle({ onClick }: { onClick: () => void }) {
  return <button type="button" className="shuffle" onClick={onClick}>
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 4-3m6-7q1-2 3-2h3m-3-3 3 3-3 3"/>
    </svg>
    Surprise me
  </button>;
}

export function randomFormat(current: MessageTypeConfig) {
  const options = formats.filter((format) => format.key !== current.key);
  return options[Math.floor(Math.random() * options.length)];
}
