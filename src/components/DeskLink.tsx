"use client";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function DeskLink({
  label = "Create my link",
}: {
  label?: string;
}) {
  const { user, userProfile } = useAuth();
  const member = user && userProfile?.onboardingComplete;
  return (
    <Link className="btn" href={member ? "/dashboard" : "/login"}>
      {member ? "Open my desk" : label} <span aria-hidden>↗</span>
    </Link>
  );
}
