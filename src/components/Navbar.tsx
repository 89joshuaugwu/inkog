"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const { user, userProfile, signOut } = useAuth();
  const pathname = usePathname();
  const open = menuPath === pathname;
  const close = () => setMenuPath(null);
  const ready = Boolean(user && userProfile?.onboardingComplete);
  const authPage = pathname === "/login" || pathname === "/onboarding";
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) setMenuPath(null);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  const links = ready
    ? [{ href: "/dashboard", label: "Dashboard" }, { href: "/settings", label: "Settings" }]
    : [{ href: "/#features", label: "Prompts" }, { href: "/#how-it-works", label: "How it works" }, { href: "/privacy", label: "Privacy" }];

  const items = links.map(({href, label}) => (
    <Link key={href} href={href} className="ink-nav-link" aria-current={pathname === href ? "page" : undefined} onClick={close}>{label}</Link>
  ));

  return (
    <nav ref={nav} aria-label="Main navigation" className="ink-navbar" data-home={pathname === "/"}
      onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close(); }}
      onKeyDown={(event) => { if (event.key === "Escape") { close(); toggle.current?.focus(); } }}>
      <div className="ink-nav-inner">
        <Link href="/" className="ink-nav-logo font-display" onClick={close}>
          <Image src="/logo.png" alt="" width={48} height={48} preload />Inkognito
        </Link>
        {authPage ? <Link href="/" className="ink-nav-link">Back home</Link> : <>
          <div className="ink-nav-links">{items}</div>
          <div className="nav-actions">
            {ready ? <button className="ink-nav-link" onClick={() => { close(); void signOut(); }}>Sign out</button>
              : <Link href="/login" className="ink-nav-action" onClick={close}>Sign in <span aria-hidden="true" className="arrow-up" /></Link>}
            <button type="button" ref={toggle} className="ink-nav-toggle" aria-label={open ? "Close navigation" : "Open navigation"}
              aria-expanded={open} aria-controls="ink-mobile-nav" onClick={() => setMenuPath(open ? null : pathname)}>
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d={open ? "m6 6 12 12M18 6 6 18" : "M3 8h18M3 16h18"}/>
              </svg>
            </button>
          </div>
          {open && <div id="ink-mobile-nav" className="ink-nav-drawer">{items}</div>}
        </>}
      </div>
    </nav>
  );
}
