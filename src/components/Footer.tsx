"use client";

import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";

export default function Footer() {
  const { user, userProfile } = useAuth();
  const ready = user && userProfile?.onboardingComplete;
  return (
    <footer id="footer" className="site-footer">
      <div className="ink-shell">
        <Link href="/" className="ink-nav-logo font-display"><Image src="/logo.png" alt="" width={44} height={44} />Inkognito</Link>
        <nav aria-label="Footer">
          <Link href="/#features">Prompts</Link>
          <Link href="/#how-it-works">How it works</Link>
          <Link href={ready ? "/dashboard" : "/login"}>{ready ? "Dashboard" : "Sign in"}</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
        <div><span>© {new Date().getFullYear()} Inkognito</span><span>Made with 💜 in Nigeria</span></div>
      </div>
    </footer>
  );
}
