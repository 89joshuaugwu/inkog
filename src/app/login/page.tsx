"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Loading from "@/app/loading";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { user, userProfile, loading, signInWithGoogle } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (!loading && user && userProfile) {
      if (!userProfile.onboardingComplete) {
        router.push("/onboarding");
      } else {
        router.push("/dashboard");
      }
    }
  }, [user, userProfile, loading, router]);

  if (loading || user) return <Loading />;
  return (
    <main className="letter-room">
      <div className="login-spread">
        <div className="mailbox-photo">
          <Image
            src="/mailbox.webp"
            alt="A little blue paper mailbox with a letter peeking out"
            width={1024}
            height={682}
            priority
          />
        </div>
        <section className="auth-card">
          <p className="kicker">
            <i /> Your mailbox
          </p>
          <h1>
            Open your <em>desk.</em>
          </h1>
          <p>
            Sign in to create your link or read the letters waiting for you.
          </p>
          <button
            id="google-signin-btn"
            className="secondary-button google-button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError("");
              try {
                await signInWithGoogle();
              } catch {
                setError("Sign-in didn’t finish. Try again when you’re ready.");
              } finally {
                setBusy(false);
              }
            }}
          >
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
            {busy ? "Signing in…" : "Continue with Google"}
          </button>
          {error && (
            <p role="alert" className="field-error">
              {error}
            </p>
          )}
          <div className="auth-links">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
