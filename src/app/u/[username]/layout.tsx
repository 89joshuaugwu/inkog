import type { Metadata } from "next";

type Props = {
  params: Promise<{ username: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;

  let displayName = username;
  let bio = "Leave an anonymous letter.";

  try {
    // Link previews only need the public name and bio. Keep opening a letter
    // responsive even if the metadata service is temporarily unavailable.
    const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const host = process.env.FIRESTORE_EMULATOR_HOST
      ? `http://${process.env.FIRESTORE_EMULATOR_HOST}`
      : "https://firestore.googleapis.com";
    const response = await fetch(
      `${host}/v1/projects/${project}/databases/(default)/documents:runQuery`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(2500),
        cache: "no-store",
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: "users" }],
            select: {
              fields: [{ fieldPath: "displayName" }, { fieldPath: "bio" }],
            },
            where: {
              fieldFilter: {
                field: { fieldPath: "username" },
                op: "EQUAL",
                value: { stringValue: username },
              },
            },
            limit: 1,
          },
        }),
      },
    );
    if (response.ok) {
      const [row] = await response.json();
      displayName = row?.document?.fields?.displayName?.stringValue || username;
      bio = row?.document?.fields?.bio?.stringValue || bio;
    }
  } catch {
    // Fallback to defaults
  }

  const title = `Send @${username} an anonymous message`;
  const description = `${displayName} is on Inkognito. ${bio}`;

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
