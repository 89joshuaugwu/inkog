"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useMinuteClock } from "@/components/useMinuteClock";
import Loading from "@/app/loading";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ToastProvider";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { ref, onValue, set } from "firebase/database";
import { db, rtdb } from "@/lib/firebase";
import { shareMessageImage, downloadMessageImage } from "@/lib/shareImage";
import { shareProfileCard } from "@/lib/shareProfileCard";
import { getMessageType, getAvailableTypes } from "@/lib/messageTypes";

interface Message {
  id: string;
  content: string;
  createdAt: { seconds: number; nanoseconds: number } | null;
  recipientId: string;
  reaction?: string;
  messageType?: string;
  senderName?: string;
}

const REACTIONS = ["❤️", "😂", "🔥", "😢", "😮", "🙏"];
const PAGE_SIZE = 20;

export default function DashboardPage() {
  const { user, userProfile, loading } = useAuth();
  const { toast } = useToast();
  const now = useMinuteClock();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [reactingId, setReactingId] = useState<string | null>(null);
  const [sharingId, setSharingId] = useState<string | null>(null);
  const [sharingCard, setSharingCard] = useState(false); // ← new
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [activeTab, setActiveTab] = useState<"links" | "messages">("links");
  const [selectedTypeIdx, setSelectedTypeIdx] = useState(0);
  const [previewMsg, setPreviewMsg] = useState<Message | null>(null);
  const [inboxError, setInboxError] = useState(false);
  const preview = messages.find((message) => message.id === previewMsg?.id);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (preview && !dialog.open) dialog.showModal();
    if (!preview && dialog.open) dialog.close();
  }, [preview]);

  const allTypes = getAvailableTypes();
  const format = allTypes[selectedTypeIdx];
  const selectedType =
    format.key === "general" && userProfile?.prompt
      ? { ...format, prompt: userProfile.prompt }
      : format;

  useEffect(() => {
    if (!loading && !user) router.push("/login");
    if (!loading && userProfile && !userProfile.onboardingComplete)
      router.push("/onboarding");
  }, [user, userProfile, loading, router]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "messages"),
      where("recipientId", "==", user.uid),
      orderBy("createdAt", "desc"),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setMessages(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Message),
        );
        setMessagesLoading(false);
        setInboxError(false);
      },
      () => {
        setMessagesLoading(false);
        setInboxError(true);
      },
    );
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const countRef = ref(rtdb, `unreadCounts/${user.uid}`);
    const unsub = onValue(countRef, (snap) => setUnreadCount(snap.val() || 0));
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (activeTab === "messages" && user && unreadCount > 0) {
      set(ref(rtdb, `unreadCounts/${user.uid}`), 0);
    }
  }, [activeTab, user, unreadCount]);

  // ── Get current link ────────────────────────────────────────
  function getCurrentLink() {
    if (!userProfile) return "";
    const type = selectedType;
    return type.key === "general"
      ? `${window.location.origin}/u/${userProfile.username}`
      : `${window.location.origin}/u/${userProfile.username}/${type.key}`;
  }

  // ── Copy link ────────────────────────────────────────────────
  async function handleCopyLink() {
    if (!userProfile) return;
    try {
      await navigator.clipboard.writeText(getCurrentLink());
    } catch {
      toast("Couldn’t copy. Open the link to copy its address.", "error");
      return;
    }
    setCopied(true);
    toast("Link copied!", "success");
    setTimeout(() => setCopied(false), 2000);
  }

  // ── Share to platform ─────────────────────────────────────────
  async function handleShareTo(platform: string) {
    if (!userProfile) return;
    const type = selectedType;
    const link = getCurrentLink();
    const text = `${type.prompt} 👻\n${link}`;

    if (platform === "whatsapp") {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    } else if (platform === "facebook") {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}&quote=${encodeURIComponent(type.prompt)}`,
        "_blank",
      );
    } else if (platform === "snapchat") {
      // Snapchat has no simple web URL — use Web Share API (opens native share sheet on mobile, includes Snapchat)
      if (typeof navigator !== "undefined" && navigator.share) {
        try {
          await navigator.share({
            title: "Send me a message on Inkognito",
            text,
            url: link,
          });
        } catch {
          // User cancelled — not an error
        }
      } else {
        navigator.clipboard.writeText(link);
        toast("Link copied! Open Snapchat and paste it 👻", "success");
      }
    }
  }

  // ── Native share (More button) ────────────────────────────────
  async function handleNativeShare() {
    if (!userProfile) return;
    const type = selectedType;
    const link = getCurrentLink();
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: `Send me a ${type.badgeLabel} message on Inkognito`,
          text: `${type.prompt} 👻`,
          url: link,
        });
      } else {
        // Desktop fallback — open X/Twitter
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${type.prompt} 👻\n${link}`)}`,
          "_blank",
        );
      }
    } catch {
      // cancelled
    }
  }

  // ── Share as profile card image ───────────────────────────────
  async function handleShareCard() {
    if (!userProfile || sharingCard) return;
    setSharingCard(true);
    try {
      await shareProfileCard(
        {
          displayName: userProfile.displayName || "",
          username: userProfile.username,
          photoURL: userProfile.photoURL,
        },
        selectedType,
        getCurrentLink(),
      );
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        toast("Couldn’t prepare the share card.", "error");
    }
    setSharingCard(false);
  }

  const handleDeleteMessage = useCallback(
    async (id: string) => {
      setDeletingId(id);
      try {
        await deleteDoc(doc(db, "messages", id));
        toast("Message deleted", "success");
        if (previewMsg?.id === id) setPreviewMsg(null);
      } catch {
        toast("Failed to delete", "error");
      }
      setDeletingId(null);
    },
    [toast, previewMsg],
  );

  const handleReaction = useCallback(
    async (id: string, emoji: string) => {
      try {
        await updateDoc(doc(db, "messages", id), { reaction: emoji });
        setReactingId(null);
      } catch {
        toast("Failed to react", "error");
      }
    },
    [toast],
  );

  const handleShareAsImage = useCallback(
    async (msg: Message) => {
      if (!userProfile) return;
      setSharingId(msg.id);
      try {
        await shareMessageImage(
          msg.content,
          userProfile.username,
          msg.messageType,
        );
      } catch {
        await downloadMessageImage(
          msg.content,
          userProfile.username,
          msg.messageType,
        );
      }
      setSharingId(null);
    },
    [userProfile],
  );

  function formatTime(ts: { seconds: number } | null) {
    if (!ts) return "";
    const diff = now - ts.seconds * 1000;
    const m = Math.floor(diff / 60000);
    if (m < 1) return "Just now";
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(diff / 3600000);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(diff / 86400000);
    if (d < 7) return `${d}d ago`;
    return new Date(ts.seconds * 1000).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
    });
  }

  if (loading) return <Loading />;
  if (!user || !userProfile) return null;

  const filtered = searchQuery.trim()
    ? messages.filter((m) =>
        m.content.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : messages;
  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const profilePath = `/u/${userProfile.username}`;
  const selectedPath =
    selectedType.key === "general"
      ? profilePath
      : `${profilePath}/${selectedType.key}`;

  return (
    <main className="wrap workspace">
      <header className="workspace-head">
        <div>
          <p className="kicker">
            <i /> @{userProfile.username}
          </p>
          <h1>
            Your <em>writing desk.</em>
          </h1>
        </div>
        <Link className="text-link" href={profilePath}>
          View public profile ↗
        </Link>
      </header>
      <nav className="desk-switch" aria-label="Desk sections">
        <button
          aria-pressed={activeTab === "links"}
          onClick={() => setActiveTab("links")}
        >
          My links
        </button>
        <button
          aria-pressed={activeTab === "messages"}
          onClick={() => setActiveTab("messages")}
        >
          Inbox{" "}
          {unreadCount > 0 && (
            <b aria-label={`${unreadCount} unread`}>{unreadCount}</b>
          )}
        </button>
      </nav>
      {activeTab === "links" ? (
        <div className="desk-grid">
          <section className="desk-panel">
            <small className="mono">Message formats</small>
            <h2>Choose a prompt.</h2>
            <div className="format-grid">
              {allTypes.map((type, i) => (
                <button
                  key={type.key}
                  aria-pressed={selectedTypeIdx === i}
                  onClick={() => {
                    setCopied(false);
                    setSelectedTypeIdx(i);
                  }}
                >
                  <span aria-hidden>{type.emoji}</span>
                  {type.badgeLabel}
                </button>
              ))}
            </div>
          </section>
          <section className="desk-panel share-panel">
            <div className="share-preview" key={selectedType.key}>
              <small className="mono">
                An invitation from @{userProfile.username}
              </small>
              <h2>{selectedType.prompt}</h2>
              <Link href={selectedPath}>Open writing page ↗</Link>
            </div>
            <div className="action-row">
              <button className="btn" onClick={handleCopyLink}>
                {copied ? "Copied ✓" : "Copy link"}
              </button>
              <button
                className="secondary-button"
                disabled={sharingCard}
                onClick={handleShareCard}
              >
                {sharingCard ? "Preparing…" : "Share as card"}
              </button>
            </div>
            <div className="share-platforms">
              {["WhatsApp", "Facebook", "Snapchat"].map((name) => (
                <button
                  key={name}
                  onClick={() => handleShareTo(name.toLowerCase())}
                >
                  {name}
                </button>
              ))}
              <button onClick={handleNativeShare}>More ↗</button>
            </div>
          </section>
        </div>
      ) : (
        <section className="desk-panel inbox">
          <div className="inbox-head">
            <h2>Your letters</h2>
            <input
              aria-label="Search messages"
              type="search"
              placeholder="Search messages…"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
            />
          </div>
          {messagesLoading ? (
            <p role="status">Opening your inbox…</p>
          ) : inboxError ? (
            <p role="alert">
              Your inbox couldn’t load. Refresh the page to reconnect.
            </p>
          ) : !messages.length ? (
            <div className="empty-inbox">
              <span className="stamp-mini" aria-hidden>
                ✦
              </span>
              <h3>Your first letter starts with a link.</h3>
              <button className="btn" onClick={() => setActiveTab("links")}>
                Choose my link
              </button>
            </div>
          ) : !filtered.length ? (
            <p>No letters match “{searchQuery}”.</p>
          ) : (
            <div className="inbox-list">
              {visible.map((msg) => (
                <article key={msg.id}>
                  <button
                    className="letter-entry"
                    onClick={() => setPreviewMsg(msg)}
                  >
                    <small className="mono">
                      {getMessageType(msg.messageType).badgeLabel} ·{" "}
                      {formatTime(msg.createdAt)}
                    </small>
                    <strong>{msg.content}</strong>
                    <span>
                      {msg.reaction} {msg.senderName || "Anonymous"}
                    </span>
                  </button>
                  <button
                    className="delete-link"
                    disabled={deletingId === msg.id}
                    onClick={() => handleDeleteMessage(msg.id)}
                  >
                    Delete
                  </button>
                </article>
              ))}
              {hasMore && (
                <button
                  className="secondary-button"
                  onClick={() => setVisibleCount(visibleCount + PAGE_SIZE)}
                >
                  Load more ({filtered.length - visibleCount})
                </button>
              )}
            </div>
          )}
        </section>
      )}
      <dialog
        className="letter-dialog"
        ref={dialogRef}
        aria-labelledby="letter-dialog-title"
        onClose={() => {
          setPreviewMsg(null);
          setReactingId(null);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialogRef.current?.close();
        }}
      >
        {preview && (
          <div className="dialog-body">
            <div className="dialog-heading">
              <h2 id="letter-dialog-title">
                {getMessageType(preview.messageType).title}
              </h2>
              <button
                className="secondary-button"
                aria-label="Close letter"
                onClick={() => dialogRef.current?.close()}
              >
                ×
              </button>
            </div>
            <blockquote>{preview.content}</blockquote>
            <p>
              — {preview.senderName || "Anonymous"} {preview.reaction}
            </p>
            <small className="mono">{formatTime(preview.createdAt)}</small>
            <div className="action-row">
              <button
                className="btn"
                disabled={sharingId === preview.id}
                onClick={() => handleShareAsImage(preview)}
              >
                Share
              </button>
              <button
                className="secondary-button"
                aria-expanded={reactingId === preview.id}
                onClick={() => setReactingId(reactingId ? null : preview.id)}
              >
                React
              </button>
              <button
                className="delete-link"
                disabled={deletingId === preview.id}
                onClick={() => handleDeleteMessage(preview.id)}
              >
                Delete
              </button>
            </div>
            {reactingId && (
              <div className="reactions">
                {REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleReaction(preview.id, emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </dialog>
    </main>
  );
}
