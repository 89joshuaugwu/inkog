export default function StatusCard({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="letter-room">
      <section className="status-card">
        <span className="stamp-mini" aria-hidden>
          ✦
        </span>
        <h1>{title}</h1>
        {children}
      </section>
    </main>
  );
}
