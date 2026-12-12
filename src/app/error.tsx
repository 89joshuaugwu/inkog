"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="ink-auth-shell">
    <div className="profile-panel status-panel">
      <span aria-hidden="true" className="big-emoji">🫣</span>
      <h1 className="app-title">That didn’t load.</h1>
      <p>Check your connection and give it another go.</p>
      <button className="ink-primary" onClick={reset}>Try again</button>
      <Link className="quiet-link" href="/">Back home</Link>
    </div>
  </main>;
}
