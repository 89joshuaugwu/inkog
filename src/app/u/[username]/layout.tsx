import type { Metadata } from "next";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

type Props = {
  params: Promise<{ username: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;

  let displayName = username;
  let bio = "Send anonymous messages — no judgment, no filters.";

  // A slow social preview lookup must not block the writing screen.
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const q = query(
      collection(db, "users"),
      where("username", "==", username)
    );
    const snapshot = await Promise.race([
      getDocs(q),
      new Promise<null>(resolve => { timeout = setTimeout(() => resolve(null), 1500); }),
    ]);
    if (snapshot && !snapshot.empty) {
      const data = snapshot.docs[0].data();
      displayName = data.displayName || username;
      bio = data.bio || bio;
    }
  } catch {
    // The default title still identifies the recipient.
  } finally {
    clearTimeout(timeout);
  }

  const title = `Send @${username} an anonymous message`;
  const description = `${displayName} is on Inkognito — ${bio}. Send them an anonymous message now! 👻`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
