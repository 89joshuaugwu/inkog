import Link from "next/link";
import StatusCard from "@/components/StatusCard";

export default function NotFound() {
  return (
    <StatusCard title="No such address.">
      <p>This page couldn’t be found. Check the link or return home.</p>
      <Link className="btn" href="/">
        Back to Inkognito
      </Link>
    </StatusCard>
  );
}
