import { useEffect, useRef, useState } from "react";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/components/ToastProvider";
import { shareMessageImage } from "@/lib/shareImage";
import { getMessageType } from "@/lib/messageTypes";
import { Sticker, accent } from "@/components/Formats";

export interface Message {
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


export default function Inbox({ username, messages, error, openLinks }: {
  username: string;
  messages?: Message[];
  error: boolean;
  openLinks: () => void;
}) {
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState("");
  const [now, setNow] = useState(Date.now);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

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


  if (error) return <div className="empty-inbox" role="alert">
    <h2>Couldn’t load your messages.</h2>
    <button className="ink-primary" onClick={() => location.reload()}>Reload dashboard</button>
  </div>;
  if (!messages) return <p role="status">Loading your messages…</p>;
  if (!messages.length) return <div className="empty-inbox">
    <span className="big-emoji"><Sticker name="general" /></span>
    <h2>No messages yet</h2>
    <p>Share a prompt with your friends. Their replies will show up here.</p>
    <button className="ink-primary" onClick={openLinks}>Choose a prompt</button>
  </div>;

  function clearSearch() {
    setSearch("");
    setLimit(PAGE_SIZE);
    input.current?.focus();
  }

  const term = search.trim().toLowerCase();
  const filtered = term ? messages.filter(msg => msg.content.toLowerCase().includes(term)) : messages;
  const current = messages.find(msg => msg.id === selected);
  return (
    <div className="inbox">
      <div className="dash-toolbar">
        <h2>Messages <span>{filtered.length}</span></h2>
        <div className="search-box">
          <input aria-label="Search messages" ref={input} placeholder="Search messages" value={search}
            onChange={e => { setSearch(e.target.value); setLimit(PAGE_SIZE); }} />
          {search && <button onClick={clearSearch} aria-label="Clear search">×</button>}
        </div>
      </div>
      {!filtered.length && <div className="empty-inbox">
        <h2>No matches</h2>
        <button className="quiet-link" onClick={clearSearch}>Show all messages</button>
      </div>}
      <div className="inbox-grid">
        {filtered.slice(0, limit).map(msg => {
          const format = getMessageType(msg.messageType);
          return (
            <button key={msg.id} className="inbox-item" style={accent(format)} onClick={() => setSelected(msg.id)}>
              <span className="message-meta">
                <Sticker name={format.key} />{format.title}<span>{formatTime(msg.createdAt)}</span>
              </span>
              <strong>{msg.content}</strong>
              <span className="message-meta">
                <span>{msg.senderName || "Anonymous"}</span>
                {msg.reaction && <b>{msg.reaction}</b>}
                <span className="arrow-up" aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>
      {limit < filtered.length && <button className="ink-secondary" onClick={() => setLimit(n => n + PAGE_SIZE)}>Load more</button>}
      {current && <MessageDialog key={current.id} username={username} message={current} close={() => setSelected("")} />}
    </div>
  );
}

function MessageDialog({ username, message, close }: { username: string; message: Message; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const format = getMessageType(message.messageType);
  const { toast } = useToast();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  async function act(action: "delete" | "share" | "react", reaction?: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const ref = doc(db, "messages", message.id);
      if (action === "delete") {
        await deleteDoc(ref);
        close();
        toast("Message deleted", "success");
      } else if (action === "share") {
        await shareMessageImage(message.content, username, message.messageType);
      } else {
        await updateDoc(ref, { reaction: reaction === message.reaction ? "" : reaction });
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        const why = "Couldn’t " + action + (action === "react" ? " to" : "") + " this message. Try again.";
        if (action === "delete") toast(why, "error");
        else setError(why);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog className="message-dialog" ref={dialog} style={accent(format)} aria-labelledby="message-heading"
      onCancel={close} onClick={e => { if (e.target === dialog.current) close(); }}>
      <div>
        <div className="message-meta">
          <Sticker name={format.key} />
          <h2 id="message-heading">{format.title}</h2>
          <button onClick={close} aria-label="Close message">×</button>
        </div>
        <blockquote>{message.content}</blockquote>
        <p>{message.senderName || "Anonymous"}</p>
        {confirming ? <>
          <strong>Delete this message permanently?</strong>
          <div className="action-pair">
            <button className="ink-secondary" disabled={busy} onClick={() => setConfirming(false)}>Cancel</button>
            <button className="ink-primary danger" disabled={busy} onClick={() => act("delete")}>Yes, delete</button>
          </div>
        </> : <>
          <div className="reaction-list" role="group" aria-label="React to this message">
            {REACTIONS.map(emoji => <button key={emoji} aria-pressed={message.reaction === emoji}
              disabled={busy} onClick={() => act("react", emoji)}>{emoji}</button>)}
          </div>
          <div className="action-pair">
            <button className="ink-primary" disabled={busy} onClick={() => act("share")}>Share as image</button>
            <button className="ink-secondary" disabled={busy} onClick={() => setConfirming(true)}>Delete</button>
          </div>
        </>}
        {error && <div className="invalid" role="alert">{error}</div>}
      </div>
    </dialog>
  );
}
