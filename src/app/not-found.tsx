import Link from "next/link";

export default function NotFound() {
  return <main className="ink-auth-shell">
    <div className="profile-panel status-panel">
      <span aria-hidden="true" className="big-emoji">👻</span>
      <h1 className="app-title">This page ghosted.</h1>
      <p>Check the link for a typo or head back to Inkognito.</p>
      <Link className="ink-primary" href="/">Back home</Link>
    </div>
  </main>;
}
