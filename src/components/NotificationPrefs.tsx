"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface NotificationPreferences {
  emailNewMessage: boolean;
  emailLoginAlert: boolean;
  pushNewMessage: boolean;
}

const DEFAULTS: NotificationPreferences = {
  emailNewMessage: true,
  emailLoginAlert: true,
  pushNewMessage: true,
};

/**
 * Notification preferences section for the settings page.
 * Toggle switches for email and push notification types.
 * Saves immediately on toggle — no "Save" button needed.
 */
export default function NotificationPrefs() {
  const { user, userProfile } = useAuth();
  const [updatedPrefs, setPrefs] = useState<NotificationPreferences | null>(
    null,
  );
  const [saving, setSaving] = useState<string | null>(null);

  const stored = (
    userProfile as {
      notificationPrefs?: Partial<NotificationPreferences>;
    } | null
  )?.notificationPrefs;
  const prefs = updatedPrefs ?? { ...DEFAULTS, ...stored };

  async function togglePref(key: keyof NotificationPreferences) {
    if (!user || saving) return;

    const newValue = !prefs[key];
    const updated = { ...prefs, [key]: newValue };
    setPrefs(updated);
    setSaving(key);

    try {
      await updateDoc(doc(db, "users", user.uid), {
        notificationPrefs: updated,
      });
    } catch (err) {
      console.error("Failed to save notification pref:", err);
      // Revert on failure
      setPrefs(prefs);
    }
    setSaving(null);
  }

  const items: {
    key: keyof NotificationPreferences;
    emoji: string;
    label: string;
    desc: string;
    category: "email" | "push";
  }[] = [
    {
      key: "emailNewMessage",
      emoji: "💬",
      label: "New message email",
      desc: "Get an email when someone sends you a message",
      category: "email",
    },
    {
      key: "emailLoginAlert",
      emoji: "🔐",
      label: "Login alert email",
      desc: "Get an email when your account is signed into",
      category: "email",
    },
    {
      key: "pushNewMessage",
      emoji: "🔔",
      label: "Push notifications",
      desc: "Get a push notification on all your devices",
      category: "push",
    },
  ];

  return (
    <section className="desk-panel">
      <h2>Notifications</h2>
      {items.map((item) => (
        <label key={item.key} className="pref-row">
          <span>
            <strong>{item.label}</strong>
            <small>{item.desc}</small>
          </span>
          <input
            type="checkbox"
            checked={prefs[item.key]}
            disabled={Boolean(saving)}
            onChange={() => togglePref(item.key)}
          />
        </label>
      ))}
    </section>
  );
}
