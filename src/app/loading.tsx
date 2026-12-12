import Image from "next/image";

export default function Loading() {
  return <div className="ink-auth-shell" role="status">
    <Image className="loading-mark" src="/logo.png" alt="" width={64} height={64} />
    <span className="sr-only">Loading Inkognito…</span>
  </div>;
}
