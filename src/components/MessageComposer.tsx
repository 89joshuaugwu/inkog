"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Loading from "@/app/loading";
import StatusCard from "./StatusCard";
import Image from "next/image";
import { useToast } from "@/components/ToastProvider";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { ref, set, increment } from "firebase/database";
import { db, rtdb } from "@/lib/firebase";
import { getMessageType } from "@/lib/messageTypes";
import { sendEmail } from "@/lib/sendEmail";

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

export default function MessageComposer({
  username,
  type,
}: {
  username: string;
  type: string;
}) {
  const { toast } = useToast();
  const config = getMessageType(type);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(config.preText || "");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [showName, setShowName] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Fetch profile
  useEffect(() => {
    let active = true;
    async function fetchProfile() {
      try {
        const q = query(
          collection(db, "users"),
          where("username", "==", username),
        );
        const snap = await getDocs(q);
        if (active && !snap.empty) {
          setProfile({
            uid: snap.docs[0].id,
            ...snap.docs[0].data(),
          } as UserProfile);
        }
      } catch {
        if (active) setLoadFailed(true);
      }
      if (active) setLoading(false);
    }
    fetchProfile();
    return () => {
      active = false;
    };
  }, [username, attempt]);

  function validate(): string | null {
    const text = message.trim();
    const effectiveText = config.preText
      ? text.replace(config.preText.trim(), "").trim()
      : text;
    if (!text || text.length < 1) return "Message cannot be empty";
    if (config.minChars && effectiveText.length < config.minChars)
      return `At least ${config.minChars} characters needed`;
    if (config.validation === "exactWords3") {
      const words = text.split(/\s+/).filter(Boolean);
      if (words.length !== 3)
        return `Exactly 3 words (you have ${words.length})`;
    }
    if (config.validation === "hasRating") {
      if (!/\b([1-9]|10)\b/.test(text)) return "Include a rating from 1–10";
    }
    if (text.length > 500) return "Max 500 characters";
    return null;
  }

  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(false), 10000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!profile || sending || cooldown) return;
    const err = validate();
    if (err) {
      toast(err, "error");
      return;
    }

    setSending(true);
    try {
      await addDoc(collection(db, "messages"), {
        content: message.trim(),
        recipientId: profile.uid,
        recipientUsername: profile.username,
        messageType: config.key,
        senderName: showName && senderName.trim() ? senderName.trim() : "",
        createdAt: serverTimestamp(),
      });

      // Unread count
      try {
        const countRef = ref(rtdb, `unreadCounts/${profile.uid}`);
        await set(countRef, increment(1));
      } catch {
        /* non-critical */
      }

      // Email (respect user preference — defaults to enabled)
      if (
        profile.email &&
        profile.notificationPrefs?.emailNewMessage !== false
      ) {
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

      if (showName && senderName.trim()) {
        try {
          localStorage.setItem("inkognito_sender_name", senderName.trim());
        } catch {
          /* Storage is optional. */
        }
      }

      setSent(true);
      setCooldown(true);
    } catch (error) {
      console.error(error);
      toast("Failed to send. Try again.", "error");
    }
    setSending(false);
  }

  if (loading) return <Loading />;
  if (loadFailed)
    return (
      <StatusCard title="Couldn’t open this address.">
        <p>Check your connection and try again.</p>
        <button
          className="btn"
          onClick={() => {
            setLoading(true);
            setLoadFailed(false);
            setAttempt(attempt + 1);
          }}
        >
          Try again
        </button>
      </StatusCard>
    );
  if (!profile)
    return (
      <StatusCard title="No such mailbox.">
        <p>Check the username in your link.</p>
        <Link href="/" className="btn">
          Go home
        </Link>
      </StatusCard>
    );

  const signed = showName && senderName.trim();
  if (sent)
    return (
      <StatusCard title="Letter delivered.">
        <p>
          Your note was sent to @{username}
          {signed ? ` with the name ${signed}` : " anonymously"}.
        </p>
        <div className="action-row">
          <button
            className="btn"
            disabled={cooldown}
            onClick={() => {
              setSent(false);
              setMessage(config.preText || "");
            }}
          >
            {cooldown ? "Wait a moment…" : "Write another"}
          </button>
          <Link
            className="text-link"
            href={type === "general" ? "/login" : `/u/${username}`}
          >
            {type === "general" ? "Get my own link" : "Back to profile"} ↗
          </Link>
        </div>
      </StatusCard>
    );

  const error = validate();
  const hint = message.trim() && message !== config.preText ? error : "";
  const fieldProps = {
    id: "message",
    value: message,
    maxLength: 500,
    placeholder: config.placeholder || "Write your answer…",
    "aria-describedby": "message-hint",
    "aria-invalid": Boolean(hint),
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => setMessage(event.target.value),
  };

  return (
    <main className="letter-room">
      <section className="writing-card">
        <div className="correspondent">
          {profile.photoURL ? (
            <Image src={profile.photoURL} width={52} height={52} alt="" />
          ) : (
            <span className="avatar">{profile.displayName?.charAt(0)}</span>
          )}
          <div>
            <small className="mono">Deliver to</small>
            <strong>{profile.displayName}</strong>
            <span>@{username}</span>
          </div>
          <span className="stamp-mini" aria-hidden>
            ✦
          </span>
        </div>
        {profile.bio && <p className="profile-bio">{profile.bio}</p>}
        <div className="letter-heading">
          <small className="mono">{config.title}</small>
          <h1>
            <label htmlFor="message">
              {type === "general"
                ? profile.prompt || "Leave me a note."
                : config.prompt}
            </label>
          </h1>
        </div>
        <form onSubmit={handleSend}>
          {config.inputType === "text" ? (
            <input type="text" {...fieldProps} className="letter-field" />
          ) : (
            <textarea {...fieldProps} rows={4} className="letter-field" />
          )}
          <div className="field-meta" id="message-hint">
            <span className={hint ? "field-error" : ""}>
              {hint ||
                (config.validation === "exactWords3"
                  ? "Exactly three words"
                  : "Up to 500 characters")}
            </span>
            <span>{message.length}/500</span>
          </div>
          <label className="signature-choice">
            <input
              type="checkbox"
              checked={showName}
              onChange={(e) => {
                setShowName(e.target.checked);
                if (e.target.checked && !senderName) {
                  try {
                    setSenderName(
                      localStorage.getItem("inkognito_sender_name") || "",
                    );
                  } catch {
                    /* Optional preference. */
                  }
                }
              }}
            />{" "}
            Add my name
          </label>
          {showName && (
            <label className="form-label">
              Signature
              <input
                value={senderName}
                maxLength={30}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Your name"
              />
            </label>
          )}
          <div className="send-row">
            <small>
              {signed ? `Signed by ${signed}` : "Your name will be hidden."}
            </small>
            <button
              className="btn"
              disabled={Boolean(error) || sending || cooldown}
            >
              {sending
                ? "Sending…"
                : signed
                  ? "Send signed note ↗"
                  : "Send anonymously ↗"}
            </button>
          </div>
        </form>
        <Link className="text-link own-link" href="/login">
          Create my own link ↗
        </Link>
      </section>
    </main>
  );
}
