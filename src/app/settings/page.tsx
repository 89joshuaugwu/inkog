"use client";

import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, type UserProfile } from "@/context/AuthContext";
import { useToast } from "@/components/ToastProvider";
import { generateQRCodeURL } from "@/lib/qrcode";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { collection, query, where, getDocs, writeBatch, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import NotificationPrefs from "@/components/NotificationPrefs";
import Avatar from "@/components/Avatar";
import { Sticker } from "@/components/Formats";
import Loading from "@/app/loading";

export default function SettingsPage() {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!loading && (!user || !userProfile?.onboardingComplete)) {
      router.replace(userProfile && user ? "/onboarding" : "/login");
    }
  }, [user, userProfile, loading, router]);

  if (loading || !user || !userProfile?.onboardingComplete) return <Loading />;
  return <ProfileEditor key={user.uid} profile={userProfile} />;
}

function ProfileEditor({ profile }: { profile: UserProfile }) {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [displayName, setDisplayName] = useState(profile.displayName || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [prompt, setPrompt] = useState(profile.prompt || "Send me anonymous messages! 👻");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const path = "/u/" + profile.username;
  const link = window.location.origin + path;

  async function save(e: FormEvent) {
    e.preventDefault();
    if (saving || !displayName.trim()) return;
    setSaving(true);
    try {
      await updateProfile({ displayName: displayName.trim(), bio: bio.trim(), prompt: prompt.trim() });
      toast("Profile saved", "success");
    } catch {
      toast("Couldn’t save your profile. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      toast("Choose a JPG, PNG or WebP up to 5 MB.", "error");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      await updateProfile({ photoURL: url });
      toast("Photo updated", "success");
    } catch {
      toast("Upload failed. Please try again.", "error");
    } finally {
      setUploading(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      toast("Link copied!", "success");
    } catch {
      toast("Select the link and copy it manually.", "error");
    }
  }

  async function deleteAccount() {
    if (!user || deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      // Apply the Firestore deletes together. A denied profile or username
      // deletion must never leave the user with an empty inbox.
      const messages = await getDocs(query(collection(db, "messages"), where("recipientId", "==", user.uid)));
      const batch = writeBatch(db);
      messages.forEach(message => batch.delete(message.ref));
      batch.delete(doc(db, "usernames", profile.username));
      batch.delete(doc(db, "users", user.uid));
      await batch.commit();
    } catch {
      setDeleteError("We couldn’t delete your account here. Contact support to request deletion.");
      setDeleting(false);
      return;
    }
    try {
      await user.delete();
      router.replace("/");
    } catch {
      setDeleteError("Your profile was deleted, but your sign-in account still needs to be removed. Contact support.");
      setDeleting(false);
    }
  }

  return (
    <main className="ink-settings">
      <div className="ink-settings-main">
        <Link className="quiet-link" href="/dashboard">← Dashboard</Link>
        <h1 className="app-title">Settings</h1>
        <div className="profile-preview">
          <div className="write-top">
            <div className="write-person">
              <Avatar profile={profile} />
              <div><strong>{displayName || profile.username}</strong><span>@{profile.username}</span></div>
              <Sticker name="general" />
            </div>
            {bio && <p>{bio}</p>}
            <h2>{prompt || "Send me an anonymous message"}</h2>
          </div>
          <div className="link-row"><span>{link}</span><button className="quiet-link" onClick={copy}>Copy link</button></div>
        </div>
        <form className="setup" onSubmit={save}>
          <h2>Edit profile</h2>
          <p>Your public profile preview changes as you type. Your username stays the same.</p>
          <label className="upload-photo">
            {uploading ? "Uploading…" : "Change photo"}
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={upload} />
          </label>
          <small>JPG, PNG or WebP up to 5 MB. Your photo updates immediately.</small>
          <label htmlFor="settings-display-name">Display name
            <input id="settings-display-name" value={displayName} onChange={e => setDisplayName(e.target.value)} required maxLength={50} />
          </label>
          <label htmlFor="settings-bio">Bio
            <textarea id="settings-bio" rows={3} value={bio} onChange={e => setBio(e.target.value)} maxLength={200} />
          </label>
          <label htmlFor="settings-prompt">Your question
            <input id="settings-prompt" value={prompt} onChange={e => setPrompt(e.target.value)} maxLength={100} />
          </label>
          <button type="submit" className="ink-primary" disabled={saving || !displayName.trim()} id="save-profile-btn">
            {saving ? "Saving…" : "Save changes"}
          </button>
        </form>
        <div className="settings-qr">
          <div>
            <h2>Your QR code</h2>
            <p>Scan to send @{profile.username} a message.</p>
            <a className="quiet-link" href={path} target="_blank" rel="noopener noreferrer">Open public profile</a>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={generateQRCodeURL(link)} alt="Your Inkognito QR code" width={142} height={142} loading="lazy" />
        </div>
        <NotificationPrefs />
        <div className="account-info">
          <h2>Account</h2>
          <p>{profile.email}</p>
          {confirm ? <>
            <p>This permanently deletes your profile and messages. You can’t undo it.</p>
            {deleteError ? <p role="alert">{deleteError}</p> : null}
            <div className="action-pair">
              <button className="ink-secondary" onClick={() => setConfirm(false)} disabled={deleting}>Cancel</button>
              {!deleteError && <button className="ink-primary danger" disabled={deleting} onClick={deleteAccount}>
                {deleting ? "Deleting…" : "Yes, delete everything"}
              </button>}
            </div>
            <a className="quiet-link" href="mailto:inkognito.notifications@gmail.com?subject=Account%20deletion%20request">Request deletion by email</a>
          </> : <button className="quiet-link" onClick={() => setConfirm(true)}>Delete my account</button>}
        </div>
      </div>
    </main>
  );
}
