const steps = [
  { number: "01", title: "Create your account", description: "Sign in with Google, set up your profile and get your unique Inkognito link." },
  { number: "02", title: "Share your link", description: "Drop your Inkognito link on Instagram, X, WhatsApp status or anywhere your people are. Let them know you're ready for the truth." },
  { number: "03", title: "Receive messages", description: "Watch the messages roll in. Read them from your dashboard, react and share your favorites. No filter." },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="ink-section" style={{borderTop: "1px solid var(--ink-line)"}}>
      <div className="ink-shell">
        <h2 className="ink-heading">Three steps to real talk.</h2>
        <div className="ink-steps">
          {steps.map((step) => (
            <article key={step.number} className="ink-step">
              <span className="ink-step-number" aria-hidden="true">{step.number}</span>
              <h3 className="font-display">{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
