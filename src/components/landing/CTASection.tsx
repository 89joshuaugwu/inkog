import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Sticker } from "@/components/Formats";

export default function CTASection() {
  const { user, userProfile } = useAuth();
  const ready = user && userProfile?.onboardingComplete;
  return (
    <section className="ink-shell final-call">
      <Sticker name="crush" />
      <h2 className="ink-heading">What are they <em>really</em> thinking?</h2>
      <Link className="ink-primary" href={ready ? "/dashboard" : "/login"}>
        {ready ? "Share your link" : "Get your free link"} <span aria-hidden="true" className="arrow-up" />
      </Link>
    </section>
  );
}
