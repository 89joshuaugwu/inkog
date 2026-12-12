"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { formatLink, requestedFormat } from "@/lib/formatLink";
import { Sticker } from "@/components/Formats";
import Loading from "@/app/loading";

export default function LoginPage() {
  const { user, userProfile, loading, signInWithGoogle } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (!loading && user && userProfile) {
      const destination = userProfile.onboardingComplete ? "/dashboard" : "/onboarding";
      router.replace(formatLink(destination, requestedFormat().key));
    }
  }, [user, userProfile, loading, router]);

  async function signIn() {
    setError("");
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      setError((error as { code?: string }).code === "auth/popup-blocked"
        ? "Allow pop-ups for Inkognito, then try again."
        : "Sign-in didn’t finish. Try again when you’re ready.");
    } finally {
      setBusy(false);
    }
  }

  if (loading || (user && userProfile)) return <Loading />;
  if (user) return (
    <main className="ink-auth-shell">
      <div className="profile-panel status-panel">
        <h1 className="app-title">Couldn’t load your profile</h1>
        <p>Check your connection, then try loading your account again.</p>
        <button className="ink-primary" onClick={() => location.reload()}>Try again</button>
      </div>
    </main>
  );

  return (
    <main className="ink-auth-shell">
      <div className="profile-panel sign-in">
        <div className="login-art" aria-hidden="true">
          <Sticker name="heart" />
          <Image src="/logo.png" alt="" width={100} height={100} priority />
          <Sticker name="bolt" />
        </div>
        <h1 className="app-title">Your people.<br />Their honest takes.</h1>
        <p>Sign in to get your own link or see what your friends have sent you.</p>
        <button type="button" className="ink-primary google" disabled={busy} onClick={signIn}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
          {busy ? "Signing you in…" : "Continue with Google"}
        </button>
        {error && <span role="alert">{error}</span>}
        <small>By continuing, you agree to the <Link href="/terms">Terms</Link> and acknowledge our <Link href="/privacy">Privacy Policy</Link>.</small>
      </div>
    </main>
  );
}
