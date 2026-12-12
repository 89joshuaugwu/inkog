"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useToast } from "@/components/ToastProvider";
import { collection, query, where, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, set, increment } from "firebase/database";
import { db, rtdb } from "@/lib/firebase";
import { getMessageType } from "@/lib/messageTypes";
import { readSenderName, rememberSenderName } from "@/lib/senderName";
import { sendEmail } from "@/lib/sendEmail";
import { Sticker, accent } from "@/components/Formats";
import Avatar from "@/components/Avatar";
import Loading from "@/app/loading";

interface UserProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  username: string;
  bio: string;
  prompt: string;
  email?: string;
  notificationPrefs?: {
    emailNewMessage?: boolean;
    pushNewMessage?: boolean;
  };
}


export default function Composer({ username, type = "general" }: { username: string; type?: string }) {
  const { toast } = useToast();
  const config = getMessageType(type);
  const [profile, setProfile] = useState<UserProfile | null>();
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState(config.preText ?? "");
  const [sending, setSending] = useState(false);
  const [sentAs, setSentAs] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [showName, setShowName] = useState(false);
  const [senderName, setSenderName] = useState(readSenderName);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let current = true;
    const q = query(collection(db, "users"), where("username", "==", username));
    getDocs(q).then(snap => {
      if (current) setProfile(snap.empty ? null : { ...snap.docs[0].data(), uid: snap.docs[0].id } as UserProfile);
    }).catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [username]);

  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const signature = showName ? senderName.trim() : "";
  const needsName = showName && !signature;
  const words = message.trim().split(/\s+/).filter(Boolean).length;
  const threeWords = config.validation === "exactWords3";
  const rating = config.validation === "hasRating";
  const score = message.match(/^\s*([1-9]|10)\/10\b/);
  const limit = threeWords ? 100 : 500;

  function validate() {
    const text = message.trim();
    const body = config.preText && text.startsWith(config.preText.trim())
      ? text.slice(config.preText.trim().length).trim() : text;
    if (!text) return "Write a message first";
    if (threeWords && words !== 3) return "Use exactly 3 words";
    if (rating && !/(?:^|[^\w./-])(?:10|[1-9])(?:\/10)?(?=$|[^\w/])/.test(text)) {
      return "Choose a rating from 1 to 10";
    }
    if (rating && score && !text.slice(score[0].length).trim()) return "Add a reason for your score";
    if (config.minChars && body.length < config.minChars) return `Use at least ${config.minChars} characters`;
    if (text.length > limit) return `Max ${limit} characters`;
    return null;
  }

  function insertEmoji(emoji: string) {
    const input = field.current;
    if (!input) return;
    const { selectionStart: start, selectionEnd: end } = input;
    const next = message.slice(0, start) + emoji + message.slice(end);
    if (next.length > limit) return;
    setMessage(next);
    input.focus();
    requestAnimationFrame(() => input.setSelectionRange(start + emoji.length, start + emoji.length));
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!profile || sending || cooldown || needsName) return;
    const err = validate();
    if (err) { toast(err, "error"); return; }

    setSending(true);
    try {
      await addDoc(collection(db, "messages"), {
        content: message.trim(),
        recipientId: profile.uid,
        recipientUsername: profile.username,
        messageType: config.key,
        senderName: signature,
        createdAt: serverTimestamp(),
      });

      // The anonymous sender can increment the badge without reading the private count.
      void set(ref(rtdb, `unreadCounts/${profile.uid}`), increment(1)).catch(() => {});

      // Email (respect user preference — defaults to enabled)
      if (profile.email && profile.notificationPrefs?.emailNewMessage !== false) {
        sendEmail("new_message", profile.email, {
          displayName: profile.displayName,
          username: profile.username,
          messagePreview: message.trim(),
          recipientUsername: profile.username,
        });
      }

      // Push notification (respect user preference — defaults to enabled)
      if (profile.notificationPrefs?.pushNewMessage !== false) {
        fetch("/api/notify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recipientUid: profile.uid,
            messagePreview: message.trim(),
          }),
        }).catch(() => {});
      }

      rememberSenderName(signature);

      setSentAs(signature);
      setShowName(false);
      setCooldown(10);
      setMessage(config.preText ?? "");
    } catch (error) {
      console.error(error);
      toast("Failed to send. Try again.", "error");
    }
    setSending(false);
  }


  if (failed || profile === null) return (
    <main className="ink-auth-shell">
      <div className="profile-panel status-panel">
        <span className="big-emoji"><Sticker name="general" /></span>
        <h1 className="app-title">{failed ? "Couldn’t load this profile" : "Profile not found"}</h1>
        <p>{failed ? "Check your internet connection and try again." : "Check the spelling of @" + username + " or ask for a new link."}</p>
        {failed ? <button className="ink-primary" onClick={() => location.reload()}>Try again</button>
          : <Link className="ink-primary" href="/">Back home</Link>}
      </div>
    </main>
  );
  if (!profile) return <Loading />;

  const problem = validate();
  const prompt = type === "general" && profile.prompt ? profile.prompt : config.prompt;

  return (
    <main className="writing-shell" style={accent(config)}>
      <div className="writing-wrap">
        {sentAs !== null ? (
          <div className="profile-panel status-panel sent-panel" key="sent">
            <span className="big-emoji"><Sticker name="heart" /></span>
            <h1 role="status" className="app-title">Message sent!</h1>
            <p>{sentAs ? `You signed your message to @${username} as ${sentAs}.` : `Your message to @${username} was sent anonymously.`}</p>
            <button className="ink-primary" disabled={!!cooldown} onClick={() => setSentAs(null)}>
              {cooldown ? `Send another in ${cooldown}s` : "Send another"}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="writing-panel" key="write">
            <div className="write-top">
              <div className="write-person">
                <Avatar profile={profile} />
                <div><strong>{profile.displayName}</strong><span>@{profile.username}</span></div>
                <Sticker name={config.key} />
              </div>
              {profile.bio && <p>{profile.bio}</p>}
              <h1>{prompt}</h1>
            </div>
            <div className="write-body">
              {rating && <div role="group" aria-label="Choose a rating" className="rate-options">
                {Array.from({ length: 10 }, (_, i) => (
                  <button type="button" key={i} aria-pressed={Number(score?.[1]) === i + 1} disabled={sending}
                    onClick={() => {
                      setMessage(`${i + 1}/10 ${message.replace(/^\s*(?:10|[1-9])\/10\s*/, "")}`.slice(0, limit));
                      field.current?.focus();
                    }}>{i + 1}</button>
                ))}
              </div>}
              <div className="write-input">
                <textarea aria-label="Your message" ref={field} value={message} disabled={sending}
                  rows={threeWords ? 2 : 4} placeholder={config.placeholder || "Finish the sentence…"} maxLength={limit}
                  onChange={e => setMessage(e.target.value)} aria-describedby="write-hint" />
                <div className="input-meta">
                  <div>{["😂","❤️","👀","😭","🔥"].map(emoji => (
                    <button key={emoji} type="button" disabled={sending} aria-label={`Add ${emoji}`}
                      onClick={() => insertEmoji(emoji)}>{emoji}</button>
                  ))}</div>
                  <span>{threeWords ? `${words}/3 words` : `${message.length}/${limit}`}</span>
                </div>
              </div>
              <small id="write-hint" className="write-hint" aria-live="polite">
                {message.trim() && problem ? problem : showName ? "Your name will be visible to the recipient." : "Your name stays hidden."}
              </small>
              <button type="button" role="switch" aria-checked={showName} className="write-toggle"
                disabled={sending} onClick={() => setShowName(!showName)}>
                Include your name <i aria-hidden="true" />
              </button>
              {showName && <label className="name-input">Your name
                <input required maxLength={30} value={senderName} placeholder="Name or nickname" disabled={sending}
                  onChange={e => setSenderName(e.target.value)} />
              </label>}
              <button className="ink-primary send-button" type="submit" disabled={!!problem || needsName || sending}>
                {sending ? "Sending…" : showName ? "Send with my name" : "Send anonymously"}
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M21 3 9 15M21 3l-7 18-5-6-6-5Z"/></svg>
              </button>
            </div>
          </form>
        )}
        <div className="write-links">
          {type !== "general" && <Link href={`/u/${username}`}>Back to @{username}</Link>}
          <Link href="/login">Get your own link <span className="arrow-up" aria-hidden="true" /></Link>
        </div>
      </div>
    </main>
  );
}
