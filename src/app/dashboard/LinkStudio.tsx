import { useEffect, useState } from "react";
import { type UserProfile } from "@/context/AuthContext";
import { useToast } from "@/components/ToastProvider";
import { FormatPicker, Sticker, Shuffle, randomFormat, accent } from "@/components/Formats";
import { shareProfileCard } from "@/lib/shareProfileCard";
import { type MessageTypeConfig } from "@/lib/messageTypes";

function WhatsAppIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z" />
    </svg>
  );
}


export default function LinkStudio({ profile, selected, onSelect }: {
  profile: UserProfile;
  selected: MessageTypeConfig;
  onSelect: (format: MessageTypeConfig) => void;
}) {
  const [copied, setCopied] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const general = selected.key === "general";
  const path = `/u/${profile.username}${general ? "" : "/" + selected.key}`;
  const url = window.location.origin + path;
  const prompt = general && profile.prompt ? profile.prompt : selected.prompt;
  const text = encodeURIComponent(`${prompt.trim()}\n\n${url}`);
  const native = !!navigator.share;

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(""), 2200);
    return () => clearTimeout(timeout);
  }, [copied]);

  async function copy(snapchat = false) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      toast(snapchat ? "Link copied. Paste it into Snapchat." : "Link copied!", "success");
    } catch {
      toast("Open Preview and copy the address from your browser.", "error");
    }
  }

  async function share(card = false) {
    if (busy) return;
    setBusy(true);
    try {
      if (card) await shareProfileCard(profile, { ...selected, prompt }, url);
      else await navigator.share({ title: `@${profile.username} · ${selected.title}`, text: prompt.trim(), url });
    } catch (error) {
      if ((error as Error).name !== "AbortError") toast("Couldn’t share. Try copying the link instead.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="links-layout">
      <div>
        <div className="dash-toolbar">
          <h2>Pick your vibe</h2>
          <Shuffle onClick={() => onSelect(randomFormat(selected))} />
        </div>
        <p className="section-note">Choose what to ask, then share your link.</p>
        <FormatPicker selected={selected} onSelect={onSelect} />
      </div>
      <section className="link-card" style={accent(selected)} aria-label="Share your link">
        <div className="link-art" key={selected.key} aria-live="polite">
          <Sticker name={selected.key} />
          <span>{selected.title}</span>
          <h3>{prompt}</h3>
        </div>
        <div className="link-content">
          <div className="link-row">
            <span>{window.location.host}{path}</span>
            <a className="quiet-link" href={path} target="_blank" rel="noopener noreferrer">Preview</a>
          </div>
          <div className="action-pair">
            <button className="ink-primary" onClick={() => copy()}>{copied === url ? "Copied!" : "Copy link"}</button>
            <button className="ink-secondary" disabled={busy} onClick={() => share(true)}>{busy ? "Preparing…" : native ? "Share card" : "Save card"}</button>
          </div>
          <div className="share-row">
            <a target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${text}`}><WhatsAppIcon />WhatsApp</a>
            <a target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(prompt)}`}><FacebookIcon />Facebook</a>
            <button onClick={() => native ? share() : copy(true)}><Sticker name="general" />Snapchat</button>
            {native ? <button onClick={() => share()}><ShareIcon />More</button>
              : <a target="_blank" rel="noopener noreferrer" href={`https://twitter.com/intent/tweet?text=${text}`}><ShareIcon />Post to X</a>}
          </div>
        </div>
      </section>
    </div>
  );
}
