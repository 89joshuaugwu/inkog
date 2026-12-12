import Link from "next/link";
import { Sticker } from "@/components/Formats";

const steps = [
  { title: "Make it yours", icon: "general", text: "Sign in with Google, pick your username and write a prompt." },
  { title: "Drop your link", icon: "bolt", text: "Post it on your WhatsApp status, add it to your story or send it to the group chat." },
  { title: "See what lands", icon: "heart", text: "Open your inbox, react to a message or turn it into a card to share." },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="ink-section how-section">
      <div className="ink-shell">
        <h2 className="ink-heading">How it works</h2>
        <ol className="ink-steps">
          {steps.map((step) => (
            <li key={step.title}>
              <Sticker name={step.icon} />
              <h3>{step.title}</h3><p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="answers">
          <details><summary>Can they see who sent it?</summary>
            <p>Your name stays off the message unless you switch on “Include your name”. What you write can still give you away. <Link href="/privacy">Read the privacy policy</Link></p>
          </details>
          <details><summary>Do my friends need an account?</summary>
            <p>Anyone with your link can reply in their browser. You only need to sign in to create a link and manage your inbox.</p>
          </details>
          <details><summary>Can I remove a message?</summary>
            <p>Yes. Open the message in your dashboard, choose Delete and confirm to remove it from your inbox.</p>
          </details>
        </div>
      </div>
    </section>
  );
}
