import { drawPostcard, downloadPostcard } from "./postcard";
import { MessageTypeConfig } from "@/lib/messageTypes";

interface CardProfile {
  displayName: string;
  username: string;
  photoURL?: string;
}

async function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(null), 5000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

export async function generateProfileCard(
  profile: CardProfile,
  typeConfig: MessageTypeConfig,
  linkUrl: string,
) {
  const photo = profile.photoURL ? await loadImage(profile.photoURL) : null;
  return drawPostcard({
    category: typeConfig.badgeLabel,
    text: typeConfig.prompt,
    address: `${profile.displayName} · @${profile.username}`,
    footer: linkUrl.replace(/^https?:\/\//, ""),
    photo,
  });
}

export async function shareProfileCard(
  profile: CardProfile,
  typeConfig: MessageTypeConfig,
  linkUrl: string,
): Promise<void> {
  const blob = await generateProfileCard(profile, typeConfig, linkUrl);
  const file = new File(
    [blob],
    `inkognito-${typeConfig.key}-${profile.username}.png`,
    { type: "image/png" },
  );

  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({
      files: [file],
      title: `${profile.displayName} on Inkognito`,
      text: `${typeConfig.prompt} 👻\n${linkUrl}`,
    });
  } else {
    downloadPostcard(blob, file.name);
  }
}

export async function downloadProfileCard(
  profile: CardProfile,
  typeConfig: MessageTypeConfig,
  linkUrl: string,
): Promise<void> {
  const blob = await generateProfileCard(profile, typeConfig, linkUrl);
  downloadPostcard(blob, `inkognito-${typeConfig.key}-${profile.username}.png`);
}
