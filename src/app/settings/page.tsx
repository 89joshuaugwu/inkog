"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Loading from "@/app/loading";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ToastProvider";
import { generateQRCodeURL } from "@/lib/qrcode";
import { uploadToCloudinary } from "@/lib/cloudinary";
import NotificationPrefs from "@/components/NotificationPrefs";

export default function SettingsPage() {
  const { user, userProfile, loading, updateProfile } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [editedName, setDisplayName] = useState<string | null>(null);
  const displayName = editedName ?? userProfile?.displayName ?? "";
  const [editedBio, setBio] = useState<string | null>(null);
  const bio = editedBio ?? userProfile?.bio ?? "";
  const [editedPrompt, setPrompt] = useState<string | null>(null);
  const prompt = editedPrompt ?? userProfile?.prompt ?? "";
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
    if (!loading && userProfile && !userProfile.onboardingComplete) {
      router.push("/onboarding");
    }
  }, [user, userProfile, loading, router]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user || saving) return;

    setSaving(true);
    try {
      await updateProfile({
        displayName: displayName.trim(),
        bio: bio.trim(),
        prompt: prompt.trim(),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast("Couldn’t save your profile. Try again.", "error");
    }
    setSaving(false);
  }

  async function handleCopyLink() {
    if (!userProfile) return;
    const link = `${window.location.origin}/u/${userProfile.username}`;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      toast("Copy the displayed address to share your link.", "info");
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function changePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast("Image must be under 5MB", "error");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      await updateProfile({ photoURL: url });
      toast("Photo updated!", "success");
    } catch {
      toast("Upload failed", "error");
    }
    setUploading(false);
  }

  if (loading || !user || !userProfile) return <Loading />;
  const shareLink = `${window.location.origin}/u/${userProfile.username}`;
  return (
    <main className="wrap workspace">
      <header className="workspace-head">
        <div>
          <p className="kicker">
            <i /> @{userProfile.username}
          </p>
          <h1>
            Mailbox <em>settings.</em>
          </h1>
        </div>
        <Link href="/dashboard" className="text-link">
          ← Writing desk
        </Link>
      </header>
      <div className="settings-grid">
        <div>
          <section className="desk-panel">
            <h2>Public profile</h2>
            <div className="photo-row">
              {userProfile.photoURL ? (
                <Image
                  src={userProfile.photoURL}
                  alt=""
                  width={64}
                  height={64}
                />
              ) : (
                <span className="avatar">
                  {userProfile.displayName?.charAt(0)}
                </span>
              )}
              <label className="form-label">
                Change photo
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={changePhoto}
                />
                <small>{uploading ? "Uploading…" : "Up to 5 MB"}</small>
              </label>
            </div>
            <form onSubmit={handleSave} className="profile-form">
              <label className="form-label">
                Display name
                <input
                  value={displayName}
                  maxLength={50}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              </label>
              <label className="form-label">
                <span id="profile-bio-label">Bio</span>
                <textarea
                  aria-labelledby="profile-bio-label"
                  value={bio}
                  maxLength={200}
                  rows={3}
                  onChange={(e) => setBio(e.target.value)}
                />
              </label>
              <label className="form-label">
                Question on your writing page
                <input
                  value={prompt}
                  maxLength={100}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </label>
              <button
                className="btn"
                id="save-profile-btn"
                disabled={saving || !displayName.trim()}
              >
                {saving ? "Saving…" : saved ? "Saved ✓" : "Save changes"}
              </button>
            </form>
          </section>
          <NotificationPrefs />
        </div>
        <div>
          <section className="desk-panel address-card">
            <small className="mono">Your permanent address</small>
            <h2>@{userProfile.username}</h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={generateQRCodeURL(shareLink)}
              alt={`QR code for @${userProfile.username}`}
              width={156}
              height={156}
            />
            <p className="share-url">{shareLink}</p>
            <button className="secondary-button" onClick={handleCopyLink}>
              {copied ? "Copied ✓" : "Copy link"}
            </button>
          </section>
          <section className="desk-panel">
            <h2>Account</h2>
            <p>{userProfile.email}</p>
            <p className="account-note">
              To delete your account and letters, contact Inkognito from the
              email you used to sign in.
            </p>
            <a
              className="delete-link"
              href="mailto:inkognito.notifications@gmail.com?subject=Account%20deletion%20request"
            >
              Request account deletion ↗
            </a>
          </section>
        </div>
      </div>
    </main>
  );
}
