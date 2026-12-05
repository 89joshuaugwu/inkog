"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Brand from "./Brand";

export default function Navbar() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return <Navigation key={pathname} pathname={pathname} />;
}

function Navigation({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const { user, userProfile, signOut } = useAuth();
  const member = Boolean(user && userProfile?.onboardingComplete);
  const authPage = ["/login", "/onboarding"].includes(pathname);
  const links = member
    ? [
        ["/dashboard", "Writing desk"],
        ["/settings", "Settings"],
      ]
    : [
        ["/#features", "Prompts"],
        ["/#how-it-works", "How it works"],
      ];
  return (
    <header className="masthead">
      <nav
        className="wrap nav-row"
        aria-label="Main navigation"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOpen(false);
            document.getElementById("menu-toggle")?.focus();
          }
        }}
      >
        <Brand />
        {!authPage && (
          <>
            <div className="nav-links" id="main-menu" data-open={open}>
              {links.map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              ))}
            </div>
            <div className="nav-actions">
              {member ? (
                <button className="btn small secondary" onClick={signOut}>
                  Sign out
                </button>
              ) : (
                <Link className="btn small" href="/login">
                  Get my link <span aria-hidden>↗</span>
                </Link>
              )}
              <button
                className="menu-toggle"
                id="menu-toggle"
                aria-controls="main-menu"
                aria-expanded={open}
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen(!open)}
              >
                {open ? "✕" : "☰"}
              </button>
            </div>
          </>
        )}
      </nav>
    </header>
  );
}
