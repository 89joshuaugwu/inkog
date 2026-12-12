"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onValue, ref, set } from "firebase/database";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db, rtdb } from "@/lib/firebase";
import { useAuth, type UserProfile } from "@/context/AuthContext";
import { requestedFormat, formatLink } from "@/lib/formatLink";
import Loading from "@/app/loading";
import Avatar from "@/components/Avatar";
import LinkStudio from "./LinkStudio";
import Inbox, { type Message } from "./Inbox";

export default function DashboardPage() {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    if (!user || !userProfile?.onboardingComplete) {
      router.replace(formatLink(userProfile && user ? "/onboarding" : "/login", requestedFormat().key));
    }
  }, [user, userProfile, loading, router]);

  if (loading || !user || !userProfile?.onboardingComplete) return <Loading />;
  return <Dashboard key={user.uid} uid={user.uid} profile={userProfile} />;
}

function Dashboard({ uid, profile }: { uid: string; profile: UserProfile }) {
  const [messages, setMessages] = useState<Message[]>();
  const [error, setError] = useState(false);
  const [unread, setUnread] = useState(0);
  const [inbox, setInbox] = useState(false);
  const [format, setFormat] = useState(requestedFormat);

  useEffect(() => {
    const q = query(collection(db, "messages"), where("recipientId", "==", uid), orderBy("createdAt", "desc"));
    return onSnapshot(q, snap => {
      setMessages(snap.docs.map(d => ({ ...d.data(), id: d.id } as Message)));
    }, () => setError(true));
  }, [uid]);

  useEffect(() => onValue(ref(rtdb, `unreadCounts/${uid}`), snap => setUnread(snap.val() || 0)), [uid]);

  useEffect(() => {
    if (inbox && messages && unread > 0) {
      void set(ref(rtdb, `unreadCounts/${uid}`), 0).catch(() => {});
    }
  }, [inbox, uid, unread, messages]);

  return (
    <main className="dashboard-shell">
      <div className="dash-inner">
        <div className="dash-head">
          <Avatar profile={profile} />
          <div>
            <h1 className="app-title">{profile.displayName || profile.username}</h1>
            <p>@{profile.username}</p>
          </div>
          <Link href="/settings" className="ink-secondary">Edit profile</Link>
        </div>
        <div className="dash-tabs" role="group" aria-label="Dashboard">
          <button aria-pressed={!inbox} onClick={() => setInbox(false)}>My links</button>
          <button aria-pressed={inbox} onClick={() => setInbox(true)}>
            Messages {unread > 0 && <span aria-label={`${unread} unread`}>{unread > 99 ? "99+" : unread}</span>}
          </button>
        </div>
        {inbox
          ? <Inbox username={profile.username} messages={messages} error={error} openLinks={() => setInbox(false)} />
          : <LinkStudio profile={profile} selected={format} onSelect={setFormat} />}
      </div>
    </main>
  );
}
