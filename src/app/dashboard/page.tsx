"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ToastProvider";
import {
  collection, query, where, orderBy, onSnapshot,
  deleteDoc, doc, updateDoc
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

// ── Platform SVG Icons ────────────────────────────────────────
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

function SnapchatIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.166.006C5.655.006.35 5.22.35 11.868c0 1.784.41 3.477 1.147 4.988L0 23l6.39-1.675c1.516.83 3.254 1.307 5.11 1.307h.005c6.51 0 11.834-5.213 11.834-11.764C23.34 5.22 18.676.006 12.166.006zm5.915 16.29c-.05.073-.145.12-.254.12-.065 0-.13-.018-.19-.053-.408-.242-.821-.42-1.234-.53-.192-.051-.311-.235-.311-.438v-.211c0-.166.09-.316.228-.397.14-.082.313-.091.461-.026.574.255 1.152.62 1.707 1.088.14.118.172.315.071.437l-.478.01zM12.05 18.68h-.005c-.627 0-1.243-.13-1.83-.384-.317-.137-.633-.206-.95-.206-.32 0-.636.069-.953.206-.587.254-1.203.384-1.83.384-.77 0-1.508-.216-2.127-.607-.544-.343-1.051-.804-1.504-1.37-.956-1.231-1.525-2.81-1.525-4.41V9.087c0-1.312.708-2.452 1.773-3.091.59-.352 1.27-.533 1.95-.533h.024c.29 0 .576.028.854.086.277.057.54.142.79.251.343.148.694.224 1.048.224.354 0 .705-.076 1.048-.224.25-.109.514-.194.79-.251.278-.058.564-.086.854-.086H12c.63 0 1.27.181 1.85.533 1.065.639 1.773 1.779 1.773 3.091v3.406c0 1.6-.569 3.179-1.525 4.41-.453.567-.96 1.028-1.504 1.371-.62.39-1.357.607-2.127.607H12z" />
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

// ─────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user, userProfile, loading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const [now, setNow] = useState(Date.now);
  const [reactingId, setReactingId] = useState<string | null>(null);
  const [sharingId, setSharingId] = useState<string | null>(null);
  const [sharingCard, setSharingCard] = useState(false);          // ← new
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [activeTab, setActiveTab] = useState<"links" | "messages">("links");
  const [selectedTypeIdx, setSelectedTypeIdx] = useState(0);
  const [previewMsg, setPreviewMsg] = useState<Message | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewOpen = !!previewMsg;
  const [tabAnimating, setTabAnimating] = useState(false);

  const allTypes = getAvailableTypes();

  useEffect(() => {
    if (!previewOpen) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    previewRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [previewOpen]);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
    if (!loading && userProfile && !userProfile.onboardingComplete) router.push("/onboarding");
  }, [user, userProfile, loading, router]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "messages"),
      where("recipientId", "==", user.uid),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Message)));
      setMessagesLoading(false);
    });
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

  useEffect(() => {
    if (activeTab !== "messages") return;
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, [activeTab]);

  function switchTab(tab: "links" | "messages") {
    if (tab === activeTab) return;
    if (tab === "messages") setNow(Date.now());
    setTabAnimating(true);
    setTimeout(() => { setActiveTab(tab); setTabAnimating(false); }, 180);
  }

  // ── Get current link ────────────────────────────────────────
  function getCurrentPath() {
    if (!userProfile) return "";
    const type = allTypes[selectedTypeIdx];
    const path = `/u/${userProfile.username}`;
    return type.key === "general" ? path : `${path}/${type.key}`;
  }

  function getCurrentLink() {
    return `${window.location.origin}${getCurrentPath()}`;
  }

  // ── Copy link ────────────────────────────────────────────────
  async function handleCopyLink() {
    if (!userProfile) return;
    try {
      await navigator.clipboard.writeText(getCurrentLink());
      setCopied(true);
      toast("Link copied!", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Could not copy the link. Open Preview and copy the address instead.", "error");
    }
  }

  // ── Share to platform ─────────────────────────────────────────
  async function handleShareTo(platform: string) {
    if (!userProfile) return;
    const type = allTypes[selectedTypeIdx];
    const link = getCurrentLink();
    const text = `${type.prompt} 👻\n${link}`;

    if (platform === "whatsapp") {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    } else if (platform === "facebook") {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}&quote=${encodeURIComponent(type.prompt)}`,
        "_blank"
      );
    } else if (platform === "snapchat") {
      // Snapchat has no simple web URL — use Web Share API (opens native share sheet on mobile, includes Snapchat)
      if (typeof navigator !== "undefined" && navigator.share) {
        try {
          await navigator.share({ title: "Send me a message on Inkognito", text, url: link });
        } catch {
          // User cancelled — not an error
        }
      } else {
        try {
          await navigator.clipboard.writeText(link);
          toast("Link copied! Open Snapchat and paste it 👻", "success");
        } catch {
          toast("Could not copy the link. Open Preview and copy the address instead.", "error");
        }
      }
    }
  }

  // ── Native share (More button) ────────────────────────────────
  async function handleNativeShare() {
    if (!userProfile) return;
    const type = allTypes[selectedTypeIdx];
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
          "_blank"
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
        allTypes[selectedTypeIdx],
        getCurrentLink()
      );
    } catch {
      // Web Share cancelled by user — silent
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
    [toast, previewMsg]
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
    [toast]
  );

  const handleShareAsImage = useCallback(
    async (msg: Message) => {
      if (!userProfile) return;
      setSharingId(msg.id);
      try {
        await shareMessageImage(msg.content, userProfile.username, msg.messageType);
      } catch {
        await downloadMessageImage(msg.content, userProfile.username, msg.messageType);
      }
      setSharingId(null);
    },
    [userProfile]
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
    return new Date(ts.seconds * 1000).toLocaleDateString("en-NG", { day: "numeric", month: "short" });
  }

  function getMsgFontSize(content: string) {
    if (content.length > 200) return 13;
    if (content.length > 120) return 15;
    if (content.length > 60) return 18;
    return 22;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: "#090713" }}>
        <div className="w-10 h-10 rounded-full border-2 animate-spin"
          style={{ borderColor: "#8B5CF6", borderTopColor: "transparent" }} />
      </div>
    );
  }
  if (!user || !userProfile) return null;

  const queryText = searchQuery.trim().toLowerCase();
  const filtered = queryText
    ? messages.filter((m) => m.content.toLowerCase().includes(queryText))
    : messages;
  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  const selectedType = allTypes[selectedTypeIdx];

  return (
    <>
      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeSlideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.94) translateY(20px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes backdropIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes cardGenPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
        .tab-content { animation: fadeSlideUp 0.22s ease-out; }
        .tab-content-exit { opacity: 0; transform: translateY(8px); transition: all 0.18s ease-in; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .platform-btn { transition: all 0.18s ease; }
        .platform-btn:hover { filter: brightness(1.12); transform: translateY(-1px); }
        .platform-btn:active { transform: scale(0.96); }
      `}</style>

      <div className="ink-dashboard">
        <div className="ink-dashboard-main">

          {/* ── Welcome ── */}
          <div className="mb-6">
            <h1 className="font-display font-bold text-white mb-1"
              style={{ fontSize: "clamp(26px, 5vw, 36px)", letterSpacing: "-1px" }}>
              Hey, {userProfile.displayName?.split(" ")[0] || "there"} 👋
            </h1>
            <p className="font-body text-sm" style={{ color: "#A7A1B8" }}>
              Manage your links &amp; messages
            </p>
          </div>

          {/* ── Tabs ── */}
          <div
            className="flex gap-2 mb-6 p-1 rounded-2xl"
            style={{ backgroundColor: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
          >
            <button
              onClick={() => switchTab("links")}
              aria-pressed={activeTab === "links"}
              className="flex-1 font-body text-sm font-bold cursor-pointer transition-all duration-200 py-3 rounded-xl"
              style={{
                backgroundColor: activeTab === "links" ? "rgba(139,92,246,0.2)" : "transparent",
                color: activeTab === "links" ? "#C4B5FD" : "rgba(255,255,255,0.7)",
                border: activeTab === "links" ? "1px solid rgba(139,92,246,0.4)" : "1px solid transparent",
                boxShadow: activeTab === "links" ? "0 0 20px rgba(139,92,246,0.15)" : "none",
              }}
            >
              🔗 My Links
            </button>
            <button
              onClick={() => switchTab("messages")}
              aria-pressed={activeTab === "messages"}
              className="flex-1 font-body text-sm font-bold cursor-pointer transition-all duration-200 py-3 rounded-xl relative"
              style={{
                backgroundColor: activeTab === "messages" ? "rgba(139,92,246,0.2)" : "transparent",
                color: activeTab === "messages" ? "#C4B5FD" : "rgba(255,255,255,0.7)",
                border: activeTab === "messages" ? "1px solid rgba(139,92,246,0.4)" : "1px solid transparent",
                boxShadow: activeTab === "messages" ? "0 0 20px rgba(139,92,246,0.15)" : "none",
              }}
            >
              💬 Messages
              {unreadCount > 0 && (
                <span
                  className="absolute -top-2 -right-2 flex items-center justify-center font-body font-extrabold text-white animate-pulse"
                  style={{ backgroundColor: "#EF4444", fontSize: 10, minWidth: 22, height: 22, borderRadius: "50%", border: "2px solid #090713" }}
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>
          </div>

          {/* ── Tab Content ── */}
          <div className={tabAnimating ? "tab-content-exit" : "tab-content"}>

            {/* ══════════ LINKS TAB ══════════ */}
            {activeTab === "links" && (
              <div>
                <div className="mb-4 flex items-end justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white">Pick your vibe</h2>
                    <p className="font-body text-sm mt-1" style={{color: "var(--ink-subtle)"}}>Choose a message format to create and share your link.</p>
                  </div>
                  <span className="hidden sm:block text-xs shrink-0" style={{color: "var(--ink-subtle)"}}>{allTypes.length} formats</span>
                </div>
                <div className="ink-dashboard-link-layout">
                <div className="ink-type-picker" role="group" aria-label="Choose a message format">
                  {allTypes.map((type, index) => (
                    <button key={type.key} type="button" className="ink-type" aria-pressed={selectedTypeIdx === index}
                      onClick={() => { setSelectedTypeIdx(index); setCopied(false); }}>
                      <span className="ink-type-emoji" aria-hidden="true">{type.emoji}</span>
                      <span>{type.title}</span>
                    </button>
                  ))}
                </div>

                {/* ── Share card ── */}
                <div
                  className="ink-dashboard-share mb-6"
                  style={{
                    background: `linear-gradient(135deg, ${selectedType.badgeColor}, rgba(10,10,10,0.6))`,
                    border: `1px solid ${selectedType.badgeBorder}`,
                    borderRadius: "20px",
                    padding: "22px",
                    transition: "all 0.3s ease",
                  }}
                >
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-5">
                    <span style={{ fontSize: 26 }}>{selectedType.emoji}</span>
                    <div>
                      <h3 className="font-display font-bold text-white"
                        style={{ fontSize: 17, letterSpacing: "-0.5px" }}>
                        {selectedType.badgeLabel} Link
                      </h3>
                      <p className="font-body text-xs" style={{ color: "rgba(255,255,255,0.72)" }}>
                        {selectedType.prompt}
                      </p>
                    </div>
                  </div>

                  <div className="ink-link-preview">
                    <span>{getCurrentPath()}</span>
                    <a href={getCurrentPath()} target="_blank" rel="noopener noreferrer" aria-label="Preview your selected public message link">Preview ↗</a>
                  </div>
                  {/* Row 1: Copy + Share as card */}
                  <div className="ink-share-actions mb-3">
                    <button
                      onClick={handleCopyLink}
                      className="font-body text-sm font-bold cursor-pointer transition-all duration-200"
                      style={{
                        flex: "1 1 0",
                        backgroundColor: copied ? "#84CC16" : "rgba(255,255,255,0.1)",
                        color: copied ? "#090713" : "#FFFFFF",
                        padding: "13px 16px",
                        borderRadius: "14px",
                        border: `1px solid ${copied ? "transparent" : "rgba(255,255,255,0.14)"}`,
                        minHeight: 48,
                        backdropFilter: "blur(8px)",
                      }}
                    >
                      {copied ? "✓ Copied!" : "Copy link"}
                    </button>

                    <button
                      onClick={handleShareCard}
                      disabled={sharingCard}
                      className="font-body text-sm font-bold cursor-pointer transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2"
                      style={{
                        flex: "1 1 0",
                        backgroundColor: sharingCard ? "rgba(139,92,246,0.25)" : "#7035D6",
                        color: "#FFFFFF",
                        padding: "13px 16px",
                        borderRadius: "14px",
                        border: "none",
                        boxShadow: sharingCard ? "none" : "0 0 20px rgba(139,92,246,0.4)",
                        minHeight: 48,
                        animation: sharingCard ? "cardGenPulse 1s ease-in-out infinite" : "none",
                      }}
                    >
                      {sharingCard ? (
                        <>
                          <span className="w-4 h-4 rounded-full border-2 animate-spin flex-shrink-0"
                            style={{ borderColor: "#FFFFFF", borderTopColor: "transparent" }} />
                          Generating…
                        </>
                      ) : (
                        "Share as card 🖼"
                      )}
                    </button>
                  </div>

                  {/* Divider */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex-1" style={{ height: 1, backgroundColor: "rgba(255,255,255,0.08)" }} />
                    <span className="font-body text-xs" style={{ color: "rgba(255,255,255,0.62)", flexShrink: 0 }}>
                      or share link directly
                    </span>
                    <div className="flex-1" style={{ height: 1, backgroundColor: "rgba(255,255,255,0.08)" }} />
                  </div>

                  {/* Row 2: Platform buttons */}
                  <div className="ink-share-platforms">
                    {/* WhatsApp */}
                    <button
                      onClick={() => handleShareTo("whatsapp")}
                      className="platform-btn flex-1 font-body font-bold cursor-pointer flex items-center justify-center gap-1.5"
                      style={{
                        backgroundColor: "#25D366",
                        color: "#07190E",
                        padding: "11px 8px",
                        borderRadius: 12,
                        border: "none",
                        fontSize: 12,
                        minHeight: 44,
                      }}
                      title="Share on WhatsApp"
                      aria-label="Share on WhatsApp"
                    >
                      <WhatsAppIcon />
                      <span className="hidden sm:inline">WhatsApp</span>
                    </button>

                    {/* Facebook */}
                    <button
                      onClick={() => handleShareTo("facebook")}
                      className="platform-btn flex-1 font-body font-bold cursor-pointer flex items-center justify-center gap-1.5"
                      style={{
                        backgroundColor: "#125FCA",
                        color: "#FFFFFF",
                        padding: "11px 8px",
                        borderRadius: 12,
                        border: "none",
                        fontSize: 12,
                        minHeight: 44,
                      }}
                      title="Share on Facebook"
                      aria-label="Share on Facebook"
                    >
                      <FacebookIcon />
                      <span className="hidden sm:inline">Facebook</span>
                    </button>

                    {/* Snapchat */}
                    <button
                      onClick={() => handleShareTo("snapchat")}
                      className="platform-btn flex-1 font-body font-bold cursor-pointer flex items-center justify-center gap-1.5"
                      style={{
                        backgroundColor: "#FFFC00",
                        color: "#000000",
                        padding: "11px 8px",
                        borderRadius: 12,
                        border: "none",
                        fontSize: 12,
                        minHeight: 44,
                      }}
                      title="Share on Snapchat"
                      aria-label="Share on Snapchat"
                    >
                      <SnapchatIcon />
                      <span className="hidden sm:inline">Snapchat</span>
                    </button>

                    {/* More (native share) */}
                    <button
                      onClick={handleNativeShare}
                      className="platform-btn font-body font-bold cursor-pointer flex items-center justify-center gap-1.5"
                      style={{
                        backgroundColor: "rgba(255,255,255,0.1)",
                        color: "#FFFFFF",
                        padding: "11px 14px",
                        borderRadius: 12,
                        border: "1px solid rgba(255,255,255,0.15)",
                        fontSize: 12,
                        minHeight: 44,
                        backdropFilter: "blur(8px)",
                        flexShrink: 0,
                      }}
                      title="More sharing options"
                      aria-label="More sharing options"
                    >
                      <ShareIcon />
                      <span className="hidden sm:inline">More</span>
                    </button>
                  </div>
                </div>
                </div>
              </div>
            )}

            {/* ══════════ MESSAGES TAB ══════════ */}
            {activeTab === "messages" && (
              <div>
                {messages.length > 0 && (
                  <div className="relative mb-6">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm" style={{ color: "#A7A1B8" }}>
                      🔍
                    </span>
                    <input
                      type="text"
                      ref={searchInput}
                      enterKeyHint="search"
                      aria-label="Search messages"
                      placeholder="Search messages..."
                      value={searchQuery}
                      onChange={(e) => { setSearchQuery(e.target.value); setVisibleCount(PAGE_SIZE); }}
                      className="w-full font-body text-sm outline-none"
                      style={{
                        backgroundColor: "#151224", color: "#FFFFFF",
                        padding: "12px 60px 12px 42px", borderRadius: "12px",
                        border: "1px solid rgba(139,92,246,0.2)",
                      }}
                    />
                    {searchQuery && (
                      <button type="button" className="ink-search-clear" aria-label="Clear search"
                        onClick={() => { setSearchQuery(""); setVisibleCount(PAGE_SIZE); searchInput.current?.focus(); }}>
                        Clear
                      </button>
                    )}
                  </div>
                )}

                {messagesLoading ? (
                  <div className="flex justify-center py-20">
                    <div className="w-8 h-8 rounded-full border-2 animate-spin"
                      style={{ borderColor: "#8B5CF6", borderTopColor: "transparent" }} />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-20"
                    style={{ backgroundColor: "#151224", borderRadius: "20px", border: "1px solid rgba(139,92,246,0.15)" }}>
                    <div className="mb-4" style={{ fontSize: 64, opacity: 0.5 }}>👻</div>
                    <h3 className="font-display font-bold text-white mb-2" style={{ fontSize: 22 }}>
                      No messages yet
                    </h3>
                    <p className="font-body text-sm mb-6" style={{ color: "#A7A1B8" }}>
                      Share your link to start receiving messages
                    </p>
                    <button
                      onClick={() => switchTab("links")}
                      className="font-body text-sm font-bold cursor-pointer"
                      style={{ backgroundColor: "#7035D6", color: "#FFFFFF", padding: "14px 28px", borderRadius: "28px", border: "none" }}
                    >
                      Go to My Links
                    </button>
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="text-center py-16"
                    style={{ backgroundColor: "#151224", borderRadius: "20px", border: "1px solid rgba(139,92,246,0.15)" }}>
                    <p className="font-body text-sm" style={{ color: "#A7A1B8" }}>
                      No messages matching &quot;{searchQuery.trim()}&quot;
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {visible.map((msg) => {
                      const t = getMessageType(msg.messageType);
                      return (
                        <div
                          key={msg.id}
                          className="ink-message-card cursor-pointer transition-all duration-200"
                          style={{
                            background: "linear-gradient(135deg, rgba(124,58,237,0.08), rgba(6,182,212,0.06))",
                            border: "1px solid rgba(139,92,246,0.18)",
                            borderRadius: "16px 16px 16px 4px",
                            padding: "16px 18px",
                          }}
                          onClick={() => setPreviewMsg(msg)}
                          onMouseEnter={(e) => {
                            (e.currentTarget as HTMLDivElement).style.border = "1px solid rgba(139,92,246,0.4)";
                            (e.currentTarget as HTMLDivElement).style.transform = "translateY(-1px)";
                          }}
                          onMouseLeave={(e) => {
                            (e.currentTarget as HTMLDivElement).style.border = "1px solid rgba(139,92,246,0.18)";
                            (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
                          }}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-body font-extrabold"
                              style={{ background: t.badgeColor, border: `1px solid ${t.badgeBorder}`, borderRadius: 6, padding: "2px 8px", color: "rgba(255,255,255,0.8)", fontSize: 10 }}>
                              {t.emoji} {t.badgeLabel}
                            </span>
                            {msg.senderName && (
                              <span className="font-body font-bold" style={{ color: "#A78BFA", fontSize: 10 }}>
                                from {msg.senderName}
                              </span>
                            )}
                            <span className="font-body ml-auto" style={{ color: "#A7A1B8", fontSize: 10 }}>
                              {formatTime(msg.createdAt)}
                            </span>
                          </div>
                          <p className="font-body text-white text-sm mb-3"
                            style={{ fontWeight: 500, lineHeight: "22px", overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                            {msg.content}
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {msg.reaction && <span style={{ fontSize: 16 }}>{msg.reaction}</span>}
                              <button type="button" className="ink-message-open font-body text-xs font-bold" onClick={(e) => { e.stopPropagation(); setPreviewMsg(msg); }}>
                                View message →
                              </button>
                            </div>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteMessage(msg.id); }}
                              disabled={deletingId === msg.id}
                              className="font-body text-xs font-bold cursor-pointer transition-all duration-150"
                              style={{ color: "#A7A1B8", background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)", borderRadius: 8, padding: "4px 12px" }}
                              onMouseEnter={(e) => {
                                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(239,68,68,0.15)";
                                (e.currentTarget as HTMLButtonElement).style.color = "#EF4444";
                              }}
                              onMouseLeave={(e) => {
                                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(239,68,68,0.06)";
                                (e.currentTarget as HTMLButtonElement).style.color = "#A7A1B8";
                              }}
                            >
                              {deletingId === msg.id ? "Deleting..." : "Delete"}
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {hasMore && (
                      <div className="text-center py-4">
                        <button
                          onClick={() => setVisibleCount((p) => p + PAGE_SIZE)}
                          className="font-body text-sm font-bold cursor-pointer"
                          style={{ background: "rgba(139,92,246,0.1)", color: "#A78BFA", border: "1px solid rgba(139,92,246,0.3)", borderRadius: 12, padding: "10px 28px" }}
                        >
                          Load more ({filtered.length - visibleCount} remaining)
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ══════════ MESSAGE PREVIEW MODAL ══════════ */}
        {previewMsg && (
          <div
            className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0"
            style={{ backgroundColor: "rgba(0,0,0,0.8)", backdropFilter: "blur(10px)", animation: "backdropIn 0.2s ease-out" }}
            onClick={() => { setPreviewMsg(null); setReactingId(null); }}
          >
            <div
              ref={previewRef}
              role="dialog"
              aria-modal="true"
              aria-label="Message preview"
              tabIndex={-1}
              className="ink-message-preview w-full max-w-md"
              onKeyDown={(e) => {
                if (e.key === "Escape") { e.stopPropagation(); setPreviewMsg(null); setReactingId(null); }
                if (e.key === "Tab") {
                  const controls = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]"));
                  const first = controls[0];
                  const last = controls[controls.length - 1];
                  if (!first || !last) { e.preventDefault(); return; }
                  if (e.shiftKey && (document.activeElement === first || document.activeElement === e.currentTarget)) { e.preventDefault(); last.focus(); }
                  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
                }
              }}
              onClick={(e) => e.stopPropagation()}
              style={{ animation: "modalIn 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
            >
              <div
                className="relative overflow-hidden"
                style={{ background: "linear-gradient(135deg, #161622, #141418)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: 24, padding: "32px 24px", boxShadow: "0 0 80px rgba(139,92,246,0.2)" }}
              >
                <div className="absolute top-0 left-0 right-0 h-0.5"
                  style={{ background: "linear-gradient(90deg, #7C3AED, #06B6D4)" }} />

                {(() => {
                  const t = getMessageType(previewMsg.messageType);
                  return (
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <span className="font-body font-extrabold"
                        style={{ background: t.badgeColor, border: `1px solid ${t.badgeBorder}`, borderRadius: 20, padding: "4px 14px", color: "rgba(255,255,255,0.9)", fontSize: 12 }}>
                        {t.emoji} {t.badgeLabel}
                      </span>
                    </div>
                  );
                })()}

                <div className="text-center mb-3" style={{ fontSize: 40 }}>👻</div>
                <p className="font-body text-xs text-center mb-4" style={{ color: "rgba(167,139,250,0.8)" }}>
                  Someone sent you a message
                </p>
                <div className="mb-4" style={{ height: 1, background: "linear-gradient(90deg, transparent, rgba(139,92,246,0.3), transparent)" }} />
                <p className="font-body text-white text-center mb-4"
                  style={{ fontSize: getMsgFontSize(previewMsg.content), fontWeight: 500, lineHeight: 1.6 }}>
                  &ldquo;{previewMsg.content}&rdquo;
                </p>
                {previewMsg.senderName && (
                  <p className="font-body text-xs text-center mb-4" style={{ color: "#A78BFA" }}>
                    — {previewMsg.senderName}
                  </p>
                )}
                {previewMsg.reaction && (
                  <div className="text-center mb-4">
                    <span style={{ fontSize: 32 }}>{previewMsg.reaction}</span>
                  </div>
                )}
                <div className="mb-4" style={{ height: 1, background: "linear-gradient(90deg, transparent, rgba(139,92,246,0.3), transparent)" }} />
                <div className="flex items-center justify-between">
                  <span className="font-body text-xs" style={{ color: "#A7A1B8" }}>{formatTime(previewMsg.createdAt)}</span>
                  <span className="font-body text-xs font-bold" style={{ color: "#A78BFA" }}>@{userProfile.username}</span>
                </div>
              </div>

              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => handleShareAsImage(previewMsg)}
                  disabled={sharingId === previewMsg.id}
                  className="flex-1 font-body text-sm font-bold cursor-pointer transition-all duration-200"
                  style={{ backgroundColor: "#7035D6", color: "#FFFFFF", padding: "14px", borderRadius: 14, border: "none", boxShadow: "0 0 20px rgba(139,92,246,0.3)" }}
                >
                  {sharingId === previewMsg.id ? "Sharing..." : "Share"}
                </button>
                <button
                  onClick={() => setReactingId(reactingId === previewMsg.id ? null : previewMsg.id)}
                  className="font-body text-sm font-bold cursor-pointer transition-all duration-200"
                  style={{ backgroundColor: reactingId === previewMsg.id ? "rgba(139,92,246,0.3)" : "rgba(139,92,246,0.12)", color: "#A78BFA", padding: "14px 18px", borderRadius: 14, border: "1px solid rgba(139,92,246,0.3)" }}
                >
                  React {previewMsg.reaction || ""}
                </button>
                <button
                  onClick={() => handleDeleteMessage(previewMsg.id)}
                  disabled={deletingId === previewMsg.id}
                  className="font-body text-sm font-bold cursor-pointer transition-all duration-200"
                  style={{ backgroundColor: "rgba(239,68,68,0.1)", color: "#EF4444", padding: "14px 18px", borderRadius: 14, border: "1px solid rgba(239,68,68,0.2)" }}
                >
                  {deletingId === previewMsg.id ? "..." : "Delete"}
                </button>
              </div>

              {reactingId === previewMsg.id && (
                <div
                  data-reactions
                  className="flex justify-center gap-2 mt-2 py-3"
                  style={{ backgroundColor: "rgba(20,20,20,0.97)", borderRadius: 16, border: "1px solid rgba(139,92,246,0.2)", animation: "fadeSlideDown 0.2s ease-out" }}
                >
                  {REACTIONS.map((r) => (
                    <button key={r}
                      aria-label={`React ${r}`}
                      aria-pressed={previewMsg.reaction === r}
                      onClick={() => handleReaction(previewMsg.id, r)}
                      className="cursor-pointer transition-transform duration-150 hover:scale-125"
                      style={{ fontSize: 28, background: "none", border: "none", padding: 6, opacity: previewMsg.reaction === r ? 1 : 0.55, transform: previewMsg.reaction === r ? "scale(1.2)" : "scale(1)" }}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}

              <button type="button" className="ink-dialog-close font-body text-xs mt-3"
                onClick={() => { setPreviewMsg(null); setReactingId(null); }}>
                Close message
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
