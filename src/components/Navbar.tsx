"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const { user, userProfile, signOut } = useAuth();
  const pathname = usePathname();
  const mobileOpen = menuPath === pathname;
  const close = () => setMenuPath(null);
  const isLoggedIn = !!user && !!userProfile?.onboardingComplete;
  const isAuthPage = pathname === "/login" || pathname === "/onboarding";
  const isProfilePage = pathname.startsWith("/u/");
  if (pathname.startsWith("/admin")) return null;

  const navLinks = isAuthPage ? [] : isLoggedIn
    ? [{ href: "/dashboard", label: "Dashboard" }, { href: "/settings", label: "Settings" }]
    : pathname === "/" ? [{ href: "#features", label: "Features" }, { href: "#how-it-works", label: "How it works" }] : [];
  const cta = isProfilePage && user ? { href: "/dashboard", label: "Dashboard" } : { href: "/login", label: "Get Started" };

  const links = () => navLinks.map(({href, label}) => (
    <Link key={href} href={href} className="ink-nav-link" aria-current={pathname === href ? "page" : undefined} onClick={close}>{label}</Link>
  ));
  const action = () => isLoggedIn
    ? <button type="button" className="ink-secondary ink-nav-action cursor-pointer" onClick={() => { close(); void signOut(); }}>Sign out</button>
    : <Link href={cta.href} className="ink-primary ink-nav-action" onClick={close}>{cta.label}</Link>;

  return (
    <nav aria-label="Main navigation" className="ink-navbar" onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
      <div className="ink-nav-inner">
        <Link href="/" className="ink-nav-logo font-display" onClick={close}>
          <Image src="/logo.png" alt="" width={40} height={40} priority />
          Inkognito
        </Link>
        {!isAuthPage && <>
          <div className="ink-nav-links">{links()}{action()}</div>
          <button type="button" className="ink-nav-toggle" aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileOpen} aria-controls="ink-mobile-nav" onClick={() => setMenuPath(mobileOpen ? null : pathname)}>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {mobileOpen ? <path d="m6 6 12 12M18 6 6 18"/> : <path d="M4 7h16M4 12h16M4 17h16"/>}
            </svg>
          </button>
          {mobileOpen && <div id="ink-mobile-nav" className="ink-nav-drawer">{links()}{action()}</div>}
        </>}
      </div>
    </nav>
  );
}
