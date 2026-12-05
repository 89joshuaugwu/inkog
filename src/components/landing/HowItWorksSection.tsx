import Image from "next/image";
const steps = [
  [
    "Create your link",
    "Choose a username and the question you want people to answer.",
  ],
  [
    "Pass it around",
    "Share your link in a group chat, your bio, or a WhatsApp status.",
  ],
  [
    "Read your mail",
    "Open your desk to read, react to, or share the notes that come in.",
  ],
];
export default function HowItWorksSection() {
  return (
    <section className="wrap how" id="how-it-works">
      <p className="kicker">
        <i /> How it works
      </p>
      <h2>
        From your link to <em>your inbox.</em>
      </h2>
      <div className="how-spread">
        <Image
          src="/mailbox.webp"
          width={1024}
          height={682}
          alt="A hand-folded paper mailbox catching a letter"
          sizes="(max-width: 650px) 95vw, 45vw"
        />
        <ol>
          {steps.map(([title, body], i) => (
            <li key={title}>
              <small className="mono">0{i + 1}</small>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
