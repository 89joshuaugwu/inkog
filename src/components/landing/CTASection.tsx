import Link from "next/link";

export default function CTASection() {
  return (
    <section id="cta" className="ink-section pt-0">
      <div className="ink-shell">
        <div className="ink-final-cta">
          <div>
            <h2 className="ink-heading">Ready to hear the truth?</h2>
            <p>Create your Inkognito profile, share your link, and start receiving real anonymous messages from the people around you.</p>
          </div>
          <Link href="/login" className="ink-primary">Get started — it&apos;s free <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
}
