"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Loading from "@/app/loading";
import { useAuth } from "@/context/AuthContext";

export default function OnboardingPage() {
  const {
    user,
    userProfile,
    loading,
    checkUsernameAvailable,
    completeOnboarding,
  } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [editedName, setDisplayName] = useState<string | null>(null);
  const displayName = editedName ?? userProfile?.displayName ?? "";
  const [bio, setBio] = useState("");
  const [prompt, setPrompt] = useState("Send me anonymous messages! 👻");
  const [usernameStatus, setUsernameStatus] = useState<
    "idle" | "checking" | "available" | "taken" | "invalid"
  >("idle");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Redirect if not logged in or already onboarded
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
    if (!loading && userProfile?.onboardingComplete) {
      router.push("/dashboard");
    }
  }, [user, userProfile, loading, router]);

  useEffect(() => {
    if (username.length < 3) return;
    let current = true;
    const timer = setTimeout(async () => {
      try {
        const available = await checkUsernameAvailable(username);
        if (current) setUsernameStatus(available ? "available" : "taken");
      } catch {
        if (current) setUsernameStatus("idle");
      }
    }, 500);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [username, checkUsernameAvailable]);

  function handleUsernameChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "")
      .slice(0, 20);
    if (value === username) return;
    setUsername(value);
    setUsernameStatus(
      !value ? "idle" : value.length < 3 ? "invalid" : "checking",
    );
  }

  async function handleComplete() {
    if (usernameStatus !== "available" || !displayName.trim()) return;
    setSaving(true);
    setError("");
    try {
      await completeOnboarding({
        username: username.toLowerCase(),
        displayName: displayName.trim(),
        bio: bio.trim(),
        prompt: prompt.trim() || "Send me anonymous messages! 👻",
      });
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again.",
      );
    }
    setSaving(false);
  }

  if (loading || !user || userProfile?.onboardingComplete) return <Loading />;

  const promptSuggestions = [
    "Send me anonymous messages! 👻",
    "Tell me what you really think 💭",
    "Rate me honestly, no filter 🔥",
    "Confess something... I won't judge 🤫",
    "What's your honest opinion of me? 👀",
    "Drop a truth bomb 💣",
  ];

  return (
    <main className="letter-room">
      <section className="auth-card setup-card">
        <p className="kicker">
          <i /> Mailbox setup · {step} of 2
        </p>
        <h1>
          {step === 1 ? (
            <>
              Pick your <em>address.</em>
            </>
          ) : (
            <>
              Set the <em>tone.</em>
            </>
          )}
        </h1>
        <form
          key={step}
          className="profile-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (step === 1) setStep(2);
            else handleComplete();
          }}
        >
          {step === 1 ? (
            <>
              <label className="form-label">
                Username
                <input
                  id="username-input"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={username}
                  onChange={handleUsernameChange}
                  placeholder="yourname"
                  aria-describedby="availability"
                />
              </label>
              <small id="availability" role="status">
                {
                  {
                    idle: "Use 3–20 letters, numbers, or underscores.",
                    checking: "Checking availability…",
                    invalid: "Use 3–20 letters, numbers, or underscores.",
                    taken: "That address is taken.",
                    available: `@${username} is available.`,
                  }[usernameStatus]
                }
              </small>
              <label className="form-label">
                Display name
                <input
                  value={displayName}
                  maxLength={50}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              </label>
              <button
                className="btn"
                disabled={usernameStatus !== "available" || !displayName.trim()}
              >
                Continue →
              </button>
            </>
          ) : (
            <>
              <label className="form-label">
                Bio (optional)
                <textarea
                  value={bio}
                  maxLength={200}
                  rows={2}
                  onChange={(e) => setBio(e.target.value)}
                />
              </label>
              <label className="form-label">
                Your opening question
                <input
                  value={prompt}
                  maxLength={100}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </label>
              <div className="prompt-options">
                {promptSuggestions.map((s) => (
                  <button
                    type="button"
                    key={s}
                    aria-pressed={s === prompt}
                    onClick={() => setPrompt(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p className="share-url">Your link · /u/{username}</p>
              {error && (
                <p className="field-error" role="alert">
                  {error}
                </p>
              )}
              <div className="action-row">
                <button
                  type="button"
                  className="secondary-button"
                  disabled={saving}
                  onClick={() => setStep(1)}
                >
                  Back
                </button>
                <button className="btn" disabled={saving}>
                  {saving ? "Creating…" : "Create my mailbox ↗"}
                </button>
              </div>
            </>
          )}
        </form>
      </section>
    </main>
  );
}
