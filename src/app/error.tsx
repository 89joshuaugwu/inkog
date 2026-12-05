"use client";
import Link from "next/link";
import StatusCard from "@/components/StatusCard";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <StatusCard title="Delivery interrupted.">
      <p>This page couldn’t load.</p>
      <div className="action-row">
        <button className="btn" onClick={reset}>
          Try again
        </button>
        <Link className="text-link" href="/">
          Go home
        </Link>
      </div>
    </StatusCard>
  );
}
