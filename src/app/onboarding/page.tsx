"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { requestedFormat, formatLink } from "@/lib/formatLink";
import { Sticker } from "@/components/Formats";
import Loading from "@/app/loading";

const prompts = [
  "Send me anonymous messages! 👻",
  "What was your first impression of me?",
  "Tell me what you really think 💭",
  "What’s our funniest memory together?",
];

export default function OnboardingPage() {
  const { user, userProfile, loading, checkUsernameAvailable, completeOnboarding } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState<string>();
  const [bio, setBio] = useState("");
  const [prompt, setPrompt] = useState(prompts[0]);
  const [status, setStatus] = useState<"checking" | "available" | "taken" | "error">("checking");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const name = displayName ?? userProfile?.displayName.slice(0, 50) ?? "";

  useEffect(() => {
    if (!loading && (!user || !userProfile || userProfile.onboardingComplete)) {
      router.replace(formatLink(user && userProfile ? "/dashboard" : "/login", requestedFormat().key));
    }
  }, [user, userProfile, loading, router]);

  useEffect(() => {
    if (username.length < 3) return;
    let current = true;
    const timer = window.setTimeout(async () => {
      try {
        const available = await checkUsernameAvailable(username);
        if (current) setStatus(available ? "available" : "taken");
      } catch {
        if (current) setStatus("error");
      }
    }, 400);
    return () => { current = false; clearTimeout(timer); };
  }, [username, checkUsernameAvailable]);

  if (loading || !user || !userProfile || userProfile.onboardingComplete) return <Loading />;

  const valid = username.length >= 3 && status === "available";
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid || saving) return;
    if (step === 1) return setStep(2);
    if (!name.trim()) return;
    setSaving(true);
    setError("");
    try {
      await completeOnboarding({
        username, displayName: name.trim(), bio: bio.trim(), prompt: prompt.trim() || prompts[0],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t save your profile. Please try again.");
      setSaving(false);
    }
  }

  return (
    <main className="ink-auth-shell">
      <form className="profile-panel setup" onSubmit={submit}>
        <div className="step-line">Step {step} of 2 <Sticker name={step === 1 ? "general" : "heart"} /></div>
        <div key={step} className="setup-fields">
          <h1 className="app-title">{step === 1 ? "Claim your link" : "Make it yours"}</h1>
          {step === 1 ? <>
            <p>Choose a username you’ll want to keep. It becomes your permanent link.</p>
            <label>Username
              <input value={username} placeholder="yourname" maxLength={20} autoComplete="username"
                autoCapitalize="none" spellCheck={false} onChange={(event) => {
                  const next = event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "");
                  if (next !== username) { setUsername(next); setStatus("checking"); }
                }} />
            </label>
            <small className={valid ? "is-valid" : ""} role="status">
              {username.length < 3 ? "Use 3–20 letters, numbers or underscores." : ({
                available: "It’s yours! " + window.location.host + "/u/" + username,
                checking: "Checking availability…", taken: "Already taken. Try another username.",
                error: "Couldn’t check that name. Please edit it to try again.",
              })[status]}
            </small>
          </> : <>
            <p>This is what friends will see at /u/{username}.</p>
            <label>Display name<input value={name} maxLength={50} required onChange={e => setDisplayName(e.target.value)} /></label>
            <label>Bio (optional)<textarea rows={2} value={bio} maxLength={200} onChange={e => setBio(e.target.value)} placeholder="A little about you" /></label>
            <label>Your question<input value={prompt} maxLength={100} onChange={e => setPrompt(e.target.value)} placeholder={prompts[0]} /></label>
            <button className="quiet-link" type="button" onClick={() => setPrompt(prompts[(prompts.indexOf(prompt) + 1) % prompts.length])}>Try another question</button>
          </>}
        </div>
        {error && <span role="alert">{error}</span>}
        <div className="action-pair">
          {step === 2 && <button type="button" disabled={saving} className="ink-secondary" onClick={() => { setStep(1); setError(""); }}>Back</button>}
          <button type="submit" disabled={!valid || saving || (step === 2 && !name.trim())} className="ink-primary">
            {saving ? "Saving…" : step === 1 ? "Continue" : "Get my link"}
          </button>
        </div>
      </form>
    </main>
  );
}
