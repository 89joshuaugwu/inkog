import type { Metadata } from "next";
import { getMessageType } from "./messageTypes";

const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://inkog.vercel.app";
const origin = new URL(/^https?:\/\//i.test(appUrl) ? appUrl : `https://${appUrl}`).origin;

function socialPreview(title: string, description: string, image: string, alt: string, url?: string): Metadata {
  const thumbnail = { url: `${origin}/previews/${image}.jpg`, alt };
  return {
    openGraph: {
      siteName: "Inkognito",
      type: "website",
      title,
      description,
      url,
      images: [{ ...thumbnail, type: "image/jpeg", width: 600, height: 600 }],
    },
    twitter: { card: "summary", title, description, images: [thumbnail] },
  };
}

export const sitePreview = socialPreview(
  "Inkognito — Say it. Anonymously.",
  "Get your own link and find out what your friends have been meaning to say.",
  "home",
  "Inkognito",
);

// Keep public previews independent of Firestore and private profile data.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string; type?: string }>;
}): Promise<Metadata> {
  const { username, type } = await params;
  const format = getMessageType(type);
  const handle = `@${username}`;
  const invitations: Record<string, [string, string]> = {
    general: [`Message ${handle}`, "Say it anonymously or add your name. No account needed."],
    rate: [`Rate ${handle}`, "Give a score out of 10 and tell them why. You can stay anonymous."],
    describe: [`Describe ${handle}`, "Which three words come to mind first? Send them anonymously."],
    confess: [`Confess to ${handle}`, "What have you always wanted to say? Leave an anonymous confession."],
    ship: [`Who would you ship ${handle} with?`, "Pick a match and explain the chemistry. Keep your name a secret."],
    surgery: [`Give ${handle} a makeover`, "One thing to add, remove or change. Give your take anonymously."],
    savage: [`Roast ${handle}`, "Got a good one? Send your funniest roast anonymously."],
    db: [`${handle} is a 10, but…`, "What’s the deal breaker? Finish the sentence anonymously."],
    gbas: [`Hot takes about ${handle}`, "What’s your unpopular opinion? Drop it anonymously."],
    crush: [`Crushing on ${handle}?`, "Give them a hint. You decide whether to sign your name."],
  };
  const [title, description] = invitations[format.key] ?? invitations.general;
  const suffix = format.key === "general" ? "" : `/${format.key}`;
  const url = `${origin}/u/${encodeURIComponent(username)}${suffix}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    ...socialPreview(title, description, format.key, `Inkognito — ${format.title}`, url),
  };
}
